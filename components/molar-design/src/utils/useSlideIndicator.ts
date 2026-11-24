import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';

/**
 * Positions a sliding indicator under the active item of a segmented row.
 * Same math as the original acceptance-page scripts:
 *   - Switcher: indicator takes the active item's width, offset from the first item.
 *   - Tabs:     a fixed 24px underline, centered under the active item.
 * The CSS transition on the indicator does the animation.
 */
export function useSlideIndicator(activeIndex: number, mode: 'fill' | 'underline', deps: unknown[] = []) {
  const containerRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Array<HTMLElement | null>>([]);
  const [style, setStyle] = useState<CSSProperties>({ opacity: 0 });

  useLayoutEffect(() => {
    const measure = () => {
      const el = activeIndex >= 0 ? itemRefs.current[activeIndex] : null;
      const first = itemRefs.current[0];
      if (!el || !first) {
        setStyle({ opacity: 0 });
        return;
      }
      if (mode === 'fill') {
        setStyle({ width: el.offsetWidth, transform: `translateX(${el.offsetLeft - first.offsetLeft}px)` });
      } else {
        setStyle({ width: 24, transform: `translateX(${el.offsetLeft + el.offsetWidth / 2 - 12}px)` });
      }
    };
    measure();
    // Re-measure when the row resizes (fonts loading, container width changes).
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    if (ro && containerRef.current) ro.observe(containerRef.current);
    return () => ro?.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIndex, mode, ...deps]);

  const setItemRef = (index: number) => (node: HTMLElement | null) => {
    itemRefs.current[index] = node;
  };

  return { containerRef, setItemRef, indicatorStyle: style };
}
