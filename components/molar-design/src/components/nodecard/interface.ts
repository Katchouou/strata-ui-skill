import type { HTMLAttributes, MouseEvent, ReactNode } from 'react';

/** Figma Node Card icon (2046:4582) `Node Status`: 标注 / 内审 / 审核 / 验收. */
export type NodeCardType = 'annotation' | 'internal-review' | 'review' | 'acceptance';

/** 20×20 status chip: soft tinted tile + 12px glyph. */
export interface NodeCardIconProps extends HTMLAttributes<HTMLSpanElement> {
  type: NodeCardType;
}

interface NodeCardBase extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Node name (标注 / 专家审核) or, for `compact`, the card text (原始数据 / 完成). */
  name: ReactNode;
  /** Blue border, rgba(0,106,255,.8). Figma State=Active. */
  selected?: boolean;
  /** Whole card at opacity .4. Figma State=Read only. Style only: clicks and `onDelete` still work. */
  readOnly?: boolean;
}

/** Figma Style=Editable (160×78): status icon + name + hover delete, team bar below. */
export interface NodeCardEditableProps extends NodeCardBase {
  compact?: false;
  type: NodeCardType;
  /** Team bar text. Default `暂无团队`. */
  team?: ReactNode;
  /** Shows the trash button (visible on card hover). The click does not reach the card's `onClick`. */
  onDelete?: (e: MouseEvent<HTMLButtonElement>) => void;
  /** aria-label of the trash button. Default `删除节点`. */
  deleteLabel?: string;
}

/** Figma Style=Default (84×42, r16): text only. Start / end of a flow (原始数据 / 完成). */
export interface NodeCardCompactProps extends NodeCardBase {
  compact: true;
}

export type NodeCardProps = NodeCardEditableProps | NodeCardCompactProps;

/** Vertical node flow: cards stacked with a 60px connector between each pair. */
export interface NodeFlowProps extends HTMLAttributes<HTMLDivElement> {
  /** `NodeCard` elements, top to bottom. Connectors are inserted between them. */
  children?: ReactNode;
}
