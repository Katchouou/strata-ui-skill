# Dropdown 下拉菜单 / Select 选择器

点击触发器后在下方弹出菜单。Figma Dropdown Items `2102:7633`,应用示例 `2099:18794`。

本目录导出三个组件:

| 组件 | 是什么 | 什么时候用 |
|---|---|---|
| `Select` | 输入框样式的选择器 + 菜单 | 表单里选一个或多个值 |
| `Dropdown` | 给任意触发器(Button、Filter…)挂一个弹层 | 操作菜单、筛选菜单、自定义面板 |
| `Menu` | 菜单本身,不带弹层 | 需要把菜单直接画在页面上时;一般不直接用 |

弹层通用行为:点外部、按 Esc 关闭;打开后焦点进入菜单(有搜索行时进入搜索框),↑↓ 移动高亮,回车选中;关闭后焦点回到触发器。弹层距触发器 4px,优先在下方(见第 5 节「弹出位置」)。

## 1 · 引入

```tsx
import { Select, Dropdown, Menu, Button, type MenuItem } from '@molar/design-system';
```

## 2 · 用法

单选:

```tsx
<Select
  style={{ width: 240 }}
  placeholder="请选择状态"
  options={[
    { value: 'active', label: '进行中' },
    { value: 'paused', label: '已暂停' },
    { value: 'ended', label: '已结束', disabled: true },
  ]}
  value={status}
  onChange={(v) => setStatus(v)}
/>
```

多选(菜单不会因选择而关闭,触发器用"、"连接已选项):

```tsx
<Select multiple options={STATUS} value={statuses} onChange={setStatuses} />
```

带搜索和分组(组标题可点击折叠):

```tsx
<Select
  search
  options={[
    { label: '标注组', options: [{ value: 'u1', label: '帕梅拉' }, { value: 'u2', label: '张三' }] },
    { label: '审核组', options: [{ value: 'u3', label: '李四' }] },
  ]}
/>
```

操作菜单:

```tsx
<Dropdown
  menu={{
    items: [
      { key: 'edit', label: '编辑' },
      { key: 'copy', label: '复制' },
      { key: 'archive', label: '归档' },
      { key: 'delete', label: '删除', disabled: true },
    ],
    onItemClick: (key) => handle(key),
  }}
>
  <Button chevron>更多操作</Button>
</Dropdown>
```

自定义面板(`panel` 传函数可拿到 `close`):

```tsx
<Dropdown panel={({ close }) => <FilterPanel {...props} onApply={(rows) => { apply(rows); close(); }} />}>
  <Filter type="multi" />
</Dropdown>
```

## 3 · 菜单项类型和模式

`items` 里可以放四种项:

| 项 | 写法 | 样式 |
|---|---|---|
| 选项 | `{ key, label, icon?, indent?, disabled? }` | 高 32,静止 #AAAAAA,悬停底色 rgba(136,148,174,.1) + #F2F2F2,禁用 #5C5C63 |
| 分组 | `{ type: 'group', key, label, children: [...] }` | 组标题高 24,#8894AE,点击折叠 / 展开 |
| 分隔线 | `{ type: 'divider' }` | 1px #242628(Fill 面板 #323638),上下 4px。只用在 Outline / Fill 面板里(如「+ 新建任务」和分组之间);Regular 操作菜单(Figma 2940:57995)是一列连续的选项,行距 2px,不加分隔线 |
| 文字按钮 | `{ type: 'action', key, label, onClick }` | 高 28,#51A2FF,默认带加号图标,如"+ 新建任务";不参与选择 |

`mode` 决定选中怎么显示:

| `mode` | Figma | 选中显示 | 选择后 |
|---|---|---|---|
| `none`(Dropdown 默认) | Regular | 无 | 关闭 |
| `single` | Single | 右侧对勾 | 关闭 |
| `multiple` | Multi | 左侧复选框 | 不关闭 |

**宽度**:`Select` 是框类控件,默认撑满父容器(弹窗内容区、表单项、面板),和输入框一样;设计里是固定宽度时用 `style={{ width }}`。按钮触发的 `Dropdown` 菜单用自己的默认宽度。

`search`:`true` 或 `'outline'` 为 Outline 面板(容器底色与描边 #0B0D0E,分隔线 #242628);`'fill'` 为 Fill 面板(容器 #242628,分隔线 #323638)。搜索行就是 `Search` 组件,状态和它一致:Outline 静止无边框,悬停边框 #51A2FF@50%,聚焦 / 输入时边框 #006AFF@80%、放大镜 #F2F2F2,有内容时出现清除按钮;Fill 面板里是 Search Fill(#17191A,无边框),悬停时图标和占位文字变 #F2F2F2。搜不到时显示"无匹配结果"。

### 选哪种底色:Regular 还是深色 Regular

没有搜索行的菜单有两种底色,菜单项样式完全相同,只是容器颜色不同:

| | Figma | 容器底色与描边 | 什么时候用 |
|---|---|---|---|
| Regular(默认) | `2940:57995` | #242628 | 触发器在页面上(工具栏、表单、列表) |
| 深色 Regular(`dark`) | `3143:6997` | #0B0D0E | 触发器在一个浮层面板里,例如弹窗、Filter Group 面板。这些面板本身就是 #242628 左右的颜色,普通 Regular 会和面板融在一起分不清 |

判断方法:菜单弹出后,它背后紧挨着的是不是一个 #242628 一类的面板?是就用 `dark`。

已经默认是深色的地方,不用手动加:

- `Dialog` 里的所有 Select / Dropdown 菜单。不想要深色时传 `dark={false}`。
- FilterPanel 里的两个下拉。

侧边面板(SidePanel)里的下拉,例如「问题类型」,保持普通 Regular。

其他面板里需要时手动加:

```tsx
<Select dark options={STATUS} />
<Dropdown menu={{ items, dark: true }}>…</Dropdown>
```

`dark` 只作用于没有搜索行的菜单;带搜索行时用 `search="outline"`(本身就是 #0B0D0E)。

### 宽度规则

- 由**按钮**触发(Button、Filter、图标按钮):菜单用自己的默认宽度,按内容撑开,最小 180;需要固定宽度时用 `menu.style` 设置。
- 由**框**触发(Select、Input、FilterPanel 里的选择框这类输入框样式的触发器):菜单优先与触发框同宽,给 Dropdown 加 `matchWidth`。同宽时不受最小宽 180 限制,框多宽菜单就多宽。`Select` 已自带。

## 4 · API

### Select

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `options` | `Array<SelectOption \| SelectOptionGroup>` | 必填 | 选项或分组 |
| `multiple` | `boolean` | `false` | 多选 |
| `value` | 单选 `string \| number \| null`;多选 `Array<string \| number>` | — | 受控值 |
| `defaultValue` | 同上 | — | 非受控初始值 |
| `onChange` | 单选 `(value, option) => void`;多选 `(values, options) => void` | — | 选择变化 |
| `placeholder` | `ReactNode` | `'请选择'` | 占位文字 |
| `search` | `boolean \| 'outline' \| 'fill'` | `false` | 菜单顶部搜索行 |
| `searchPlaceholder` | `string` | `'搜索任务 ID、名称或创建人'` | 搜索占位 |
| `maxHeight` | `number` | `320` | 菜单超过此高度时滚动 |
| `dark` | `boolean` | Dialog 内 `true`,其余 `false` | 深色 Regular 菜单(#0B0D0E),见第 3 节 |
| `disabled` | `boolean` | `false` | 禁用 |
| `open` / `defaultOpen` / `onOpenChange` | | | 控制菜单开关 |
| `className` / `style` | | | 作用在触发器;宽度默认 100%,用 `style={{ width }}` 设置。菜单与触发器同宽 |

`SelectOption` = `{ value: string | number; label: ReactNode; searchText?: string; disabled?: boolean }`。`label` 不是字符串时,用 `searchText` 提供搜索文本。
`SelectOptionGroup` = `{ label: ReactNode; options: SelectOption[] }`。

### Dropdown

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `children` | `ReactElement` | 必填 | 触发器,打开时会收到 `aria-expanded`。可以是 `Input`(根是 `<label>`),点框内图标、空白处和点文字一样只切换一次 |
| `menu` | `MenuProps` | — | 菜单内容,见下表 |
| `panel` | `ReactNode \| ({ close }) => ReactNode` | — | 自定义弹层内容,代替 `menu` |
| `open` / `defaultOpen` / `onOpenChange` | | | 控制开关 |
| `align` | `'start' \| 'end'` | `'start'` | 弹层左对齐或右对齐触发器 |
| `matchWidth` | `boolean` | `false` | 弹层与触发器同宽(框触发时打开,见第 3 节「宽度规则」) |
| `closeOnSelect` | `boolean` | `multiple` 模式为 `false`,其余 `true` | 点击选项后是否关闭 |
| `disabled` | `boolean` | `false` | 不打开 |
| `panelClassName` / `panelStyle` | | | 作用在弹层 |

### Menu

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `items` | `MenuItem[]` | 必填 | 见第 3 节 |
| `mode` | `'none' \| 'single' \| 'multiple'` | `'none'` | 见第 3 节 |
| `selectedKeys` / `defaultSelectedKeys` | `Key[]` | — | 已选项;单选取第一个 |
| `onSelectionChange` | `(keys: Key[]) => void` | — | 选中变化(single / multiple) |
| `onItemClick` | `(key, item) => void` | — | 每次点击选项都触发,任何模式 |
| `search` | `boolean \| 'outline' \| 'fill'` | `false` | 搜索行 |
| `searchPlaceholder` | `string` | `'搜索任务 ID、名称或创建人'` | 搜索占位 |
| `emptyText` | `ReactNode` | `'无匹配结果'` | 搜索无结果时显示 |
| `maxHeight` | `number` | — | 超过此高度时滚动 |
| `dark` | `boolean` | Dialog 内 `true`,其余 `false` | 深色 Regular(#0B0D0E),只对无搜索行的菜单生效 |

## 5 · 尺寸规格

**Select 触发器**:高 32 · 内边距 6×12 · 底色 #101112 · 边框 #242628 · 圆角 8 · 字号 12。悬停边框 #51A2FF 50%,打开时 #006AFF 80%,箭头 16×16 #8894AE 旋转 180°。占位 #5C5C63。

**菜单**:内边距 4 · 项间距 2 · 圆角 8 · 1px 内描边 · 无阴影 · 最小宽 180(`matchWidth` 时等于触发框宽)。Regular / Fill 容器底色与描边 #242628,深色 Regular / Outline 容器底色与描边 #0B0D0E。Figma 里 Regular 与深色 Regular 的示例宽 160。

**弹出位置**:默认在触发器下方 4px。下方放不下完整菜单时,只要还剩 160px 以上,菜单仍在下方并缩短高度、内部滚动(搜索行固定);不足 160px 才翻到上方。选项高 32 · 内边距 8×12 · 圆角 8 · 图标与文字间距 10;二级缩进左内边距 32。搜索行高 32,放大镜 14×14。

## 6 · 不要这样用

- 表单里选值用 Select,不要用 Dropdown + Button 自己拼。
- 操作菜单(编辑、删除)用 Dropdown 的 `none` 模式,不要显示对勾。
- 菜单里的"+ 新建"用 `action` 项,不要用普通选项。
- 同一个菜单里不要混用 `single` 和 `multiple`。
- 弹窗、Filter Group 这类面板里的下拉不要用默认 Regular,会和面板颜色混在一起,用 `dark`(Dialog 和 FilterPanel 已自动处理)。页面上和侧边面板里的下拉不要用 `dark`。
- 框触发的菜单不要用固定宽度,用 `matchWidth` 跟框同宽;按钮触发的菜单不要用 `matchWidth`。
