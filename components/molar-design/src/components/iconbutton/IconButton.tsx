import { forwardRef } from 'react';
import { cx } from '../../utils/cx';
import type { IconButtonProps } from './interface';
import './iconbutton.css';

/** 24×24 icon-only button with a 16×16 icon (table 操作 column, header, toolbars). */
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { icon, variant = 'subtle', htmlType = 'button', className, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={htmlType}
      className={cx('m-iconbtn', variant === 'default' && 'm-iconbtn--default', className)}
      {...rest}
    >
      <span className="m-ic">{icon}</span>
    </button>
  );
});
