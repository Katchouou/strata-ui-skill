import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode } from 'react';
import type { SelectOption } from '../dropdown';

/**
 * Figma "Type" of the Filter component set (2081:7611):
 *   default → Default (136 wide: icon + label + caret, opens a list)
 *   multi   → Multi Group (84 wide: funnel + "筛选" + count, opens a FilterPanel)
 */
export type FilterType = 'default' | 'multi';

export interface FilterProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'> {
  /** Default `'default'`. */
  type?: FilterType;
  /**
   * Button text. Default `'选择'` (default) / `'筛选'` (multi).
   * For Figma "Rest w value" pass the chosen value, e.g. `label="进行中"`.
   */
  label?: ReactNode;
  /** Leading 16×16 icon (Figma boolean "Icon"). Default: circle / funnel. `null` hides it. */
  icon?: ReactNode | null;
  /** Multi only: number of applied conditions. Shown only while `selected`. */
  count?: number;
  /** Border #006AFF@.8 (Figma Active). Turns on by itself while its `<Dropdown>` is open. */
  active?: boolean;
  /** Border #51A2FF@.5, text and icon #51A2FF (Figma Selected): conditions are applied. */
  selected?: boolean;
  disabled?: boolean;
  /** Native button type. Default `'button'`. */
  htmlType?: 'button' | 'submit' | 'reset';
}

/** Row of filters / search, gap 12 (Figma Filter Group toolbar). */
export type FilterGroupProps = HTMLAttributes<HTMLDivElement>;

/** One row of the panel: "field" + "value". `null` = not chosen yet. */
export interface FilterCondition {
  field: string | number | null;
  value: string | number | null;
}

export interface FilterPanelProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'onChange'> {
  /** Options of the left select of every row (what to filter on). */
  fields: SelectOption[];
  /** Options of the right select. Pass a function to make them depend on the row's field. */
  values: SelectOption[] | ((field: string | number | null) => SelectOption[]);
  /** Controlled rows. */
  conditions?: FilterCondition[];
  /** Uncontrolled initial rows. Default: one empty row. */
  defaultConditions?: FilterCondition[];
  /** Fired when a row is added, removed or changed, and on 清除. */
  onConditionsChange?: (conditions: FilterCondition[]) => void;
  /** 应用筛选. Receives only the complete rows (field and value both chosen). */
  onApply?: (conditions: FilterCondition[]) => void;
  /** 清除. The rows are reset to one empty row first. */
  onClear?: () => void;
  /** Default `'筛选条目'`. */
  title?: ReactNode;
  /** Default `'支持多项条件'`. */
  hint?: ReactNode;
  /** Default `'请输入'`. */
  fieldPlaceholder?: ReactNode;
  /** Default `'请输入'`. */
  valuePlaceholder?: ReactNode;
  /** Default `'添加筛选条件'`. */
  addText?: ReactNode;
  /** Default `'清除'`. */
  clearText?: ReactNode;
  /** Default `'应用筛选'`. */
  applyText?: ReactNode;
}
