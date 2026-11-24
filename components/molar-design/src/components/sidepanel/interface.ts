import type { HTMLAttributes, ReactNode } from 'react';
import type { TabItem } from '../tabs';
import type { SwitcherOption } from '../switcher';

/**
 * Panel shell. Figma frames:
 *   workflow → 工作流 2893:57274 / 2893:57832 (250 wide, #101112, r16, top glow tabs)
 *   tool     → 工具内 2878:52971 (276 wide, #17191A, 1px #242628)
 *   config   → 工具配置 2882:54631 (280 wide, #17191A, 1px #242628, title)
 */
export type SidePanelKind = 'workflow' | 'tool' | 'config';

export interface SidePanelProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'onChange'> {
  /** Default `'workflow'`. */
  kind?: SidePanelKind;
  /** workflow only: tabs on top (节点配置 / 团队配置). 14px, glow bar under the active one, switches directly. */
  tabs?: TabItem[];
  /** Controlled active tab key. */
  activeKey?: string;
  /** Uncontrolled initial key. Defaults to the first enabled tab. */
  defaultActiveKey?: string;
  onChange?: (key: string) => void;
  /** config only: 14px title on top (组件设置). */
  title?: ReactNode;
  /** workflow only: pinned to the bottom of the panel (e.g. 全部删除). Give the panel a height. */
  footer?: ReactNode;
}

/** 12px title + right-side action (快捷通过 + 添加团队, 已添加团队 + 加号). */
export interface SidePanelTitleRowProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title: ReactNode;
  /** Right side, e.g. `<Button variant="brandText" icon={<AddIcon />}>添加团队</Button>`. */
  extra?: ReactNode;
}

/** Label above a row of checkboxes (可打回至). */
export interface SidePanelCheckGroupProps extends HTMLAttributes<HTMLDivElement> {
  label: ReactNode;
  /** `Checkbox` elements, gap 16. */
  children?: ReactNode;
}

/** Team row: round avatar + name + minus button. */
export interface SidePanelTeamProps extends HTMLAttributes<HTMLDivElement> {
  name: ReactNode;
  /** 20×20 circle content. Default: user icon. */
  avatar?: ReactNode;
  /** Minus button. Omit to hide the button. */
  onRemove?: () => void;
  /** Accessible name of the minus button. Default `'移除'`. */
  removeLabel?: string;
}

/** One 16×16 icon button on the in-tool toolbar. */
export interface SidePanelToolAction {
  key: string;
  icon: ReactNode;
  /** Accessible name (the button has no visible text). */
  label: string;
  onClick?: () => void;
}

/** In-tool top row: Switcher on the left (标注 / 修订), icon buttons on the right. */
export interface SidePanelToolbarProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  options: Array<string | SwitcherOption>;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  actions?: SidePanelToolAction[];
}

/** Labelling progress of one frame label: 未标注 / 标注一半 / 标注完成. */
export type SidePanelLabelStatus = 'none' | 'partial' | 'done';

/** Vertical list of SidePanelLabel rows, gap 12. */
export type SidePanelListProps = HTMLAttributes<HTMLDivElement>;

/**
 * Frame-label row (#1 标签名称 · 第n帧). While the pointer is over the right end of the row
 * (the 72px where they appear), the lock / eye / trash buttons whose callbacks are given slide in
 * and the frame text is hidden. `className="is-hover"` forces that state.
 */
export interface SidePanelLabelProps extends HTMLAttributes<HTMLDivElement> {
  /** Shown as `#index`. */
  index: ReactNode;
  name: ReactNode;
  /** Right text, e.g. `'第3帧'`. Hidden while the buttons show. */
  frame?: ReactNode;
  /** 12×12 type icon. Default: clipboard. */
  icon?: ReactNode;
  /**
   * Right-end marker: `'none'` empty ring (not labelled yet), `'partial'` ring with a quarter
   * slice (partly labelled), `'done'` blue check (labelled). Default `'none'`.
   */
  status?: SidePanelLabelStatus;
  /** Lock button (锁定). */
  onLock?: () => void;
  /** Eye button (隐藏). */
  onHide?: () => void;
  /** Trash button (删除), turns red on hover. */
  onDelete?: () => void;
}

/** Node group card at the bottom of the in-tool panel. */
export interface SidePanelNodeGroupProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** 10px gray caption above the card (节点：整数团队123验收). */
  caption?: ReactNode;
  /** Card header text (标签/组). */
  title: ReactNode;
  /** 12×12 header icon. Default: clipboard. */
  icon?: ReactNode;
  /** `SidePanelNodeItem` elements. */
  children?: ReactNode;
}

/** One item in a node group: #n 标签名称 · 第n帧, reason below. */
export interface SidePanelNodeItemProps extends HTMLAttributes<HTMLDivElement> {
  index: ReactNode;
  name: ReactNode;
  frame?: ReactNode;
  /** #AAAAAA line under the row (判错原因：…). */
  reason?: ReactNode;
  icon?: ReactNode;
}

/** 1px #242628 line between sections. */
export type SidePanelDividerProps = HTMLAttributes<HTMLDivElement>;

/** Label + Toggle on one row (必填). */
export interface SidePanelToggleProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultChecked'> {
  label: ReactNode;
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
  disabled?: boolean;
}

/** Collapsible card (未命名问题): header with hover trash + caret, body below. */
export interface SidePanelExpandProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title: ReactNode;
  /** Controlled open state. */
  open?: boolean;
  /** Uncontrolled initial state. Default `true`. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Trash button, shown while hovering the header. Omit to hide it. */
  onDelete?: () => void;
  /** `SidePanelExpandItem` elements. */
  children?: ReactNode;
}

/** Label + control inside a SidePanelExpand body (问题 / 问题类型 / 选项). */
export interface SidePanelExpandItemProps extends HTMLAttributes<HTMLDivElement> {
  label: ReactNode;
  /** Right side of the label row, e.g. a 新增选项 button. */
  extra?: ReactNode;
  children?: ReactNode;
}

/** Option card (选项1 ×, input, 添加子问题). */
export interface SidePanelOptionProps extends HTMLAttributes<HTMLDivElement> {
  name: ReactNode;
  /** × button. Omit to hide it. */
  onRemove?: () => void;
  /** 添加子问题 link. Omit to hide it. */
  onAddChild?: () => void;
  /** Default `'添加子问题'`. */
  addChildText?: ReactNode;
  /** Usually one `<Input variant="fill" />`. */
  children?: ReactNode;
}

/** Bordered row with text + plus button (新增问题). */
export interface SidePanelAddProps extends HTMLAttributes<HTMLDivElement> {
  /** Default `'新增问题'`. */
  text?: ReactNode;
  /** Plus button. */
  onAdd?: () => void;
  /** Accessible name of the plus button. Default: `text` when it is a string. */
  addLabel?: string;
}
