# Table 表格

按行列展示数据,表头可排序、可筛选。Figma Table `2808:39568`,样例 `2795:38901`。

## 1 · 引入

```tsx
import { Table, Label, IconButton, MoreIcon, type TableColumn } from '@molar/design-system';
```

## 2 · 用法

```tsx
interface Task { id: string; name: string; status: 'active' | 'paused'; count: number }

const columns: TableColumn<Task>[] = [
  { key: 'name', title: '任务名称', dataIndex: 'name', sorter: (a, b) => a.name.localeCompare(b.name, 'zh') },
  { key: 'status', title: '状态', render: (r) => <Label type="node-status" status={r.status} /> },
  { key: 'count', title: '数据量', type: 'number', sorter: (a, b) => a.count - b.count,
    render: (r) => r.count.toLocaleString('en-US') },
  { key: 'actions', title: '操作', type: 'actions', width: 80,
    render: () => <IconButton icon={<MoreIcon />} aria-label="更多" /> },
];

<Table columns={columns} dataSource={tasks} rowKey="id" />
```

服务端排序:`sorter: true`,在 `onSortChange` 里重新请求数据。

```tsx
<Table columns={columns} dataSource={page} rowKey="id"
  sort={sort} onSortChange={(key, order) => setSort(order ? { key, order } : null)} />
```

筛选菜单优先使用列上的 `filterMenu`。表格会用真实筛选图标作为 Dropdown 锚点，并负责浮层在滚动和窗口变化时的定位；页面只负责筛选值和数据。

```tsx
const columns: TableColumn<Task>[] = [
  {
    key: 'status',
    title: '状态',
    filterMenu: {
      mode: 'single',
      items: [{ key: 'all', label: '全部' }, ...STATUS_OPTIONS],
      selectedKeys: [status ?? 'all'],
      onSelectionChange: ([key]) => setStatus(key === 'all' ? null : String(key)),
    },
    render: (r) => <Label type="node-status" status={r.status} />,
  },
];

<Table columns={columns} dataSource={status ? tasks.filter((task) => task.status === status) : tasks}
  rowKey="id" filteredKeys={status ? ['status'] : []} />
```

`onFilterClick` 仅用于 `filterMenu` 无法表达的自定义面板。此时必须使用回调里的 `e.currentTarget` 作为真实锚点，不要用表头 `th` 或页面级 `position: fixed` 重建筛选浮层。

## 3 · 列的 type 和对齐

空表使用 Table 内置的 Figma 纸盒插画（`1384:60610`），保留表头。传入与需求一致的 `emptyText`（如“暂无任务”）才显示文字，未传只显示插画。表格外框分配到的剩余高度用于居中，不固定页面高度；加载中或已有独立空态时传 `emptyText={false}`。非空表不渲染插画。

对齐规则:**表头文字左对齐,排序 / 筛选图标靠右**;**单元格内容左对齐**(数字也一样)。只有整列都是图标按钮的「操作」列例外:表头文字和按钮都**居中**。

| `type` | 表头 | 单元格 | 用在哪里 |
|---|---|---|---|
| `text`(默认) | 左,图标靠右 | 左 | 文字、标签 |
| `number` | 左,图标靠右 | 左,数字用 Inter 字体 | 数量、金额 |
| `actions` | 居中 | 居中,不换行 | 只放 IconButton 的操作列 |

排序点击顺序:无 → 升序 → 降序 → 无。同一时间只有一列排序。单纯悬停不变色。筛选菜单展开时，本列表头文字和筛选图标变为 #51A2FF，不表示已经筛选；收起时列名恢复默认，只有仍有筛选条件的列保留蓝色筛选图标。菜单水平对齐图标右缘，向下展开时距整行表头底部 4px；空间不足向上翻转时距表头顶部 4px。

## 4 · API

### Table

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `columns` | `TableColumn<T>[]` | 必填 | 列定义,见下表 |
| `dataSource` | `T[]` | 必填 | 行数据 |
| `rowKey` | `keyof T \| (record: T) => Key` | 必填 | 行的唯一 id |
| `sort` | `{ key, order: 'asc' \| 'desc' } \| null` | — | 受控排序 |
| `defaultSort` | 同上 | `null` | 非受控初始排序 |
| `onSortChange` | `(key: string, order: 'asc' \| 'desc' \| null) => void` | — | 点排序图标时触发,取消排序时 `order` 为 `null` |
| `filteredKeys` | `string[]` | — | 受控:哪些列已应用筛选 |
| `defaultFilteredKeys` | `string[]` | `[]` | 非受控:每次点击切换该列状态 |
| `onFilterClick` | `(key: string, e: MouseEvent<HTMLButtonElement>) => void` | — | 自定义筛选面板的 escape hatch; `e.currentTarget` 是真实 icon button |
| `selectedRowKeys` | `Key[]` | — | 这些行显示选中底色(#51A2FF 8%) |
| `onRowClick` | `(record: T, index: number) => void` | — | 点击行 |
| `className` / `style` | | | 作用在外层圆角容器 |

### TableColumn

| 字段 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `key` | `string` | 必填 | 列 id,排序和筛选回调里用 |
| `title` | `ReactNode` | 必填 | 表头文字 |
| `dataIndex` | `keyof T` | — | 显示哪个字段;设了 `render` 时忽略 |
| `render` | `(record: T, index: number) => ReactNode` | — | 自定义单元格 |
| `type` | `'text' \| 'number' \| 'actions'` | `'text'` | 见第 3 节(决定对齐) |
| `width` | `number \| string` | — | 列宽 |
| `sorter` | `true \| (a: T, b: T) => number` | — | 显示排序图标。传函数时表格在本地排序(降序为反转) |
| `filterable` | `boolean` | `false` | 显示筛选图标 |
| `filterMenu` | `MenuProps` | — | 标准筛选菜单;由 Table 内部用 Dropdown 锚定真实筛选图标;设置后自动显示筛选图标 |

## 5 · 尺寸规格

表头和单元格都高 40,左右内边距 12,字号 12。表头底色 #242628、文字 #AAAAAA,列之间 1px #323638 分隔线。单元格底色 #101112、文字 #F2F2F2,行之间 1px #17191A 分隔线。未选中行悬停时使用 `--molar-table-row-background-hover`：在 #101112 上叠加 10% 的 #8894AE，合成为不透明的 #1C1E22。外框圆角 8。表头图标 16×16,间距 4。

## 6 · 不要这样用

- 操作列不要放文字按钮,用 IconButton,多个操作收进"更多"菜单。
- 不要给表头图标加悬停色。
