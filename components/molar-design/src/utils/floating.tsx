import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type RefObject,
} from 'react';
import { createPortal } from 'react-dom';
import { cx } from './cx';
import './floating.css';

const VIEWPORT_MARGIN = 8;
/** With `fit`, a panel stays below (shrunk and scrolling) as long as this much room is left. */
const FIT_MIN_HEIGHT = 160;

export interface FloatingOptions {
  /** Distance between trigger and panel. Default 4. */
  gap?: number;
  /** Align the panel's left edge (`start`) or right edge (`end`) with the trigger. */
  align?: 'start' | 'end';
  /** Make the panel exactly as wide as the trigger (Select menus). */
  matchWidth?: boolean;
  /**
   * Scrollable panels (menus): when the full panel doesn't fit below, shrink it to the room
   * below instead of flipping. Flips above only when less than 160px is left below.
   */
  fit?: boolean;
}

/**
 * Position a fixed panel under its trigger; flips above when there is no room below
 * and stays inside the viewport. The first frame is measured off-screen.
 */
export function useFloating(
  open: boolean,
  anchorRef: RefObject<HTMLElement>,
  panelRef: RefObject<HTMLElement>,
  { gap = 4, align = 'start', matchWidth = false, fit = false }: FloatingOptions = {},
) {
  const [pos, setPos] = useState<{ left: number; top: number; width?: number; maxHeight?: number } | null>(null);

  const update = useCallback(() => {
    const anchor = anchorRef.current;
    const panel = panelRef.current;
    if (!anchor || !panel) return;
    const r = anchor.getBoundingClientRect();
    const w = matchWidth ? r.width : panel.offsetWidth;
    // natural height, without the max-height a previous pass may have set
    const prevMax = panel.style.maxHeight;
    panel.style.maxHeight = 'none';
    const h = panel.offsetHeight;
    panel.style.maxHeight = prevMax;
    let left = align === 'end' ? r.right - w : r.left;
    left = Math.max(VIEWPORT_MARGIN, Math.min(left, window.innerWidth - VIEWPORT_MARGIN - w));
    const roomBelow = window.innerHeight - VIEWPORT_MARGIN - (r.bottom + gap);
    const roomAbove = r.top - gap - VIEWPORT_MARGIN;
    let top = r.bottom + gap;
    let maxHeight: number | undefined;
    if (h > roomBelow) {
      if (fit && roomBelow >= FIT_MIN_HEIGHT) maxHeight = roomBelow;
      else if (roomAbove >= h) top = r.top - gap - h;
      else if (fit && roomAbove > roomBelow) {
        maxHeight = roomAbove;
        top = r.top - gap - roomAbove;
      } else if (fit) maxHeight = Math.max(roomBelow, 0);
    }
    setPos({
      left: Math.round(left),
      top: Math.round(top),
      width: matchWidth ? Math.round(w) : undefined,
      maxHeight: maxHeight != null ? Math.floor(maxHeight) : undefined,
    });
  }, [anchorRef, panelRef, gap, align, matchWidth, fit]);

  useLayoutEffect(() => {
    if (!open) {
      setPos(null);
      return;
    }
    update();
    window.addEventListener('scroll', update, true);
    window.addEventListener('resize', update);
    // content can change size while open (search filtering, group collapse)
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null;
    if (panelRef.current) ro?.observe(panelRef.current);
    return () => {
      window.removeEventListener('scroll', update, true);
      window.removeEventListener('resize', update);
      ro?.disconnect();
    };
  }, [open, update, panelRef]);

  const style: CSSProperties = pos
    ? {
        left: pos.left,
        top: pos.top,
        ...(pos.width != null && { width: pos.width }),
        ...(pos.maxHeight != null && { maxHeight: pos.maxHeight }),
      }
    : { left: -9999, top: 0, visibility: 'hidden' };
  return style;
}

/* ---------- dismiss: outside pointerdown + Esc (innermost layer first) ---------- */

const layers: Array<{ dismiss: () => void }> = [];

function onEscape(e: KeyboardEvent) {
  if (e.key !== 'Escape' || layers.length === 0) return;
  // capture on window runs before Dialog's document listener, so Esc closes only the popover
  e.stopPropagation();
  layers[layers.length - 1].dismiss();
}

/**
 * Close an open popover on Esc or on a pointerdown outside it.
 * Returns a handler for `onPointerDown` of the trigger and of the panel. React events
 * bubble through portals, so a nested popover counts as "inside" its parent.
 */
export function useDismiss(open: boolean, onDismiss: () => void) {
  const cb = useRef(onDismiss);
  cb.current = onDismiss;
  const inside = useRef(false);

  useEffect(() => {
    if (!open) return;
    inside.current = false;
    const layer = { dismiss: () => cb.current() };
    layers.push(layer);
    if (layers.length === 1) window.addEventListener('keydown', onEscape, true);
    // bubble phase on document: runs after React's own handlers have set `inside`
    const onDown = () => {
      if (!inside.current) cb.current();
      inside.current = false;
    };
    document.addEventListener('pointerdown', onDown);
    return () => {
      const i = layers.indexOf(layer);
      if (i >= 0) layers.splice(i, 1);
      if (layers.length === 0) window.removeEventListener('keydown', onEscape, true);
      document.removeEventListener('pointerdown', onDown);
    };
  }, [open]);

  return useCallback(() => {
    inside.current = true;
  }, []);
}

/* ---------- open state: controlled or uncontrolled ---------- */

export function useOpenState(open: boolean | undefined, defaultOpen: boolean, onOpenChange?: (open: boolean) => void) {
  const [inner, setInner] = useState(defaultOpen);
  const current = open ?? inner;
  const set = useCallback(
    (next: boolean) => {
      if (open === undefined) setInner(next);
      onOpenChange?.(next);
    },
    [open, onOpenChange],
  );
  return [current, set] as const;
}

/* ---------- the floating panel itself ---------- */

export interface FloatingPanelProps extends HTMLAttributes<HTMLDivElement>, FloatingOptions {
  open: boolean;
  anchorRef: RefObject<HTMLElement>;
}

/** Rendered into document.body, fixed, z-index 450 (above dialogs, below toasts and tooltips). */
export const FloatingPanel = forwardRef<HTMLDivElement, FloatingPanelProps>(function FloatingPanel(
  { open, anchorRef, gap, align, matchWidth, fit, className, style, children, ...rest },
  ref,
) {
  const panelRef = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => panelRef.current as HTMLDivElement);
  const pos = useFloating(open, anchorRef, panelRef, { gap, align, matchWidth, fit });
  if (!open || typeof document === 'undefined') return null;
  return createPortal(
    <div ref={panelRef} className={cx('m-floating', fit && 'm-floating--fit', matchWidth && 'm-floating--match', className)} style={{ ...style, ...pos }} {...rest}>
      {children}
    </div>,
    document.body,
  );
});
