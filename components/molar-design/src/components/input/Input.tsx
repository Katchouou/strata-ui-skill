import { forwardRef, useImperativeHandle, useRef, useState, type ChangeEvent } from 'react';
import { ClearCircleIcon } from '../../icons';
import { cx } from '../../utils/cx';
import { useFieldContext } from '../field/context';
import type { InputProps } from './interface';
import './input.css';

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    variant,
    size = 'large',
    status = 'default',
    prefix,
    suffix,
    allowClear = false,
    value,
    defaultValue,
    onChange,
    onClear,
    disabled = false,
    className,
    style,
    id,
    ...rest
  },
  ref,
) {
  const field = useFieldContext();
  const inputRef = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => inputRef.current as HTMLInputElement);

  const isControlled = value !== undefined;
  const [innerValue, setInnerValue] = useState(defaultValue ?? '');
  const currentValue = isControlled ? value : innerValue;

  const resolvedVariant = variant ?? (field?.type === 'login' ? 'fill' : 'outline');
  const isError = status === 'error';

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (!isControlled) setInnerValue(e.target.value);
    onChange?.(e);
  };

  const handleClear = () => {
    const el = inputRef.current;
    if (!el) return;
    if (!isControlled) setInnerValue('');
    if (onChange) {
      // Same shape antd uses: an event whose target value is the cleared ''.
      const target = Object.create(el, { value: { value: '' } }) as HTMLInputElement;
      onChange({ target, currentTarget: target } as ChangeEvent<HTMLInputElement>);
    }
    onClear?.();
    el.focus();
  };

  return (
    <label
      className={cx(
        'm-input',
        resolvedVariant === 'fill' && 'm-input--fill',
        size === 'small' && 'm-input--sm',
        isError && 'is-error',
        disabled && 'is-disabled',
        allowClear && 'm-input--clearable',
        allowClear && currentValue !== '' && 'has-value',
        className,
      )}
      style={style}
    >
      {prefix != null && <span className="m-input__icon">{prefix}</span>}
      <input
        ref={inputRef}
        id={id ?? field?.controlId}
        className="m-input__value"
        disabled={disabled}
        aria-invalid={isError || undefined}
        value={currentValue}
        onChange={handleChange}
        {...rest}
      />
      {allowClear && (
        <button
          type="button"
          className="m-input__clear"
          aria-label="清除内容"
          tabIndex={-1}
          onMouseDown={(e) => e.preventDefault()}
          onClick={handleClear}
        >
          <ClearCircleIcon />
        </button>
      )}
      {suffix != null && <span className="m-input__icon m-input__icon--after">{suffix}</span>}
    </label>
  );
});
