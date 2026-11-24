import type { ButtonHTMLAttributes, HTMLAttributes, Key, ReactNode, Ref } from 'react';
import type { ReviewDecision } from '../reviewinput/ReviewInput';

/** Figma "Tool types" set (2178:26697). */
export type ToolType = 'markdown' | 'image' | 'audio' | 'pdf' | 'video' | 'text';

export interface ToolTypeIconProps extends HTMLAttributes<HTMLSpanElement> {
  type: ToolType;
}

export type ToolItemTone = 'neutral' | 'brand';

export interface ToolItemProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'> {
  /** 16×16 icon, e.g. `<ToolTypeTextIcon />`. */
  icon: ReactNode;
  label: ReactNode;
  /** Rest color tone. This is independent from the Select state. */
  tone?: ToolItemTone;
  /** Figma State "Select": #242628 fill + #51A2FF 1px stroke + #51A2FF text / icon. */
  selected?: boolean;
  /** Look of the item left in place while it is dragged: Select without the stroke, 50% opacity. Toolbar sets it itself. */
  dragging?: boolean;
}

export interface ToolbarOption {
  type?: 'item';
  key: Key;
  icon: ReactNode;
  label: ReactNode;
  /** Rest color tone. Use `brand` for the blue Container item without selecting it. */
  tone?: ToolItemTone;
}

export interface ToolbarDivider {
  type: 'divider';
  key?: Key;
}

export type ToolbarItem = ToolbarOption | ToolbarDivider;

/** 联动 tag (Figma Tool Container set): "联动" | linked tool's type glyph + name. */
export interface ToolLinkProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type' | 'name'> {
  /** Type of the linked tool. Its 12px glyph shows before the name. */
  type: ToolType;
  /** Name of the linked tool, e.g. `'Audio_1'`. */
  name: ReactNode;
  /** Default `'联动'`. */
  label?: ReactNode;
}

/**
 * Figma Tool Container › Component State: `rest` / `select` (2px #51A2FF) / `swap` (drop here to
 * swap) / `ghost` (#17191A, left in place while dragged) / `active` (empty container a drag is over).
 */
export type ToolComponentState = 'rest' | 'select' | 'swap' | 'ghost' | 'active';

export interface ToolComponentProps extends HTMLAttributes<HTMLDivElement> {
  /** Placed tool type. Leave out for the empty look. */
  type?: ToolType;
  /** Title, e.g. `'Video_1'`. */
  name?: ReactNode;
  /** Second line. Default by type: 文本 / 图像 / 音频 / 视频 / 源码 / PDF. */
  sub?: ReactNode;
  /** 联动 tag below the tool. */
  link?: ToolLinkProps;
  /** Default `'rest'`. */
  state?: ToolComponentState;
  /**
   * 展示标题: name row (type glyph + name, #17191A) across the top of the card, as in Preview.
   * Default `false` (the Figma edit card); ToolCanvas passes the item's `showName`.
   */
  showName?: boolean;
  /** Text of the empty look. Default `'空容器，拖组件到此处'`. */
  emptyText?: ReactNode;
  /**
   * Fill the parent instead of the fixed 475×180: no own size, `flex: 1`, strokes drawn inside so
   * a state change does not move the content. ToolCanvas uses it.
   */
  fill?: boolean;
}

export interface ToolContainerProps extends HTMLAttributes<HTMLDivElement> {
  /** Header name, e.g. `'Container_1'`. */
  name: ReactNode;
  /** #51A2FF stroke. */
  selected?: boolean;
  /** Header close ×. */
  onClose?: () => void;
  /** Extra props for the header bar (ToolCanvas makes it the drag handle). */
  headerProps?: HTMLAttributes<HTMLDivElement>;
  /** Fill the parent instead of the fixed 475 wide box: no outer stroke or radius, `flex: 1`. ToolCanvas uses it. */
  fill?: boolean;
}

export interface ToolPlacedProps extends HTMLAttributes<HTMLDivElement> {
  type: ToolType;
  name: ReactNode;
  /** Default by type, like `ToolComponent`. */
  sub?: ReactNode;
}

/** A tool placed on the canvas. Keys must be unique across the whole layout (items and containers). */
export interface ToolCanvasItem {
  key: string;
  type: ToolType;
  name: string;
  /** Second line. Default by type. */
  sub?: string;
  /** Key of the linked item. Shows the 联动 tag; clicking it scrolls to that item and outlines it. */
  link?: string;
  /** 展示标题: the component shows its name row (edit card and preview). Default `true`. */
  showName?: boolean;
  /** Preview content of an image / audio / video / PDF component: the file URL. */
  src?: string;
  imageFit?: ToolPreviewProps['imageFit'];
  /** Preview content of a text / markdown component. */
  content?: string;
  /** Share of the container height (flex weight). Default `1`. Set by dragging the edge between components. */
  size?: number;
}

export interface ToolCanvasContainer {
  key: string;
  name: string;
  items: ToolCanvasItem[];
  /** Share of the column height (flex weight). Default `1`. Set by dragging the edge between containers. */
  size?: number;
}

export interface ToolCanvasColumn {
  key: string;
  containers: ToolCanvasContainer[];
  /** Share of the canvas width (flex weight). Default `1`. Set by dragging the gap between columns. */
  size?: number;
}

/** What a dragged Toolbar item creates on the canvas. `null` = the canvas refuses it. */
export type ToolCanvasDropKind = ToolType | 'container' | null;

export interface ToolCanvasProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue' | 'onSelect'> {
  /** Controlled layout: columns → containers → items. */
  value?: ToolCanvasColumn[];
  /** Uncontrolled initial layout. Default empty canvas. */
  defaultValue?: ToolCanvasColumn[];
  /** Fires after a drop or a container close with the whole new layout. */
  onChange?: (value: ToolCanvasColumn[]) => void;
  /** Controlled selected item or container key. */
  selectedKey?: string | null;
  defaultSelectedKey?: string | null;
  /** Click on an item / container header; `null` on blank canvas. A drop selects what it placed. */
  onSelect?: (key: string | null) => void;
  /**
   * Maps a dragged Toolbar key to what it creates. Default: `'container'` → empty container,
   * `'text' | 'image' | 'audio' | 'video' | 'markdown' | 'pdf'` → that tool, anything else refused.
   */
  resolveToolbarKey?: (key: string) => ToolCanvasDropKind;
  /** Empty canvas text. Default `'从左侧拖入组件，或拖到画布空白处新建容器'`. */
  emptyText?: ReactNode;
  /**
   * `'edit'` (default): placeholder cards, drag and drop, 联动 tags.
   * `'preview'` (Figma 预览-容器最小高度128，组件96): every component renders its real content with
   * `ToolPreview` (name row per `showName`); no drag and drop; containers min 128 high, components min 96.
   */
  mode?: 'edit' | 'preview' | 'review';
  reviews?: Readonly<Record<string, ReviewDecision>>;
  onReview?: (item: ToolCanvasItem, decision: ReviewDecision) => void;
  /**
   * `'fill'` (default 填充): components fill their container and share its height by weight
   * (`size`); everything stays visible, containers never scroll; when even the minimum heights do
   * not fit, the canvas grows and the page scrolls. A container without room refuses new components.
   * `'waterfall'` (瀑布): components take their content height and stack; a container scrolls when
   * they overflow; inserts are never refused. Switching waterfall → fill resets the components'
   * `size` (equal split); fill → waterfall keeps it but does not use it.
   */
  layoutMode?: 'fill' | 'waterfall';
  /** Canvas height in screens, 1–3 (waterfall only; fill is always 1). Default `1`. */
  heightScale?: number;
  /** One screen of canvas height in px. Default `796`. */
  screenHeight?: number;
  /** 适应: scale the whole canvas down so a `heightScale` > 1 canvas fits one screen. Waterfall only. */
  fit?: boolean;
  /** Imperative helpers, e.g. quick-add from the Toolbar. */
  apiRef?: Ref<ToolCanvasApi>;
  /**
   * Keyboard shortcuts on the focused canvas (edit mode): Delete / Backspace remove, Esc deselects,
   * Ctrl / ⌘ + C copies, Ctrl / ⌘ + V pastes next to the selection. Fired after copy / paste so the
   * page can show a toast: `'copy' | 'paste' | 'paste-empty' | 'paste-no-target' | 'paste-full'`.
   */
  onShortcut?: (action: ToolCanvasShortcut, what: 'component' | 'container') => void;
}

export type ToolCanvasShortcut = 'copy' | 'paste' | 'paste-empty' | 'paste-no-target' | 'paste-full';

export interface ToolCanvasApi {
  /**
   * Append a component of `type` to the container `containerKey` (快捷添加). Returns the new key,
   * or `null` when the container does not exist or (fill) has no room for one more component.
   */
  add: (type: ToolType, containerKey: string) => string | null;
  /** Whether `add` would succeed for this container right now. */
  canAdd: (containerKey: string) => boolean;
}

/** Component Preview (Figma 2190:27530): name row (type glyph + name) over the real content. */
export interface ToolPreviewProps extends Omit<HTMLAttributes<HTMLDivElement>, 'content' | 'onEnded'> {
  type: ToolType;
  /** Name in the name row, e.g. `'Text_1'`. */
  name: ReactNode;
  /** 展示标题: show the name row. Default `true`. */
  showName?: boolean;
  /** Image / audio / video / PDF URL. */
  src?: string;
  imageFit?: 'thumbnail' | 'contain';
  /** Text / markdown body (shown as plain text, line breaks kept). */
  content?: ReactNode;
  /** 2px #51A2FF inner stroke. */
  selected?: boolean;
  /** Fill the parent slot instead of the fixed 550 wide box (ToolCanvas preview uses it). */
  fill?: boolean;
  /** Shown when there is no `src` / `content`. Default `'暂无内容'`. */
  emptyText?: ReactNode;
}

export interface ToolbarProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'draggable'> {
  items: ToolbarItem[];
  /** Controlled current key. */
  activeKey?: Key | null;
  /** Uncontrolled initial key. Default: nothing selected. */
  defaultActiveKey?: Key | null;
  /** Fires when an item is clicked. Dragging does not change the selection. */
  onChange?: (key: Key) => void;
  /**
   * Items can be dragged out (native HTML drag and drop). Default `true`.
   * The drag carries the item key as a string under `TOOL_DRAG_TYPE`.
   */
  draggable?: boolean;
}
