import type { HTMLAttributes, ReactNode } from 'react';

export interface ActionBarAction {
  key: string;
  label: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
}

export interface ActionBarProps extends HTMLAttributes<HTMLDivElement> {
  /** Number of selected rows, shown as "{count} 条已选". */
  count: number;
  /** Replace the default "{count} 条已选" text. */
  countText?: ReactNode;
  /** Bulk actions. Each renders as a Small Outline Button. */
  actions?: ActionBarAction[];
  /** Called when ✕ is clicked (usually clears the selection). Omit to hide ✕. */
  onClose?: () => void;
}
