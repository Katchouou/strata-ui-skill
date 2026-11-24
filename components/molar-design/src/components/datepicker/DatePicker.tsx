import { forwardRef, useState } from 'react';
import { ArrowLeftIcon, ArrowRightIcon, DoubleLeftIcon, DoubleRightIcon } from '../../icons';
import { cx } from '../../utils/cx';
import type { DatePickerProps, DateRange } from './interface';
import './datepicker.css';

const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'];
const MONTHS = ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月'];

const dayKey = (d: Date) => d.getFullYear() * 10000 + d.getMonth() * 100 + d.getDate();
const monthStart = (d: Date) => new Date(d.getFullYear(), d.getMonth(), 1);
const addMonths = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth() + n, 1);

/** 6 weeks × 7 days, Sunday first, starting with the Sunday on or before the 1st. */
function monthGrid(view: Date) {
  const first = monthStart(view);
  return Array.from(
    { length: 42 },
    (_, i) => new Date(first.getFullYear(), first.getMonth(), 1 - first.getDay() + i),
  );
}

/** Calendar card (Figma 2177:34705): day view with single or range selection, or month view. */
export const DatePicker = forwardRef<HTMLDivElement, DatePickerProps>(function DatePicker(props, ref) {
  const {
    picker = 'date',
    mode = 'single',
    footer,
    value,
    defaultValue,
    onChange,
    onConfirm,
    onClear,
    today: todayProp,
    defaultViewDate,
    className,
    ...rest
  } = props;
  const isRange = mode === 'range';
  const today = todayProp ?? new Date();

  const isControlled = value !== undefined;
  const [inner, setInner] = useState<Date | null | DateRange>(() => defaultValue ?? (isRange ? [null, null] : null));
  const current = isControlled ? value : inner;
  const single = isRange ? null : (current as Date | null);
  const [start, end] = isRange ? ((current as DateRange | null) ?? [null, null]) : [null, null];

  const [view, setView] = useState(() => monthStart(defaultViewDate ?? single ?? start ?? today));
  // range: preview the band up to the hovered day while only the start is chosen
  const [hover, setHover] = useState<Date | null>(null);

  const emit = (next: Date | DateRange) => {
    if (!isControlled) setInner(next);
    (onChange as ((v: Date | DateRange) => void) | undefined)?.(next);
  };

  const pickDay = (d: Date) => {
    if (d.getMonth() !== view.getMonth()) setView(monthStart(d));
    if (!isRange) return emit(d);
    if (!start || end) return emit([d, null]);
    emit(dayKey(d) < dayKey(start) ? [d, start] : [start, d]);
  };

  const clear = () => {
    const empty = isRange ? ([null, null] as DateRange) : null;
    if (!isControlled) setInner(empty);
    if (isRange) (onChange as ((v: DateRange) => void) | undefined)?.([null, null]);
    onClear?.();
  };
  const confirm = () => (onConfirm as ((v: Date | null | DateRange) => void) | undefined)?.(isRange ? [start, end] : single);
  const goToday = () => {
    setView(monthStart(today));
    if (!isRange) emit(today);
  };

  const footerType = footer ?? (picker === 'month' ? 'none' : isRange ? 'action' : 'today');
  const footerEl =
    footerType === 'today' ? (
      <div className="m-dp__footer m-dp__footer--today">
        <button type="button" className="m-dp__today-link" onClick={goToday}>
          今天
        </button>
      </div>
    ) : footerType === 'action' ? (
      <div className="m-dp__footer m-dp__footer--action">
        <div className="m-dp__actions">
          <button type="button" className="m-dp__btn m-dp__btn--clear" onClick={clear}>
            清除
          </button>
          <button type="button" className="m-dp__btn m-dp__btn--confirm" onClick={confirm}>
            确定
          </button>
        </div>
      </div>
    ) : null;

  const nav = (label: string, months: number, Icon: typeof ArrowLeftIcon) => (
    <button type="button" className="m-dp__nav" aria-label={label} onClick={() => setView(addMonths(view, months))}>
      <Icon />
    </button>
  );

  if (picker === 'month') {
    const year = view.getFullYear();
    return (
      <div ref={ref} className={cx('m-datepicker', 'm-datepicker--month', className)} {...rest}>
        <div className="m-dp__header">
          <div className="m-dp__navgroup">{nav('上一年', -12, ArrowLeftIcon)}</div>
          <div className="m-dp__title">{`${year}年`}</div>
          <div className="m-dp__navgroup">{nav('下一年', 12, ArrowRightIcon)}</div>
        </div>
        <div className="m-dp__body">
          <div className="m-dp__months">
            {[0, 1, 2, 3].map((r) => (
              <div key={r} className="m-dp__mrow">
                {MONTHS.slice(r * 3, r * 3 + 3).map((name, j) => {
                  const m = r * 3 + j;
                  const active = !!single && single.getFullYear() === year && single.getMonth() === m;
                  return (
                    <button
                      key={m}
                      type="button"
                      className={cx('m-dp__mcell', active && 'is-active')}
                      aria-pressed={active}
                      onClick={() => emit(new Date(year, m, 1))}
                    >
                      {name}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
        {footerEl}
      </div>
    );
  }

  // band ends (sorted); while picking the end, the hovered day stands in for it
  let lo = start;
  let hi = end ?? (start && hover ? hover : null);
  if (lo && hi && dayKey(hi) < dayKey(lo)) [lo, hi] = [hi, lo];
  const loKey = lo ? dayKey(lo) : -1;
  const hiKey = hi ? dayKey(hi) : -1;
  const todayKey = dayKey(today);
  const selKey = single ? dayKey(single) : -1;
  const previewing = isRange && !!start && !end;

  const days = monthGrid(view);
  return (
    <div ref={ref} className={cx('m-datepicker', className)} {...rest}>
      <div className="m-dp__header">
        <div className="m-dp__navgroup">
          {nav('上一年', -12, DoubleLeftIcon)}
          {nav('上一月', -1, ArrowLeftIcon)}
        </div>
        <div className="m-dp__title">{`${view.getFullYear()}年${view.getMonth() + 1}月`}</div>
        <div className="m-dp__navgroup">
          {nav('下一月', 1, ArrowRightIcon)}
          {nav('下一年', 12, DoubleRightIcon)}
        </div>
      </div>
      <div className="m-dp__body">
        <div className="m-dp__weekdays">
          {WEEKDAYS.map((w) => (
            <span key={w} className="m-dp__weekday">
              {w}
            </span>
          ))}
        </div>
        <div className="m-dp__grid" onMouseLeave={previewing ? () => setHover(null) : undefined}>
          {[0, 1, 2, 3, 4, 5].map((r) => (
            <div key={r} className="m-dp__row">
              {days.slice(r * 7, r * 7 + 7).map((d) => {
                const k = dayKey(d);
                const inBand = hiKey >= 0 && k >= loKey && k <= hiKey;
                return (
                  <button
                    key={k}
                    type="button"
                    className={cx(
                      'm-dp__cell',
                      d.getMonth() !== view.getMonth() && 'm-dp__cell--muted',
                      k === todayKey && 'm-dp__cell--today',
                      k === selKey && 'm-dp__cell--selected',
                      inBand && 'm-dp__cell--range',
                      k === loKey && 'm-dp__cell--start',
                      k === hiKey && 'm-dp__cell--end',
                    )}
                    aria-label={`${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`}
                    aria-pressed={k === selKey || k === loKey || k === hiKey}
                    onMouseEnter={previewing ? () => setHover(d) : undefined}
                    onClick={() => pickDay(d)}
                  >
                    <span className="m-dp__cell-inner">{d.getDate()}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      {footerEl}
    </div>
  );
});
