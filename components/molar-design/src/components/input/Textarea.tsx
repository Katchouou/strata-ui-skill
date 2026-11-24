import { forwardRef } from 'react';
import { cx } from '../../utils/cx';
import { useFieldContext } from '../field/context';
import type { TextareaProps } from './interface';
import './input.css';

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { className, id, rows = 3, ...rest },
  ref,
) {
  const field = useFieldContext();
  return <textarea ref={ref} id={id ?? field?.controlId} rows={rows} className={cx('m-textarea', className)} {...rest} />;
});
