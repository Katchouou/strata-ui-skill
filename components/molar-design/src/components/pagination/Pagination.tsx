import { forwardRef, useCallback, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { ArrowLeftIcon, ChevronDownIcon } from '../../icons';
import { cx } from '../../utils/cx';
import type { PaginationProps } from './interface';
import './pagination.css';

/** Default type: page numbers shown per group; the arrows move one group (1–10 → 11–20). */
const GROUP = 10;

export const Pagination = forwardRef<HTMLDivElement, PaginationProps>(function Pagination(
  {
    type = 'default',
    total = 0,
    pageSize = 10,
    pageCount,
    current,
    defaultCurrent = 1,
    onChange,
    showJumper = true,
    visibleCount = 32,
    disabled = false,
    className,
    ...rest
  },
  ref,
) {
  const count = Math.max(1, pageCount ?? Math.ceil(total / pageSize));
  const isControlled = current !== undefined;
  const [inner, setInner] = useState(defaultCurrent);
  const page = Math.min(Math.max(1, isControlled ? current : inner), count);
  const [jump, setJump] = useState('');
  const isFrames = type === 'frames';

  const go = (p: number) => {
    const next = Math.min(Math.max(1, p), count);
    if (disabled || next === page) return;
    if (!isControlled) setInner(next);
    onChange?.(next);
  };

  // Default type: the arrows move the visible group of numbers; they don't change the page.
  const groupOf = (p: number) => Math.floor((p - 1) / GROUP) * GROUP + 1;
  const lastStart = groupOf(count);
  const [viewStart, setViewStart] = useState(() => groupOf(page));
  const [seenPage, setSeenPage] = useState(page);
  // page changed from outside the group (jump input, parent): show the group that contains it
  if (seenPage !== page) {
    setSeenPage(page);
    if (page < viewStart || page >= viewStart + GROUP) setViewStart(groupOf(page));
  }
  const start = Math.min(viewStart, lastStart);
  const end = Math.min(start + GROUP - 1, count);
  const turnGroup = (dir: 1 | -1) => {
    if (disabled) return;
    setViewStart(Math.min(Math.max(1, start + dir * GROUP), lastStart));
  };
  /** Go to a page and make sure its group is the one on screen (also when it is already current). */
  const select = (p: number) => {
    const target = Math.min(Math.max(1, p), count);
    if (!isFrames && !disabled && (target < start || target >= start + GROUP)) setViewStart(groupOf(target));
    go(target);
  };

  // Frames strip: every frame sits in a sideways-scrolling track, `visibleCount` per screen.
  // The arrows scroll the track by one screen (1–32 → 33–64); they don't change the frame.
  const trackRef = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: true });
  const syncEdges = useCallback(() => {
    const t = trackRef.current;
    if (!t) return;
    const start = t.scrollLeft <= 0;
    const end = t.scrollLeft + t.clientWidth >= t.scrollWidth - 1;
    setEdges((e) => (e.start === start && e.end === end ? e : { start, end }));
  }, []);

  /** Distance between two frame buttons and how many fit in the visible track. */
  const metrics = (t: HTMLElement) => {
    const items = t.children as HTMLCollectionOf<HTMLElement>;
    const size = items[0]?.offsetWidth || 1;
    const unit = items.length > 1 ? items[1].offsetLeft - items[0].offsetLeft : size;
    return { unit, perScreen: Math.max(1, Math.floor((t.clientWidth + unit - size) / unit)) };
  };

  const turnScreen = (dir: 1 | -1) => {
    const t = trackRef.current;
    if (!t || disabled) return;
    const { unit, perScreen } = metrics(t);
    const first = Math.round(t.scrollLeft / unit);
    const screen = dir > 0 ? Math.floor(first / perScreen) + 1 : Math.ceil(first / perScreen) - 1;
    t.scrollTo({ left: Math.max(0, screen) * perScreen * unit, behavior: 'smooth' });
  };

  useLayoutEffect(() => {
    const t = trackRef.current;
    if (!isFrames || !t) return;
    syncEdges();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncEdges) : null;
    ro?.observe(t);
    // vertical mouse wheel scrolls the strip sideways (non-passive so the page doesn't scroll too)
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX) || t.scrollWidth <= t.clientWidth) return;
      e.preventDefault();
      t.scrollLeft += e.deltaY;
    };
    t.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      ro?.disconnect();
      t.removeEventListener('wheel', onWheel);
    };
  }, [isFrames, count, visibleCount, syncEdges]);

  // When the frame changes off screen (e.g. playback), jump to the screen that contains it.
  // Scrolls only the track (scrollIntoView would also scroll the page).
  useLayoutEffect(() => {
    const t = trackRef.current;
    const el = t?.querySelector<HTMLElement>('.is-active');
    if (!t || !el) return;
    const left = el.offsetLeft - t.offsetLeft;
    if (left >= t.scrollLeft && left + el.offsetWidth <= t.scrollLeft + t.clientWidth) return;
    const { unit, perScreen } = metrics(t);
    t.scrollLeft = Math.floor((page - 1) / perScreen) * perScreen * unit;
  }, [isFrames, page]);

  const pageButton = (p: number) => (
    <button
      key={p}
      type="button"
      className={cx('m-pagination__page', p === page && 'is-active')}
      aria-current={p === page ? 'page' : undefined}
      disabled={disabled}
      onClick={() => select(p)}
    >
      {p}
    </button>
  );

  const onJumpKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Enter') return;
    const n = parseInt(jump, 10);
    if (!Number.isNaN(n)) select(n);
    setJump('');
  };

  return (
    <div ref={ref} role="navigation" aria-label="分页" className={cx('m-pagination', isFrames && 'm-pagination--frames', className)} {...rest}>
      <button
        type="button"
        className="m-pagination__nav m-pagination__nav--prev"
        aria-label={isFrames ? '上一屏' : '上一组页码'}
        disabled={disabled || (isFrames ? edges.start : start <= 1)}
        onClick={() => (isFrames ? turnScreen(-1) : turnGroup(-1))}
      >
        <ArrowLeftIcon />
      </button>

      {isFrames ? (
        <div
          ref={trackRef}
          className="m-pagination__track"
          // 18px frame + 6px gap
          style={{ maxWidth: visibleCount * 18 + (visibleCount - 1) * 6 }}
          onScroll={syncEdges}
        >
          {Array.from({ length: count }, (_, i) => pageButton(i + 1))}
        </div>
      ) : (
        Array.from({ length: end - start + 1 }, (_, i) => pageButton(start + i))
      )}

      <button
        type="button"
        className="m-pagination__nav m-pagination__nav--next"
        aria-label={isFrames ? '下一屏' : '下一组页码'}
        disabled={disabled || (isFrames ? edges.end : end >= count)}
        onClick={() => (isFrames ? turnScreen(1) : turnGroup(1))}
      >
        <ArrowLeftIcon />
      </button>

      {!isFrames && showJumper && (
        <div className="m-pagination__jump">
          <input
            className="m-pagination__jump-input"
            type="text"
            inputMode="numeric"
            placeholder="请输入"
            aria-label="跳至页码"
            value={jump}
            disabled={disabled}
            onChange={(e) => setJump(e.target.value.replace(/\D/g, ''))}
            onKeyDown={onJumpKey}
          />
          <span className="m-pagination__jump-caret">
            <ChevronDownIcon />
          </span>
        </div>
      )}
    </div>
  );
});
