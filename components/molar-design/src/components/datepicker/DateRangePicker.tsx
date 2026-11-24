import { forwardRef, useEffect, useImperativeHandle, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react';
import { CalendarIcon, ChevronDownIcon, ClearCircleIcon, RangeArrowIcon } from '../../icons';
import { cx } from '../../utils/cx';
import { FloatingPanel, useDismiss, useOpenState } from '../../utils/floating';
import { DatePicker } from './DatePicker';
import type { DateRange, DateRangePickerProps } from './interface';
import './datepicker.css';

const pad = (n: number) => String(n).padStart(2, '0');
const ymd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/**
 * Date range field. Empty: hug-width trigger (calendar · 选择日期 · chevron, Figma input 2038:3503).
 * With a value: 220×34 (calendar · start → end · clear chip on hover).
 * Opens a one-month range calendar with 清除 / 确定, 4px below the trigger.
 */
export const DateRangePicker = forwardRef<HTMLDivElement, DateRangePickerProps>(function DateRangePicker(
  {
    value,
    defaultValue = null,
    onChange,
    placeholder = '选择日期',
    format = ymd,
    allowClear = true,
    disabled = false,
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    today,
    className,
    onKeyDown,
    ...rest
  },
  ref,
) {
  const triggerRef = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => triggerRef.current as HTMLDivElement);

  const isControlled = value !== undefined;
  const [inner, setInner] = useState(defaultValue);
  const current = isControlled ? value : inner;

  const [open, setOpen] = useOpenState(openProp, defaultOpen, onOpenChange);
  // the calendar edits a draft; only 确定 / 清除 commit it
  const [draft, setDraft] = useState<DateRange>([null, null]);
  useEffect(() => {
    if (open) setDraft(current ? [current[0], current[1]] : [null, null]);
    // reset the draft each time the panel opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const commit = (next: [Date, Date] | null) => {
    if (!isControlled) setInner(next);
    onChange?.(next);
  };

  const close = () => {
    const wasInside = document.activeElement?.closest('.m-floating');
    setOpen(false);
    if (wasInside) triggerRef.current?.focus();
  };
  const markInside = useDismiss(open && !disabled, close);

  const toggle = () => !disabled && setOpen(!open);
  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);
    if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      toggle();
    }
  };
  const handleClear = (e: MouseEvent) => {
    e.stopPropagation();
    commit(null);
  };


  return (
    <>
      <div
        ref={triggerRef}
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-disabled={disabled || undefined}
        className={cx('m-daterange', open && 'is-open', current ? 'has-value' : 'is-empty', disabled && 'is-disabled', className)}
        onPointerDown={markInside}
        onClick={toggle}
        onKeyDown={handleKeyDown}
        {...rest}
      >
        <span className="m-daterange__icon">
          <CalendarIcon />
        </span>
        {current ? (
          <>
            <span className="m-daterange__text">{format(current[0])}</span>
            <span className="m-daterange__arrow">
              <RangeArrowIcon />
            </span>
            <span className="m-daterange__text">{format(current[1])}</span>
            {allowClear && (
              <button
                type="button"
                className="m-daterange__clear"
                aria-label="清除日期"
                tabIndex={-1}
                onMouseDown={(e) => e.preventDefault()}
                onClick={handleClear}
              >
                <ClearCircleIcon />
              </button>
            )}
          </>
        ) : (
          <>
            <span className="m-daterange__text is-placeholder">{placeholder}</span>
            <span className="m-daterange__caret">
              <ChevronDownIcon />
            </span>
          </>
        )}
      </div>
      <FloatingPanel
        open={open && !disabled}
        anchorRef={triggerRef}
        className="m-daterange__panel"
        role="dialog"
        onPointerDown={markInside}
      >
        <DatePicker
          mode="range"
          footer="action"
          value={draft}
          onChange={setDraft}
          today={today}
          defaultViewDate={draft[0] ?? undefined}
          onClear={() => commit(null)}
          onConfirm={([s, e]) => {
            // a single click means a one-day range
            commit(s ? [s, e ?? s] : null);
            close();
          }}
        />
      </FloatingPanel>
    </>
  );
});
