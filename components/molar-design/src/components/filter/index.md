# Filter 筛选

列表页工具栏的筛选按钮、按钮组,以及多条件筛选面板。Figma Filter `2081:7611`,Filter Group 面板 `2102:8609`。

本目录导出三个组件:

| 组件 | 是什么 |
|---|---|
| `Filter` | 筛选按钮本身(只是触发器,不自带弹层) |
| `FilterGroup` | 一行筛选按钮 / 搜索框,间距 12 |
| `FilterPanel` | 多条件面板:每行"字段 + 值",底部"清除 / 应用筛选" |

弹层统一用 `Dropdown` 打开。Filter 放进 Dropdown 后,面板打开期间自动显示 Active 边框,不用手动传 `active`。

## 1 · 引入

```tsx
import { Filter, FilterGroup, FilterPanel, Dropdown, Search, type FilterCondition } from '@molar/design-system';
```

## 2 · 用法

单项筛选(点开一个列表,选中后按钮显示所选值):

```tsx
<Dropdown menu={{ mode: 'single', items: STATUS_ITEMS, selectedKeys: status ? [status] : [],
  onSelectionChange: ([k]) => setStatus(k as string) }}>
  <Filter label={status ? STATUS_TEXT[status] : undefined} />
</Dropdown>
```

多条件筛选(打开 FilterPanel,应用后按钮显示条件数):

```tsx
const [applied, setApplied] = useState<FilterCondition[]>([]);
const [draft, setDraft] = useState<FilterCondition[]>([]);

<FilterGroup>
  <Dropdown
    onOpenChange={(open) => open && setDraft(applied.length ? applied : [{ field: null, value: null }])}
    panel={({ close }) => (
      <FilterPanel
        fields={FIELDS}
        values={(field) => VALUES[field as string] ?? []}
        conditions={draft}
        onConditionsChange={setDraft}
        onApply={(rows) => { setApplied(rows); close(); }}
        onClear={() => setApplied([])}
      />
    )}
  >
    <Filter type="multi" count={applied.length} selected={applied.length > 0} />
  </Dropdown>
  <Search value={keyword} onChange={(e) => setKeyword(e.target.value)} />
</FilterGroup>
```

FilterPanel 的行为:

- 每行左边选字段、右边选值,都是单选下拉。换了字段后,该行的值会清空。
- 左边还没选字段时,同一行右边的值框是禁用的(40% 透明度,点不开)。选了字段后才可选值。字段没有可选值时值框同样禁用。
- 两个下拉弹出的是深色 Regular 菜单(#0B0D0E),和 #242628 的面板区分开;菜单与各自的选择框同宽。
- "添加筛选条件"加一行空行,右侧减号删除该行。
- "应用筛选"只把字段和值都选了的行传给 `onApply`。
- "清除"把面板重置为一行空行,再调用 `onClear`。

## 3 · Filter 的类型和状态

| `type` | Figma Type | 宽 | 内容 |
|---|---|---|---|
| `default`(默认) | Default | 136 | 图标 + 文字(默认"选择")+ 右侧下拉箭头 |
| `multi` | Multi Group | 84 | 漏斗图标 + "筛选" + 条件数 |

| 状态 | 怎么得到 | 样式 |
|---|---|---|
| Rest | 默认 | 无边框,文字 #8894AE |
| Hover | 鼠标悬停 | 边框 #51A2FF 50% |
| Active | 放在 Dropdown 里且面板打开,或 `active` | 边框 #006AFF 80% |
| Selected | `selected` | 边框 #51A2FF 50%,文字和图标 #51A2FF,`multi` 显示 `count` |
| Disable | `disabled` | 40% 透明度,不可点击 |

## 4 · API

### Filter

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `type` | `'default' \| 'multi'` | `'default'` | 见第 3 节 |
| `label` | `ReactNode` | `'选择'` / `'筛选'` | 按钮文字;选了值后传入所选值 |
| `icon` | `ReactNode \| null` | 圆圈 / 漏斗 | 16×16 前置图标,`null` 隐藏 |
| `count` | `number` | — | 仅 `multi`:已应用的条件数,只在 `selected` 时显示 |
| `active` | `boolean` | 跟随 Dropdown | 强制显示 Active 边框 |
| `selected` | `boolean` | `false` | 已应用筛选 |
| `disabled` | `boolean` | `false` | 禁用 |
| `htmlType` | `'button' \| 'submit' \| 'reset'` | `'button'` | 原生 `type` |

### FilterGroup

普通 `div` 属性。横向排列,间距 12,可换行。

### FilterPanel

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `fields` | `SelectOption[]` | 必填 | 每行左侧下拉的选项(按什么筛选) |
| `values` | `SelectOption[] \| (field) => SelectOption[]` | 必填 | 右侧下拉的选项;传函数时随该行字段变化 |
| `conditions` | `FilterCondition[]` | — | 受控行 |
| `defaultConditions` | `FilterCondition[]` | 一行空行 | 非受控初始行 |
| `onConditionsChange` | `(rows: FilterCondition[]) => void` | — | 增删改行、清除时触发 |
| `onApply` | `(rows: FilterCondition[]) => void` | — | 应用筛选,只含完整的行 |
| `onClear` | `() => void` | — | 清除 |
| `title` | `ReactNode` | `'筛选条目'` | 标题 |
| `hint` | `ReactNode` | `'支持多项条件'` | 标题右侧提示 |
| `fieldPlaceholder` / `valuePlaceholder` | `ReactNode` | `'请输入'` | 未选时的占位文字 |
| `addText` | `ReactNode` | `'添加筛选条件'` | 添加行按钮文字 |
| `clearText` / `applyText` | `ReactNode` | `'清除'` / `'应用筛选'` | 底部按钮文字 |

`FilterCondition` = `{ field: string | number | null; value: string | number | null }`。

## 5 · 尺寸规格

**Filter**:高 32 · 内边距 7×12 · 间距 6 · 底色 #0B0D0E · 圆角 8 · 字号 12/18。图标和下拉箭头 16×16。

**FilterPanel**:宽 394 · 底色 #242628 · 圆角 8。头部内边距 12,标题 12 #F2F2F2,提示 10 #AAAAAA,下方 1px #323638 分隔线。内容区内边距 8,行间距 4。每行两个下拉各高 32、底色 #17191A、边框 #242628、圆角 8,悬停边框 #51A2FF 50%,打开时 #006AFF 80%,禁用 40% 透明度;弹出菜单为深色 Regular(容器 #0B0D0E),宽度等于选择框。减号 14×14。"添加筛选条件"高 32,#51A2FF。底部内边距 12,两个小号按钮间距 8。

## 6 · 不要这样用

- Filter 不自带弹层,不要只放一个 Filter 却不包 Dropdown。
- 不要让 `multi` 在没有应用条件时显示数字;`count` 只在 `selected` 时出现。
- FilterPanel 里改动的行先存为草稿,点"应用筛选"才生效。不要在 `onConditionsChange` 里直接刷新列表。
