import { cloneElement, useContext, useRef, type Key } from 'react';
import { cx } from '../../utils/cx';
import { FloatingPanel, useDismiss, useOpenState } from '../../utils/floating';
import { DarkMenuContext } from './context';
import { Menu } from './Menu';
import type { DropdownProps, MenuOptionItem } from './interface';
import './dropdown.css';

/** Opens a Menu (or any panel) under its trigger. Closes on outside click, Esc, and — by default — on select. */
export function Dropdown({
  children,
  menu,
  panel,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  align = 'start',
  matchWidth = false,
  closeOnSelect,
  disabled = false,
  panelClassName,
  panelStyle,
}: DropdownProps) {
  const triggerRef = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useOpenState(openProp, defaultOpen, onOpenChange);
  const darkByDefault = useContext(DarkMenuContext);

  const close = () => {
    // give focus back to the trigger if it was inside the panel (Esc / select)
    const panelEl = document.activeElement?.closest('.m-floating');
    setOpen(false);
    if (panelEl) triggerRef.current?.querySelector<HTMLElement>('button, [tabindex], input')?.focus();
  };
  const markInside = useDismiss(open, close);

  const shouldClose = closeOnSelect ?? menu?.mode !== 'multiple';
  const handleItemClick = (key: Key, item: MenuOptionItem) => {
    menu?.onItemClick?.(key, item);
    if (shouldClose) close();
  };

  return (
    <>
      <span
        ref={triggerRef}
        className="m-dropdown-trigger"
        onPointerDown={markInside}
        onClick={(e) => {
          // A <label> trigger (e.g. Input) forwards a click on its icon / padding to its <input>,
          // which would toggle twice; cancel that forwarded click
          const target = e.target as HTMLElement;
          const label = target.closest('label');
          if (label && e.currentTarget.contains(label) && !target.closest('input, textarea, select')) {
            e.preventDefault();
            (label.control as HTMLElement | null)?.focus();
          }
          if (!disabled) setOpen(!open);
        }}
      >
        {cloneElement(children, { 'aria-haspopup': true, 'aria-expanded': open })}
      </span>
      <FloatingPanel
        open={open && !disabled}
        anchorRef={triggerRef}
        align={align}
        matchWidth={matchWidth}
        fit={!!menu}
        className={cx(panelClassName)}
        style={panelStyle}
        onPointerDown={markInside}
      >
        {menu ? (
          <Menu {...menu} dark={menu.dark ?? darkByDefault} autoFocus onItemClick={handleItemClick} />
        ) : typeof panel === 'function' ? (
          panel({ close })
        ) : (
          panel
        )}
      </FloatingPanel>
    </>
  );
}
