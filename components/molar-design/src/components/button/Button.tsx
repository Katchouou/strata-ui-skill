import { forwardRef } from 'react';
import { ChevronDownIcon } from '../../icons';
import { cx } from '../../utils/cx';
import type { ButtonProps, ButtonSize, ButtonVariant } from './interface';
import './button.css';

// props → the class names of the replicated CSS (button.css). Do not rename.
const VARIANT_CLASS: Record<ButtonVariant, string> = {
  primary: 'm-btn--primary',
  secondary: 'm-btn--secondary',
  outline: 'm-btn--outline',
  subtle: 'm-btn--subtle',
  ghost: 'm-btn--ghost',
  iconFill: 'm-btn--iconfill',
  brandText: 'm-btn--brandtext',
};

const SIZE_CLASS: Record<ButtonSize, string | undefined> = {
  large: undefined, // 32px is the base .m-btn height
  medium: 'm-btn--md',
  small: 'm-btn--sm',
  mini: 'm-btn--mm',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'secondary',
    size = 'large',
    icon,
    iconOnly = false,
    chevron = false,
    disabled = false,
    htmlType = 'button',
    className,
    children,
    ...rest
  },
  ref,
) {
  return (
    <button
      ref={ref}
      type={htmlType}
      disabled={disabled}
      className={cx('m-btn', VARIANT_CLASS[variant], SIZE_CLASS[size], iconOnly && 'm-btn--icon', className)}
      {...rest}
    >
      {icon != null && <span className="m-btn__icon">{icon}</span>}
      {!iconOnly && children}
      {chevron && !iconOnly && (
        <span className="m-btn__chevron">
          <ChevronDownIcon />
        </span>
      )}
    </button>
  );
});
