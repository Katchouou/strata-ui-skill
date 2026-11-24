import type { HTMLAttributes, ReactNode } from 'react';

/** One top tab (Figma Global Tab). */
export interface HeaderItem {
  key: string;
  label: ReactNode;
  /** Figma state "Disable": #F2F2F2@60%, not clickable. */
  disabled?: boolean;
}

export interface HeaderProps extends Omit<HTMLAttributes<HTMLElement>, 'onChange'> {
  /** Left logo. Default: the Molar mark + wordmark. */
  logo?: ReactNode;
  /** Top tabs after the logo. Omit for a header without tabs (the divider is hidden too). */
  items?: HeaderItem[];
  /** Controlled active tab key. */
  activeKey?: string;
  /** Uncontrolled initial key. Defaults to the first enabled item. */
  defaultActiveKey?: string;
  onChange?: (key: string) => void;
  /** Right side, e.g. `IconButton variant="default"` buttons and an `Avatar`. Gap 8. */
  extra?: ReactNode;
}

export interface AvatarProps extends HTMLAttributes<HTMLElement> {
  /** Image URL. Without it a #2D3036 circle is shown. */
  src?: string;
  /** Alt text for the image. Default `''`. */
  alt?: string;
  /** Content of the empty circle (e.g. initials) when there is no `src`. */
  children?: ReactNode;
}
