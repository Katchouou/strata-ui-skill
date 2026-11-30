import type { HTMLAttributes, Key, MouseEvent, ReactNode } from 'react';
import type { MenuProps } from '../dropdown';

/** Sort state of one column. `null` = not sorted (icon at rest). */
export type SortOrder = 'asc' | 'desc' | null;

export interface TableSort {
  /** `key` of the sorted column. */
  key: string;
  order: Exclude<SortOrder, null>;
}

/**
 * Cell style of a column. Alignment rule: header text is left aligned and its sort / filter icons
 * sit at the right edge; cell content is left aligned. Only a column holding nothing but icon
 * buttons (`actions`) is centered, header text included.
 *   text    → left aligned (default)
 *   number  → `.m-cell-num`, left aligned, Inter digits
 *   actions → `.m-cell-actions`, header and buttons centered, no wrap (put IconButtons here)
 */
export type TableColumnType = 'text' | 'number' | 'actions';

export interface TableColumn<T> {
  /** Unique column id. Used in sort / filter callbacks. */
  key: string;
  /** Header text. */
  title: ReactNode;
  /** Field of the row to show. Ignored when `render` is set. */
  dataIndex?: keyof T;
  /** Custom cell content, e.g. a `<Label>` or `<IconButton>`. */
  render?: (record: T, index: number) => ReactNode;
  /** Default `'text'`. */
  type?: TableColumnType;
  /** Column width (px number or any CSS width). */
  width?: number | string;
  /**
   * Show the sort icon. Clicks cycle 无 → 升序 → 降序 → 无.
   * `true`: only the state changes; sort the data yourself in `onSortChange` (server side).
   * A compare function: the table also sorts `dataSource` locally (asc order; desc is reversed).
   */
  sorter?: true | ((a: T, b: T) => number);
  /** Show the filter icon. With `filterMenu`, the table owns the menu and its positioning. */
  filterable?: boolean;
  /**
   * Standard column filter menu. The table wraps the real filter button with Dropdown and keeps
   * the menu anchored during scroll and resize. When set, the filter icon is shown automatically.
   */
  filterMenu?: MenuProps;
}

export interface TableProps<T> extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  columns: TableColumn<T>[];
  dataSource: T[];
  emptyText?: string | false;
  /** Row id: a field name or a function. */
  rowKey: keyof T | ((record: T) => Key);
  /** Controlled sort. Only one column is sorted at a time; `null` = none. */
  sort?: TableSort | null;
  /** Uncontrolled initial sort. */
  defaultSort?: TableSort | null;
  /** Fired when a sort icon is clicked. `order` is `null` when sorting is cleared. */
  onSortChange?: (key: string, order: SortOrder) => void;
  /** Controlled list of column keys whose filter is applied (icon turns #51A2FF). */
  filteredKeys?: string[];
  /** Uncontrolled: each click toggles the column's applied state. */
  defaultFilteredKeys?: string[];
  /**
   * Escape hatch for custom panels when `filterMenu` cannot express the requirement. The event
   * currentTarget is the real filter button and must be used as the panel anchor.
   */
  onFilterClick?: (key: string, e: MouseEvent<HTMLButtonElement>) => void;
  /** Rows shown as selected (`tr.is-selected`, blue tint). */
  selectedRowKeys?: Key[];
  /** Fired when a row is clicked. */
  onRowClick?: (record: T, index: number) => void;
}
