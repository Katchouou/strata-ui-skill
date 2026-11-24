import { useId } from 'react';
import { CircleIcon } from '../../icons';
import { cx } from '../../utils/cx';
import { FieldContext } from './context';
import type { FieldProps } from './interface';
import './field.css';

export function Field({
  label,
  required = false,
  tooltip = false,
  error,
  description,
  layout = 'vertical',
  type = 'regular',
  htmlFor,
  className,
  children,
  ...rest
}: FieldProps) {
  const autoId = useId();
  const controlId = htmlFor ?? autoId;
  const invalid = error != null && error !== false && error !== '';

  const labelNode = label != null && (
    <label className="m-field__label" htmlFor={controlId}>
      {label}
      {required && <span className="m-field__req">*</span>}
      {tooltip && (
        <span className="m-field__info" title={typeof tooltip === 'string' ? tooltip : undefined}>
          <CircleIcon />
        </span>
      )}
    </label>
  );

  const messages = (
    <>
      {invalid && <span className="m-field__error">{error}</span>}
      {description != null && <span className="m-field__caption">{description}</span>}
    </>
  );

  return (
    <FieldContext.Provider value={{ type, controlId }}>
      <div
        className={cx('m-field', layout === 'horizontal' && 'm-field--h', type === 'login' && 'm-field--login', className)}
        {...rest}
      >
        {labelNode}
        {layout === 'horizontal' ? (
          <div className="m-field__main">
            {children}
            {messages}
          </div>
        ) : (
          <>
            {children}
            {messages}
          </>
        )}
      </div>
    </FieldContext.Provider>
  );
}
