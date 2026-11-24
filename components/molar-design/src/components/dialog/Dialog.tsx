import { forwardRef, useEffect, useId, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { CloseLinearIcon, StatusErrorIcon, StatusSuccessIcon, StatusWarningIcon } from '../../icons';
import { cx } from '../../utils/cx';
import { usePresence } from '../../utils/usePresence';
import { Button } from '../button';
import { DarkMenuContext } from '../dropdown/context';
import type { DialogProps, DialogStatus } from './interface';
import './dialog.css';

const STATUS_ICON: Record<DialogStatus, ReactNode> = {
  warning: <StatusWarningIcon />,
  error: <StatusErrorIcon />,
  success: <StatusSuccessIcon />,
};

const LEAVE_MS = 150; // matches the m-*-out animations in dialog.css
const FOCUSABLE = 'button:not([disabled]),[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

type DialogBoxProps = Omit<DialogProps, 'open' | 'closeOnEsc' | 'maskClosable'>;

/** The dialog card without portal or mask. Internal: rendered by Dialog and by the playground specimens. */
export const DialogBox = forwardRef<HTMLDivElement, DialogBoxProps>(function DialogBox(
  {
    onClose,
    title,
    titleSize = 'large',
    subtitle,
    status,
    size = 'small',
    showDividers = false,
    footer,
    okText = '确定',
    cancelText = '取消',
    onOk,
    className,
    children,
    ...rest
  },
  ref,
) {
  const titleId = useId();
  const footerContent =
    footer === undefined ? (
      <>
        <Button variant="secondary" onClick={onClose}>
          {cancelText}
        </Button>
        <Button variant="primary" onClick={onOk}>
          {okText}
        </Button>
      </>
    ) : (
      footer
    );

  // dropdowns opened from inside the dialog default to dark Regular (#0B0D0E), apart from the #242628 card
  return (
    <DarkMenuContext.Provider value>
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={cx('m-dialog', size === 'small' && 'm-dialog--small', className)}
        {...rest}
      >
        <div className="m-dialog__header">
          {status && <span className="m-dialog__status">{STATUS_ICON[status]}</span>}
          <div className="m-dialog__htext">
            <span id={titleId} className={cx('m-dialog__title', titleSize === 'small' && 'm-dialog__title--small')}>
              {title}
            </span>
            {subtitle != null && <span className="m-dialog__subtitle">{subtitle}</span>}
          </div>
          <button type="button" className="m-dialog__close" aria-label="关闭" onClick={onClose}>
            <CloseLinearIcon />
          </button>
        </div>
        <div className={cx('m-dialog__divider', showDividers && 'is-shown')} />
        {size === 'large' ? (
          <div className="m-dialog__body--panel">
            <div className="m-dialog__panel">{children}</div>
          </div>
        ) : (
          <div className="m-dialog__body">{children}</div>
        )}
        <div className={cx('m-dialog__divider', showDividers && 'is-shown')} />
        {footerContent != null && <div className="m-dialog__footer">{footerContent}</div>}
      </div>
    </DarkMenuContext.Provider>
  );
});

/** Modal dialog (Figma 2125:2019). Rendered into document.body above a 50% black mask. */
export function Dialog({ open, closeOnEsc = true, maskClosable = false, ...boxProps }: DialogProps) {
  const { mounted, leaving } = usePresence(open, LEAVE_MS);
  const boxRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(boxProps.onClose);
  onCloseRef.current = boxProps.onClose;

  // While open: Esc closes, Tab stays inside the dialog, the page behind does not scroll,
  // and focus returns to the trigger afterwards.
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    boxRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && closeOnEsc) onCloseRef.current?.();
      if (e.key !== 'Tab' || !boxRef.current) return;
      const nodes = boxRef.current.querySelectorAll<HTMLElement>(FOCUSABLE);
      if (nodes.length === 0) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || active === boxRef.current)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, [open, closeOnEsc]);

  if (!mounted || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className={cx('m-overlay', leaving && 'is-leaving')}
      onMouseDown={(e) => {
        if (maskClosable && e.target === e.currentTarget) boxProps.onClose?.();
      }}
    >
      <DialogBox ref={boxRef} {...boxProps} />
    </div>,
    document.body,
  );
}
