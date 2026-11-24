import type { ButtonHTMLAttributes, ReactNode } from 'react';

/**
 * `subtle`  → `.m-iconbtn` (table 操作 column, toolbars): #AAAAAA, hover grey fill + #F2F2F2.
 * `default` → `.m-iconbtn--default` (header right icons): same look, plus a .12s hover transition.
 */
export type IconButtonVariant = 'subtle' | 'default';

export interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type' | 'children'> {
  /** 16×16 icon, e.g. `<MoreIcon />`. */
  icon: ReactNode;
  /** Default `'subtle'`. */
  variant?: IconButtonVariant;
  /** Required for screen readers: the button has no visible text. */
  'aria-label': string;
  /** Native button type. Default `'button'`. */
  htmlType?: 'button' | 'submit' | 'reset';
}
