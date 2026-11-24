import { cloneElement, forwardRef, useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { cx } from '../../utils/cx';
import type { TooltipAlign, TooltipCardProps, TooltipPlacement, TooltipProps } from './interface';
import './tooltip.css';

// tooltip side → arrow edge class
const ARROW_SIDE: Record<TooltipPlacement, string> = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' };
// align → arrow position class, for horizontal (top/bottom) and vertical (left/right) edges
const ARROW_POS_H: Record<TooltipAlign, string> = { start: 'start', center: 'center', end: 'end' };
const ARROW_POS_V: Record<TooltipAlign, string> = { start: 'above', center: 'vcenter', end: 'below' };

const GAP = 12; // tooltip box ↔ trigger; the 8px arrow spans most of it
const ARROW_INSET = 23; // arrow center from the tooltip's outer edge: 1 border + 16 offset + 6 half-width
const VIEWPORT_MARGIN = 8;

/** The tooltip box without positioning. Internal: rendered by Tooltip and by the playground specimens. */
export const TooltipCard = forwardRef<HTMLDivElement, TooltipCardProps>(function TooltipCard(
  { title, content, placement = 'top', align = 'end', className, ...rest },
  ref,
) {
  const vertical = placement === 'left' || placement === 'right';
  const pos = (vertical ? ARROW_POS_V : ARROW_POS_H)[align];
  return (
    <div ref={ref} role="tooltip" className={cx('m-tooltip', className)} {...rest}>
      {title != null && <div className="m-tooltip__title">{title}</div>}
      <div className="m-tooltip__body">{content}</div>
      <span className={cx('m-tooltip__arrow', `m-tooltip__arrow--${ARROW_SIDE[placement]}`, `m-tooltip__arrow--${pos}`)} />
    </div>
  );
});

interface Layout {
  placement: TooltipPlacement;
  align: TooltipAlign;
  left: number;
  top: number;
}

/** Point the arrow at the trigger's center for one placement + align. */
function place(t: DOMRect, w: number, h: number, placement: TooltipPlacement, align: TooltipAlign): Layout {
  const cx = t.left + t.width / 2;
  const cy = t.top + t.height / 2;
  const along = (size: number) => (align === 'start' ? ARROW_INSET : align === 'end' ? size - ARROW_INSET : size / 2);
  if (placement === 'top' || placement === 'bottom') {
    const top = placement === 'top' ? t.top - GAP - h : t.bottom + GAP;
    return { placement, align, left: Math.round(cx - along(w)), top: Math.round(top) };
  }
  const left = placement === 'left' ? t.left - GAP - w : t.right + GAP;
  return { placement, align, left: Math.round(left), top: Math.round(cy - along(h)) };
}

const OPPOSITE: Record<TooltipPlacement, TooltipPlacement> = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' };

function fits(l: Layout, w: number, h: number) {
  const m = VIEWPORT_MARGIN;
  return l.left >= m && l.top >= m && l.left + w <= window.innerWidth - m && l.top + h <= window.innerHeight - m;
}

function resolve(t: DOMRect, w: number, h: number, placement: TooltipPlacement, align: TooltipAlign): Layout {
  const aligns = [align, ...(['center', 'start', 'end'] as const).filter((a) => a !== align)];
  for (const p of [placement, OPPOSITE[placement]]) {
    for (const a of aligns) {
      const l = place(t, w, h, p, a);
      if (fits(l, w, h)) return l;
    }
  }
  return place(t, w, h, placement, align);
}

/** Hover tooltip (Figma 2483:33699). 240 wide; rendered into document.body. */
export function Tooltip({ title, content, placement = 'top', align = 'end', open, delay = 100, fit = false, children }: TooltipProps) {
  const triggerRef = useRef<HTMLSpanElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const timer = useRef<number>();
  const [hovered, setHovered] = useState(false);
  const [layout, setLayout] = useState<Layout | null>(null);
  const visible = open ?? hovered;
  const cardId = useId();

  const show = () => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setHovered(true), delay);
  };
  const hide = () => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setHovered(false), 100);
  };
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const update = useCallback(() => {
    const trigger = triggerRef.current;
    const card = cardRef.current;
    if (!trigger || !card) return;
    setLayout(resolve(trigger.getBoundingClientRect(), card.offsetWidth, card.offsetHeight, placement, align));
  }, [placement, align]);

  useLayoutEffect(() => {
    if (!visible) {
      setLayout(null);
      return;
    }
    update();
    window.addEventListener('scroll', update, true);
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update, true);
      window.removeEventListener('resize', update);
    };
  }, [visible, update, title, content]);

  return (
    <>
      <span
        ref={triggerRef}
        className="m-tooltip-trigger"
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
      >
        {cloneElement(children, { 'aria-describedby': visible ? cardId : undefined })}
      </span>
      {visible &&
        typeof document !== 'undefined' &&
        createPortal(
          <TooltipCard
            ref={cardRef}
            id={cardId}
            title={title}
            content={content}
            placement={layout?.placement ?? placement}
            align={layout?.align ?? align}
            className={cx('m-tooltip--floating', fit && 'm-tooltip--fit')}
            // first frame is measured off-screen, then moved into place
            style={layout ? { left: layout.left, top: layout.top } : { left: -9999, top: 0, visibility: 'hidden' }}
            onMouseEnter={open === undefined ? show : undefined}
            onMouseLeave={open === undefined ? hide : undefined}
          />,
          document.body,
        )}
    </>
  );
}
