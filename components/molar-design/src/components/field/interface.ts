import type { HTMLAttributes, ReactNode } from 'react';

/** Figma Form "Type": Regular (label #AAAAAA, Outline input) / Log in (label #F2F2F2, Fill input). */
export type FieldType = 'regular' | 'login';

/** Figma Form "Layout": label above / label on the left (96px column). */
export type FieldLayout = 'vertical' | 'horizontal';

export interface FieldProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Label text. */
  label?: ReactNode;
  /** Red asterisk after the label (Figma boolean "Require"). */
  required?: boolean;
  /**
   * Info icon after the label (Figma boolean "Extra Info").
   * `true` shows the icon; a string also becomes its hover title.
   */
  tooltip?: boolean | string;
  /** Red message under the control (Figma boolean "Error Message"). Does not change the control's own style. */
  error?: ReactNode;
  /** Gray helper text under the control (Figma boolean "Description"). */
  description?: ReactNode;
  /** Default `'vertical'`. */
  layout?: FieldLayout;
  /** Default `'regular'`. `'login'` makes a child Input render as Fill. */
  type?: FieldType;
  /** id of the control the label points to. Generated automatically when omitted. */
  htmlFor?: string;
  /** The form control: Input, Checkbox, Toggle, … */
  children?: ReactNode;
}
