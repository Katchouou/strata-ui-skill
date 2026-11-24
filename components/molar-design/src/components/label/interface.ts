import type { HTMLAttributes, ReactNode } from 'react';

/** Figma Label Type "Node Status": 6×6 colored dot + #F2F2F2 text. */
export type LabelNodeStatus = 'active' | 'not-started' | 'completed' | 'paused' | 'ended';
/** Figma Label Type "Current Node": 14×14 colored tile icon + #F2F2F2 text. */
export type LabelCurrentNode = 'annotation' | 'internal-review' | 'review' | 'acceptance' | 'passed';
/** Figma Label Type "Tool Type": h24 soft-tint pill, 14 icon + colored text. */
export type LabelToolType = 'image' | 'text' | 'audio' | 'point-cloud';
/** Figma Label Type "Text Content": `rest` = plain #AAAAAA text, `label` = blue soft pill. */
export type LabelTextContent = 'rest' | 'label';

export type LabelType = 'node-status' | 'current-node' | 'tool-type' | 'text-content';

interface LabelBase extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** Replaces the default text (e.g. 进行中 / 标注 / 图像). Required for `text-content`. */
  children?: ReactNode;
}

export type LabelProps =
  | (LabelBase & { type: 'node-status'; status: LabelNodeStatus })
  | (LabelBase & { type: 'current-node'; status: LabelCurrentNode })
  | (LabelBase & { type: 'tool-type'; status: LabelToolType })
  | (LabelBase & { type: 'text-content'; status?: LabelTextContent });
