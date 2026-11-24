import type { HTMLAttributes, ReactNode } from 'react';

/** One menu entry (Figma "Left-Nav items", Type = Menu items). */
export interface NavigationItem {
  key: string;
  /** 16×16 icon, e.g. `<NavDataIcon />`. Shown in both widths. */
  icon: ReactNode;
  /** Menu name. Hidden when collapsed; then shown in a Tooltip on hover. */
  label: ReactNode;
}

export interface NavigationProps extends Omit<HTMLAttributes<HTMLElement>, 'onChange'> {
  items: NavigationItem[];
  /** Controlled selected key. */
  activeKey?: string;
  /** Uncontrolled initial key. Defaults to the first item. */
  defaultActiveKey?: string;
  onChange?: (key: string) => void;
  /** Controlled collapsed state (Figma Style "Collapse", 64 wide). */
  collapsed?: boolean;
  /** Uncontrolled initial collapsed state. Default `false` (Style "Expand", 162 wide). */
  defaultCollapsed?: boolean;
  /** Fired by the bottom collapse / expand button. */
  onCollapsedChange?: (collapsed: boolean) => void;
}
