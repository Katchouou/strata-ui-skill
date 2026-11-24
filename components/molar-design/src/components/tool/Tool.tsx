import {
  forwardRef,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type Key,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { cx } from '../../utils/cx';
import type { ToolbarProps, ToolItemProps, ToolItemTone, ToolTypeIconProps } from './interface';
import { GLYPH, TOOL_DRAG_TYPE, getBlankDragImage, toolbarDrag } from './shared';
import './tool.css';

/** Tool type icon (Figma 2178:26697): 28×28 r4 gradient tile, 12px #AAAAAA glyph. */
export const ToolTypeIcon = forwardRef<HTMLSpanElement, ToolTypeIconProps>(function ToolTypeIcon(
  { type, className, ...rest },
  ref,
) {
  const Glyph = GLYPH[type];
  return (
    <span ref={ref} className={cx('m-tooltype', className)} {...rest}>
      <span className="m-tooltype__ic">
        <Glyph />
      </span>
    </span>
  );
});

/** Tool operating-panel item (Figma 2185:26771): h36, icon16 + label14. Tone and state are independent. */
export const ToolItem = forwardRef<HTMLButtonElement, ToolItemProps>(function ToolItem(
  { icon, label, tone = 'neutral', selected = false, dragging = false, className, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type="button"
      aria-pressed={selected || undefined}
      className={cx(
        'm-toolitem',
        tone === 'brand' && 'm-toolitem--brand',
        selected && !dragging && 'is-select',
        dragging && 'is-dragging',
        className,
      )}
      {...rest}
    >
      <span className="m-toolitem__ic">{icon}</span>
      {label}
    </button>
  );
});

interface DragState {
  key: Key;
  icon: ReactNode;
  label: ReactNode;
  tone: ToolItemTone;
  width: number;
}

/** Default tool toolbar (Figma 默认工具栏 2178:26358): 150 wide left rail of ToolItems with dividers. */
export const Toolbar = forwardRef<HTMLDivElement, ToolbarProps>(function Toolbar(
  { items, activeKey, defaultActiveKey = null, onChange, draggable = true, className, ...rest },
  ref,
) {
  const isControlled = activeKey !== undefined;
  const [innerKey, setInnerKey] = useState<Key | null>(defaultActiveKey);
  const current = isControlled ? activeKey : innerKey;

  const [drag, setDrag] = useState<DragState | null>(null);
  const dragging = useRef(false);
  const ghostRef = useRef<HTMLDivElement>(null);
  // Pointer position + the pointer's offset inside the item, so the ghost keeps its grab point.
  const pos = useRef({ x: 0, y: 0, dx: 0, dy: 0 });

  const select = (key: Key) => {
    if (!isControlled) setInnerKey(key);
    onChange?.(key);
  };

  const placeGhost = () => {
    const p = pos.current;
    if (ghostRef.current) ghostRef.current.style.transform = `translate(${p.x - p.dx}px, ${p.y - p.dy}px)`;
  };

  useEffect(() => {
    if (draggable) getBlankDragImage();
  }, [draggable]);

  useLayoutEffect(placeGhost, [drag]);

  // `dragover` rather than `drag`: Firefox reports 0,0 coordinates on `drag`.
  useEffect(() => {
    if (!drag) return;
    const move = (e: DragEvent) => {
      pos.current.x = e.clientX;
      pos.current.y = e.clientY;
      placeGhost();
    };
    document.addEventListener('dragover', move);
    return () => document.removeEventListener('dragover', move);
  }, [drag]);

  return (
    <div ref={ref} className={cx('m-toolbar', className)} {...rest}>
      {items.map((it, i) => {
        if (it.type === 'divider') return <div key={it.key ?? `divider-${i}`} className="m-toolbar__divider" role="separator" />;
        const tone = it.tone ?? (it.key === 'container' ? 'brand' : 'neutral');
        return (
          <ToolItem
            key={it.key}
            icon={it.icon}
            label={it.label}
            tone={tone}
            selected={it.key === current}
            dragging={drag?.key === it.key}
            onClick={() => select(it.key)}
            draggable={draggable || undefined}
            onDragStart={
              draggable
                ? (e) => {
                    const r = e.currentTarget.getBoundingClientRect();
                    pos.current = { x: e.clientX, y: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top };
                    e.dataTransfer.setData(TOOL_DRAG_TYPE, String(it.key));
                    e.dataTransfer.effectAllowed = 'copy';
                    e.dataTransfer.setDragImage(getBlankDragImage(), 0, 0);
                    dragging.current = true;
                    toolbarDrag.key = String(it.key);
                    const next = { key: it.key, icon: it.icon, label: it.label, tone, width: r.width };
                    // Re-render on the next frame: Chrome can cancel a drag whose DOM changes inside dragstart.
                    requestAnimationFrame(() => {
                      if (dragging.current) setDrag(next);
                    });
                  }
                : undefined
            }
            onDragEnd={
              draggable
                ? () => {
                    dragging.current = false;
                    toolbarDrag.key = null;
                    setDrag(null);
                  }
                : undefined
            }
          />
        );
      })}
      {drag &&
        createPortal(
          <div
            ref={ghostRef}
            className={cx('m-toolitem', 'is-select', 'm-toolitem--ghost', drag.tone === 'brand' && 'm-toolitem--brand')}
            style={{ width: drag.width }}
            aria-hidden
          >
            <span className="m-toolitem__ic">{drag.icon}</span>
            {drag.label}
          </div>,
          document.body,
        )}
    </div>
  );
});
