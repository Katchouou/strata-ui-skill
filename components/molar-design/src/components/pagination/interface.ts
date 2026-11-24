import type { HTMLAttributes } from 'react';

/**
 * `default` — table pagination (Figma 2200:40685): 10 page numbers at a time + jump input, 32 high.
 *             The arrows move to the next/previous 10 numbers (1–10 → 11–20), they don't change the page.
 * `frames`  — in-tool frame strip: every frame listed in a sideways-scrolling track, 24 high,
 *             no jump input. The arrows scroll one screen of frames, they don't change the frame.
 */
export type PaginationType = 'default' | 'frames';

export interface PaginationProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  type?: PaginationType;
  /** Total number of items. Page count = ceil(total / pageSize). Use this or `pageCount`. */
  total?: number;
  /** Items per page. Default 10. */
  pageSize?: number;
  /** Total number of pages (e.g. frame count). Overrides `total`/`pageSize`. */
  pageCount?: number;
  /** Controlled current page, 1-based. */
  current?: number;
  /** Uncontrolled initial page. Default 1. */
  defaultCurrent?: number;
  onChange?: (page: number) => void;
  /** Show the "请输入" jump input. Only for `type="default"`. Default `true`. */
  showJumper?: boolean;
  /** Frames per screen for `type="frames"`; the arrows scroll by one screen. Default 32. */
  visibleCount?: number;
  disabled?: boolean;
}
