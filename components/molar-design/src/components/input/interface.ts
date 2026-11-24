import type { ChangeEvent, InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from 'react';

/** Figma Input "Type": Outline (#101112 + border) / Fill (#242628, no border). */
export type InputVariant = 'outline' | 'fill';

/** Figma Input "Size": Large h32 · 14px text / Small h24 · 12px text. */
export type InputSize = 'large' | 'small';

export interface InputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'prefix' | 'value' | 'defaultValue' | 'onChange'> {
  /** Default `'outline'`, or `'fill'` when inside `<Field type="login">`. */
  variant?: InputVariant;
  /** Default `'large'`. */
  size?: InputSize;
  /** `'error'` = red border (Outline) / red text (Fill). Field's `error` prop does NOT set this — set it yourself. */
  status?: 'default' | 'error';
  /** Leading icon, 14×14 (Figma boolean "Icon before"). */
  prefix?: ReactNode;
  /** Trailing icon, 14×14 (Figma boolean "Icon after"), e.g. a dropdown chevron. */
  suffix?: ReactNode;
  /** Show the round clear button while there is a value; it replaces `suffix` and empties the field. */
  allowClear?: boolean;
  /** Controlled value. */
  value?: string;
  /** Uncontrolled initial value. */
  defaultValue?: string;
  /** Fired on typing and on clear (clear sends an event whose target value is ''). */
  onChange?: (e: ChangeEvent<HTMLInputElement>) => void;
  /** Fired after the clear button empties the field. */
  onClear?: () => void;
  /** Class on the outer wrapper (the visible box). */
  className?: string;
}

/** Multi-line input. Outline style only (same as the Input page's Textarea sample). */
export type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement>;
