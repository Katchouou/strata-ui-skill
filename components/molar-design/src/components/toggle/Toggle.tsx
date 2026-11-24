import { forwardRef, useState } from 'react';
import { cx } from '../../utils/cx';
import { useFieldContext } from '../field/context';
import type { ToggleProps } from './interface';
import './toggle.css';

export const Toggle = forwardRef<HTMLInputElement, ToggleProps>(function Toggle(
  {
    checked,
    defaultChecked = false,
    onChange,
    disabled = false,
    label,
    labelPlacement = 'before',
    bordered = false,
    className,
    style,
    id,
    ...rest
  },
  ref,
) {
  const field = useFieldContext();
  const isControlled = checked !== undefined;
  const [innerChecked, setInnerChecked] = useState(defaultChecked);
  const on = isControlled ? checked : innerChecked;

  const hasLabel = label != null;
  const switchEl = (
    <label
      className={cx('m-toggle', disabled && 'is-disabled', !hasLabel && className)}
      style={hasLabel ? undefined : style}
    >
      <input
        ref={ref}
        type="checkbox"
        role="switch"
        id={id ?? field?.controlId}
        checked={on}
        disabled={disabled}
        onChange={(e) => {
          if (!isControlled) setInnerChecked(e.target.checked);
          onChange?.(e.target.checked);
        }}
        {...rest}
      />
      <span className="m-toggle__track">
        <span className="m-toggle__thumb" />
      </span>
    </label>
  );

  if (!hasLabel) return switchEl;

  return (
    <span className={cx(bordered ? 'm-toggle-box' : 'm-toggle-field', className)} style={style}>
      {labelPlacement === 'before' && label}
      {switchEl}
      {labelPlacement === 'after' && label}
    </span>
  );
});
