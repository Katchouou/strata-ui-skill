import { useState } from 'react';
import { cx } from '../../utils/cx';
import { useSlideIndicator } from '../../utils/useSlideIndicator';
import type { TabsProps } from './interface';
import './tabs.css';

/**
 * Underline tabs (Figma Tab Type "Outline", node 2102:8488).
 * The Fill (pill) type of the same Figma set is the Switcher component.
 */
export function Tabs({ items, activeKey, defaultActiveKey, onChange, animated = true, className, ...rest }: TabsProps) {
  const isControlled = activeKey !== undefined;
  const firstEnabled = items.find((t) => !t.disabled)?.key;
  const [innerKey, setInnerKey] = useState(defaultActiveKey ?? firstEnabled);
  const current = isControlled ? activeKey : innerKey;
  const activeIndex = items.findIndex((t) => t.key === current);

  const { containerRef, setItemRef, indicatorStyle } = useSlideIndicator(activeIndex, 'underline', [items.length]);

  return (
    <div ref={containerRef} role="tablist" className={cx('m-tabs', animated && 'm-tabs--slide', className)} {...rest}>
      {animated && <span className="m-tabs__ind" style={indicatorStyle} />}
      {items.map((t, i) => (
        <button
          key={t.key}
          ref={setItemRef(i)}
          type="button"
          role="tab"
          aria-selected={i === activeIndex}
          aria-disabled={t.disabled || undefined}
          className={cx('m-tab', i === activeIndex && 'is-active', t.disabled && 'is-disabled')}
          onClick={() => {
            if (t.disabled || t.key === current) return;
            if (!isControlled) setInnerKey(t.key);
            onChange?.(t.key);
          }}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}
