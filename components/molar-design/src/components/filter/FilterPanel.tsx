import { forwardRef, useState, type ReactNode } from 'react';
import { FilterCaretIcon, MinusIcon } from '../../icons';
import { cx } from '../../utils/cx';
import { Button } from '../button';
import { Dropdown, type SelectOption } from '../dropdown';
import type { FilterCondition, FilterPanelProps } from './interface';
import './filter.css';

const EMPTY_ROW: FilterCondition = { field: null, value: null };

interface CellProps {
  options: SelectOption[];
  value: string | number | null;
  placeholder: ReactNode;
  onChange: (value: string | number) => void;
  disabled?: boolean;
}

/**
 * One `.m-fg__select` box: opens a dark Regular single-select menu (Figma 3143:6997) as wide as itself,
 * so the menu stands apart from the #242628 panel. Disabled (and never opens) when it has no options.
 */
function ConditionSelect({ options, value, placeholder, onChange, disabled: disabledProp }: CellProps) {
  const [open, setOpen] = useState(false);
  const current = options.find((o) => o.value === value);
  const disabled = disabledProp || options.length === 0;
  return (
    <Dropdown
      open={open && !disabled}
      onOpenChange={setOpen}
      matchWidth
      disabled={disabled}
      menu={{
        items: options.map((o) => ({ key: o.value, label: o.label, searchText: o.searchText, disabled: o.disabled })),
        mode: 'single',
        selectedKeys: value == null ? [] : [value],
        onItemClick: (key) => onChange(key as string | number),
        maxHeight: 240,
        dark: true,
      }}
    >
      <button
        type="button"
        disabled={disabled}
        className={cx('m-fg__select', open && !disabled && 'is-open', disabled && 'is-disabled')}
      >
        {current ? <span className="m-fg__value">{current.label}</span> : <span className="m-fg__ph">{placeholder}</span>}
        <span className="m-fg__caret">
          <FilterCaretIcon />
        </span>
      </button>
    </Dropdown>
  );
}

/** Filter Group panel (Figma 2102:8609), 394 wide: rows of "field + value", add row, 清除 / 应用筛选. */
export const FilterPanel = forwardRef<HTMLDivElement, FilterPanelProps>(function FilterPanel(
  {
    fields,
    values,
    conditions,
    defaultConditions = [EMPTY_ROW],
    onConditionsChange,
    onApply,
    onClear,
    title = '筛选条目',
    hint = '支持多项条件',
    fieldPlaceholder = '请输入',
    valuePlaceholder = '请输入',
    addText = '添加筛选条件',
    clearText = '清除',
    applyText = '应用筛选',
    className,
    ...rest
  },
  ref,
) {
  const isControlled = conditions !== undefined;
  const [innerRows, setInnerRows] = useState<FilterCondition[]>(defaultConditions);
  const rows = isControlled ? conditions : innerRows;

  const update = (next: FilterCondition[]) => {
    if (!isControlled) setInnerRows(next);
    onConditionsChange?.(next);
  };
  const setRow = (index: number, patch: Partial<FilterCondition>) =>
    update(rows.map((r, i) => (i === index ? { ...r, ...patch } : r)));
  const valueOptions = (field: string | number | null) => (typeof values === 'function' ? values(field) : values);

  return (
    <div ref={ref} className={cx('m-fg', className)} {...rest}>
      <div className="m-fg__head">
        <span className="m-fg__title">{title}</span>
        <span className="m-fg__hint">{hint}</span>
      </div>
      <div className="m-fg__body">
        {rows.map((row, i) => (
          <div key={i} className="m-fg__row">
            <ConditionSelect
              options={fields}
              value={row.field}
              placeholder={fieldPlaceholder}
              // a new field invalidates the old value
              onChange={(field) => setRow(i, field === row.field ? {} : { field, value: null })}
            />
            <ConditionSelect
              options={row.field == null ? [] : valueOptions(row.field)}
              value={row.value}
              placeholder={valuePlaceholder}
              onChange={(value) => setRow(i, { value })}
              // the value box waits for a field
              disabled={row.field == null}
            />
            <button
              type="button"
              className="m-fg__minus"
              aria-label="删除条件"
              onClick={() => update(rows.filter((_, j) => j !== i))}
            >
              <MinusIcon />
            </button>
          </div>
        ))}
        <button type="button" className="m-fg__add" onClick={() => update([...rows, EMPTY_ROW])}>
          <span className="m-fg__addic">+</span>
          {addText}
        </button>
      </div>
      <div className="m-fg__foot">
        <Button
          variant="secondary"
          size="small"
          onClick={() => {
            update([EMPTY_ROW]);
            onClear?.();
          }}
        >
          {clearText}
        </Button>
        <Button
          variant="primary"
          size="small"
          onClick={() => onApply?.(rows.filter((r) => r.field != null && r.value != null))}
        >
          {applyText}
        </Button>
      </div>
    </div>
  );
});
