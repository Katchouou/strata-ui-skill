import type { ButtonHTMLAttributes, ReactNode } from 'react';

/**
 * Visual style. Names follow the Figma "Style" property of the Button
 * component set (node 2002:2669):
 *   primary   → Primary
 *   secondary → Secondary
 *   outline   → Outline
 *   subtle    → Subtle Grey
 *   ghost     → Transparency
 *   iconFill  → Icon fill
 *   brandText → blue text button (component 2102:7617, e.g. 添加团队 / 新建任务)
 */
export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'subtle'
  | 'ghost'
  | 'iconFill'
  | 'brandText';

/**
 * Height. Figma "Size": Large 32 · Medium 28 · Small 24 · MediumMedium 16.
 * `mini` (16px) is only meant for icon-only buttons.
 */
export type ButtonSize = 'large' | 'medium' | 'small' | 'mini';

export interface ButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'> {
  /** Visual style. Default `'secondary'`. */
  variant?: ButtonVariant;
  /** Height. Default `'large'` (32px). */
  size?: ButtonSize;
  /** Leading icon (Figma boolean "Icon"). Rendered in a 16×16 slot. */
  icon?: ReactNode;
  /** Square icon-only button; width equals height (Figma Type "Icon only"). */
  iconOnly?: boolean;
  /** Trailing down chevron (Figma boolean "Chevron"). */
  chevron?: boolean;
  /** Disabled: whole button at opacity 0.4, onClick not fired. */
  disabled?: boolean;
  /** Native button type. Default `'button'`. */
  htmlType?: 'button' | 'submit' | 'reset';
  /** Button label. Omit for icon-only buttons. */
  children?: ReactNode;
}
