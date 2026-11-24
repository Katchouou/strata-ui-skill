import { forwardRef } from 'react';
import { CircleIcon, FilterCaretIcon, FunnelIcon } from '../../icons';
import { cx } from '../../utils/cx';
import type { FilterGroupProps, FilterProps } from './interface';
import './filter.css';

/** Filter trigger (Figma 2081:7611). Put it inside a `<Dropdown>` to open a list or a FilterPanel. */
export const Filter = forwardRef<HTMLButtonElement, FilterProps>(function Filter(
  {
    type = 'default',
    label,
    icon,
    count,
    active,
    selected = false,
    disabled = false,
    htmlType = 'button',
    className,
    ...rest
  },
  ref,
) {
  const isMulti = type === 'multi';
  // <Dropdown> passes aria-expanded to its trigger: show Active while the panel is open
  const expanded = rest['aria-expanded'];
  const isActive = active ?? (expanded === true || expanded === 'true');

  return (
    <button
      ref={ref}
      type={htmlType}
      disabled={disabled}
      className={cx(
        'm-filter',
        isMulti ? 'm-filter--multi' : 'm-filter--default',
        isActive && 'is-active',
        selected && 'is-selected',
        disabled && 'is-disabled',
        className,
      )}
      {...rest}
    >
      {icon !== null && <span className="m-filter__icon">{icon ?? (isMulti ? <FunnelIcon /> : <CircleIcon />)}</span>}
      <span className="m-filter__label">{label ?? (isMulti ? '筛选' : '选择')}</span>
      {isMulti
        ? count != null && <span className="m-filter__count">{count}</span>
        : (
          <span className="m-filter__caret">
            <FilterCaretIcon />
          </span>
        )}
    </button>
  );
});

/** Toolbar row of filters and a search box, gap 12. */
export const FilterGroup = forwardRef<HTMLDivElement, FilterGroupProps>(function FilterGroup(
  { className, ...rest },
  ref,
) {
  return <div ref={ref} className={cx('m-filter-group', className)} {...rest} />;
});
