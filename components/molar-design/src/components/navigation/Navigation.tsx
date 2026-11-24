import { useState } from 'react';
import { NavCollapseIcon } from '../../icons';
import { cx } from '../../utils/cx';
import { Tooltip } from '../tooltip';
import type { NavigationProps } from './interface';
import './navigation.css';

/**
 * Left sidebar navigation (Figma "Left-Nav items"): 162 wide expanded, 64 wide collapsed.
 * The selected item switches directly (no sliding bar).
 */
export function Navigation({
  items,
  activeKey,
  defaultActiveKey,
  onChange,
  collapsed,
  defaultCollapsed = false,
  onCollapsedChange,
  className,
  ...rest
}: NavigationProps) {
  const isControlled = activeKey !== undefined;
  const [innerKey, setInnerKey] = useState(defaultActiveKey ?? items[0]?.key);
  const current = isControlled ? activeKey : innerKey;

  const collapseControlled = collapsed !== undefined;
  const [innerCollapsed, setInnerCollapsed] = useState(defaultCollapsed);
  const isCollapsed = collapseControlled ? collapsed : innerCollapsed;

  const toggle = () => {
    if (!collapseControlled) setInnerCollapsed(!isCollapsed);
    onCollapsedChange?.(!isCollapsed);
  };

  return (
    <aside className={cx('m-sidebar', isCollapsed && 'm-sidebar--collapsed', className)} {...rest}>
      <nav className="m-nav">
        {items.map((item) => {
          const active = item.key === current;
          const button = (
            <button
              key={item.key}
              type="button"
              aria-current={active ? 'page' : undefined}
              aria-label={isCollapsed && typeof item.label === 'string' ? item.label : undefined}
              className={cx('m-nav__item', active && 'is-active')}
              onClick={() => {
                if (active) return;
                if (!isControlled) setInnerKey(item.key);
                onChange?.(item.key);
              }}
            >
              <span className="m-nav__icon">{item.icon}</span>
              {!isCollapsed && item.label}
            </button>
          );
          return isCollapsed ? (
            <Tooltip key={item.key} content={item.label} placement="right" align="center" fit>
              {button}
            </Tooltip>
          ) : (
            button
          );
        })}
      </nav>
      <button
        type="button"
        className="m-nav__collapse"
        aria-label={isCollapsed ? '展开导航' : '收起导航'}
        aria-expanded={!isCollapsed}
        onClick={toggle}
      >
        <span className="m-nav__collapse-ic">
          <NavCollapseIcon />
        </span>
      </button>
    </aside>
  );
}
