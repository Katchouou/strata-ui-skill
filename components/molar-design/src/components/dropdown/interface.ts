import type { CSSProperties, HTMLAttributes, Key, ReactElement, ReactNode } from 'react';

/** A selectable row (Figma Dropdown Items, h32). */
export interface MenuOptionItem {
  type?: 'item';
  key: Key;
  label: ReactNode;
  /** Text used by the search row. Defaults to `label` when it is a string. */
  searchText?: string;
  /** 16×16 icon before the label. */
  icon?: ReactNode;
  /** Second level: 32px left padding (Figma "L2"). */
  indent?: boolean;
  disabled?: boolean;
}

/** Group title (Figma Header, h24). Click it to collapse / expand its items. */
export interface MenuGroupItem {
  type: 'group';
  key: Key;
  label: ReactNode;
  children: MenuOptionItem[];
  /** Default `true`. */
  collapsible?: boolean;
  /** Start collapsed. */
  defaultCollapsed?: boolean;
}

/** 1px line, 4px above and below. */
export interface MenuDividerItem {
  type: 'divider';
  key?: Key;
}

/** Blue text button inside the menu, e.g. "+ 新建任务" (Figma Button, h28). Does not select anything. */
export interface MenuActionItem {
  type: 'action';
  key: Key;
  label: ReactNode;
  /** Default: plus icon. Pass `null` for none. */
  icon?: ReactNode;
  onClick?: () => void;
}

export type MenuItem = MenuOptionItem | MenuGroupItem | MenuDividerItem | MenuActionItem;

/**
 * How rows show selection:
 *   none     → plain action list (no check mark)
 *   single   → check mark on the right of the selected row (Figma "Single")
 *   multiple → checkbox on the left of each row (Figma "Multi")
 */
export type MenuMode = 'none' | 'single' | 'multiple';

/**
 * Panel style with a search row:
 *   outline → panel #0B0D0E, search #0B0D0E, dividers #242628
 *   fill    → panel #242628, search #17191A, dividers #323638
 */
export type MenuSearchVariant = 'outline' | 'fill';

export interface MenuProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onSelect'> {
  items: MenuItem[];
  /** Default `'none'`. */
  mode?: MenuMode;
  /** Controlled selected keys. Single mode uses the first key. */
  selectedKeys?: Key[];
  /** Uncontrolled initial selection. */
  defaultSelectedKeys?: Key[];
  /** Fired when the selection changes (single / multiple). */
  onSelectionChange?: (keys: Key[]) => void;
  /** Fired on every click of a selectable row, in every mode. */
  onItemClick?: (key: Key, item: MenuOptionItem) => void;
  /** Show the search row at the top. `true` = outline. */
  search?: boolean | MenuSearchVariant;
  /** Default `'搜索任务 ID、名称或创建人'`. */
  searchPlaceholder?: string;
  /** Shown when the search matches nothing. Default `'无匹配结果'`. */
  emptyText?: ReactNode;
  /** Scroll the rows when taller than this (px). */
  maxHeight?: number;
  /**
   * Dark Regular (Figma 3143:6997): container #0B0D0E instead of #242628, rows unchanged.
   * For menus opened from inside a panel (dialog, Filter Group…) whose color would merge with #242628.
   * Only affects menus without a search row. A Dropdown / Select inside a Dialog defaults to `true`.
   */
  dark?: boolean;
}

export interface DropdownApi {
  close: () => void;
}

export interface DropdownProps {
  /** The trigger, e.g. a `<Button>` or `<Filter>`. It receives `aria-expanded` while open. */
  children: ReactElement;
  /** Menu content. */
  menu?: MenuProps;
  /** Custom content instead of a menu, e.g. a `<FilterPanel>`. */
  panel?: ReactNode | ((api: DropdownApi) => ReactNode);
  /** Controlled open state. */
  open?: boolean;
  /** Uncontrolled initial open state. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Panel edge aligned with the trigger. Default `'start'` (left edges). */
  align?: 'start' | 'end';
  /** Panel width = trigger width. */
  matchWidth?: boolean;
  /** Close after a row is clicked. Default `true`, except in `multiple` mode. */
  closeOnSelect?: boolean;
  disabled?: boolean;
  /** Class / style on the floating panel. */
  panelClassName?: string;
  panelStyle?: CSSProperties;
}

export interface SelectOption {
  value: string | number;
  label: ReactNode;
  /** Text used by search. Defaults to `label` when it is a string. */
  searchText?: string;
  disabled?: boolean;
}

/** Options under a collapsible header. */
export interface SelectOptionGroup {
  label: ReactNode;
  options: SelectOption[];
}

interface SelectBaseProps
  extends Omit<HTMLAttributes<HTMLButtonElement>, 'defaultValue' | 'onChange' | 'children'> {
  options: Array<SelectOption | SelectOptionGroup>;
  /** Default `'请选择'`. */
  placeholder?: ReactNode;
  disabled?: boolean;
  /** Show the search row in the menu. `true` = outline. */
  search?: boolean | MenuSearchVariant;
  searchPlaceholder?: string;
  /** Menu rows scroll above this height (px). Default 320. */
  maxHeight?: number;
  /** Dark Regular menu (#0B0D0E), for a Select inside a panel. Default `true` inside a Dialog, else `false`. */
  dark?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export interface SelectSingleProps extends SelectBaseProps {
  multiple?: false;
  value?: string | number | null;
  defaultValue?: string | number | null;
  onChange?: (value: string | number, option: SelectOption) => void;
}

export interface SelectMultipleProps extends SelectBaseProps {
  /** Checkbox rows; the menu stays open; the trigger lists labels joined by "、". */
  multiple: true;
  value?: Array<string | number>;
  defaultValue?: Array<string | number>;
  onChange?: (value: Array<string | number>, options: SelectOption[]) => void;
}

export type SelectProps = SelectSingleProps | SelectMultipleProps;
