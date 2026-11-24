import { type HTMLAttributes, type ReactNode } from 'react';
import { Button } from '../button';
import { Dropdown, type MenuProps } from '../dropdown';
import { Switcher, type SwitcherProps } from '../switcher';
import { CollapsibleToolSidePanel, type CollapsibleToolSidePanelProps } from '../sidepanel';
import { cx } from '../../utils/cx';
import back from './assets/back.svg';
import down from './assets/down.svg';
import documentIcon from './assets/document.svg';
import restart from './assets/restart.svg';
import save from './assets/save.svg';
import settings from './assets/settings.svg';
import help from './assets/help.svg';
import info from './assets/info.svg';
import reject from './assets/reject.svg';
import approve from './assets/approve.svg';
import submit from './assets/submit.svg';
import './intool.css';

const tools = [
  ['document', '文档', documentIcon], ['restart', '重置', restart], ['save', '保存', save],
  ['settings', '设置', settings], ['help', '帮助', help], ['info', '信息', info],
] as const;
export type InToolAction = typeof tools[number][0];

export interface InToolToolbarProps {
  onAction?: (action: InToolAction) => void;
  disabledActions?: readonly InToolAction[];
}

function ToolActions({ onAction, disabledActions }: InToolToolbarProps) {
  return <>{tools.map(([key, label, image]) => (
    <Button key={key} iconOnly size="small" variant="subtle" aria-label={label} title={label}
      icon={<img src={image} alt="" draggable={false} />} disabled={disabledActions?.includes(key)} onClick={() => onAction?.(key)} />
  ))}</>;
}

export function InToolToolbar(props: InToolToolbarProps) {
  return <div className="m-intool__rail" role="group" aria-label="左侧工具栏"><ToolActions {...props} /></div>;
}

export function InToolReviewActions({ onDecision }: { onDecision: (action: 'skip' | 'reject' | 'approve') => void }) {
  return <>
    <Button size="small" className="m-intool__abandon" onClick={() => onDecision('skip')}>跳过</Button>
    <Button size="small" icon={<img src={reject} alt="" />} onClick={() => onDecision('reject')}>打回</Button>
    <Button size="small" variant="primary" icon={<img src={approve} alt="" />} onClick={() => onDecision('approve')}>通过</Button>
  </>;
}

export interface InToolHeaderProps extends InToolToolbarProps {
  taskTitle: ReactNode;
  taskMenu?: MenuProps;
  onTaskClick?: () => void;
  onBack?: () => void;
  modes?: SwitcherProps['options'];
  mode?: string;
  onModeChange?: (mode: string) => void;
  onDecision?: (action: 'abandon' | 'reject' | 'submit') => void;
  decisionActions?: ReactNode;
}

export function InToolHeader({ taskTitle, taskMenu, onTaskClick, onBack, modes = ['标注', '只读'], mode, onModeChange,
  onDecision, decisionActions, ...actions }: InToolHeaderProps) {
  const task = <button type="button" className="m-intool__task" onClick={onTaskClick}>
    <span>{taskTitle}</span><img src={down} alt="" /></button>;
  return <header className="m-intool__header">
    <div className="m-intool__headgroup">
      <button type="button" className="m-intool__back" onClick={onBack}><img src={back} alt="" />返回</button>
      <span className="m-intool__divider" />
      {taskMenu ? <Dropdown menu={taskMenu}>{task}</Dropdown> : task}
      <Switcher aria-label="工具模式" options={modes} value={mode} onChange={onModeChange} />
    </div>
    <div className="m-intool__headgroup">
      <div className="m-intool__actions" role="group" aria-label="顶部工具栏"><ToolActions {...actions} /></div>
      <span className="m-intool__divider" />
      <div className="m-intool__actions m-intool__decisions">{decisionActions ?? <>
        <Button size="small" className="m-intool__abandon" onClick={() => onDecision?.('abandon')}>放弃</Button>
        <Button size="small" icon={<img src={reject} alt="" />} onClick={() => onDecision?.('reject')}>打回</Button>
        <Button size="small" className="m-intool__submit" variant="primary" icon={<img src={submit} alt="" />} onClick={() => onDecision?.('submit')}>提交标注</Button>
      </>}</div>
    </div>
  </header>;
}

export interface InToolLayoutProps extends HTMLAttributes<HTMLDivElement> {
  header: InToolHeaderProps;
  sidePanel?: ReactNode;
  panelProps?: Omit<CollapsibleToolSidePanelProps, 'children'>;
  footer?: ReactNode;
}

export function InToolLayout({ header, footer, sidePanel, panelProps, children, className, ...rest }: InToolLayoutProps) {
  return <div className={cx('m-intool', className)} {...rest}>
    <InToolHeader {...header} />
    <div className="m-intool__body">
      <InToolToolbar onAction={header.onAction} disabledActions={header.disabledActions} />
      <div className="m-intool__center"><div className="m-intool__canvas">{children}</div>{footer}</div>
      {sidePanel != null && <CollapsibleToolSidePanel {...panelProps}>{sidePanel}</CollapsibleToolSidePanel>}
    </div>
  </div>;
}
