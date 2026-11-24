import type { HTMLAttributes, ReactNode } from 'react';

export interface TabItem {
  key: string;
  label: ReactNode;
  disabled?: boolean;
}

export interface TabsProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  items: TabItem[];
  /** Controlled active key. */
  activeKey?: string;
  /** Uncontrolled initial key. Defaults to the first enabled item. */
  defaultActiveKey?: string;
  onChange?: (key: string) => void;
  /** Sliding underline between tabs. Default `true`. */
  animated?: boolean;
}
