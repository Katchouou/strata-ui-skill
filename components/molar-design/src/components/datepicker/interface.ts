import type { HTMLAttributes, ReactNode } from 'react';

/** `date` → day view (312 wide) · `month` → month view (280 wide, 4×3 months). */
export type DatePickerPicker = 'date' | 'month';

/**
 * Footer (Figma Date picker 2177:34705):
 *   today  → centered "今天" link (jumps to today; selects it in single mode)
 *   action → 清除 + 确定 buttons on the right
 *   none   → no footer
 */
export type DatePickerFooter = 'today' | 'action' | 'none';

/** Range being picked: `[start, null]` after the first click, `[start, end]` after the second. */
export type DateRange = [Date | null, Date | null];

interface DatePickerBaseProps extends Omit<HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'onChange'> {
  /** Default: `'today'` for a single date, `'action'` for a range, `'none'` for the month view. */
  footer?: DatePickerFooter;
  /** Month shown first. Default: the selected date, else today. */
  defaultViewDate?: Date;
  /** Override "today" (e.g. server time). Default `new Date()`. */
  today?: Date;
  /** 清除 (action footer). The selection is cleared first. */
  onClear?: () => void;
}

export interface DatePickerSingleProps extends DatePickerBaseProps {
  /** Default `'date'`. The month view picks the 1st of a month. */
  picker?: DatePickerPicker;
  mode?: 'single';
  value?: Date | null;
  defaultValue?: Date | null;
  onChange?: (date: Date) => void;
  /** 确定 (action footer). */
  onConfirm?: (date: Date | null) => void;
}

export interface DatePickerRangeProps extends DatePickerBaseProps {
  /** Ranges are picked in the day view only. */
  picker?: 'date';
  /** First click sets the start, second click the end (swapped if earlier). A third click starts over. */
  mode: 'range';
  value?: DateRange;
  defaultValue?: DateRange;
  onChange?: (range: DateRange) => void;
  /** 确定 (action footer). */
  onConfirm?: (range: DateRange) => void;
}

export type DatePickerProps = DatePickerSingleProps | DatePickerRangeProps;

export interface DateRangePickerProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'onChange' | 'placeholder' | 'children'> {
  /** Controlled value. `null` = nothing chosen. */
  value?: [Date, Date] | null;
  defaultValue?: [Date, Date] | null;
  /** Fired by 确定 in the panel, by 清除, and by the clear chip. */
  onChange?: (range: [Date, Date] | null) => void;
  /** Text of the empty trigger. Default `'选择日期'`. */
  placeholder?: ReactNode;
  /** Date text. Default `YYYY-MM-DD`. */
  format?: (date: Date) => string;
  /** Clear chip on hover while there is a value. Default `true`. */
  allowClear?: boolean;
  disabled?: boolean;
  /** Controlled open state of the calendar. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Override "today" in the calendar. */
  today?: Date;
}
