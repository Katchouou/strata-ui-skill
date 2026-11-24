import type { ChangeEvent, InputHTMLAttributes } from 'react';

/** Figma Search "Type": Outline (border on hover / focus) / Fill (never a border; icon + text brighten on hover). */
export type SearchVariant = 'outline' | 'fill';

export interface SearchProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'value' | 'defaultValue' | 'onChange'> {
  /** Default `'outline'`. */
  variant?: SearchVariant;
  /** Controlled value. */
  value?: string;
  /** Uncontrolled initial value. */
  defaultValue?: string;
  /** Fired on typing and on clear (clear sends an event whose target value is ''). */
  onChange?: (e: ChangeEvent<HTMLInputElement>) => void;
  /** Fired on Enter with the current text. */
  onSearch?: (value: string) => void;
  /** Fired after the clear button empties the box. */
  onClear?: () => void;
  /** Default `'搜索任务 ID、名称或创建人'`. */
  placeholder?: string;
  /** Class on the outer box (255×32). Use `style={{ width }}` to change the width. */
  className?: string;
}
