import { useState } from 'react';
import { cx } from '../../utils/cx';
import { useSlideIndicator } from '../../utils/useSlideIndicator';
import type { SwitcherOption, SwitcherProps } from './interface';
import './switcher.css';

const normalize = (o: string | SwitcherOption): SwitcherOption => (typeof o === 'string' ? { value: o, label: o } : o);

export function Switcher({
  options,
  value,
  defaultValue,
  onChange,
  animated = true,
  className,
  ...rest
}: SwitcherProps) {
  const items = options.map(normalize);
  const isControlled = value !== undefined;
  const [innerValue, setInnerValue] = useState(defaultValue ?? items[0]?.value);
  const current = isControlled ? value : innerValue;
  const activeIndex = items.findIndex((o) => o.value === current);
  const iconOnly = items.length > 0 && items.every((o) => o.icon != null && o.label == null);

  const { containerRef, setItemRef, indicatorStyle } = useSlideIndicator(activeIndex, 'fill', [items.length, iconOnly]);

  const select = (o: SwitcherOption) => {
    if (o.disabled || o.value === current) return;
    if (!isControlled) setInnerValue(o.value);
    onChange?.(o.value);
  };

  return (
    <div
      ref={containerRef}
      role="radiogroup"
      className={cx('m-switcher', animated && 'm-switcher--slide', iconOnly && 'm-switcher--icon', className)}
      {...rest}
    >
      {animated && <span className="m-switcher__ind" style={indicatorStyle} />}
      {items.map((o, i) => (
        <button
          key={o.value}
          ref={setItemRef(i)}
          type="button"
          role="radio"
          aria-checked={i === activeIndex}
          aria-label={o.ariaLabel}
          disabled={o.disabled}
          className={cx('m-switcher__item', i === activeIndex && 'is-active')}
          onClick={() => select(o)}
        >
          {o.icon}
          {o.label}
        </button>
      ))}
    </div>
  );
}
