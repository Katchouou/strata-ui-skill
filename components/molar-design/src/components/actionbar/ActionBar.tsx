import { forwardRef } from 'react';
import { CloseIcon } from '../../icons';
import { cx } from '../../utils/cx';
import { Button } from '../button';
import type { ActionBarProps } from './interface';
import './actionbar.css';

/** Bulk-action bar shown while table rows are selected (Figma Action bar 2125:1016). */
export const ActionBar = forwardRef<HTMLDivElement, ActionBarProps>(function ActionBar(
  { count, countText, actions = [], onClose, className, ...rest },
  ref,
) {
  return (
    <div ref={ref} role="toolbar" className={cx('m-actionbar', className)} {...rest}>
      <span className="m-actionbar__count">{countText ?? `${count} 条已选`}</span>
      {actions.map((a) => (
        <Button key={a.key} variant="outline" size="small" disabled={a.disabled} onClick={a.onClick}>
          {a.label}
        </Button>
      ))}
      {onClose && (
        <button type="button" className="m-actionbar__close" aria-label="取消选择" onClick={onClose}>
          <CloseIcon />
        </button>
      )}
    </div>
  );
});
