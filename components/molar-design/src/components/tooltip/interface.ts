import type { HTMLAttributes, ReactElement, ReactNode } from 'react';

/**
 * Where the tooltip sits relative to the trigger. The arrow is on the opposite edge.
 * Figma "Arrow Direction" names the arrow edge instead:
 *   top → Below · bottom → Above · left → After · right → Before
 */
export type TooltipPlacement = 'top' | 'bottom' | 'left' | 'right';

/**
 * Where the arrow sits along its edge (Figma "Arrow Position" Start / Center / End).
 * For left/right placements: start = near the top, end = near the bottom.
 */
export type TooltipAlign = 'start' | 'center' | 'end';

export interface TooltipProps {
  /** 14/600 title line. Optional. */
  title?: ReactNode;
  /** 12/400 body text. */
  content: ReactNode;
  /** Default `'top'`. Flips to the opposite side when there is no room. */
  placement?: TooltipPlacement;
  /** Default `'end'`. Switches to another alignment when the tooltip would leave the viewport. */
  align?: TooltipAlign;
  /** Force it open (`true`) or closed (`false`). Omit to show on hover / keyboard focus. */
  open?: boolean;
  /** Hover delay before showing, ms. Default 100. */
  delay?: number;
  /** Width follows the text (wraps at 240) instead of the fixed 240. For short labels. Default `false`. */
  fit?: boolean;
  /** The trigger element. Wrapped in an inline-flex span that listens for hover and focus. */
  children: ReactElement;
}

export interface TooltipCardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'content'> {
  title?: ReactNode;
  content: ReactNode;
  placement?: TooltipPlacement;
  align?: TooltipAlign;
}
