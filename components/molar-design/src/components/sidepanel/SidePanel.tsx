import { useState, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react';
import {
  ArrowDownIcon,
  CircleCheckFillIcon,
  CircleOutlineIcon,
  CircleSliceIcon,
  ClipboardIcon,
  CloseIcon,
  EyeIcon,
  LockIcon,
  MinusLineIcon,
  PlusSmallIcon,
  TrashIcon,
  TrashLargeIcon,
  UserIcon,
} from '../../icons';
import { cx } from '../../utils/cx';
import { Button } from '../button';
import { Switcher } from '../switcher';
import { Toggle } from '../toggle';
import type {
  SidePanelAddProps,
  SidePanelCheckGroupProps,
  SidePanelDividerProps,
  SidePanelExpandItemProps,
  SidePanelExpandProps,
  SidePanelKind,
  SidePanelLabelProps,
  SidePanelLabelStatus,
  SidePanelListProps,
  SidePanelNodeGroupProps,
  SidePanelNodeItemProps,
  SidePanelOptionProps,
  SidePanelProps,
  SidePanelTeamProps,
  SidePanelTitleRowProps,
  SidePanelToggleProps,
  SidePanelToolbarProps,
} from './interface';
import '../tabs/tabs.css';
import './sidepanel.css';

const KIND_CLASS: Record<SidePanelKind, string> = {
  workflow: 'm-sidepanel',
  tool: 'm-sidepanel--tool',
  config: 'm-sidepanel--cfg',
};

/**
 * Side panel shell (Figma 工作流 / 工具内 / 工具配置). Lays out its children;
 * fill it with the SidePanel* pieces below and the regular form components.
 */
export function SidePanel({
  kind = 'workflow',
  tabs,
  activeKey,
  defaultActiveKey,
  onChange,
  title,
  footer,
  className,
  children,
  ...rest
}: SidePanelProps) {
  const isControlled = activeKey !== undefined;
  const firstEnabled = tabs?.find((t) => !t.disabled)?.key;
  const [innerKey, setInnerKey] = useState(defaultActiveKey ?? firstEnabled);
  const current = isControlled ? activeKey : innerKey;

  let body = children;
  if (kind === 'workflow') {
    body = (
      <div className={cx('m-sidepanel__content', footer != null && 'm-sidepanel__content--footer')}>
        {footer != null ? (
          <>
            <div className="m-sidepanel__body">{children}</div>
            {footer}
          </>
        ) : (
          children
        )}
      </div>
    );
  } else if (kind === 'config') {
    body = <div className="m-spcfg__content">{children}</div>;
  }

  return (
    <div className={cx(KIND_CLASS[kind], className)} {...rest}>
      {kind === 'workflow' && tabs != null && tabs.length > 0 && (
        <div className="m-sidepanel__tabs" role="tablist">
          {tabs.map((t) => {
            const active = t.key === current;
            return (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={active}
                aria-disabled={t.disabled || undefined}
                className={cx('m-tab', active && 'is-active', t.disabled && 'is-disabled')}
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
        </div>
      )}
      {kind === 'config' && title != null && <span className="m-spcfg__title">{title}</span>}
      {body}
    </div>
  );
}

/* ---------- workflow pieces ---------- */

export function SidePanelTitleRow({ title, extra, className, ...rest }: SidePanelTitleRowProps) {
  return (
    <div className={cx('m-sp__titlerow', className)} {...rest}>
      <span className="m-sp__title">{title}</span>
      {extra}
    </div>
  );
}

export function SidePanelCheckGroup({ label, className, children, ...rest }: SidePanelCheckGroupProps) {
  return (
    <div className={cx('m-sp__checkgroup', className)} {...rest}>
      <span className="m-sp__label">{label}</span>
      <div className="m-sp__checks">{children}</div>
    </div>
  );
}

export function SidePanelDivider({ className, ...rest }: SidePanelDividerProps) {
  return <div role="separator" className={cx('m-sp__divider', className)} {...rest} />;
}

export function SidePanelTeam({ name, avatar, onRemove, removeLabel = '移除', className, ...rest }: SidePanelTeamProps) {
  return (
    <div className={cx('m-sp__team', className)} {...rest}>
      <span className="m-sp__avatar">{avatar ?? <UserIcon />}</span>
      <span className="m-sp__team-name">{name}</span>
      {onRemove && (
        <Button variant="ghost" size="small" iconOnly icon={<MinusLineIcon />} aria-label={removeLabel} onClick={onRemove} />
      )}
    </div>
  );
}

/* ---------- in-tool pieces ---------- */

export function SidePanelToolbar({
  options,
  value,
  defaultValue,
  onChange,
  actions,
  className,
  ...rest
}: SidePanelToolbarProps) {
  return (
    <div className={cx('m-sptool__tabrow', className)} {...rest}>
      <Switcher options={options} value={value} defaultValue={defaultValue} onChange={onChange} />
      {actions != null && actions.length > 0 && (
        <div className="m-sptool__iconbtns">
          {actions.map((a) => (
            <button key={a.key} type="button" className="m-sptool__topbtn" aria-label={a.label} title={a.label} onClick={a.onClick}>
              <span className="m-sptool__topbtn-ic">{a.icon}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function SidePanelList({ className, ...rest }: SidePanelListProps) {
  return <div className={cx('m-sptool__list', className)} {...rest} />;
}

// lock / eye / trash (3×20 + 2×4) + the gap before them: the buttons show only while the
// pointer is over this right end of the row, which is also where they appear.
const LABEL_HOT_ZONE = 72;

const LABEL_STATUS: Record<SidePanelLabelStatus, { icon: ReactNode; text: string }> = {
  none: { icon: <CircleOutlineIcon />, text: '未标注' },
  partial: { icon: <CircleSliceIcon />, text: '标注一半' },
  done: { icon: <CircleCheckFillIcon />, text: '标注完成' },
};

export function SidePanelLabel({
  index,
  name,
  frame,
  icon,
  status = 'none',
  onLock,
  onHide,
  onDelete,
  className,
  onMouseMove,
  onMouseLeave,
  ...rest
}: SidePanelLabelProps) {
  const hasActions = onLock != null || onHide != null || onDelete != null;
  const [hot, setHot] = useState(false);
  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    onMouseMove?.(e);
    if (hasActions) setHot(e.clientX >= e.currentTarget.getBoundingClientRect().right - LABEL_HOT_ZONE);
  };
  const handleMouseLeave = (e: MouseEvent<HTMLDivElement>) => {
    onMouseLeave?.(e);
    setHot(false);
  };
  return (
    <div
      className={cx('m-sptool__rowwrap', hot && 'is-hover', className)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      {...rest}
    >
      <div className="m-splabel">
        <div className="m-splabel__content">
          <span className="m-splabel__iconframe">{icon ?? <ClipboardIcon />}</span>
          <span className="m-splabel__nn">
            <span className="m-splabel__num">#{index}</span>
            <span className="m-splabel__name">{name}</span>
          </span>
        </div>
        {frame != null && <span className="m-splabel__frame">{frame}</span>}
        <span
          className={cx('m-splabel__circle', status !== 'none' && `is-${status}`)}
          role="img"
          aria-label={LABEL_STATUS[status].text}
        >
          {LABEL_STATUS[status].icon}
        </span>
      </div>
      {hasActions && (
        <div className="m-sptool__rowbtns">
          {onLock && <RowButton label="锁定" icon={<LockIcon />} onClick={onLock} />}
          {onHide && <RowButton label="隐藏" icon={<EyeIcon />} onClick={onHide} />}
          {onDelete && <RowButton label="删除" icon={<TrashIcon />} onClick={onDelete} danger />}
        </div>
      )}
    </div>
  );
}

function RowButton({ label, icon, onClick, danger }: { label: string; icon: ReactNode; onClick: () => void; danger?: boolean }) {
  return (
    <button type="button" className={cx('m-sptool__rowbtn', danger && 'm-sp__trash')} aria-label={label} title={label} onClick={onClick}>
      <span className="m-sptool__rowbtn-ic">{icon}</span>
    </button>
  );
}

export function SidePanelNodeGroup({ caption, title, icon, className, children, ...rest }: SidePanelNodeGroupProps) {
  return (
    <div className={cx('m-sptool__group', className)} {...rest}>
      {caption != null && <span className="m-sptool__group-cap">{caption}</span>}
      <div className="m-sptool__groupcard">
        <div className="m-sptool__grouphead">
          <span className="m-sptool__grouphead-ic">{icon ?? <ClipboardIcon />}</span>
          <span className="m-sptool__grouphead-title">{title}</span>
        </div>
        <div className="m-sptool__groupbody">{children}</div>
      </div>
    </div>
  );
}

export function SidePanelNodeItem({ index, name, frame, reason, icon, className, ...rest }: SidePanelNodeItemProps) {
  return (
    <div className={cx('m-spnode__item', className)} {...rest}>
      <div className="m-spnode__row">
        <div className="m-spnode__nn">
          <span className="m-splabel__iconframe">{icon ?? <ClipboardIcon />}</span>
          <span className="m-splabel__num">#{index}</span>
          <span className="m-splabel__name">{name}</span>
        </div>
        {frame != null && <span className="m-splabel__frame">{frame}</span>}
      </div>
      {reason != null && <span className="m-spnode__reason">{reason}</span>}
    </div>
  );
}

/* ---------- config pieces ---------- */

export function SidePanelToggle({ label, checked, defaultChecked, onChange, disabled, className, ...rest }: SidePanelToggleProps) {
  return (
    <div className={cx('m-spcfg__toggle', className)} {...rest}>
      <span className="m-spcfg__toggle-label">{label}</span>
      <Toggle
        checked={checked}
        defaultChecked={defaultChecked}
        onChange={onChange}
        disabled={disabled}
        aria-label={typeof label === 'string' ? label : undefined}
      />
    </div>
  );
}

export function SidePanelExpand({
  title,
  open,
  defaultOpen = true,
  onOpenChange,
  onDelete,
  className,
  children,
  ...rest
}: SidePanelExpandProps) {
  const isControlled = open !== undefined;
  const [innerOpen, setInnerOpen] = useState(defaultOpen);
  const isOpen = isControlled ? open : innerOpen;
  const toggle = () => {
    if (!isControlled) setInnerOpen(!isOpen);
    onOpenChange?.(!isOpen);
  };
  const onHeadKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggle();
    }
  };
  const onTrash = (e: MouseEvent) => {
    e.stopPropagation();
    onDelete?.();
  };

  return (
    <div className={cx('m-spcfg__expand', isOpen && 'is-open', className)} {...rest}>
      <div className="m-spcfg__exhead" role="button" tabIndex={0} aria-expanded={isOpen} onClick={toggle} onKeyDown={onHeadKey}>
        <span className="m-spcfg__exhead-title">{title}</span>
        <span className="m-spcfg__exhead-btns">
          {onDelete && (
            <button type="button" className="m-spcfg__exhead-trash" aria-label="删除" onClick={onTrash}>
              <span className="m-spcfg__exhead-trash-ic">
                <TrashLargeIcon />
              </span>
            </button>
          )}
          <span className="m-spcfg__exhead-caret">
            <ArrowDownIcon />
          </span>
        </span>
      </div>
      {isOpen && <div className="m-spcfg__exbody">{children}</div>}
    </div>
  );
}

export function SidePanelExpandItem({ label, extra, className, children, ...rest }: SidePanelExpandItemProps) {
  return (
    <div className={cx('m-spcfg__exitem', className)} {...rest}>
      {extra != null ? (
        <div className="m-spcfg__optitle">
          <span className="m-spcfg__exitem-label">{label}</span>
          {extra}
        </div>
      ) : (
        <span className="m-spcfg__exitem-label">{label}</span>
      )}
      {children}
    </div>
  );
}

export function SidePanelOption({
  name,
  onRemove,
  onAddChild,
  addChildText = '添加子问题',
  className,
  children,
  ...rest
}: SidePanelOptionProps) {
  return (
    <div className={cx('m-spcfg__optcard', className)} {...rest}>
      <div className="m-spcfg__optrow">
        <span className="m-spcfg__optname">{name}</span>
        {onRemove && (
          <Button variant="subtle" size="small" iconOnly icon={<CloseIcon />} aria-label="删除选项" onClick={onRemove} />
        )}
      </div>
      {children}
      {onAddChild && (
        <button type="button" className="m-spcfg__subadd" onClick={onAddChild}>
          {addChildText}
        </button>
      )}
    </div>
  );
}

export function SidePanelAdd({ text = '新增问题', onAdd, addLabel, className, ...rest }: SidePanelAddProps) {
  return (
    <div className={cx('m-spcfg__add', className)} {...rest}>
      <span className="m-spcfg__add-text">{text}</span>
      <button
        type="button"
        className="m-spcfg__add-btn"
        aria-label={addLabel ?? (typeof text === 'string' ? text : '新增')}
        onClick={onAdd}
      >
        <PlusSmallIcon />
      </button>
    </div>
  );
}
