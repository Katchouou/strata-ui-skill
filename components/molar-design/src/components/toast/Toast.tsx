import { forwardRef, useEffect, useSyncExternalStore, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import {
  CheckCircleIcon,
  ClockCircleIcon,
  CloseCircleIcon,
  CloseIcon,
  InfoCircleIcon,
  WarningCircleIcon,
} from '../../icons';
import { cx } from '../../utils/cx';
import type { ToastApi, ToastOptions, ToastProps, ToastStatus } from './interface';
import './toast.css';

const STATUS_ICON: Record<ToastStatus, ReactNode> = {
  success: <CheckCircleIcon />,
  info: <InfoCircleIcon />,
  error: <CloseCircleIcon />,
  loading: <ClockCircleIcon />,
  warning: <WarningCircleIcon />,
};

/** One toast message. In pages, call `toast.success(...)` instead of rendering this directly. */
export const Toast = forwardRef<HTMLDivElement, ToastProps>(function Toast(
  { status = 'info', showIcon = true, closable = true, onClose, className, children, ...rest },
  ref,
) {
  return (
    <div
      ref={ref}
      role={status === 'error' ? 'alert' : 'status'}
      className={cx('m-toast', `m-toast--${status}`, className)}
      {...rest}
    >
      <div className="m-toast__main">
        {showIcon && <span className="m-toast__icon">{STATUS_ICON[status]}</span>}
        <span className="m-toast__text">{children}</span>
      </div>
      {closable && (
        <button type="button" className="m-toast__close" aria-label="关闭" onClick={onClose}>
          <CloseIcon />
        </button>
      )}
    </div>
  );
});

/* ---------- toast() API: a tiny module-level store read by <Toaster /> ---------- */

interface ToastItem {
  id: string;
  status: ToastStatus;
  content: ReactNode;
  closable: boolean;
  leaving: boolean;
}

const DEFAULT_DURATION = 3000;
const LEAVE_MS = 150; // matches the m-toast-out animation in toast.css

let items: ToastItem[] = [];
let seq = 0;
let toasterCount = 0;
const listeners = new Set<() => void>();
const timers = new Map<string, number>();

function emit(next: ToastItem[]) {
  items = next;
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const getSnapshot = () => items;

/** Called by <Toaster /> so toast() can warn when nothing is mounted to show it. */
function registerToaster() {
  toasterCount += 1;
  return () => {
    toasterCount -= 1;
  };
}

function clearTimer(id: string) {
  const t = timers.get(id);
  if (t !== undefined) {
    window.clearTimeout(t);
    timers.delete(id);
  }
}

function close(id: string) {
  if (!items.some((t) => t.id === id && !t.leaving)) return;
  clearTimer(id);
  emit(items.map((t) => (t.id === id ? { ...t, leaving: true } : t)));
  timers.set(
    id,
    window.setTimeout(() => {
      timers.delete(id);
      emit(items.filter((t) => t.id !== id));
    }, LEAVE_MS),
  );
}

function show(status: ToastStatus, content: ReactNode, options: ToastOptions = {}) {
  // Checked on the next tick: a page may call toast() in an effect before <Toaster />'s own effect has run.
  window.setTimeout(() => {
    if (toasterCount === 0) console.warn('[@molar/design-system] toast() was called but no <Toaster /> is mounted. Render <Toaster /> once at the app root.');
  }, 0);
  const id = options.id ?? `m-toast-${++seq}`;
  const item: ToastItem = { id, status, content, closable: options.closable ?? true, leaving: false };
  clearTimer(id);
  emit(items.some((t) => t.id === id) ? items.map((t) => (t.id === id ? item : t)) : [...items, item]);

  const duration = options.duration ?? (status === 'loading' ? 0 : DEFAULT_DURATION);
  if (duration > 0) timers.set(id, window.setTimeout(() => close(id), duration));
  return id;
}

export const toast: ToastApi = {
  success: (c, o) => show('success', c, o),
  info: (c, o) => show('info', c, o),
  error: (c, o) => show('error', c, o),
  warning: (c, o) => show('warning', c, o),
  loading: (c, o) => show('loading', c, o),
  close,
  closeAll: () => items.forEach((t) => close(t.id)),
};

/**
 * Renders the toasts created by `toast.xxx()`. Mount it once at the app root.
 * Toasts stack at the top center of the viewport.
 */
export function Toaster() {
  const items = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  useEffect(() => registerToaster(), []);

  if (items.length === 0 || typeof document === 'undefined') return null;
  return createPortal(
    <div className="m-toaster">
      {items.map((t) => (
        <Toast
          key={t.id}
          status={t.status}
          closable={t.closable}
          className={t.leaving ? 'is-leaving' : undefined}
          onClose={() => toast.close(t.id)}
        >
          {t.content}
        </Toast>
      ))}
    </div>,
    document.body,
  );
}
