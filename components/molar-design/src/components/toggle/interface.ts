import type { InputHTMLAttributes, ReactNode } from 'react';

export interface ToggleProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size' | 'onChange' | 'checked' | 'defaultChecked'> {
  /** Controlled on/off. */
  checked?: boolean;
  /** Uncontrolled initial state. Default `false`. */
  defaultChecked?: boolean;
  /** Fired with the new state. */
  onChange?: (checked: boolean) => void;
  /** Whole control at opacity 0.5 (Figma Toggle "Disable"). */
  disabled?: boolean;
  /** Text next to the switch (Figma Toggle with Label). */
  label?: ReactNode;
  /** Label side. Default `'before'` (Figma Layout "Label before"). */
  labelPlacement?: 'before' | 'after';
  /** Wrap label + switch in the #242628 chip used beside titles (e.g. 预览). Needs `label`. */
  bordered?: boolean;
  /** Class on the outermost element. */
  className?: string;
}
