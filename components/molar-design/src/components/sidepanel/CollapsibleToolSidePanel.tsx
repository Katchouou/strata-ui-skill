import { useId, useRef, useState, type HTMLAttributes, type PointerEvent } from 'react';
import { cx } from '../../utils/cx';
import { Button } from '../button';
import { SidePanel } from './SidePanel';
import restore from './assets/restore.svg';
import './tool-dock.css';

export interface CollapsibleToolSidePanelProps extends HTMLAttributes<HTMLDivElement> {
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
}

export function CollapsibleToolSidePanel({ collapsed, defaultCollapsed = false, onCollapsedChange, className, children,
  ...rest }: CollapsibleToolSidePanelProps) {
  const [internal, setInternal] = useState(defaultCollapsed);
  const closed = collapsed ?? internal;
  const gesture = useRef<{ id: number; start: number; closed: boolean } | null>(null);
  const panelId = useId();
  const change = (next: boolean) => {
    if (next === closed) return;
    if (collapsed === undefined) setInternal(next);
    onCollapsedChange?.(next);
  };
  const down = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || !event.isPrimary) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    gesture.current = { id: event.pointerId, start: event.clientX, closed };
  };
  const move = (event: PointerEvent<HTMLDivElement>) => {
    const drag = gesture.current;
    if (!drag || drag.id !== event.pointerId || closed !== drag.closed) return;
    const delta = event.clientX - drag.start;
    if ((closed ? -delta : delta) < 4) return;
    gesture.current = null;
    change(!closed);
  };
  const finish = () => { gesture.current = null; };
  return <div className={cx('m-tool-dock', closed && 'is-collapsed', className)} {...rest}>
    <div id={panelId} hidden={closed} className="m-tool-dock__content"><SidePanel kind="tool">{children}</SidePanel></div>
    <div className="m-tool-dock__edge" role="separator" aria-label="工具侧栏边界" aria-controls={panelId}
      aria-orientation="vertical" aria-valuemin={0} aria-valuemax={1} aria-valuenow={closed ? 0 : 1} tabIndex={0}
      onPointerDown={down} onPointerMove={move} onPointerUp={finish} onPointerCancel={finish} onLostPointerCapture={finish}
      onKeyDown={event => {
        if (!['ArrowLeft', 'ArrowRight', 'Enter', ' '].includes(event.key)) return;
        event.preventDefault();
        change(event.key === 'ArrowLeft' ? false : event.key === 'ArrowRight' ? true : !closed);
      }} />
    {closed && <Button className="m-tool-dock__restore" variant="subtle" size="small" iconOnly
      icon={<img src={restore} alt="" />} aria-controls={panelId} aria-expanded={false} aria-label="展开侧栏" title="展开侧栏"
      onClick={() => change(false)} />}
  </div>;
}
