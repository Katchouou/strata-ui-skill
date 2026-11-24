import type { HTMLAttributes, MouseEvent, ReactNode } from 'react';

export interface ToolHeaderTab {
  key: string;
  label: ReactNode;
  disabled?: boolean;
}

export interface ToolHeaderAction {
  key: string;
  /** Icon in a 16×16 slot (12×12 when `small`). */
  icon: ReactNode;
  /** Accessible name (`aria-label`). The button has no visible text. */
  label: string;
  /** 12×12 icon slot (Figma draws the reset icon at 12). */
  small?: boolean;
  disabled?: boolean;
  /** Destructive: the icon turns #D44D64 on hover (the built-in 删除 has it). */
  danger?: boolean;
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
}

/** Keys of the built-in actions used when `actions` is omitted. */
export type ToolHeaderDefaultActionKey = 'upload' | 'download' | 'reset' | 'delete';

export interface ToolHeaderProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Back button text. Default `'返回'`. `null` hides the back button. */
  backLabel?: ReactNode;
  onBack?: (event: MouseEvent<HTMLButtonElement>) => void;
  /** Page title next to the back button, e.g. `'问卷设置'`. */
  title?: ReactNode;

  /** Fill / waterfall segmented tabs. Plain strings are shorthand for `{ key: s, label: s }`. Omit to hide. */
  tabs?: Array<string | ToolHeaderTab>;
  /** Controlled active tab key. */
  activeTab?: string;
  /** Uncontrolled initial tab. Defaults to the first tab. */
  defaultActiveTab?: string;
  onTabChange?: (key: string) => void;

  /**
   * Right-side icon buttons. Omit for the built-in four
   * (上传 / 下载 / 重置 / 删除, keys `upload` / `download` / `reset` / `delete`);
   * pass `[]` to hide the group.
   */
  actions?: ToolHeaderAction[];
  /** Fired by every action button with its key, in addition to the action's own `onClick`. */
  onAction?: (key: string) => void;
  /** Keys of built-in / custom actions to disable, e.g. `['delete']` while the canvas is empty. */
  disabledActions?: string[];

  /** Text before the preview switch. Default `'预览'`. `null` hides the preview switch. */
  previewLabel?: ReactNode;
  /** Controlled preview on/off. */
  preview?: boolean;
  /** Uncontrolled initial preview state. Default `false`. */
  defaultPreview?: boolean;
  onPreviewChange?: (preview: boolean) => void;
  /** Preview chip at 50% and not clickable (Figma 625:45182: nothing on the canvas yet). */
  previewDisabled?: boolean;

  /**
   * Waterfall canvas height (Figma 754:5701), shown after the tabs: − · 1.8x · + | 适应.
   * Pass it only in waterfall mode. Steps of 0.1 between `heightScaleMin` and `heightScaleMax` (1–3).
   */
  heightScale?: number;
  onHeightScaleChange?: (scale: number) => void;
  heightScaleMin?: number;
  heightScaleMax?: number;
  /** 适应 is on (canvas scaled to fit one screen). The button is enabled only when `heightScale` > min. */
  fit?: boolean;
  onFitChange?: (fit: boolean) => void;

  /** Primary button text. Default `'应用布局'`. `null` hides the button. */
  primaryText?: ReactNode;
  /** 14×14 icon before the primary text. Default the widget icon. `null` for none. */
  primaryIcon?: ReactNode;
  primaryDisabled?: boolean;
  onPrimaryClick?: (event: MouseEvent<HTMLButtonElement>) => void;
}
