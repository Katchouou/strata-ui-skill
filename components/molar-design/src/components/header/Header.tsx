import { useState } from 'react';
import { LogoMarkIcon, LogoWordIcon } from '../../icons';
import { cx } from '../../utils/cx';
import type { AvatarProps, HeaderProps } from './interface';
import './header.css';

const DEFAULT_LOGO = (
  <>
    <span className="m-logo-mark">
      <LogoMarkIcon />
    </span>
    <span className="m-logo-word">
      <LogoWordIcon />
    </span>
  </>
);

/**
 * Top navigation bar (Figma 2103:10080): logo · divider · top tabs on the left, actions on the right.
 * Tabs switch directly (no sliding bar).
 */
export function Header({
  logo = DEFAULT_LOGO,
  items,
  activeKey,
  defaultActiveKey,
  onChange,
  extra,
  className,
  ...rest
}: HeaderProps) {
  const isControlled = activeKey !== undefined;
  const firstEnabled = items?.find((t) => !t.disabled)?.key;
  const [innerKey, setInnerKey] = useState(defaultActiveKey ?? firstEnabled);
  const current = isControlled ? activeKey : innerKey;
  const hasTabs = items != null && items.length > 0;

  return (
    <header className={cx('m-topnav', className)} {...rest}>
      <div className="m-topnav__left">
        <div className="m-topnav__logo">{logo}</div>
        {hasTabs && (
          <>
            <span className="m-topnav__divider" />
            <nav className="m-toptabs" role="tablist">
              {items.map((t) => {
                const active = t.key === current;
                return (
                  <button
                    key={t.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-disabled={t.disabled || undefined}
                    className={cx('m-toptab', active && 'is-active', t.disabled && 'is-disabled')}
                    onClick={() => {
                      if (t.disabled || active) return;
                      if (!isControlled) setInnerKey(t.key);
                      onChange?.(t.key);
                    }}
                  >
                    {t.label}
                  </button>
                );
              })}
            </nav>
          </>
        )}
      </div>
      {extra != null && <div className="m-topnav__right">{extra}</div>}
    </header>
  );
}

/** 28×28 round avatar for the header's right side. */
export function Avatar({ src, alt = '', children, className, ...rest }: AvatarProps) {
  if (src) return <img src={src} alt={alt} className={cx('m-avatar', className)} {...rest} />;
  return (
    <span className={cx('m-avatar', className)} {...rest}>
      {children}
    </span>
  );
}
