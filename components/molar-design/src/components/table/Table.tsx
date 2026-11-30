import { forwardRef, useMemo, useState, type ForwardedRef, type Key, type MouseEvent, type ReactElement, type ReactNode } from 'react';
import { SortAscIcon, SortDescIcon, SortIcon, TableFilterIcon } from '../../icons';
import { Dropdown } from '../dropdown';
import { cx } from '../../utils/cx';
import type { SortOrder, TableColumn, TableColumnType, TableProps, TableSort } from './interface';
import './table.css';

const CELL_CLASS: Record<TableColumnType, string | undefined> = {
  text: undefined,
  number: 'm-cell-num',
  actions: 'm-cell-actions',
};

// 无 → 升序 → 降序 → 无 (same cycle as the reference page)
const NEXT_ORDER: Record<'none' | 'asc' | 'desc', SortOrder> = { none: 'asc', asc: 'desc', desc: null };

function TableInner<T>(
  {
    columns,
    dataSource,
    emptyText,
    rowKey,
    sort,
    defaultSort = null,
    onSortChange,
    filteredKeys,
    defaultFilteredKeys = [],
    onFilterClick,
    selectedRowKeys,
    onRowClick,
    className,
    ...rest
  }: TableProps<T>,
  ref: ForwardedRef<HTMLDivElement>,
) {
  const sortControlled = sort !== undefined;
  const [innerSort, setInnerSort] = useState<TableSort | null>(defaultSort);
  const currentSort = sortControlled ? sort : innerSort;

  const filterControlled = filteredKeys !== undefined;
  const [innerFiltered, setInnerFiltered] = useState<string[]>(defaultFilteredKeys);
  const currentFiltered = filterControlled ? filteredKeys : innerFiltered;
  const [openFilterKey, setOpenFilterKey] = useState<string | null>(null);

  const getKey = (record: T): Key =>
    typeof rowKey === 'function' ? rowKey(record) : (record[rowKey] as unknown as Key);

  const rows = useMemo(() => {
    if (!currentSort) return dataSource;
    const col = columns.find((c) => c.key === currentSort.key);
    if (!col || typeof col.sorter !== 'function') return dataSource;
    const compare = col.sorter;
    const sorted = [...dataSource].sort(compare);
    return currentSort.order === 'desc' ? sorted.reverse() : sorted;
  }, [dataSource, columns, currentSort]);

  const handleSort = (key: string) => {
    const now = currentSort?.key === key ? currentSort.order : 'none';
    const order = NEXT_ORDER[now];
    if (!sortControlled) setInnerSort(order ? { key, order } : null);
    onSortChange?.(key, order);
  };

  const handleFilter = (key: string, e: MouseEvent<HTMLButtonElement>) => {
    if (!filterControlled) {
      setInnerFiltered((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
    }
    onFilterClick?.(key, e);
  };

  const renderHeader = (col: TableColumn<T>) => {
    const type = col.type ?? 'text';
    const style = col.width != null ? { width: col.width } : undefined;
    if (type === 'actions') {
      return (
        <th key={col.key} className={CELL_CLASS[type]} style={style}>
          {col.title}
        </th>
      );
    }
    const order = currentSort?.key === col.key ? currentSort.order : null;
    const filtered = currentFiltered.includes(col.key);
    const hasFilter = col.filterable || col.filterMenu != null;
    const filterTrigger = (
      <button
        type="button"
        className={cx('m-th-icon', filtered && 'is-active')}
        aria-label="筛选"
        aria-pressed={filtered}
        onClick={col.filterMenu ? undefined : (e) => handleFilter(col.key, e)}
      >
        <TableFilterIcon />
      </button>
    );
    return (
      <th key={col.key} className={CELL_CLASS[type]} style={style}>
        <span className="m-th__inner">
          <span className="m-th__label">{col.title}</span>
          {hasFilter && (col.filterMenu ? (
            <Dropdown
              open={openFilterKey === col.key}
              onOpenChange={(open) => setOpenFilterKey(open ? col.key : null)}
              align="end"
              menu={col.filterMenu}
            >
              {filterTrigger}
            </Dropdown>
          ) : filterTrigger)}
          {col.sorter && (
            <button
              type="button"
              className={cx('m-th-icon', order === 'asc' && 'is-asc', order === 'desc' && 'is-desc')}
              aria-label={order === 'asc' ? '升序' : order === 'desc' ? '降序' : '排序'}
              onClick={() => handleSort(col.key)}
            >
              {order === 'asc' ? <SortAscIcon /> : order === 'desc' ? <SortDescIcon /> : <SortIcon />}
            </button>
          )}
        </span>
      </th>
    );
  };

  const showEmpty = rows.length === 0 && emptyText !== false;
  return (
    <div ref={ref} className={cx('m-table-wrap', showEmpty && 'm-table-wrap--empty', className)} {...rest}>
      <table className="m-table">
        <thead>
          <tr>{columns.map(renderHeader)}</tr>
        </thead>
        <tbody>
          {rows.map((record, index) => {
            const key = getKey(record);
            return (
              <tr
                key={key}
                className={cx(selectedRowKeys?.includes(key) && 'is-selected')}
                onClick={onRowClick ? () => onRowClick(record, index) : undefined}
              >
                {columns.map((col) => (
                  <td key={col.key} className={CELL_CLASS[col.type ?? 'text']}>
                    {col.render
                      ? col.render(record, index)
                      : col.dataIndex != null
                        ? (record[col.dataIndex] as ReactNode)
                        : null}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
      {showEmpty && (
        <div className="m-table-empty">
          <img src={new URL('./empty-box.svg', import.meta.url).href} alt={emptyText ? '' : '暂无数据'} />
          {emptyText && <span>{emptyText}</span>}
        </div>
      )}
    </div>
  );
}

/** Table (Figma 2808:39568): 40px header + rows, sort / filter header icons, row hover and selection. */
export const Table = forwardRef(TableInner) as <T>(
  props: TableProps<T> & { ref?: ForwardedRef<HTMLDivElement> },
) => ReactElement;
