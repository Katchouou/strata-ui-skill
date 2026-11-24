import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type Key,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { CaretDownIcon, CheckIcon, PlusIcon } from '../../icons';
import { cx } from '../../utils/cx';
import { Checkbox } from '../checkbox';
import { Search } from '../search';
import type { MenuItem, MenuOptionItem, MenuProps } from './interface';
import './dropdown.css';

/** Internal: Dropdown asks the menu to take focus once it is on screen. */
export interface MenuInternalProps extends MenuProps {
  autoFocus?: boolean;
}

type Row =
  | { kind: 'option'; item: MenuOptionItem }
  | { kind: 'header'; key: Key; label: ReactNode; collapsed: boolean; collapsible: boolean }
  | { kind: 'divider'; key: Key }
  | { kind: 'action'; item: Extract<MenuItem, { type: 'action' }> };

const textOf = (item: MenuOptionItem) =>
  item.searchText ?? (typeof item.label === 'string' || typeof item.label === 'number' ? String(item.label) : '');

/** Dropdown menu panel (Figma Dropdown Items 2102:7633 + containers 2099:18794). Can be used on its own. */
export const Menu = forwardRef<HTMLDivElement, MenuInternalProps>(function Menu(
  {
    items,
    mode = 'none',
    selectedKeys,
    defaultSelectedKeys = [],
    onSelectionChange,
    onItemClick,
    search,
    searchPlaceholder = '搜索任务 ID、名称或创建人',
    emptyText = '无匹配结果',
    maxHeight,
    dark = false,
    autoFocus,
    className,
    style,
    onKeyDown,
    ...rest
  },
  ref,
) {
  const rootRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => rootRef.current as HTMLDivElement);

  const isControlled = selectedKeys !== undefined;
  const [innerKeys, setInnerKeys] = useState<Key[]>(defaultSelectedKeys);
  const keys = isControlled ? selectedKeys : innerKeys;

  const [query, setQuery] = useState('');
  const [collapsed, setCollapsed] = useState<Set<Key>>(
    () => new Set(items.filter((i) => i.type === 'group' && i.defaultCollapsed).map((i) => i.key as Key)),
  );
  const [active, setActive] = useState(-1);

  // flatten groups into visible rows; while searching, show matching options only (groups forced open)
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const match = (o: MenuOptionItem) => !q || textOf(o).toLowerCase().includes(q);
    const out: Row[] = [];
    items.forEach((it, i) => {
      if (it.type === 'divider') {
        if (!q) out.push({ kind: 'divider', key: it.key ?? `divider-${i}` });
      } else if (it.type === 'action') {
        out.push({ kind: 'action', item: it });
      } else if (it.type === 'group') {
        const kids = it.children.filter(match);
        if (q && kids.length === 0) return;
        const collapsible = it.collapsible !== false;
        const isCollapsed = !q && collapsible && collapsed.has(it.key);
        out.push({ kind: 'header', key: it.key, label: it.label, collapsed: isCollapsed, collapsible });
        if (!isCollapsed) kids.forEach((k) => out.push({ kind: 'option', item: k }));
      } else if (match(it)) {
        out.push({ kind: 'option', item: it });
      }
    });
    return out;
  }, [items, query, collapsed]);

  const hasOptions = rows.some((r) => r.kind === 'option');
  const focusable = rows
    .map((r, i) => (r.kind === 'option' && !r.item.disabled ? i : -1))
    .filter((i) => i >= 0);

  useEffect(() => setActive(-1), [query]);

  useEffect(() => {
    if (!autoFocus) return;
    // wait one frame: the floating panel is measured off-screen (hidden) on its first frame
    const id = requestAnimationFrame(() => (searchRef.current ?? rootRef.current)?.focus({ preventScroll: true }));
    return () => cancelAnimationFrame(id);
  }, [autoFocus]);

  const toggleGroup = (key: Key) =>
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  const choose = (item: MenuOptionItem) => {
    if (item.disabled) return;
    if (mode !== 'none') {
      const next =
        mode === 'single' ? [item.key] : keys.includes(item.key) ? keys.filter((k) => k !== item.key) : [...keys, item.key];
      if (!isControlled) setInnerKeys(next);
      onSelectionChange?.(next);
    }
    onItemClick?.(item.key, item);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented || focusable.length === 0) return;
    const pos = focusable.indexOf(active);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const step = e.key === 'ArrowDown' ? 1 : -1;
      const nextPos = pos < 0 ? (step > 0 ? 0 : focusable.length - 1) : (pos + step + focusable.length) % focusable.length;
      setActive(focusable[nextPos]);
    } else if (e.key === 'Enter' && active >= 0 && !e.nativeEvent.isComposing) {
      e.preventDefault();
      const row = rows[active];
      if (row?.kind === 'option') choose(row.item);
    }
  };

  // keep the keyboard-highlighted row in view
  useEffect(() => {
    if (active < 0) return;
    rootRef.current?.querySelector('[data-active="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const renderRow = (row: Row, index: number) => {
    if (row.kind === 'divider') return <div key={row.key} className="m-menu__divider" role="separator" />;
    if (row.kind === 'action') {
      const { item } = row;
      return (
        <button key={item.key} type="button" className="m-menu__btn" onClick={item.onClick}>
          {item.icon !== null && <span className="m-menu__icon">{item.icon ?? <PlusIcon />}</span>}
          {item.label}
        </button>
      );
    }
    if (row.kind === 'header') {
      return (
        <div
          key={`h-${row.key}`}
          className={cx('m-menu__header', row.collapsed && 'is-collapsed')}
          role={row.collapsible ? 'button' : 'presentation'}
          aria-expanded={row.collapsible ? !row.collapsed : undefined}
          onClick={row.collapsible ? () => toggleGroup(row.key) : undefined}
        >
          <span className="m-menu__grow">{row.label}</span>
          {row.collapsible && (
            <span className="m-menu__hcaret">
              <CaretDownIcon />
            </span>
          )}
        </div>
      );
    }
    const { item } = row;
    const selected = mode !== 'none' && keys.includes(item.key);
    return (
      <div
        key={item.key}
        className={cx(
          'm-menu__item',
          item.indent && 'm-menu__item--l2',
          mode === 'single' && selected && 'is-selected',
          index === active && 'is-hover',
          item.disabled && 'is-disabled',
        )}
        role={mode === 'none' ? 'menuitem' : 'option'}
        aria-selected={mode === 'none' ? undefined : selected}
        aria-disabled={item.disabled || undefined}
        data-active={index === active || undefined}
        onMouseEnter={() => !item.disabled && setActive(index)}
        onClick={() => choose(item)}
      >
        {mode === 'multiple' && (
          <Checkbox checked={selected} readOnly tabIndex={-1} style={{ pointerEvents: 'none' }} />
        )}
        {item.icon != null && <span className="m-menu__icon">{item.icon}</span>}
        <span className="m-menu__grow">{item.label}</span>
        {mode === 'single' && (
          <span className="m-menu__check">
            <CheckIcon />
          </span>
        )}
      </div>
    );
  };

  const body = (
    <>
      {rows.map(renderRow)}
      {query && !hasOptions && <div className="m-menu__empty">{emptyText}</div>}
    </>
  );
  const scrollStyle = maxHeight != null ? { maxHeight } : undefined;
  const searchVariant = search === true ? 'outline' : search || null;

  return (
    <div
      ref={rootRef}
      className={cx(
        'm-menu',
        'm-menu--panel',
        searchVariant && `m-menu--${searchVariant}`,
        !searchVariant && dark && 'm-menu--dark',
        !searchVariant && maxHeight != null && 'm-menu__scroll',
        className,
      )}
      style={!searchVariant ? { ...scrollStyle, ...style } : style}
      role={mode === 'none' ? 'menu' : 'listbox'}
      aria-multiselectable={mode === 'multiple' || undefined}
      tabIndex={-1}
      onKeyDown={handleKeyDown}
      {...rest}
    >
      {searchVariant ? (
        <>
          {/* the real Search component (Figma: the row is a Search instance): Outline / Fill states,
              clear button while typing */}
          <Search
            ref={searchRef}
            variant={searchVariant}
            className="m-menu__search"
            placeholder={searchPlaceholder}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className={cx('m-menu__list', maxHeight != null && 'm-menu__scroll')} style={scrollStyle}>
            {body}
          </div>
        </>
      ) : (
        body
      )}
    </div>
  );
});
