import type { InputHTMLAttributes, ReactNode } from 'react';

type NativeInput = Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'>;

export interface CheckboxProps extends NativeInput {
  /** Controlled checked state. */
  checked?: boolean;
  /** Uncontrolled initial state. */
  defaultChecked?: boolean;
  /** Half-checked (minus mark), e.g. a "select all" with some rows selected. */
  indeterminate?: boolean;
  /** Whole control at opacity 0.4, not clickable. */
  disabled?: boolean;
  /** Label text, #AAAAAA 12px, 6px after the box. */
  children?: ReactNode;
  /** Class on the outer <label>. */
  className?: string;
}

/** Radio = Figma Checkbox Style "Circular". Group radios with the same `name`. */
export interface RadioProps extends NativeInput {
  checked?: boolean;
  defaultChecked?: boolean;
  disabled?: boolean;
  children?: ReactNode;
  className?: string;
}
