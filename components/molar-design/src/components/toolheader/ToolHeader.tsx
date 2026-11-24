import { forwardRef, useId, useState } from 'react';
import { cx } from '../../utils/cx';
import { useSlideIndicator } from '../../utils/useSlideIndicator';
import {
  ArrowLeftIcon,
  DownloadTrayIcon,
  ResetIcon,
  ToolFitIcon,
  ToolMinusIcon,
  ToolPlusIcon,
  TrashLargeIcon,
  UploadIcon,
  WidgetIcon,
} from '../../icons';
import { Toggle } from '../toggle';
import type { ToolHeaderAction, ToolHeaderProps, ToolHeaderTab } from './interface';
import '../iconbutton/iconbutton.css';
import './toolheader.css';

const DEFAULT_ACTIONS: ToolHeaderAction[] = [
  { key: 'upload', icon: <UploadIcon />, label: '上传' },
  { key: 'download', icon: <DownloadTrayIcon />, label: '下载' },
  { key: 'reset', icon: <ResetIcon />, label: '重置', small: true },
  { key: 'delete', icon: <TrashLargeIcon />, label: '删除', danger: true },
];

const toTab = (t: string | ToolHeaderTab): ToolHeaderTab => (typeof t === 'string' ? { key: t, label: t } : t);

/**
 * Tool page header toolbar (Figma 2178:26403): back + title + fill/waterfall tabs on the left,
 * icon actions + preview switch + 应用布局 primary button on the right.
 */
export const ToolHeader = forwardRef<HTMLDivElement, ToolHeaderProps>(function ToolHeader(
  {
    backLabel = '返回',
    onBack,
    title,
    tabs,
    activeTab,
    defaultActiveTab,
    onTabChange,
    actions = DEFAULT_ACTIONS,
    onAction,
    disabledActions,
    previewLabel = '预览',
    preview,
    defaultPreview = false,
    onPreviewChange,
    previewDisabled = false,
    heightScale,
    onHeightScaleChange,
    heightScaleMin = 1,
    heightScaleMax = 3,
    fit = false,
    onFitChange,
    primaryText = '应用布局',
    primaryIcon = <WidgetIcon />,
    primaryDisabled,
    onPrimaryClick,
    className,
    ...rest
  },
  ref,
) {
  const tabList = (tabs ?? []).map(toTab);
  const [innerTab, setInnerTab] = useState(defaultActiveTab ?? tabList[0]?.key);
  const current = activeTab !== undefined ? activeTab : innerTab;
  const activeIndex = tabList.findIndex((t) => t.key === current);
  // same sliding pill as Switcher: one indicator moves under the active tab
  const { containerRef: tabsRef, setItemRef, indicatorStyle } = useSlideIndicator(activeIndex, 'fill', [tabList.length]);
  const selectTab = (key: string) => {
    if (key === current) return;
    if (activeTab === undefined) setInnerTab(key);
    onTabChange?.(key);
  };

  const previewId = useId();
  const round = (v: number) => Math.round(v * 10) / 10;
  const stepScale = (d: number) => {
    if (heightScale == null) return;
    const next = round(Math.min(heightScaleMax, Math.max(heightScaleMin, heightScale + d)));
    if (next !== heightScale) onHeightScaleChange?.(next);
  };
  const showBack = backLabel !== null;
  const showTitle = title != null;
  const showPreview = previewLabel !== null;
  const showPrimary = primaryText !== null;

  return (
    <div ref={ref} className={cx('m-toolhdr', className)} {...rest}>
      <div className="m-toolhdr__group">
        {showBack && (
          <button type="button" className="m-toolhdr__back" onClick={onBack}>
            <span className="m-toolhdr__back-ic">
              <ArrowLeftIcon />
            </span>
            {backLabel}
          </button>
        )}
        {showBack && showTitle && <span className="m-toolhdr__vdiv" />}
        {showTitle && <span className="m-toolhdr__title">{title}</span>}
        {tabList.length > 0 && (
          <div ref={tabsRef} className="m-toolhdr__tabs m-toolhdr__tabs--slide" role="tablist">
            <span className="m-toolhdr__ind" style={indicatorStyle} />
            {tabList.map((t, i) => (
              <button
                key={t.key}
                ref={setItemRef(i)}
                type="button"
                role="tab"
                aria-selected={t.key === current}
                disabled={t.disabled}
                className={cx('m-toolhdr__tab', t.key === current && 'is-active')}
                onClick={() => selectTab(t.key)}
              >
                {t.label}
              </button>
            ))}
          </div>
        )}
        {heightScale != null && (
          <div className="m-toolhdr__scale" role="group" aria-label="画布高度">
            <div className="m-toolhdr__scale-step">
              <button
                type="button"
                className="m-toolhdr__scale-btn"
                aria-label="画布高度减 0.1"
                disabled={heightScale <= heightScaleMin}
                onClick={() => stepScale(-0.1)}
              >
                <ToolMinusIcon />
              </button>
              <span className="m-toolhdr__scale-value" aria-live="polite">
                {round(heightScale).toFixed(1)}x
              </span>
              <button
                type="button"
                className="m-toolhdr__scale-btn"
                aria-label="画布高度加 0.1"
                disabled={heightScale >= heightScaleMax}
                onClick={() => stepScale(0.1)}
              >
                <ToolPlusIcon />
              </button>
            </div>
            <span className="m-toolhdr__vdiv" />
            <button
              type="button"
              className={cx('m-toolhdr__scale-btn', 'm-toolhdr__scale-fit', fit && 'is-on')}
              aria-label="适应"
              title="适应"
              aria-pressed={fit}
              disabled={heightScale <= heightScaleMin}
              onClick={() => onFitChange?.(!fit)}
            >
              <span className="m-toolhdr__scale-fit-ic">
                <ToolFitIcon />
              </span>
            </button>
          </div>
        )}
      </div>

      <div className="m-toolhdr__group">
        {actions.length > 0 && (
          <div className="m-toolhdr__icons">
            {actions.map((a) => (
              <button
                key={a.key}
                type="button"
                className={cx('m-iconbtn m-iconbtn--default', a.danger && 'm-toolhdr__danger')}
                aria-label={a.label}
                disabled={a.disabled || disabledActions?.includes(a.key)}
                onClick={(e) => {
                  a.onClick?.(e);
                  onAction?.(a.key);
                }}
              >
                <span className={cx('m-ic', a.small && 'm-ic--sm')}>{a.icon}</span>
              </button>
            ))}
          </div>
        )}
        {actions.length > 0 && (showPreview || showPrimary) && <span className="m-toolhdr__vdiv" />}
        {showPreview && (
          <div className={cx('m-toolhdr__preview', previewDisabled && 'is-disabled')}>
            <label className="m-toolhdr__preview-label" htmlFor={previewId}>
              {previewLabel}
            </label>
            <Toggle
              id={previewId}
              checked={preview}
              defaultChecked={defaultPreview}
              onChange={onPreviewChange}
              disabled={previewDisabled}
            />
          </div>
        )}
        {showPrimary && (
          <button type="button" className="m-toolhdr__primary" disabled={primaryDisabled} onClick={onPrimaryClick}>
            {primaryIcon != null && <span className="m-toolhdr__primary-ic">{primaryIcon}</span>}
            {primaryText}
          </button>
        )}
      </div>
    </div>
  );
});
