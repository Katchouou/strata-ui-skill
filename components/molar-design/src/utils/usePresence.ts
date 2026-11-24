import { useEffect, useState } from 'react';

/**
 * Keeps an element mounted for `duration` ms after `open` turns false,
 * so a CSS exit animation (`.is-leaving`) can play before it unmounts.
 */
export function usePresence(open: boolean, duration: number) {
  const [mounted, setMounted] = useState(open);
  useEffect(() => {
    if (open) {
      setMounted(true);
      return;
    }
    const t = window.setTimeout(() => setMounted(false), duration);
    return () => window.clearTimeout(t);
  }, [open, duration]);
  return { mounted: open || mounted, leaving: !open && mounted };
}
