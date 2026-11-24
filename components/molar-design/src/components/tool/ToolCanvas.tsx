import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type DragEvent as ReactDragEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { createPortal } from 'react-dom';
import { cx } from '../../utils/cx';
import type {
  ToolCanvasApi,
  ToolCanvasColumn,
  ToolCanvasContainer,
  ToolCanvasDropKind,
  ToolCanvasItem,
  ToolCanvasProps,
  ToolComponentState,
  ToolLinkProps,
  ToolType,
} from './interface';
import { TOOL_DRAG_TYPE, TYPE_NAME, getBlankDragImage, toolbarDrag } from './shared';
import { ToolComponent, ToolContainer } from './ToolContainer';
import { ToolPreview } from './ToolPreview';
import { ReviewInput } from '../reviewinput/ReviewInput';
import './tool.css';

/** dataTransfer type of a drag that starts on the canvas (moving a component or a container). */
const CANVAS_DRAG_TYPE = 'application/x-molar-tool-canvas';
const TOOL_TYPES: ToolType[] = ['markdown', 'image', 'audio', 'pdf', 'video', 'text'];
/** Pointer this close (px) to a column side drops into a new column there. */
const EDGE = 16;
/** Pointer this close (px) to a container bottom drops into a new container below it. */
const RIM = 8;
/** Middle share of a component that means "swap" when a component is dragged onto it. */
const SWAP_FROM = 0.25;
const SWAP_TO = 0.75;

function defaultResolve(key: string): ToolCanvasDropKind {
  if (key === 'container') return 'container';
  return (TOOL_TYPES as string[]).includes(key) ? (key as ToolType) : null;
}

/** What is being dragged. */
type Source =
  | { kind: 'item'; key: string } // a component on the canvas
  | { kind: 'box'; key: string } // a container on the canvas
  | { kind: 'tool'; type: ToolType } // a tool from the Toolbar
  | { kind: 'newbox' }; // 容器 from the Toolbar

/** Where it lands. */
type Target =
  | { t: 'empty' } // empty canvas → new column + container
  | { t: 'insert'; ctn: string; index: number } // into a container, between components (blue line)
  | { t: 'swap'; item: string } // swap with that component
  | { t: 'box'; col: string; index: number } // new container in a column (green line)
  | { t: 'col'; index: number }; // new column (green line)

interface Hit {
  target: Target;
  /** Drop line in canvas coordinates. `out` = green (outside containers), else blue. */
  bar?: { out: boolean; x: number; y: number; w: number; h: number };
}

interface Ghost {
  kind: 'item' | 'box';
  key: string;
  w: number;
  h: number;
}

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);

/** Edge resize: hit strip thickness (px) and the smallest a piece may get (px, Figma preview minimums). */
const STRIP = 8;
const MIN_PX = { col: 200, box: 128, item: 96 } as const;
/** Keyboard resize step (px); Shift = ×4. */
const KEY_STEP = 16;

/** A draggable edge between two neighbours: columns (`x`), containers or components (`y`). */
interface Handle {
  id: string;
  kind: 'col' | 'box' | 'item';
  axis: 'x' | 'y';
  a: string;
  b: string;
  /** Hit strip in canvas coordinates. */
  x: number;
  y: number;
  w: number;
  h: number;
}

interface ResizeSession {
  h: Handle;
  /** Free-space share (px) of a / b and their flex weights at the start. */
  sa: number;
  sb: number;
  wa: number;
  wb: number;
  minA: number;
  minB: number;
  start: number;
}

/** Padding + border along an axis: the part of a flex item that does not scale with its weight. */
function fixedOf(el: HTMLElement, axis: 'x' | 'y') {
  const cs = getComputedStyle(el);
  const n = (v: string) => parseFloat(v) || 0;
  return axis === 'x'
    ? n(cs.paddingLeft) + n(cs.paddingRight) + n(cs.borderLeftWidth) + n(cs.borderRightWidth)
    : n(cs.paddingTop) + n(cs.paddingBottom) + n(cs.borderTopWidth) + n(cs.borderBottomWidth);
}

/** Height a component card needs for its own content (name row, tool, 联动 tag), so a resize never clips it. */
function contentNeed(el: HTMLElement) {
  const cs = getComputedStyle(el);
  const n = (v: string) => parseFloat(v) || 0;
  const kids = [...el.children].filter((k) => getComputedStyle(k).position !== 'absolute') as HTMLElement[];
  const gap = n(cs.rowGap) * Math.max(0, kids.length - 1);
  return fixedOf(el, 'y') + gap + kids.reduce((sum, k) => sum + k.offsetHeight, 0);
}

/** Free px a slot has beyond its fixed part (padding / border) and its minimum. */
function slack(el: HTMLElement, min: number) {
  return el.getBoundingClientRect().height - Math.max(min, contentNeed(el));
}

/** Canvas the user last clicked into: page-level shortcuts (Delete, Esc, copy / paste) act on it only. */
let activeCanvas: object | null = null;

/** A drawn scrollbar thumb (the native bar is hidden so it never takes width from the columns). */
interface Bar {
  /** `'root'` = the canvas itself, else the key of the container whose body scrolls. */
  id: string;
  x: number;
  y: number;
  h: number;
  trackH: number;
}

/** Ctrl / ⌘ + C copies here; Ctrl / ⌘ + V pastes a fresh copy (new keys and names). Shared by all canvases. */
const clipboard: { node: ToolCanvasItem | ToolCanvasContainer | null; kind: 'item' | 'box' | null } = { node: null, kind: null };

/** Drop `size` (a moved piece takes the default share in its new place). */
function bare<T extends { size?: number }>(x: T): T {
  const { size: _size, ...rest } = x;
  return rest as T;
}

function applySizes(layout: ToolCanvasColumn[], sizes: Record<string, number>): ToolCanvasColumn[] {
  const r = (k: string, v?: number) => (k in sizes ? Math.round(sizes[k] * 1000) / 1000 : v);
  return layout.map((col) => ({
    ...col,
    size: r(col.key, col.size),
    containers: col.containers.map((ctn) => ({
      ...ctn,
      size: r(ctn.key, ctn.size),
      items: ctn.items.map((it) => ({ ...it, size: r(it.key, it.size) })),
    })),
  }));
}

/** Insert `item` at `index` of `list` and drop `remove` (by identity), without index shifts. */
function insertAt<T>(list: T[], index: number, item: T, remove?: T): T[] {
  const hole = {} as T;
  return [...list.slice(0, index), hole, ...list.slice(index)]
    .filter((x) => x !== remove)
    .map((x) => (x === hole ? item : x));
}

function mapItems(layout: ToolCanvasColumn[], fn: (items: ToolCanvasItem[]) => ToolCanvasItem[]) {
  return layout.map((col) => ({ ...col, containers: col.containers.map((ctn) => ({ ...ctn, items: fn(ctn.items) })) }));
}

function findItem(layout: ToolCanvasColumn[], key: string) {
  for (const col of layout) for (const ctn of col.containers) for (const it of ctn.items) if (it.key === key) return it;
  return undefined;
}

function findBox(layout: ToolCanvasColumn[], key: string) {
  for (const col of layout) for (const ctn of col.containers) if (ctn.key === key) return ctn;
  return undefined;
}

/** New keys / names that are free in `layout`: `text-1`, `Text_1`, `Container_2` … */
function maker(layout: ToolCanvasColumn[]) {
  const keys = new Set<string>();
  const names = new Set<string>();
  for (const col of layout) {
    keys.add(col.key);
    for (const ctn of col.containers) {
      keys.add(ctn.key);
      names.add(ctn.name);
      for (const it of ctn.items) {
        keys.add(it.key);
        names.add(it.name);
      }
    }
  }
  const free = (set: Set<string>, p: string, sep: string) => {
    let n = 1;
    while (set.has(`${p}${sep}${n}`)) n++;
    set.add(`${p}${sep}${n}`);
    return `${p}${sep}${n}`;
  };
  const key = (p: string) => free(keys, p, '-');
  return {
    key,
    item: (type: ToolType): ToolCanvasItem => ({ key: key(type), type, name: free(names, TYPE_NAME[type], '_') }),
    box: (items: ToolCanvasItem[]): ToolCanvasContainer => ({ key: key('container'), name: free(names, 'Container', '_'), items }),
  };
}

/** Apply a drop. Returns the new layout and the key to select (the placed component, or the container). */
function place(layout: ToolCanvasColumn[], src: Source, target: Target) {
  const make = maker(layout);
  const srcItem = src.kind === 'item' ? findItem(layout, src.key) : undefined;
  const srcBox = src.kind === 'box' ? findBox(layout, src.key) : undefined;

  if (target.t === 'swap') {
    const other = findItem(layout, target.item);
    // slot heights stay where they are: the two components trade places and sizes
    const next = mapItems(layout, (items) =>
      items.map((i) =>
        i === srcItem ? { ...other!, size: srcItem!.size } : i === other ? { ...srcItem!, size: other!.size } : i,
      ),
    );
    return { next, placed: src.kind === 'item' ? src.key : null };
  }

  const fromCtn = srcItem ? layout.flatMap((c) => c.containers).find((b) => b.items.includes(srcItem)) : undefined;
  const fromCol = srcBox ? layout.find((c) => c.containers.includes(srcBox)) : undefined;
  const sameCtn = target.t === 'insert' && fromCtn?.key === target.ctn;
  const item = srcItem ? (sameCtn ? srcItem : bare(srcItem)) : src.kind === 'tool' ? make.item(src.type) : undefined;
  if (target.t === 'insert') {
    const next = layout.map((col) => ({
      ...col,
      containers: col.containers.map((ctn) => ({
        ...ctn,
        items: ctn.key === target.ctn ? insertAt(ctn.items, target.index, item!, srcItem) : ctn.items.filter((i) => i !== srcItem),
      })),
    }));
    return { next, placed: item?.key ?? null };
  }

  // A component moved out of its container leaves the container behind (empty).
  const stripped = srcItem ? mapItems(layout, (items) => items.filter((i) => i !== srcItem)) : layout;
  const sameCol = target.t === 'box' && fromCol?.key === target.col;
  const box = srcBox ? (sameCol ? srcBox : bare(srcBox)) : make.box(item ? [item] : []);
  const placed = item ? item.key : box.key;
  if (target.t === 'empty') return { next: [{ key: make.key('column'), containers: [box] }], placed };

  let next: ToolCanvasColumn[];
  if (target.t === 'box') {
    next = stripped.map((col) => ({
      ...col,
      containers:
        col.key === target.col ? insertAt(col.containers, target.index, box, srcBox) : col.containers.filter((k) => k !== srcBox),
    }));
  } else {
    const fresh: ToolCanvasColumn = { key: make.key('column'), containers: [box] };
    next = insertAt(stripped, target.index, fresh).map((col) =>
      col === fresh || !srcBox ? col : { ...col, containers: col.containers.filter((k) => k !== srcBox) },
    );
  }
  // A column whose last container moved away goes away too.
  return { next: next.filter((col) => col.containers.length > 0), placed };
}

/**
 * Tool canvas (Figma 编辑-拖动添加组件/容器 · 容器内移动/交换组件 · 移动组件至容器外): columns of
 * containers holding components. Takes Toolbar drops; components and containers can be dragged.
 */
export const ToolCanvas = forwardRef<HTMLDivElement, ToolCanvasProps>(function ToolCanvas(
  {
    value,
    defaultValue,
    onChange,
    selectedKey,
    defaultSelectedKey = null,
    onSelect,
    resolveToolbarKey = defaultResolve,
    emptyText = '从左侧拖入组件，或拖到画布空白处新建容器',
    mode = 'edit',
    reviews,
    onReview,
    layoutMode = 'fill',
    heightScale = 1,
    screenHeight = 796,
    fit = false,
    apiRef,
    className,
    style,
    onClick,
    onDragOver,
    onDragLeave,
    onDrop,
    onKeyDown,
    onShortcut,
    ...rest
  },
  ref,
) {
  const preview = mode !== 'edit';
  const reviewing = mode === 'review';
  const [reviewTarget, setReviewTarget] = useState<{ key: string; anchor: { clientX: number; clientY: number } } | null>(null);
  useEffect(() => { if (!reviewing) setReviewTarget(null); }, [reviewing]);
  const waterfall = layoutMode === 'waterfall';
  // fill: always one screen; waterfall: 1–3 screens
  const scale = waterfall ? clamp(Math.round(heightScale * 10) / 10, 1, 3) : 1;
  const zoom = waterfall && fit && scale > 1 ? 1 / scale : 1;
  const isControlled = value !== undefined;
  const [innerValue, setInnerValue] = useState<ToolCanvasColumn[]>(defaultValue ?? []);
  const layout = isControlled ? value : innerValue;

  const isSelControlled = selectedKey !== undefined;
  const [innerSel, setInnerSel] = useState<string | null>(defaultSelectedKey);
  const sel = isSelControlled ? selectedKey : innerSel;

  const rootRef = useRef<HTMLDivElement | null>(null);
  const setRoot = (el: HTMLDivElement | null) => {
    rootRef.current = el;
    if (typeof ref === 'function') ref(el);
    else if (ref) ref.current = el;
  };

  // canvas drag source (null for Toolbar drags, which are read from `toolbarDrag`)
  const srcRef = useRef<Source | null>(null);
  const [ghost, setGhost] = useState<Ghost | null>(null);
  const ghostRef = useRef<HTMLDivElement>(null);
  const pos = useRef({ x: 0, y: 0, dx: 0, dy: 0 });
  const [hit, setHitState] = useState<Hit | null>(null);
  const hitSig = useRef('null');
  const [locate, setLocate] = useState<string | null>(null);
  const locateTimer = useRef<number>();

  // edge resize
  const [handles, setHandlesState] = useState<Handle[]>([]);
  const [layerH, setLayerH] = useState(0);
  const [bars, setBars] = useState<Bar[]>([]);
  const [dragBar, setDragBar] = useState<string | null>(null);
  const barDrag = useRef<{ id: string; y: number; top: number } | null>(null);
  const instance = useRef({});
  const handlesSig = useRef('[]');
  const [live, setLiveState] = useState<Record<string, number> | null>(null);
  const liveRef = useRef<Record<string, number> | null>(null);
  const setLive = (v: Record<string, number> | null) => {
    liveRef.current = v;
    setLiveState(v);
  };
  const [activeHandle, setActiveHandle] = useState<string | null>(null);
  const rsz = useRef<ResizeSession | null>(null);
  const sizeOf = (key: string, stored?: number) => live?.[key] ?? stored ?? 1;

  // Latest layout, also between a commit and the re-render (two quick-adds in one tick must chain).
  const layoutRef = useRef(layout);
  layoutRef.current = layout;
  const commit = (next: ToolCanvasColumn[]) => {
    layoutRef.current = next;
    if (!isControlled) setInnerValue(next);
    onChange?.(next);
  };
  const select = (key: string | null) => {
    setReviewTarget(current => current?.key === key ? current : null);
    if (!isSelControlled) setInnerSel(key);
    onSelect?.(key);
  };
  /** Click-select: also focus the canvas so Delete / Backspace act on this canvas only. */
  const pick = (key: string) => {
    select(key);
    activeCanvas = instance.current;
    rootRef.current?.focus({ preventScroll: true });
  };
  // dragover fires every few ms: only re-render when the drop spot changes
  const setHit = (h: Hit | null) => {
    const sig = JSON.stringify(h);
    if (sig === hitSig.current) return;
    hitSig.current = sig;
    setHitState(h);
  };
  const endDrag = () => {
    srcRef.current = null;
    setGhost(null);
    setHit(null);
  };

  const placeGhost = () => {
    const p = pos.current;
    if (ghostRef.current) ghostRef.current.style.transform = `translate(${p.x - p.dx}px, ${p.y - p.dy}px)`;
  };
  useLayoutEffect(placeGhost, [ghost]);
  // `dragover` rather than `drag`: Firefox reports 0,0 coordinates on `drag`.
  useEffect(() => {
    if (!ghost) return;
    const move = (e: DragEvent) => {
      pos.current.x = e.clientX;
      pos.current.y = e.clientY;
      placeGhost();
    };
    document.addEventListener('dragover', move);
    return () => document.removeEventListener('dragover', move);
  }, [ghost]);

  // A drag that ends anywhere (Toolbar drag cancelled, canvas drag dropped outside) clears the drop spot.
  useEffect(() => {
    getBlankDragImage();
    document.addEventListener('dragend', endDrag);
    return () => {
      document.removeEventListener('dragend', endDrag);
      window.clearTimeout(locateTimer.current);
    };
  }, []);

  /**
   * Overlays (resize edges, drop line) are absolute children of the scrolling root: an element at
   * viewport y sits at y - rootTop + scrollTop in overlay coordinates.
   */
  const canvasBox = (root: HTMLElement) => {
    const r = root.getBoundingClientRect();
    return { left: r.left - root.scrollLeft, top: r.top - root.scrollTop };
  };
  const stageRef = useRef<HTMLDivElement | null>(null);

  const elements = () => {
    const map = new Map<string, HTMLElement>();
    rootRef.current?.querySelectorAll<HTMLElement>('[data-col],[data-ctn],[data-item]').forEach((el) => {
      const k = el.dataset.col ?? el.dataset.ctn ?? el.dataset.item;
      if (k != null) map.set(k, el);
    });
    return map;
  };

  const sourceOf = (e: ReactDragEvent): Source | null => {
    if (srcRef.current) return srcRef.current;
    if (!e.dataTransfer.types.includes(TOOL_DRAG_TYPE) || toolbarDrag.key == null) return null;
    const kind = resolveToolbarKey(toolbarDrag.key);
    if (!kind) return null;
    return kind === 'container' ? { kind: 'newbox' } : { kind: 'tool', type: kind };
  };

  /**
   * Fill mode: can this container take one more component without pushing any below 96?
   * Waterfall never refuses. Measured from the DOM: total slack ≥ one more minimum slot.
   */
  const roomFor = (ctn: ToolCanvasContainer) => {
    if (waterfall || !ctn.items.length) return true;
    const els = elements();
    const el = els.get(ctn.key);
    if (!el) return true;
    // the container's share of one screen (its body), against every component's minimum + 1 more
    const body = (el.lastElementChild as HTMLElement).getBoundingClientRect().height / zoomOf();
    const need = ctn.items.reduce((n, it) => {
      const ie = els.get(it.key);
      return n + Math.max(MIN_PX.item, ie ? contentNeed(ie) : 0) + 1;
    }, 0);
    return body - need >= MIN_PX.item;
  };
  const zoomOf = () => zoom;

  /** Drop spot under the pointer, or null when the drop would change nothing. */
  const hitTest = (x: number, y: number, src: Source): Hit | null => {
    const root = rootRef.current;
    if (!root) return null;
    if (!layout.length) return { target: { t: 'empty' } };
    if (src.kind === 'item' && !findItem(layout, src.key)) return null;
    const c = canvasBox(root);
    const els = elements();
    const rect = (key: string) => els.get(key)!.getBoundingClientRect();
    const cols = layout.map((col) => ({ col, r: rect(col.key) }));

    let ci = cols.findIndex(({ r }) => x >= r.left && x <= r.right);
    if (ci < 0) {
      // in the gap between columns or the canvas padding: nearest column
      const dist = cols.map(({ r }) => Math.min(Math.abs(x - r.left), Math.abs(x - r.right)));
      ci = dist.indexOf(Math.min(...dist));
    }
    const { col, r: cr } = cols[ci];

    const colHit = (index: number): Hit | null => {
      if (src.kind === 'box') {
        const from = layout.findIndex((k) => k.containers.some((b) => b.key === src.key));
        if (from >= 0 && layout[from].containers.length === 1 && (index === from || index === from + 1)) return null;
      }
      const first = cols[0].r;
      const last = cols[cols.length - 1].r;
      const lx =
        index === 0 ? first.left : index === cols.length ? last.right - 2 : (cols[index - 1].r.right + cols[index].r.left) / 2 - 1;
      return { target: { t: 'col', index }, bar: { out: true, x: lx - c.left, y: cr.top - c.top, w: 2, h: cr.height } };
    };
    if (x - cr.left < EDGE) return colHit(ci);
    if (cr.right - x < EDGE) return colHit(ci + 1);

    const boxes = col.containers.map((ctn) => ({ ctn, el: els.get(ctn.key)!, r: rect(ctn.key) }));
    const boxHit = (index: number): Hit | null => {
      if (src.kind === 'box') {
        const from = col.containers.findIndex((k) => k.key === src.key);
        if (from >= 0 && (index === from || index === from + 1)) return null;
      }
      const edge = index < boxes.length ? boxes[index].r.top : boxes[boxes.length - 1].r.bottom;
      return {
        target: { t: 'box', col: col.key, index },
        bar: { out: true, x: cr.left - c.left, y: clamp(edge - 1, cr.top, cr.bottom - 2) - c.top, w: cr.width, h: 2 },
      };
    };

    let bi = boxes.findIndex(({ r }) => y >= r.top && y < r.bottom);
    if (bi < 0) bi = y < boxes[0].r.top ? 0 : boxes.length - 1;
    const { ctn, el, r: br } = boxes[bi];
    // containers only go between containers
    if (src.kind === 'box' || src.kind === 'newbox') return boxHit(y < br.top + br.height / 2 ? bi : bi + 1);
    // header → new container above; bottom rim → new container below
    const head = (el.firstElementChild as HTMLElement).getBoundingClientRect();
    if (y < head.bottom) return boxHit(bi);
    if (br.bottom - y < RIM) return boxHit(bi + 1);
    // fill: a container with no room for one more component (each ≥ 96) refuses it
    const fromHere = src.kind === 'item' && ctn.items.some((i) => i.key === src.key);
    if ((src.kind === 'tool' || (src.kind === 'item' && !fromHere)) && !roomFor(ctn)) return null;
    // empty container: its placeholder shows Active, no line
    if (!ctn.items.length) return { target: { t: 'insert', ctn: ctn.key, index: 0 } };

    const items = ctn.items.map((it) => ({ it, r: rect(it.key) }));
    let ii = items.findIndex(({ r }) => y >= r.top && y < r.bottom);
    if (ii < 0) ii = y < items[0].r.top ? 0 : items.length - 1;
    const { it, r: ir } = items[ii];
    const rel = (y - ir.top) / ir.height;
    if (src.kind === 'item') {
      if (it.key === src.key) return null;
      if (rel > SWAP_FROM && rel < SWAP_TO) return { target: { t: 'swap', item: it.key } };
    }
    const index = rel < 0.5 ? ii : ii + 1;
    if (src.kind === 'item') {
      const from = ctn.items.findIndex((i) => i.key === src.key);
      if (from >= 0 && (index === from || index === from + 1)) return null;
    }
    const edge = index < items.length ? items[index].r.top : items[items.length - 1].r.bottom;
    const body = (el.lastElementChild as HTMLElement).getBoundingClientRect();
    return {
      target: { t: 'insert', ctn: ctn.key, index },
      bar: { out: false, x: cr.left - c.left, y: clamp(edge - 1, body.top, body.bottom - 2) - c.top, w: cr.width, h: 2 },
    };
  };

  const handleDragOver = (e: ReactDragEvent<HTMLDivElement>) => {
    onDragOver?.(e);
    if (preview) return;
    const src = sourceOf(e);
    if (!src) return;
    const h = hitTest(e.clientX, e.clientY, src);
    setHit(h);
    if (!h) return; // no preventDefault: the browser shows "not allowed"
    e.preventDefault();
    e.dataTransfer.dropEffect = src.kind === 'item' || src.kind === 'box' ? 'move' : 'copy';
  };

  const handleDragLeave = (e: ReactDragEvent<HTMLDivElement>) => {
    onDragLeave?.(e);
    const r = e.currentTarget.getBoundingClientRect();
    if (e.clientX <= r.left || e.clientX >= r.right || e.clientY <= r.top || e.clientY >= r.bottom) setHit(null);
  };

  const handleDrop = (e: ReactDragEvent<HTMLDivElement>) => {
    onDrop?.(e);
    if (preview) return;
    const src = sourceOf(e);
    const h = src && hitTest(e.clientX, e.clientY, src);
    // The dragged node may be re-mounted by the move, so its dragend may never arrive: clean up here.
    endDrag();
    if (!src || !h) return;
    e.preventDefault();
    const { next, placed } = place(layout, src, h.target);
    commit(next);
    if (placed) select(placed);
  };

  const startDrag = (e: ReactDragEvent<HTMLElement>, s: Source & { kind: 'item' | 'box' }, el: HTMLElement) => {
    e.stopPropagation();
    const r = el.getBoundingClientRect();
    pos.current = { x: e.clientX, y: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top };
    e.dataTransfer.setData(CANVAS_DRAG_TYPE, s.key);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setDragImage(getBlankDragImage(), 0, 0);
    srcRef.current = s;
    // Re-render on the next frame: Chrome can cancel a drag whose DOM changes inside dragstart.
    requestAnimationFrame(() => {
      if (srcRef.current === s) setGhost({ kind: s.kind, key: s.key, w: r.width, h: r.height });
    });
  };

  /** Edges between neighbours, measured from the DOM in canvas coordinates. Edit mode only. */
  const measureHandles = (): Handle[] => {
    const root = rootRef.current;
    if (!root || preview || !layout.length) return [];
    const c = canvasBox(root);
    const els = elements();
    const R = (k: string) => els.get(k)?.getBoundingClientRect();
    const r1 = (v: number) => Math.round(v * 2) / 2;
    const out: Handle[] = [];
    layout.forEach((col, ci) => {
      const cr = R(col.key);
      if (!cr) return;
      const nextCol = layout[ci + 1];
      const nr = nextCol && R(nextCol.key);
      if (nextCol && nr) {
        const mid = (cr.right + nr.left) / 2;
        out.push({
          id: `col:${col.key}`, kind: 'col', axis: 'x', a: col.key, b: nextCol.key,
          x: r1(mid - c.left - (STRIP + 2) / 2), y: r1(cr.top - c.top), w: STRIP + 2, h: r1(cr.height),
        });
      }
      // an edge scrolled out of its column gets no handle
      const inView = (y: number) => y >= cr.top - 1 && y <= cr.bottom + 1;
      col.containers.forEach((ctn, bi) => {
        const br = R(ctn.key);
        if (!br) return;
        const nb = col.containers[bi + 1];
        if (nb && inView(br.bottom)) {
          out.push({
            id: `box:${ctn.key}`, kind: 'box', axis: 'y', a: ctn.key, b: nb.key,
            x: r1(cr.left - c.left), y: r1(br.bottom - c.top - STRIP / 2), w: r1(cr.width), h: STRIP,
          });
        }
        // waterfall: component heights come from their content, so only column / container edges
        if (waterfall) return;
        ctn.items.forEach((it, ii) => {
          const nx = ctn.items[ii + 1];
          const xr = nx && R(nx.key);
          if (!nx || !xr || !inView(xr.top)) return;
          out.push({
            id: `item:${it.key}`, kind: 'item', axis: 'y', a: it.key, b: nx.key,
            x: r1(cr.left - c.left), y: r1(xr.top - c.top - STRIP / 2), w: r1(cr.width), h: STRIP,
          });
        });
      });
    });
    return out;
  };
  /** Scroll element behind a bar id. */
  const scrollerOf = (id: string): HTMLElement | null => {
    if (id === 'root') return rootRef.current;
    return (elements().get(id)?.lastElementChild as HTMLElement | null) ?? null;
  };
  /** Thumbs for the canvas and every container body that overflows, in overlay coordinates. */
  const measureBars = (): Bar[] => {
    const root = rootRef.current;
    if (!root) return [];
    const c = canvasBox(root);
    const out: Bar[] = [];
    const add = (id: string, el: HTMLElement, x: number, y: number, h: number) => {
      const sh = el.scrollHeight;
      const ch = el.clientHeight;
      if (sh <= ch + 1 || h <= 0) return;
      const th = Math.max(24, Math.round((h * ch) / sh));
      const ty = y + ((h - th) * el.scrollTop) / (sh - ch);
      out.push({ id, x: Math.round(x), y: Math.round(ty), h: th, trackH: Math.round(h) });
    };
    // the canvas: along its right padding, over the visible part
    add('root', root, root.clientWidth - 6, root.scrollTop + 2, root.clientHeight - 4);
    for (const col of layout) {
      for (const ctn of col.containers) {
        const body = scrollerOf(ctn.key);
        if (!body) continue;
        const r = body.getBoundingClientRect();
        add(ctn.key, body, r.right - c.left - 6, r.top - c.top + 2, r.height - 4);
      }
    }
    return out;
  };
  const onBarDown = (e: ReactPointerEvent<HTMLDivElement>, b: Bar) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    const el = scrollerOf(b.id);
    if (!el) return;
    barDrag.current = { id: b.id, y: e.clientY, top: el.scrollTop };
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragBar(b.id);
  };
  const onBarMove = (e: ReactPointerEvent<HTMLDivElement>, b: Bar) => {
    const d = barDrag.current;
    if (!d || d.id !== b.id) return;
    const el = scrollerOf(b.id);
    if (!el) return;
    const span = Math.max(1, b.trackH - b.h);
    el.scrollTop = d.top + ((e.clientY - d.y) * (el.scrollHeight - el.clientHeight)) / span;
  };
  const onBarUp = () => {
    barDrag.current = null;
    setDragBar(null);
  };

  // Layout can flip-flop (e.g. a column scrollbar appearing changes widths, which changes heights):
  // cap synchronous re-measures and let the next frame settle it.
  const burst = useRef({ n: 0, raf: 0, capped: false });
  const remeasure = () => {
    const b = burst.current;
    if (!b.raf) {
      b.raf = requestAnimationFrame(() => {
        b.raf = 0;
        b.n = 0;
        if (b.capped) {
          b.capped = false;
          remeasureRef.current();
        }
      });
    }
    if (++b.n > 8) {
      b.capped = true;
      return;
    }
    const next = measureHandles();
    const root = rootRef.current;
    const stage = stageRef.current;
    const h = root && stage ? Math.ceil(stage.getBoundingClientRect().bottom - canvasBox(root).top) : 0;
    const nextBars = measureBars();
    const sig = JSON.stringify(next) + '|' + h + '|' + JSON.stringify(nextBars);
    if (sig === handlesSig.current) return;
    handlesSig.current = sig;
    setHandlesState(next);
    setLayerH(h);
    setBars(nextBars);
  };
  // after every render (layout, live sizes, mode) and whenever the canvas itself resizes
  const remeasureRef = useRef(remeasure);
  remeasureRef.current = remeasure;
  useLayoutEffect(remeasure);
  useEffect(() => {
    const root = rootRef.current;
    const b = burst.current;
    if (!root || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => remeasureRef.current());
    ro.observe(root);
    if (stageRef.current) ro.observe(stageRef.current);
    const onScroll = () => remeasureRef.current();
    root.addEventListener('scroll', onScroll, true);
    return () => {
      root.removeEventListener('scroll', onScroll, true);
      ro.disconnect();
      cancelAnimationFrame(b.raf);
    };
  }, []);

  const storedSize = (kind: Handle['kind'], key: string) => {
    for (const col of layout) {
      if (kind === 'col' && col.key === key) return col.size;
      for (const ctn of col.containers) {
        if (kind === 'box' && ctn.key === key) return ctn.size;
        for (const it of ctn.items) if (kind === 'item' && it.key === key) return it.size;
      }
    }
    return undefined;
  };
  /**
   * Smallest size (px): columns 200; components 96 or what their content needs; containers 128
   * or whatever keeps every component inside at its own minimum.
   */
  const minPx = (kind: Handle['kind'], key: string) => {
    const els = elements();
    if (kind === 'col') return MIN_PX.col;
    if (kind === 'item') return Math.max(MIN_PX.item, els.get(key) ? contentNeed(els.get(key)!) : 0);
    const box = findBox(layout, key);
    const el = els.get(key);
    if (!box || !el || !box.items.length) return MIN_PX.box;
    const head = (el.firstElementChild as HTMLElement).getBoundingClientRect().height;
    const parts = box.items.map((it) => {
      const ie = els.get(it.key);
      return {
        fixed: ie ? fixedOf(ie, 'y') : 0,
        min: Math.max(MIN_PX.item, ie ? contentNeed(ie) : 0),
        w: sizeOf(it.key, it.size),
      };
    });
    const total = parts.reduce((n, p) => n + p.w, 0);
    const free = Math.max(...parts.map((p) => ((p.min - p.fixed) * total) / p.w));
    return Math.max(MIN_PX.box, head + parts.reduce((n, p) => n + p.fixed, 0) + free);
  };
  const session = (h: Handle, start: number): ResizeSession | null => {
    const els = elements();
    const ea = els.get(h.a);
    const eb = els.get(h.b);
    if (!ea || !eb) return null;
    const size = (el: HTMLElement) => (h.axis === 'x' ? el.getBoundingClientRect().width : el.getBoundingClientRect().height);
    const fa = fixedOf(ea, h.axis) * zoom;
    const fb = fixedOf(eb, h.axis) * zoom;
    const sa = Math.max(0, size(ea) - fa);
    const sb = Math.max(0, size(eb) - fb);
    let minA = Math.max(0, minPx(h.kind, h.a) * zoom - fa);
    let minB = Math.max(0, minPx(h.kind, h.b) * zoom - fb);
    if (minA + minB > sa + sb) {
      minA = Math.min(minA, sa);
      minB = Math.min(minB, sb);
    }
    return { h, sa, sb, wa: sizeOf(h.a, storedSize(h.kind, h.a)), wb: sizeOf(h.b, storedSize(h.kind, h.b)), minA, minB, start };
  };
  const sizesAt = (ss: ResizeSession, delta: number) => {
    const total = ss.sa + ss.sb;
    const na = clamp(ss.sa + delta, ss.minA, total - ss.minB);
    const w = ss.wa + ss.wb;
    const wa = total > 0 ? (w * na) / total : ss.wa;
    return { [ss.h.a]: wa, [ss.h.b]: w - wa };
  };
  const endResize = () => {
    const ss = rsz.current;
    rsz.current = null;
    if (ss) document.documentElement.classList.remove(`m-toolcanvas-resizing-${ss.h.axis}`);
    setActiveHandle(null);
    const sizes = liveRef.current;
    setLive(null);
    if (sizes) commit(applySizes(layout, sizes));
  };
  const onResizeDown = (e: ReactPointerEvent<HTMLDivElement>, h: Handle) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    const ss = session(h, h.axis === 'x' ? e.clientX : e.clientY);
    if (!ss) return;
    rsz.current = ss;
    e.currentTarget.setPointerCapture(e.pointerId);
    document.documentElement.classList.add(`m-toolcanvas-resizing-${h.axis}`);
    setActiveHandle(h.id);
  };
  const onResizeMove = (e: ReactPointerEvent<HTMLDivElement>, h: Handle) => {
    const ss = rsz.current;
    if (ss && ss.h.id === h.id) setLive(sizesAt(ss, (h.axis === 'x' ? e.clientX : e.clientY) - ss.start));
  };
  const onResizeKey = (e: ReactKeyboardEvent<HTMLDivElement>, h: Handle) => {
    const back = h.axis === 'x' ? 'ArrowLeft' : 'ArrowUp';
    const fwd = h.axis === 'x' ? 'ArrowRight' : 'ArrowDown';
    if (e.key !== back && e.key !== fwd) return;
    e.preventDefault();
    const ss = session(h, 0);
    if (!ss) return;
    const step = (e.shiftKey ? 4 : 1) * KEY_STEP * (e.key === back ? -1 : 1);
    commit(applySizes(layout, sizesAt(ss, step)));
  };

  // 瀑布 → 填充: component height ratios start over (equal split). 填充 → 瀑布 keeps them (unused).
  const prevMode = useRef(layoutMode);
  useEffect(() => {
    const was = prevMode.current;
    prevMode.current = layoutMode;
    if (was !== 'waterfall' || layoutMode !== 'fill') return;
    if (!layout.some((col) => col.containers.some((c) => c.items.some((i) => i.size != null)))) return;
    commit(mapItems(layout, (items) => items.map(bare)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layoutMode]);

  const addTo = (type: ToolType, containerKey: string): string | null => {
    const cur = layoutRef.current;
    const box = findBox(cur, containerKey);
    // fill: room is measured from the DOM, so a container already changed this tick is checked next time
    if (!box || (cur === layout && !roomFor(box))) return null;
    if (cur !== layout && !waterfall) return null;
    const item = maker(cur).item(type);
    commit(
      cur.map((col) => ({
        ...col,
        containers: col.containers.map((c) => (c.key === containerKey ? { ...c, items: [...c.items, item] } : c)),
      })),
    );
    // the container stays selected so several components can be added in a row; bring the new one into view
    requestAnimationFrame(() => elements().get(item.key)?.scrollIntoView({ block: 'nearest', inline: 'nearest' }));
    return item.key;
  };
  useImperativeHandle(apiRef, () => ({
    add: addTo,
    canAdd: (containerKey: string) => {
      const box = findBox(layout, containerKey);
      return !!box && roomFor(box);
    },
  }));

  const goTo = (key: string) => {
    const el = elements().get(key);
    if (!el) return;
    el.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
    // remove then re-add the class so a second click replays the outline
    setLocate(null);
    requestAnimationFrame(() => {
      void el.offsetWidth;
      setLocate(key);
    });
    window.clearTimeout(locateTimer.current);
    locateTimer.current = window.setTimeout(() => setLocate(null), 1600);
  };

  const closeBox = (box: ToolCanvasContainer) => {
    commit(
      layout
        .map((col) => ({ ...col, containers: col.containers.filter((k) => k.key !== box.key) }))
        .filter((col) => col.containers.length > 0),
    );
    if (sel === box.key || box.items.some((i) => i.key === sel)) select(null);
  };

  /** Delete / Backspace: remove the selected component (its container stays) or container (with its components). */
  const removeSelected = () => {
    if (!sel) return false;
    const box = findBox(layout, sel);
    if (box) {
      closeBox(box);
      return true;
    }
    if (!findItem(layout, sel)) return false;
    commit(mapItems(layout, (items) => items.filter((i) => i.key !== sel)));
    select(null);
    return true;
  };
  /** Ctrl / ⌘ + C: copy the selected component or container. */
  const copySelected = () => {
    if (!sel) return false;
    const box = findBox(layout, sel);
    const it = box ? undefined : findItem(layout, sel);
    if (!box && !it) return false;
    clipboard.node = structuredClone(box ?? it!);
    clipboard.kind = box ? 'box' : 'item';
    return true;
  };
  /**
   * Ctrl / ⌘ + V: paste a fresh copy (new keys and names, 联动 dropped) next to the selection.
   * A component goes under the selected component, or at the end of the selected container;
   * a container goes under the selected container (or the container of the selected component).
   * Fill mode refuses a component the container has no room for, like any other insert.
   */
  const pasteAtSelection = (): 'ok' | 'empty' | 'target' | 'full' => {
    if (!clipboard.node || !clipboard.kind) return 'empty';
    if (!sel) return 'target';
    const make = maker(layout);
    const freshItem = (it: ToolCanvasItem): ToolCanvasItem => {
      const copy = make.item(it.type);
      const { key: _k, name: _n, link: _l, size: _s, ...keep } = it;
      return { ...keep, key: copy.key, name: copy.name };
    };
    const selBox = findBox(layout, sel);
    const homeBox = selBox ?? layout.flatMap((c) => c.containers).find((b) => b.items.some((i) => i.key === sel));
    if (!homeBox) return 'target';
    let next: ToolCanvasColumn[];
    let placed: string;
    if (clipboard.kind === 'item') {
      if (!roomFor(homeBox)) return 'full';
      const item = freshItem(clipboard.node as ToolCanvasItem);
      const at = selBox ? homeBox.items.length : homeBox.items.findIndex((i) => i.key === sel) + 1;
      next = layout.map((col) => ({
        ...col,
        containers: col.containers.map((b) =>
          b.key === homeBox.key ? { ...b, items: [...b.items.slice(0, at), item, ...b.items.slice(at)] } : b,
        ),
      }));
      placed = item.key;
    } else {
      const src = clipboard.node as ToolCanvasContainer;
      const box = make.box(src.items.map(freshItem));
      next = layout.map((col) => {
        const i = col.containers.findIndex((b) => b.key === homeBox.key);
        return i < 0 ? col : { ...col, containers: [...col.containers.slice(0, i + 1), box, ...col.containers.slice(i + 1)] };
      });
      placed = box.key;
    }
    commit(next);
    select(placed);
    requestAnimationFrame(() => elements().get(placed)?.scrollIntoView({ block: 'nearest', inline: 'nearest' }));
    return 'ok';
  };

  const handleKey = (e: KeyboardEvent) => {
    if (e.defaultPrevented || preview || activeCanvas !== instance.current) return;
    const t = e.target as HTMLElement | null;
    if (t?.closest?.('input, textarea, select, [contenteditable="true"], .m-overlay')) return;
    if (document.querySelector('.m-overlay')) return; // a dialog is open
    const mod = e.ctrlKey || e.metaKey;
    const key = e.key.toLowerCase();
    if (e.key === 'Delete' || e.key === 'Backspace') {
      if (removeSelected()) e.preventDefault();
    } else if (e.key === 'Escape') {
      if (sel) {
        e.preventDefault();
        select(null);
      }
    } else if (mod && key === 'c') {
      if (copySelected()) {
        e.preventDefault();
        onShortcut?.('copy', clipboard.kind === 'box' ? 'container' : 'component');
      }
    } else if (mod && key === 'v') {
      e.preventDefault();
      const r = pasteAtSelection();
      onShortcut?.(r === 'ok' ? 'paste' : r === 'empty' ? 'paste-empty' : r === 'full' ? 'paste-full' : 'paste-no-target',
        clipboard.kind === 'box' ? 'container' : 'component');
    }
  };

  const keyRef = useRef(handleKey);
  keyRef.current = handleKey;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => keyRef.current(e);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      if (activeCanvas === instance.current) activeCanvas = null;
    };
  }, []);

  // A click on any blank area clears the selection: the page, the header bar, the side panel's
  // empty space, the empty part of a container (handled in onClick below). Only clicks on a control
  // keep it: buttons, inputs, selects, switches, Toolbar items, form fields, floating layers
  // (dialogs, menus, toasts, tooltips), or anything inside `data-keep-selection`.
  const selRef = useRef(sel);
  selRef.current = sel;
  useEffect(() => {
    const down = (e: PointerEvent) => {
      if (selRef.current == null) return;
      const t = e.target as Element | null;
      if (!t || !t.isConnected || rootRef.current?.contains(t)) return;
      if (
        t.closest(
          'button, a, input, textarea, select, [role="button"], [role="switch"], [role="slider"], [contenteditable="true"], ' +
            '.m-toolitem, .m-input, .m-select, .m-toggle, .m-field, .m-spcfg__toggle, .m-toolhdr__preview, ' +
            '[data-keep-selection], .m-overlay, .m-floating, .m-toaster, .m-tooltip',
        )
      )
        return;
      select(null);
    };
    document.addEventListener('pointerdown', down);
    return () => document.removeEventListener('pointerdown', down);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const linkOf = (it: ToolCanvasItem, live: boolean): ToolLinkProps | undefined => {
    const to = it.link != null ? findItem(layout, it.link) : undefined;
    if (!to) return undefined;
    return {
      type: to.type,
      name: to.name,
      tabIndex: live ? undefined : -1,
      onClick: live
        ? (e: ReactMouseEvent) => {
            e.stopPropagation();
            goTo(to.key);
          }
        : undefined,
    };
  };

  const stateOf = (it: ToolCanvasItem, boxDragged: boolean): ToolComponentState => {
    if (boxDragged || (ghost?.kind === 'item' && ghost.key === it.key)) return 'ghost';
    if (hit?.target.t === 'swap' && hit.target.item === it.key) return 'swap';
    return sel === it.key ? 'select' : 'rest';
  };

  const target = hit?.target;
  const reviewItem = reviewing && reviewTarget && sel === reviewTarget.key ? findItem(layout, reviewTarget.key) : undefined;
  const openReview = (item: ToolCanvasItem, clientX: number, clientY: number) => {
    pick(item.key);
    setReviewTarget({ key: item.key, anchor: { clientX, clientY } });
  };
  const ghostItem = ghost?.kind === 'item' ? findItem(layout, ghost.key) : undefined;
  const ghostBox = ghost?.kind === 'box' ? findBox(layout, ghost.key) : undefined;

  return (
    <div
      ref={setRoot}
      className={cx(
        'm-toolcanvas',
        preview && 'm-toolcanvas--preview',
        `m-toolcanvas--${layoutMode}`,
        zoom < 1 && 'is-fit',
        className,
      )}
      style={{ ...style, ['--m-tc-screen' as string]: `${screenHeight}px`, ['--m-tc-scale' as string]: scale }}
      {...rest}
      onClick={(e) => {
        onClick?.(e);
        // components / headers stop propagation; anything else that reaches here is blank canvas
        select(null);
      }}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onKeyDown={onKeyDown}
      onPointerDownCapture={() => {
        activeCanvas = instance.current;
      }}
      tabIndex={-1}
    >
      <div ref={stageRef} className="m-toolcanvas__stage" style={zoom < 1 ? { zoom } : undefined}>
      {layout.length === 0 ? (
        <div className={cx('m-toolcanvas__empty', target?.t === 'empty' && 'is-active')}>{emptyText}</div>
      ) : (
        layout.map((col) => (
          <div key={col.key} className="m-toolcanvas__col" data-col={col.key} style={{ flexGrow: sizeOf(col.key, col.size) }}>
            {col.containers.map((ctn) => {
              const boxDragged = ghost?.kind === 'box' && ghost.key === ctn.key;
              return (
                <ToolContainer
                  key={ctn.key}
                  data-ctn={ctn.key}
                  fill
                  name={ctn.name}
                  selected={sel === ctn.key}
                  style={{ flexGrow: sizeOf(ctn.key, ctn.size) }}
                  className={cx(boxDragged && 'is-dragging', locate === ctn.key && 'is-locate')}
                  onClose={() => closeBox(ctn)}
                  onClick={(e) => {
                    e.stopPropagation();
                    // the empty part of the body (under a waterfall stack) is blank canvas
                    const t = e.target as HTMLElement;
                    if (!t.closest('[data-item], .m-toolctn-box__header, .m-toolctn--fill, .m-toolcanvas__blank')) select(null);
                  }}
                  headerProps={{
                    draggable: !preview,
                    onDragStart: preview
                      ? undefined
                      : (e) => startDrag(e, { kind: 'box', key: ctn.key }, e.currentTarget.parentElement!),
                    // the close × sits in the header: closing must not re-select the closed box
                    onClick: (e) => {
                      if (!(e.target as HTMLElement).closest('.m-toolctn-box__close')) pick(ctn.key);
                    },
                  }}
                >
                  {preview ? (
                    ctn.items.length ? (
                      ctn.items.map((it) => (
                        <ToolPreview
                          key={it.key}
                          data-item={it.key}
                          fill
                          type={it.type}
                          name={it.name}
                          showName={it.showName ?? true}
                          src={it.src}
                          imageFit={it.imageFit}
                          content={it.content}
                          selected={sel === it.key}
                          style={waterfall ? undefined : { flexGrow: sizeOf(it.key, it.size) }}
                          className={cx(locate === it.key && 'is-locate')}
                          tabIndex={reviewing ? 0 : undefined}
                          onKeyDown={reviewing ? event => {
                            if (event.target !== event.currentTarget || !['Enter', ' '].includes(event.key)) return;
                            event.preventDefault();
                            const bounds = event.currentTarget.getBoundingClientRect();
                            openReview(it, bounds.left, bounds.top);
                          } : undefined}
                          onClick={event => {
                            if (!reviewing) { pick(it.key); return; }
                            const origin = event.target as Element;
                            if (!event.currentTarget.contains(origin) || origin.closest('button,input,select,textarea,a,video,object,[role="slider"],[role="menuitem"]')) return;
                            openReview(it, event.clientX, event.clientY);
                          }}
                        />
                      ))
                    ) : (
                      <div className="m-toolcanvas__blank" onClick={() => pick(ctn.key)}>
                        空容器
                      </div>
                    )
                  ) : ctn.items.length ? (
                    ctn.items.map((it) => (
                      <ToolComponent
                        key={it.key}
                        data-item={it.key}
                        fill
                        type={it.type}
                        name={it.name}
                        sub={it.sub}
                        link={linkOf(it, true)}
                        showName={it.showName ?? true}
                        state={stateOf(it, boxDragged)}
                        style={waterfall ? undefined : { flexGrow: sizeOf(it.key, it.size) }}
                        className={cx(locate === it.key && 'is-locate')}
                        draggable
                        onDragStart={(e) => startDrag(e, { kind: 'item', key: it.key }, e.currentTarget)}
                        onClick={() => pick(it.key)}
                      />
                    ))
                  ) : (
                    <ToolComponent
                      fill
                      state={target?.t === 'insert' && target.ctn === ctn.key ? 'active' : 'rest'}
                      onClick={() => pick(ctn.key)}
                    />
                  )}
                </ToolContainer>
              );
            })}
          </div>
        ))
      )}
      </div>
      {!preview && !ghost && !hit && handles.length > 0 && (
        // clipped layer: handles can never change the canvas' scroll size (which would re-measure in a loop)
        <div className="m-toolcanvas__rszlayer" style={{ height: layerH || undefined }}>
        {handles.map((h) => (
          <div
            key={h.id}
            className={cx('m-toolcanvas__rsz', `m-toolcanvas__rsz--${h.axis}`, activeHandle === h.id && 'is-active')}
            style={{ left: h.x, top: h.y, width: h.w, height: h.h }}
            role="separator"
            aria-orientation={h.axis === 'x' ? 'vertical' : 'horizontal'}
            aria-label={h.kind === 'col' ? '调整列宽' : h.kind === 'box' ? '调整容器高度' : '调整组件高度'}
            tabIndex={0}
            onPointerDown={(e) => onResizeDown(e, h)}
            onPointerMove={(e) => onResizeMove(e, h)}
            onPointerUp={endResize}
            onPointerCancel={endResize}
            onKeyDown={(e) => onResizeKey(e, h)}
            onClick={(e) => e.stopPropagation()}
          >
            <span className="m-toolcanvas__rsz-bar" />
          </div>
        ))}
        </div>
      )}
      {bars.length > 0 && (
        <div className="m-toolcanvas__sblayer" aria-hidden>
          {bars.map((b) => (
            <div
              key={b.id}
              className={cx('m-toolcanvas__thumb', dragBar === b.id && 'is-active')}
              style={{ left: b.x, top: b.y, height: b.h }}
              onPointerDown={(e) => onBarDown(e, b)}
              onPointerMove={(e) => onBarMove(e, b)}
              onPointerUp={onBarUp}
              onPointerCancel={onBarUp}
              onClick={(e) => e.stopPropagation()}
            />
          ))}
        </div>
      )}
      {hit?.bar && (
        <div
          className={cx('m-toolcanvas__bar', hit.bar.out && 'm-toolcanvas__bar--out')}
          style={{ left: hit.bar.x, top: hit.bar.y, width: hit.bar.w, height: hit.bar.h }}
          aria-hidden
        />
      )}
      {reviewItem && reviewTarget && <ReviewInput key={reviewItem.key} className="m-toolcanvas__review" autoFocus
        anchor={reviewTarget.anchor} defaultValue={reviews?.[reviewItem.key]?.reason}
        onClick={event => event.stopPropagation()} onDismiss={() => select(null)}
        onJudge={decision => { onReview?.(reviewItem, decision); select(null); }} />}
      {ghost &&
        createPortal(
          ghostItem ? (
            <ToolComponent
              ref={ghostRef}
              className="m-toolctn--float"
              style={{ width: ghost.w, height: ghost.h }}
              type={ghostItem.type}
              name={ghostItem.name}
              sub={ghostItem.sub}
              link={linkOf(ghostItem, false)}
              showName={ghostItem.showName ?? true}
              aria-hidden
            />
          ) : ghostBox ? (
            <ToolContainer
              ref={ghostRef}
              fill
              className="m-toolctn-box--float"
              style={{ width: ghost.w, height: ghost.h }}
              name={ghostBox.name}
              aria-hidden
            >
              {ghostBox.items.length ? (
                ghostBox.items.map((it) => (
                  <ToolComponent
                    key={it.key}
                    fill
                    type={it.type}
                    name={it.name}
                    sub={it.sub}
                    link={linkOf(it, false)}
                    showName={it.showName ?? true}
                  />
                ))
              ) : (
                <ToolComponent fill />
              )}
            </ToolContainer>
          ) : null,
          document.body,
        )}
    </div>
  );
});
