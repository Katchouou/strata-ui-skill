import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { cx } from '../../utils/cx';
import { useFieldContext } from '../field/context';
import type { CheckboxProps, RadioProps } from './interface';
import './checkbox.css';

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { indeterminate = false, disabled = false, className, style, children, id, ...rest },
  ref,
) {
  const field = useFieldContext();
  const inputRef = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => inputRef.current as HTMLInputElement);

  // Keep the native indeterminate flag in sync for assistive tech.
  useEffect(() => {
    if (inputRef.current) inputRef.current.indeterminate = indeterminate;
  }, [indeterminate]);

  return (
    <label
      className={cx('m-checkbox', indeterminate && 'm-checkbox--indeterminate', disabled && 'is-disabled', className)}
      style={style}
    >
      <input ref={inputRef} type="checkbox" id={id ?? field?.controlId} disabled={disabled} {...rest} />
      <span className="m-checkbox__box" />
      {children}
    </label>
  );
});

export const Radio = forwardRef<HTMLInputElement, RadioProps>(function Radio(
  { disabled = false, className, style, children, ...rest },
  ref,
) {
  return (
    <label className={cx('m-checkbox', 'm-checkbox--circular', disabled && 'is-disabled', className)} style={style}>
      <input ref={ref} type="radio" disabled={disabled} {...rest} />
      <span className="m-checkbox__box" />
      {children}
    </label>
  );
});
