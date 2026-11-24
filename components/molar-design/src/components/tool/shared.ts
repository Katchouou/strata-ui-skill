import type { ComponentType } from 'react';
import {
  ToolTypeAudioIcon,
  ToolTypeImageIcon,
  ToolTypeMarkdownIcon,
  ToolTypePdfIcon,
  ToolTypeTextIcon,
  ToolTypeVideoIcon,
} from '../../icons';
import type { ToolType } from './interface';

export const GLYPH: Record<ToolType, ComponentType> = {
  markdown: ToolTypeMarkdownIcon,
  image: ToolTypeImageIcon,
  audio: ToolTypeAudioIcon,
  pdf: ToolTypePdfIcon,
  video: ToolTypeVideoIcon,
  text: ToolTypeTextIcon,
};

/** Default name prefix of a placed tool: `Text_1`, `Audio_2` … */
export const TYPE_NAME: Record<ToolType, string> = {
  markdown: 'Markdown',
  image: 'Image',
  audio: 'Audio',
  pdf: 'PDF',
  video: 'Video',
  text: 'Text',
};

/** Default second line of a placed tool (Figma: 文本 / 图像 / 音频 / 视频 / 源码 / PDF). */
export const TYPE_SUB: Record<ToolType, string> = {
  markdown: '源码',
  image: '图像',
  audio: '音频',
  pdf: 'PDF',
  video: '视频',
  text: '文本',
};

/** dataTransfer type set by a Toolbar drag. The value is the item key as a string. */
export const TOOL_DRAG_TYPE = 'application/x-molar-tool';

/**
 * Key of the Toolbar item being dragged right now. `dataTransfer.getData` is empty during
 * `dragover`, so a drop target reads this to know what is coming (container or tool).
 */
export const toolbarDrag: { key: string | null } = { key: null };

// 1×1 transparent GIF. Replaces the browser's own drag snapshot so only the styled ghost shows.
// Loaded ahead of the first drag: an image that has not decoded yet is ignored by setDragImage.
let blankDragImage: HTMLImageElement | undefined;
export function getBlankDragImage() {
  if (!blankDragImage) {
    blankDragImage = new Image();
    blankDragImage.src = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
  }
  return blankDragImage;
}
