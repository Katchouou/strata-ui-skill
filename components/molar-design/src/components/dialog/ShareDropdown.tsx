import type { ReactElement, ReactNode } from 'react';
import { UsersGroupIcon } from '../../icons';
import { Button } from '../button';
import { Dropdown, Select, type SelectOption } from '../dropdown';
import { DialogBox } from './Dialog';
import './share-dropdown.css';

export interface ShareDropdownProps {
  children: ReactElement;
  title?: ReactNode;
  note?: ReactNode;
  team: ReactNode;
  options: SelectOption[];
  permission: string | number | null;
  onPermissionChange: (value: string | number) => void;
  onCopyLink: (close: () => void) => void;
}

const focusPanel = (panel: HTMLDivElement | null) => panel?.focus({ preventScroll: true });

export function ShareDropdown({ children, title = '分享此任务', note, team, options, permission, onPermissionChange, onCopyLink }: ShareDropdownProps) {
  return (
    <Dropdown align="end" panel={({ close }) => (
      <DialogBox ref={focusPanel} size="large" titleSize="small" showDividers aria-modal={false}
        title={title} onClose={close} className="m-share-dropdown"
        footer={<Button variant="primary" size="small" onClick={() => onCopyLink(close)}>复制链接</Button>}>
        {note != null && <p className="m-share-dropdown__note">{note}</p>}
        <div className="m-share-dropdown__row">
          <span className="m-share-dropdown__team"><UsersGroupIcon />{team}</span>
          <Select aria-label="分享权限" className="m-share-dropdown__perm" options={options} value={permission} onChange={onPermissionChange} />
        </div>
      </DialogBox>
    )}>{children}</Dropdown>
  );
}
