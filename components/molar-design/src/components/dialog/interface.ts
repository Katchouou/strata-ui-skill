import type { HTMLAttributes, ReactNode } from 'react';

/** Figma "Status" set (2612:6511): leading 20×20 icon before the title. */
export type DialogStatus = 'warning' | 'error' | 'success';

/**
 * `small` — Figma "Dialog Small" (2161:24503): 560 wide, plain text body.
 * `large` — Figma "Dialog Large" (2161:24537): 480 wide, body is a content panel.
 */
export type DialogSize = 'small' | 'large';

/** Figma "Component 21" Type (2161:24449): `large` = 16/24 600 (default) · `small` = 12/18 400 (e.g. 分享此任务). */
export type DialogTitleSize = 'large' | 'small';

export interface DialogProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Whether the dialog is shown. */
  open: boolean;
  /** Called on ✕, Esc, and the default footer's cancel button. Set `open` to false here. */
  onClose?: () => void;
  /** Title. 16/600 by default; see `titleSize`. */
  title: ReactNode;
  /** Title Large 16/600 (default) or Title small 12/400 (Figma Component 21). */
  titleSize?: DialogTitleSize;
  /** 12px grey line under the title. */
  subtitle?: ReactNode;
  /** Status icon before the title. */
  status?: DialogStatus;
  /** Width and body style. Default `'small'`. */
  size?: DialogSize;
  /**
   * Show the dividers under the header and above the footer. Default `false` (hidden).
   * Centered dialogs (small and large) never show them. Only for special resized panels
   * opened from a button / dropdown, e.g. the share panel (Figma 2991:58405).
   */
  showDividers?: boolean;
  /**
   * Footer content. Defaults to [cancelText (Secondary)] [okText (Primary)].
   * Pass `null` for no footer, or your own buttons.
   */
  footer?: ReactNode | null;
  /** Default footer: primary button label. Default `'确定'`. */
  okText?: ReactNode;
  /** Default footer: secondary button label. Default `'取消'`. */
  cancelText?: ReactNode;
  /** Default footer: primary button click. */
  onOk?: () => void;
  /** Close on Esc. Default `true`. */
  closeOnEsc?: boolean;
  /** Close when the dark mask is clicked. Default `false`. */
  maskClosable?: boolean;
  /** Body content. `small`: text. `large`: anything; rendered inside the #17191A panel. */
  children?: ReactNode;
}
