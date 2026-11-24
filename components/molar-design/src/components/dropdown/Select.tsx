import { forwardRef, Fragment, useMemo, useState, type Key, type ReactNode } from 'react';
import { ChevronDownIcon } from '../../icons';
import { cx } from '../../utils/cx';
import { useOpenState } from '../../utils/floating';
import { Dropdown } from './Dropdown';
import type { MenuItem, SelectOption, SelectOptionGroup, SelectProps } from './interface';
import './dropdown.css';

const isGroup = (o: SelectOption | SelectOptionGroup): o is SelectOptionGroup => 'options' in o;

/** Select: an h32 input-like trigger that opens a single- or multi-select menu as wide as itself. */
export const Select = forwardRef<HTMLButtonElement, SelectProps>(function Select(props, ref) {
  const {
    options,
    placeholder = '请选择',
    disabled = false,
    search,
    searchPlaceholder,
    maxHeight = 320,
    dark,
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    multiple,
    value,
    defaultValue,
    onChange,
    className,
    ...rest
  } = props;

  const [open, setOpen] = useOpenState(openProp, defaultOpen, onOpenChange);

  const toKeys = (v: typeof value): Key[] => (v == null ? [] : Array.isArray(v) ? v : [v]);
  const isControlled = value !== undefined;
  const [innerKeys, setInnerKeys] = useState<Key[]>(() => toKeys(defaultValue));
  const keys = isControlled ? toKeys(value) : innerKeys;

  const flat = useMemo(() => options.flatMap((o) => (isGroup(o) ? o.options : [o])), [options]);
  const items = useMemo<MenuItem[]>(
    () =>
      options.map((o, i) =>
        isGroup(o)
          ? {
              type: 'group',
              key: `group-${i}`,
              label: o.label,
              children: o.options.map((c) => ({ key: c.value, label: c.label, searchText: c.searchText, disabled: c.disabled })),
            }
          : { key: o.value, label: o.label, searchText: o.searchText, disabled: o.disabled },
      ),
    [options],
  );

  const handleSelection = (next: Key[]) => {
    if (!isControlled) setInnerKeys(next);
    const picked = next.map((k) => flat.find((o) => o.value === k)).filter((o): o is SelectOption => !!o);
    if (props.multiple) props.onChange?.(picked.map((o) => o.value), picked);
    else if (picked[0]) props.onChange?.(picked[0].value, picked[0]);
  };

  const labels = keys.map((k) => flat.find((o) => o.value === k)?.label).filter((l) => l != null) as ReactNode[];

  return (
    <Dropdown
      open={open}
      onOpenChange={setOpen}
      matchWidth
      disabled={disabled}
      menu={{
        items,
        mode: multiple ? 'multiple' : 'single',
        selectedKeys: keys,
        onSelectionChange: handleSelection,
        search,
        searchPlaceholder,
        maxHeight,
        dark,
      }}
    >
      <button
        ref={ref}
        type="button"
        disabled={disabled}
        className={cx('m-select', open && 'is-open', disabled && 'is-disabled', className)}
        {...rest}
      >
        {labels.length > 0 ? (
          <span className="m-select__value">
            {labels.map((l, i) => (
              <Fragment key={i}>
                {i > 0 && '、'}
                {l}
              </Fragment>
            ))}
          </span>
        ) : (
          <span className="m-select__placeholder">{placeholder}</span>
        )}
        <span className="m-select__caret">
          <ChevronDownIcon />
        </span>
      </button>
    </Dropdown>
  );
});
