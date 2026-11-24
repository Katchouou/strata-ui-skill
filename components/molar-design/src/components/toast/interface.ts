import type { HTMLAttributes, ReactNode } from 'react';

/**
 * Figma Toast "Status" (node 2145:24294).
 * `info` is the Figma "Rest" status.
 */
export type ToastStatus = 'success' | 'info' | 'error' | 'loading' | 'warning';

export interface ToastProps extends HTMLAttributes<HTMLDivElement> {
  /** Status icon and its color. Default `'info'`. */
  status?: ToastStatus;
  /** Show the leading status icon (Figma boolean "Icon before"). Default `true`. */
  showIcon?: boolean;
  /** Show the trailing ✕ (Figma boolean "Icon after"). Default `true`. */
  closable?: boolean;
  /** Called when ✕ is clicked. */
  onClose?: () => void;
  /** Message text. Single line. */
  children?: ReactNode;
}

export interface ToastOptions {
  /** Auto-dismiss after this many ms. `0` keeps it until closed. Default 3000; `loading` defaults to 0. */
  duration?: number;
  /** Show ✕. Default `true`. */
  closable?: boolean;
  /** Reuse an id to replace an existing toast in place, e.g. turn a loading toast into success. */
  id?: string;
}

export type ToastFn = (content: ReactNode, options?: ToastOptions) => string;

export interface ToastApi {
  success: ToastFn;
  info: ToastFn;
  error: ToastFn;
  warning: ToastFn;
  loading: ToastFn;
  /** Close one toast by the id returned from `toast.xxx()`. */
  close: (id: string) => void;
  /** Close every toast. */
  closeAll: () => void;
}
