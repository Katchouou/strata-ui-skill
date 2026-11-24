import { useLayoutEffect, useRef, useState, type HTMLAttributes } from 'react';
import { cx } from '../../utils/cx';
import { Input } from '../input';
import { Button } from '../button';
import cancel from './assets/cancel.svg';
import confirm from './assets/confirm.svg';
import grip from './assets/grip.svg';
import './reviewinput.css';

export interface ReviewDecision { verdict: 'correct' | 'incorrect'; reason: string }

export interface ReviewInputProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue' | 'onSubmit' | 'children'> {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  onJudge: (decision: ReviewDecision) => void;
  onDismiss: () => void;
  autoFocus?: boolean;
  disabled?: boolean;
  anchor?: { clientX: number; clientY: number };
}

export function ReviewInput({ value, defaultValue = '', onChange, onJudge, onDismiss, autoFocus = false, disabled = false,
  anchor, className, style, onKeyDown, ...rest }: ReviewInputProps) {
  const [draft, setDraft] = useState(defaultValue);
  const panel = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<{ left: number; top: number }>();
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  useLayoutEffect(() => {
    if (!anchor || !panel.current) return;
    const element = panel.current;
    const parent = element.offsetParent;
    if (!(parent instanceof HTMLElement)) return;
    const bounds = parent.getBoundingClientRect();
    const left = bounds.left + parent.clientLeft;
    const top = bounds.top + parent.clientTop;
    const place = (point: number, size: number, start: number, end: number) =>
      Math.max(start, Math.min(point + size <= end ? point : point - size, end - size));
    setPosition({
      left: parent.scrollLeft - left + place(anchor.clientX, element.offsetWidth, Math.max(0, left), Math.min(window.innerWidth, left + parent.clientWidth)),
      top: parent.scrollTop - top + place(anchor.clientY, element.offsetHeight, Math.max(0, top), Math.min(window.innerHeight, top + parent.clientHeight)),
    });
    setOffset({ x: 0, y: 0 });
    if (autoFocus) element.querySelector('input')?.focus({ preventScroll: true });
  }, [anchor, autoFocus]);
  const moveFromHere = () => {
    const element = panel.current!;
    const box = element.getBoundingClientRect();
    const parent = element.offsetParent;
    const bounds = parent && parent !== document.body ? parent.getBoundingClientRect() : null;
    const left = Math.max(0, bounds?.left ?? 0) - box.left;
    const right = Math.min(window.innerWidth, bounds?.right ?? window.innerWidth) - box.right;
    const top = Math.max(0, bounds?.top ?? 0) - box.top;
    const bottom = Math.min(window.innerHeight, bounds?.bottom ?? window.innerHeight) - box.bottom;
    return (dx: number, dy: number) => setOffset({
      x: offset.x + Math.max(left, Math.min(right, dx)),
      y: offset.y + Math.max(top, Math.min(bottom, dy)),
    });
  };
  const drag = useRef<{ pointerId: number; move: (x: number, y: number) => void } | null>(null);
  const current = value ?? draft;
  return <div ref={panel} className={cx('m-reviewinput', className)} role="group" aria-label="审核意见" {...rest}
    onKeyDown={event => {
      onKeyDown?.(event);
      if (event.defaultPrevented || event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229 || event.key !== 'Escape') return;
      event.preventDefault(); event.stopPropagation(); onDismiss();
    }}
    style={{ ...style, ...(anchor && position), ...(offset.x || offset.y ? { translate: `${offset.x}px ${offset.y}px` } : {}) }}>
    <Input variant="outline" value={current} autoFocus={autoFocus} disabled={disabled} placeholder="请输入错误原因" aria-label="错误原因"
      onChange={event => {
        if (value === undefined) setDraft(event.target.value);
        onChange?.(event.target.value);
      }} />
    <Button variant="iconFill" size="large" iconOnly className="is-hover" disabled={disabled} icon={<img src={cancel} alt="" />} aria-label="判错" title="判错" onClick={() => onJudge({ verdict: 'incorrect', reason: current })} />
    <Button variant="iconFill" size="large" iconOnly className="is-hover" disabled={disabled} icon={<img src={confirm} alt="" />} aria-label="判对" title="判对" onClick={() => onJudge({ verdict: 'correct', reason: current })} />
    <button type="button" className="m-reviewinput__grip" disabled={disabled} aria-label="移动审核输入框" title="拖动审核输入框"
      onPointerDown={event => {
        if (!event.isPrimary || event.button !== 0 || drag.current) return;
        event.preventDefault();
        const { clientX, clientY, pointerId } = event;
        const move = moveFromHere();
        event.currentTarget.setPointerCapture(pointerId);
        drag.current = { pointerId, move: (x, y) => move(x - clientX, y - clientY) };
      }} onPointerMove={event => {
        if (!disabled && drag.current?.pointerId === event.pointerId) drag.current.move(event.clientX, event.clientY);
      }} onLostPointerCapture={event => {
        if (drag.current?.pointerId === event.pointerId) drag.current = null;
      }} onKeyDown={event => {
        const delta = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[event.key];
        if (!delta) return;
        event.preventDefault(); event.stopPropagation();
        moveFromHere()(delta[0], delta[1]);
      }}><img src={grip} alt="" draggable={false} /></button>
  </div>;
}
