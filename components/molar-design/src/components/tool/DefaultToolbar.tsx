import { forwardRef } from 'react';
import {
  ClipboardIcon,
  ToolContainerIcon,
  ToolTypeAudioIcon,
  ToolTypeImageIcon,
  ToolTypeMarkdownIcon,
  ToolTypePdfIcon,
  ToolTypeTextIcon,
  ToolTypeVideoIcon,
} from '../../icons';
import type { ToolbarItem, ToolbarProps } from './interface';
import { Toolbar } from './Tool';

/** Canonical default tool rail used by the tool configuration editor. */
export const DEFAULT_TOOLBAR_ITEMS: ToolbarItem[] = [
  { key: 'container', tone: 'brand', icon: <ToolContainerIcon />, label: '容器' },
  { type: 'divider' },
  { key: 'text', icon: <ToolTypeTextIcon />, label: '文本' },
  { key: 'image', icon: <ToolTypeImageIcon />, label: '图像' },
  { key: 'audio', icon: <ToolTypeAudioIcon />, label: '音频' },
  { key: 'video', icon: <ToolTypeVideoIcon />, label: '视频' },
  { key: 'markdown', icon: <ToolTypeMarkdownIcon />, label: 'Markdown' },
  { key: 'pdf', icon: <ToolTypePdfIcon />, label: 'PDF' },
  { type: 'divider' },
  { key: 'questionnaire', icon: <ClipboardIcon />, label: '问卷' },
];

export type DefaultToolbarProps = Omit<ToolbarProps, 'items'>;

/** Canonical default toolbar with the standard item order, dividers, icons, and tones. */
export const DefaultToolbar = forwardRef<HTMLDivElement, DefaultToolbarProps>(function DefaultToolbar(props, ref) {
  return <Toolbar ref={ref} {...props} items={DEFAULT_TOOLBAR_ITEMS} />;
});
