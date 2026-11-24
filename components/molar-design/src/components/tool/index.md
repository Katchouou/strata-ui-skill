# Tool 工具（类型图标 · 操作面板项 · 默认工具栏 · 容器 · 画布拖放 / 预览）

工具编辑页用的基础件。Figma Tool types `2178:26697`、tool operating panel item `2185:26771`、默认工具栏 `2178:26358`、Tool Container set,以及编辑页场景「编辑-拖动添加组件/容器」「编辑-容器内移动组件(包括跨容器)」「编辑-容器内交换组件」「编辑-移动组件至容器外」,以及预览页「预览-容器最小高度128，组件96」(Component Preview `2190:27530`)。

## 1 · 引入

```tsx
import {
  ToolTypeIcon, ToolItem, Toolbar, DefaultToolbar, DEFAULT_TOOLBAR_ITEMS, TOOL_DRAG_TYPE,
  ToolCanvas, ToolComponent, ToolContainer, ToolPlaced, ToolLink, ToolPreview,
} from '@molar/design-system';
// 图标
import {
  ToolTypeMarkdownIcon, ToolTypeImageIcon, ToolTypeAudioIcon,
  ToolTypePdfIcon, ToolTypeVideoIcon, ToolTypeTextIcon,
  ToolContainerIcon, ClipboardIcon,
} from '@molar/design-system';
```

## 2 · 用法

```tsx
// 类型图标:28×28 渐变方块
<ToolTypeIcon type="markdown" />

// 单个操作面板项
<ToolItem icon={<ToolTypeTextIcon />} label="文本" />
<ToolItem icon={<ToolTypeTextIcon />} label="文本" selected />

// 默认工具栏:使用规范内置的条目、顺序、分隔线和图标
const [active, setActive] = useState<Key | null>(null);
<DefaultToolbar
  activeKey={active}
  onChange={setActive}
/>

// 编辑页:工具栏 + 画布,画布接收工具栏拖进来的条目
const [layout, setLayout] = useState<ToolCanvasColumn[]>([]);
const [sel, setSel] = useState<string | null>(null);
<div style={{ display: 'flex' }}>
  <Toolbar items={...} />
  <ToolCanvas value={layout} onChange={setLayout} selectedKey={sel} onSelect={setSel} />
  <SidePanel kind="config" title="组件设置">…</SidePanel>
</div>

// 布局数据:列 → 容器 → 组件。link 写另一个组件的 key,就会显示「联动」标签
const layout: ToolCanvasColumn[] = [
  {
    key: 'col-a',
    containers: [
      {
        key: 'ctn-1',
        name: 'Container_1',
        items: [
          { key: 'audio-1', type: 'audio', name: 'Audio_1', link: 'video-1' },
          { key: 'video-1', type: 'video', name: 'Video_1', link: 'audio-1' },
        ],
      },
    ],
  },
];

// 预览模式:同一份布局,组件渲染真实内容(配合 ToolHeader 的「预览」开关)
const [preview, setPreview] = useState(false);
<ToolHeader title="问卷设置" preview={preview} onPreviewChange={setPreview} />
<ToolCanvas mode={preview ? 'preview' : 'edit'} value={layout} onChange={setLayout} selectedKey={sel} onSelect={setSel} />
// 组件内容和展示标题写在 item 上;点选组件后在侧边面板切 showName
{ key: 'audio-1', type: 'audio', name: 'Audio_1', src: '/media/a.m4a', showName: false }
<SidePanelToggle label="展示标题" checked={item.showName ?? true} onChange={(v) => update(item.key, { showName: v })} />

// 单独用预览卡
<ToolPreview type="text" name="Text_1" content="A dog is a type of domesticated animal." />
<ToolPreview type="image" name="Image_1" src="/media/cover.png" showName={false} />

// 静态展示单个状态
<ToolComponent />                                              // 空态
<ToolComponent state="select" type="video" name="Video_1" link={{ type: 'audio', name: 'Audio_1' }} />
<ToolContainer name="Container_1" selected>
  <ToolPlaced type="markdown" name="Markdown_1" />
</ToolContainer>

// 自己写放置区(不用 ToolCanvas 时):dataTransfer 里是条目的 key(字符串)
<div
  onDragOver={(e) => {
    if (e.dataTransfer.types.includes(TOOL_DRAG_TYPE)) e.preventDefault();
  }}
  onDrop={(e) => {
    const key = e.dataTransfer.getData(TOOL_DRAG_TYPE); // 'text' / 'image' / ...
  }}
/>
```

`ToolType*Icon` 是 12 单位的图形,放进 16px 的工具栏图标位时就是 Figma 的 16px 版本(同一图形等比放大),不需要另一套图标。

## 3 · 选哪种 / 状态

**类型图标 `type`**:`markdown` / `image` / `audio` / `pdf` / `video` / `text`。6 种外观一致,只换图形。

**ToolItem 状态**

| 状态 | 写法 | 效果 |
|---|---|---|
| Rest | 默认 | 透明底,#8894AE,圆角 16 |
| 品牌色 Rest | `tone="brand"` 或 `key="container"` | 透明底,#51A2FF,圆角 16；不代表 Select |
| Hover | 鼠标悬停(静态展示用 `className="is-hover"`) | 底 #242628,#F2F2F2,圆角 12 |
| Select | `selected` | 底 #242628 + 1px #51A2FF 描边,#51A2FF,圆角 12 |
| 拖动中(原地) | `dragging` | Select 去掉描边,整体 50% 可见度 |

**默认工具栏**

- 页面使用规范工具栏时优先用 `DefaultToolbar`;它内置条目、顺序、分隔线、图标和容器品牌色 Rest。
- 当前项是 Select 状态(带描边)。不传 `activeKey` 时是非受控,初始值用 `defaultActiveKey`(默认不选)。
- `Toolbar` 会把规范条目 `key: 'container'` 默认识别为 `tone: 'brand'`;即使不传 `tone`,它在没有 `activeKey` 时仍是 Rest,只显示蓝色文字和图标,不显示 Select 背景或描边。显式 `tone` 可以覆盖默认色调。
- 条目可以拖动(原生 HTML 拖放)。拖动时原地的条目变成「拖动中」,跟着鼠标走的是一份 Select 状态的条目。
- 拖动不改变当前选中项,只有点击才触发 `onChange`。
- 放置区自己写:`onDragOver` 里判断 `TOOL_DRAG_TYPE` 后 `preventDefault()`,`onDrop` 里用 `getData(TOOL_DRAG_TYPE)` 取 key。
- 不需要拖动时传 `draggable={false}`。

**ToolComponent 状态 `state`**(单组件容器)

| 状态 | 效果 | 什么时候 |
|---|---|---|
| `rest` | #0B0D0E + 1px #242628 | 默认 |
| `select` | 2px #51A2FF | 选中的组件 |
| `swap` | 2px #51A2FF + 8% 蓝底 | 拖一个组件到它中部,放下会交换 |
| `ghost` | #17191A 无描边 | 被拖走的组件留在原地(画布里内容 40% 可见) |
| `active` | 2px #51A2FF@50% + 8% 蓝底 | 拖到一个空容器上 |

不传 `type` 就是空态「空容器，拖组件到此处」。

**ToolCanvas 拖放规则**

| 拖什么 | 放到哪 | 提示 | 结果 |
|---|---|---|---|
| 工具栏「容器」或组件 | 空画布 | 整块画布 Active(#51A2FF 描边 + 8% 蓝) | 新建一列 + 一个容器 |
| 工具栏组件 / 画布上的组件 | 两个组件之间 | 2px #51A2FF 蓝线 | 插到容器里这个位置(可跨容器) |
| 工具栏组件 / 画布上的组件 | 空容器 | 空态变 Active | 放进这个容器 |
| 画布上的组件 | 另一个组件中部(高度 25%~75%) | 目标变 Swap | 两个组件交换位置(可跨容器) |
| 工具栏组件 / 画布上的组件 | 容器头部 / 容器底边 8px 内 | 2px #44DAB9 绿条 | 移出容器,在这里新建一个容器装它 |
| 任何东西 | 列的左右两侧 16px 内 | 竖向绿条 | 在这里新建一列 |
| 工具栏「容器」/ 拖容器头部 | 容器之间 | 绿条 | 新建空容器 / 移动整个容器 |

**ToolCanvas 布局模式 `layoutMode`**(由顶部「填充 / 瀑布」切换,作用于整个画布)

| | 填充 `fill`(默认) | 瀑布 `waterfall` |
|---|---|---|
| 组件高度 | 撑满容器,同容器内按权重(`size`)分配,全部可见 | 由内容撑出,自上而下堆叠;最后一个组件下边有 1px #242628 描边 |
| 容器滚动 | 不滚动;所有组件压到最小高仍放不下时,画布内容变高、画布整体纵向滚动,比例不变 | 内容超出时容器自己纵向滚动;横向不滚动(宽内容在组件内部横向滚动) |
| 画布高度 | 固定 1.0 屏(`screenHeight`,默认 796) | 内容高 `heightScale` 1.0–3.0 屏,画布本身一屏高、纵向滚动查看;`fit` = 适应:整张画布等比缩到一屏、不滚动,卡片中间的图标和名字反向放大保持可读,仍可拖放和调整大小 |
| 插入 | 容器剩余空间放不下一个 96 高的组件时拒绝(拖放不显示落点,快捷添加返回 `null`) | 不限制 |
| 可拖的边 | 列、容器、组件 | 列、容器(组件高度由内容决定) |

- 瀑布 → 填充:组件的高度比例(`size`)清掉,重新均分;填充 → 瀑布:比例保留,但不参与渲染。
- 画布高度和适应由使用方保存(见 playground):切回填充时传 `heightScale={1}`,再切回瀑布时传回之前的值。

**选中与快捷键**(编辑模式,作用于最后点过的那块画布;在输入框里打字、或有弹窗打开时不触发)

| 操作 | 效果 |
|---|---|
| 点组件 / 容器头部 | 选中 |
| 点任何空白处 | 取消选中:页面、顶部工具栏的空白、侧边面板的空白、画布空白、容器里组件下方的空白都算。只有点控件才保留:按钮、输入框、下拉框、开关、表单项、工具栏条目、弹窗 / 下拉菜单 / Toast / Tooltip;其他要保留的区域加 `data-keep-selection` |
| Esc | 取消选中 |
| Delete / Backspace | 删除选中项:组件只删它,容器留下;容器连同里面的组件 |
| Ctrl / ⌘ + C | 复制选中的组件或容器 |
| Ctrl / ⌘ + V | 粘贴一份新副本(新的 key 和名字,不带联动):组件放在选中组件下面,或选中容器的末尾;容器放在选中容器(或选中组件所在容器)下面。填充模式空间不足时不粘贴 |

复制 / 粘贴后触发 `onShortcut(action, 'component' | 'container')`,`action` 为 `'copy' | 'paste' | 'paste-empty' | 'paste-no-target' | 'paste-full'`,页面据此弹 Toast。剪贴板在同一页面的所有画布之间共用。

**滚动条**:画布和容器内容区不用浏览器自带滚动条(它出现时会占宽、把列挤窄),改为画在内容上方的滑块:透明轨道,4px 宽、rgba(136,148,174,.35) 圆角滑块,悬停 / 拖动时 .6;可拖动,跟随滚轮。组件内部的宽内容仍用细的原生滚动条,轨道透明。

**快捷添加**:容器选中时,点左侧工具栏的组件按钮,按顺序追加到这个容器末尾。用 `apiRef` 拿到 `ToolCanvasApi`:

```tsx
const canvas = useRef<ToolCanvasApi>(null);
<ToolCanvas apiRef={canvas} … />
<Toolbar onChange={(key) => {
  if (selectedIsContainer && isToolType(key)) {
    if (!canvas.current?.add(key, selectedKey)) toast.warning('容器空间不足，无法继续添加组件');
  }
}} />
```

`add(type, containerKey)` 返回新组件的 key,填充模式空间不足时返回 `null`;`canAdd(containerKey)` 只做判断。添加后容器保持选中,可以连续点。

**ToolCanvas 调整大小**(编辑模式)

| 拖哪条边 | 改什么 | 最小 |
|---|---|---|
| 相邻两列之间 | 两列的宽度 | 每列 200 |
| 同一列里上下两个容器之间 | 两个容器的高度 | 128,且里面每个组件不小于自己的最小高 |
| 同一容器里上下两个组件之间(只在填充) | 两个组件的高度 | 96,或组件内容(名字行 + 组件 + 联动标签)需要的高度 |

- 鼠标移到边上:光标变成调整大小,整条边亮起一根 2px #51A2FF 蓝线(横边占满整列宽,列之间的竖边占满整列高);按住拖动即可,拖动中蓝线一直亮着。
- 只改这条边两侧的两块,其他不动;总宽 / 总高不变。
- 键盘:Tab 聚焦到边上,方向键每次 16px,按住 Shift 每次 64px。
- 结果存在布局里(`size`,按比例),通过 `onChange` 传出。组件移到别的容器、容器移到别的列时,`size` 清掉,在新位置按默认份额;交换两个组件时位置的高度不变。
- 拖放组件 / 容器时不显示调整边;预览模式不能调整,但沿用编辑里调好的比例。

**ToolCanvas `mode`**

| 模式 | 组件 | 拖放 | 尺寸 | 选中 |
|---|---|---|---|---|
| `edit`(默认) | 占位卡:类型图标 + 名字 + 联动标签 | 可以 | 列里的容器平分高度 | 2px #51A2FF |
| `preview` | `ToolPreview`:名字那一行 + 真实内容(文本 / 图片 / 音视频播放器 / PDF) | 不可以,容器 × 隐藏 | 容器最小高 128,组件最小高 96,内容超出时这一列可滚动 | 2px #51A2FF |
| `review` | 同预览；点击具体组件时，在鼠标点击处打开可拖动的 `ReviewInput` | 同预览 | 同预览 | 红叉判错、蓝勾判对；顶栏「打回」不触发组件审核 |

- 三种模式都能点选组件。名字那一行(展示标题)由 item 的 `showName` 控制,默认显示:编辑模式画在占位卡顶部,预览和审核画在内容上方。
- 预览里每个容器的最后一个组件撑满剩余高度(Figma 里最后一块是 grow)。
- 没有内容(没传 `src` / `content`)时显示「暂无内容」。

- 被拖走的组件或容器留在原地是 Ghost 样式,跟着鼠标走的是一份同尺寸的卡片(1px #51A2FF@50% 描边)。
- 放下后会选中刚放下的组件(拖容器则选中容器),`onSelect` 会触发。
- 组件移走后,原来的容器留下来变空容器;列里最后一个容器被移走或关闭,这一列也去掉。
- 点「联动」标签:画布滚动到被联动的组件,并给它闪一下 2px #51A2FF 定位描边(约 1.5 秒淡出)。
- 点容器头部选中容器,点组件选中组件,点画布空白处取消选中;容器头部 × 关闭容器(连同里面的组件)。
- 新组件的 key / 名字自动生成:`audio-3` / `Audio_3`、`container-2` / `Container_2`,不会和已有的重复。

## 4 · API

### ToolTypeIcon

| Prop | 类型 | 说明 |
|---|---|---|
| `type` | `'markdown' \| 'image' \| 'audio' \| 'pdf' \| 'video' \| 'text'` | 必填 |
| `className` / `style` | | 作用在外层 `span` |

### ToolItem

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `icon` | `ReactNode` | 必填 | 16×16 图标 |
| `label` | `ReactNode` | 必填 | 文字 |
| `tone` | `'neutral' \| 'brand'` | `key="container"` 时为 `'brand'`，其他为 `'neutral'` | Rest 色调；不代表 Select |
| `selected` | `boolean` | `false` | Select 状态 |
| `dragging` | `boolean` | `false` | 拖动中留在原地的样式;`Toolbar` 会自己设置 |
| `onClick` / `disabled` 等 | `button` 属性 | | 渲染为 `<button type="button">` |

### Toolbar

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `items` | `ToolbarItem[]` | 必填 | `{ key, icon, label }` 或 `{ type: 'divider' }` |
| 条目 `tone` | `'neutral' \| 'brand'` | `key="container"` 时为 `'brand'`，其他为 `'neutral'` | `brand` 只改变该条目的 Rest 颜色 |
| `activeKey` | `Key \| null` | — | 受控当前项 |
| `defaultActiveKey` | `Key \| null` | `null` | 非受控初始项 |
| `onChange` | `(key) => void` | — | 点击条目时触发(拖动不触发) |
| `draggable` | `boolean` | `true` | 条目是否可拖动 |
| `className` / `style` | | | 作用在外层 `div` |

### DefaultToolbar

`DefaultToolbar` 是默认工具栏的组合组件,不需要传 `items`;它使用 `DEFAULT_TOOLBAR_ITEMS` 作为规范配置。需要其他条目或顺序时再使用 `Toolbar`。

| 导出 | 说明 |
|---|---|
| `DefaultToolbar` | 规范默认工具栏组件 |
| `DEFAULT_TOOLBAR_ITEMS` | 规范默认条目配置,用于需要读取同一份条目的场景 |

### ToolCanvas

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` | `ToolCanvasColumn[]` | — | 受控布局 |
| `defaultValue` | `ToolCanvasColumn[]` | `[]` | 非受控初始布局 |
| `onChange` | `(value) => void` | — | 放下 / 关闭容器后,传整份新布局 |
| `selectedKey` | `string \| null` | — | 受控选中项(组件或容器的 key) |
| `defaultSelectedKey` | `string \| null` | `null` | 非受控初始选中 |
| `onSelect` | `(key \| null) => void` | — | 点击或放下时触发,点空白处传 `null` |
| `resolveToolbarKey` | `(key: string) => ToolType \| 'container' \| null` | 见说明 | 工具栏条目 key 对应放下什么。默认 `'container'` → 容器,6 种类型 key → 对应组件,其他(如 `questionnaire`,问卷要先有导入数据)不接收 |
| `emptyText` | `ReactNode` | `'从左侧拖入组件，或拖到画布空白处新建容器'` | 空画布文案 |
| `mode` | `'edit' \| 'preview' \| 'review'` | `'edit'` | 见「ToolCanvas `mode`」 |
| `reviews` | `Readonly<Record<string, ReviewDecision>>` | — | 当前帧按组件 key 保存的判定；重新打开该组件时回显其原因 |
| `onReview` | `(item, decision) => void` | — | 判对或判错时触发，Esc 仅关闭，不提交 |
| `layoutMode` | `'fill' \| 'waterfall'` | `'fill'` | 见「布局模式」 |
| `heightScale` | `number` | `1` | 瀑布画布高度(屏),1–3;填充始终 1 |
| `screenHeight` | `number` | `796` | 一屏的高度(px) |
| `fit` | `boolean` | `false` | 适应(瀑布且 `heightScale` > 1 时生效) |
| `apiRef` | `Ref<ToolCanvasApi>` | — | `add` / `canAdd`,快捷添加用 |
| `onShortcut` | `(action, what) => void` | — | 复制 / 粘贴后回调,见「选中与快捷键」 |
| `className` / `style` | | | 作用在画布外层;默认高 796,`flex: 1` |

数据结构(key 在整份布局里唯一):

```ts
interface ToolCanvasColumn { key: string; containers: ToolCanvasContainer[]; size?: number }  // size:宽度份额,默认 1
interface ToolCanvasContainer { key: string; name: string; items: ToolCanvasItem[]; size?: number }  // size:高度份额
interface ToolCanvasItem {
  key: string;
  type: ToolType;
  name: string;
  sub?: string;   // 第二行,默认按类型:文本 / 图像 / 音频 / 视频 / 源码 / PDF
  link?: string;  // 被联动组件的 key,显示「联动」标签
  showName?: boolean; // 展示标题,预览里显示名字那一行,默认 true
  src?: string;       // 预览内容:图片 / 音频 / 视频 / PDF 地址
  imageFit?: 'thumbnail' | 'contain'; // 图片缩略展示，或跟随分配的内容区等比完整展示
  content?: string;   // 预览内容:文本 / Markdown(按纯文本显示,保留换行)
  size?: number;      // 在容器里的高度份额,默认 1(拖边调整后写入)
}
```

### ToolPreview

预览卡(Figma Component Preview)。`ToolCanvas` 预览模式里每个组件就是它。

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `type` | `ToolType` | 必填 | 决定名字行的小图标和内容怎么画 |
| `name` | `ReactNode` | 必填 | 名字行文字;不展示时作为 `aria-label` |
| `showName` | `boolean` | `true` | 展示标题 |
| `src` | `string` | — | 图片 / 音频 / 视频 / PDF 地址;音视频直接用 `AVPlayer` |
| `imageFit` | `'thumbnail' \| 'contain'` | `'thumbnail'` | 缩略图沿用 64px 高；截图是大图查看区时用 `contain`，按实际内容区等比居中、允许留黑、不裁切。父级需分配显示高度；`fill` 单独使用只控制卡片。`ToolCanvas` 中设在对应图片 item 上。 |
| `content` | `ReactNode` | — | 文本 / Markdown 内容 |
| `selected` | `boolean` | `false` | 2px #51A2FF 内描边 |
| `fill` | `boolean` | `false` | 填满父级(画布里用) |
| `emptyText` | `ReactNode` | `'暂无内容'` | 没有内容时 |

### ToolComponent

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `type` | `ToolType` | — | 不传就是空态 |
| `name` | `ReactNode` | — | 标题,超过 128 宽显示「…」 |
| `sub` | `ReactNode` | 按类型 | 第二行 |
| `link` | `ToolLinkProps` | — | 「联动」标签 |
| `state` | `'rest' \| 'select' \| 'swap' \| 'ghost' \| 'active'` | `'rest'` | 状态外观 |
| `showName` | `boolean` | `false` | 展示标题:卡片顶部加名字那一行(和预览同样式)。画布里按 item 的 `showName` 传,默认开 |
| `emptyText` | `ReactNode` | `'空容器，拖组件到此处'` | 空态文案 |
| `fill` | `boolean` | `false` | 填满父级(画布里用),描边画在内侧 |

### ToolContainer

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `name` | `ReactNode` | 必填 | 头部名字,如 `Container_1` |
| `selected` | `boolean` | `false` | #51A2FF 描边 |
| `onClose` | `() => void` | — | 头部 × |
| `headerProps` | `div` 属性 | — | 传给头部(画布用它做拖动手柄) |
| `fill` | `boolean` | `false` | 填满父级,去掉外描边和圆角(画布里用) |
| `children` | `ReactNode` | | 内容区 |

### ToolPlaced

容器内容区里的一行:类型图标 + 标题 / 副标题。`type`、`name` 必填,`sub` 默认按类型。

### ToolLink

「联动」标签,渲染为 `<button>`。`type`(被联动组件的类型,决定小图标)、`name` 必填,`label` 默认 `'联动'`,`onClick` 自己接。

### TOOL_DRAG_TYPE

`'application/x-molar-tool'`。工具栏拖动时写进 `dataTransfer` 的类型,值是条目 `key` 转成的字符串。

## 5 · 尺寸规格

- **类型图标**:28 × 28,内边距 8,圆角 4,背景 `linear-gradient(322deg, #17191A, #2D3639)`,图形 12 × 12 #AAAAAA。
- **ToolItem**:高 36,内边距 8 × 12,图标与文字间距 8,图标 16,文字 14 / 20;宽度随内容,在工具栏里固定 126。
- **默认工具栏**:宽 150,高 796(与参考一致,需要时用 `style` 改),底 #17191A,1px #242628 描边,内边距 12 / 0 / 8 / 12,条目间距 4,左侧两角圆角 16。
- **分隔线**:126 × 1,#242628,上下外边距 8。
- **拖动**:跟手的条目宽度与原条目一致,保持按下时的抓取点,`z-index` 700(在弹窗、浮层、Toast、Tooltip 之上)。
- **单组件容器**:475 × 180(最小高),内边距 8 × 32,内容居中、间距 8;类型图标 28 + 间距 16 + 标题 / 副标题 12 / 20。
- **联动标签**:高 24,内边距 6 × 12,圆角 8,底 #006AFF@20%;「联动」#006AFF,分隔线 1 × 12,小图标 12 + 名字 #51A2FF。
- **容器**:宽 475,圆角 8,1px #323638(选中 #51A2FF);头部高 32,内边距 4 × 8,底 #242628;拖动图标位 32 × 32(图标 16)、名字 12 #AAAAAA、关闭 24 × 24(× 图标 24,叉 6 × 6 #5C5C63,悬停底 rgba(136,148,174,.1)、叉 #F2F2F2);内容区最小高 180,底 #0B0D0E。
- **画布**:底 #17191A,内边距 8,列间距 4;每列 1px #323638、圆角 8,列里的容器平分高度,组件之间 1px #242628 分隔。
- **落点**:蓝线 / 绿条都是 2px,横向占满整列宽;蓝 #51A2FF,绿 #44DAB9。
- **调整边**:可拖区域 8px(列之间 10px)居中压在边上;蓝线 2px #51A2FF,占满整条边,悬停 / 拖动 / 键盘聚焦时出现。
- **预览卡**:单独用时宽 550、圆角 4、1px #242628。名字行高 32,内边距 4 × 8,底 #17191A,下边 1px #242628;图标位 24(图标 12 #F2F2F2)+ 间距 4 + 名字 12 / 20 #F2F2F2。内容区底 #0B0D0E,最小高 64,内边距 16 × 8;文本 14 / 20 #F2F2F2;图片高 64、等比;PDF 高 360;音频内容区高 237。
- **预览画布**:容器最小高 128,组件最小高 96,组件之间 1px #242628。
- **编辑卡的名字行**:和预览名字行一样(高 32,#17191A,下边 1px #242628),贴在卡片顶部;卡片上内边距变 40,占位内容在剩余区域居中。

## 6 · 不要这样用

- 不要自己给工具栏条目加 `dragging`,`Toolbar` 在拖动开始和结束时会自己切换。
- 放置区的 `onDragOver` 不要漏掉 `preventDefault()`,否则浏览器不允许放下。
- 不要给类型图标换颜色或底色,6 种类型共用一套外观。
- 不要用 `ToolTypeIcon` 当按钮,它只是展示;可点击的条目用 `ToolItem`。
- 不要在布局里用重复的 key(组件、容器、列共用一个 key 空间),联动和拖放都按 key 找元素。
- 不要在 `ToolCanvas` 外面再包一层自己的 `onDrop` 去改布局,改布局只走 `onChange`。
- 不要给 `ToolComponent` 手动传 `ghost` / `swap` 来做拖动效果,画布会自己切换;这两个状态只用于静态展示。
- 不要为了预览另存一份布局。编辑和预览用同一个 `value`,只切 `mode`,展示标题、调整过的大小等设置才不会丢。
- 不要自己给列 / 容器 / 组件写死宽高,大小用布局里的 `size`,画布按比例分配。
