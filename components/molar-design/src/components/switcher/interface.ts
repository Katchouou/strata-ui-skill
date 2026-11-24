import type { HTMLAttributes, ReactNode } from 'react';

export interface SwitcherOption {
  value: string;
  /** Text (Figma Switcher Type "Text"). Omit when using `icon`. */
  label?: ReactNode;
  /** Icon (Figma Switcher Type "Icon", 28×20 item). */
  icon?: ReactNode;
  disabled?: boolean;
  /** Accessible name, needed for icon-only options. */
  ariaLabel?: string;
}

export interface SwitcherProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  /** Plain strings are shorthand for `{ value: s, label: s }`. */
  options: Array<string | SwitcherOption>;
  /** Controlled selected value. */
  value?: string;
  /** Uncontrolled initial value. Defaults to the first option. */
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Sliding background between options. Default `true`. */
  animated?: boolean;
}
