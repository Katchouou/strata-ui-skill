# NodeCard 节点卡片

工作流画布上的一个节点。Figma Node Card `2073:5449`,状态图标 Node Card icon `2046:4582`。

## 1 · 引入

```tsx
import { NodeCard, NodeCardIcon, NodeFlow } from '@molar/design-system';
```

## 2 · 用法

```tsx
// 可编辑卡:状态图标 + 名称 + 悬停出现的删除按钮,下方团队条
<NodeCard type="annotation" name="标注" onDelete={() => remove('annotation')} />
<NodeCard type="review" name="专家审核" team="整数团队123" selected />

// 紧凑卡:流程的起点 / 终点,只有文字
<NodeCard compact name="原始数据" />

// 垂直流程:子元素之间自动插入连线
const [selected, setSelected] = useState<string | null>(null);
<NodeFlow>
  <NodeCard compact name="原始数据" />
  <NodeCard
    type="annotation"
    name="标注"
    selected={selected === 'annotation'}
    onClick={() => setSelected('annotation')}
  />
  <NodeCard compact name="完成" />
</NodeFlow>
```

选中状态由你控制:组件只按 `selected` 画蓝框。参考页的交互是单选,点同一张卡取消,点空白处清空,做法见 playground `NodeCardDemo`。

## 3 · 选哪种 / 状态

| 样式 | 写法 | 尺寸 | 用在哪 |
|---|---|---|---|
| Editable(可编辑) | `type` + `name` | 160 × 80(Figma 160 × 78 + 1px 透明边框) | 标注、内审、审核、验收等处理节点 |
| Default(紧凑) | `compact` + `name` | 高 42,最小宽 84,随文字变宽 | 流程起止:原始数据 / 完成 |

**状态图标 `type`**

| `type` | 名称 | 图标颜色 | 底色 |
|---|---|---|---|
| `annotation` | 标注 | #006AFF | #006AFF 20% |
| `internal-review` | 内审 | #AA7FD5 80% | #AA7FD5 20% |
| `review` | 审核 | #D49F55 80% | #D49F55 20% |
| `acceptance` | 验收 | #44DAB9 80% | #44DAB9 20% |

图标单独用:`<NodeCardIcon type="review" />`。

**状态**(两种样式都适用)

| 状态 | 写法 | 效果 |
|---|---|---|
| Rest | 默认 | 无可见边框 |
| Hover | 鼠标悬停(静态展示用 `className="is-hover"`) | 边框 #5C5C63,删除按钮出现 |
| Active / Selected | `selected` | 边框 rgba(0,106,255,.8) |
| Read only | `readOnly` | 整卡透明度 .4;只改样式,点击和删除仍可用 |

删除按钮只在传了 `onDelete` 时渲染,平时透明,悬停卡片时显示。点击删除不会触发卡片的 `onClick`。

## 4 · API

### NodeCard

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `name` | `ReactNode` | 必填 | 节点名;紧凑卡里就是整张卡的文字 |
| `type` | `'annotation' \| 'internal-review' \| 'review' \| 'acceptance'` | 可编辑卡必填 | 状态图标 |
| `compact` | `boolean` | `false` | 紧凑卡(起止节点),不显示图标、团队条、删除按钮 |
| `team` | `ReactNode` | `'暂无团队'` | 团队条文字(仅可编辑卡) |
| `selected` | `boolean` | `false` | 蓝色选中边框 |
| `readOnly` | `boolean` | `false` | 透明度 .4 |
| `onDelete` | `(e) => void` | — | 传了才显示删除按钮(仅可编辑卡) |
| `deleteLabel` | `string` | `'删除节点'` | 删除按钮的 aria-label / title |
| `onClick` / `className` / `style` 等 | `div` 属性 | | 作用在卡片外层 |

### NodeCardIcon

| Prop | 类型 | 说明 |
|---|---|---|
| `type` | 同上 | 必填 |
| `className` / `style` | | 作用在 `span` |

### NodeFlow

| Prop | 类型 | 说明 |
|---|---|---|
| `children` | `NodeCard` 元素 | 从上到下排列,相邻两张之间自动插入连线 |
| `className` / `style` | | 作用在外层 `div` |

## 5 · 尺寸规格

- **可编辑卡**:宽 160,内边距 12 × 8,圆角 12,行间距 8,底色 #101112,1px 边框(静止时透明)。
- **标题行**:图标与名称间距 6,字号 12 / 行高 18,#F2F2F2;名称过长显示省略号。
- **删除按钮**:20 × 20,圆角 6,内边距 4,12px 垃圾桶图标;悬停按钮时底色 rgba(136,148,174,.1)。
- **团队条**:高 26,内边距 4 × 8,圆角 8,底色 #17191A,12px 用户图标与文字间距 6。
- **状态图标**:20 × 20,圆角 6,内边距 4,图标 12。
- **紧凑卡**:高 42,最小宽 84,内边距 12 × 18,圆角 16,文字居中。
- **连线**:1 × 60,#323638,两端各一个 5 × 5 圆点。

## 6 · 不要这样用

- 不要用 `readOnly` 代替禁用:它只降低透明度,不拦截点击。需要禁止操作时,自己不传 `onClick` / `onDelete`。
- 不要在紧凑卡上放图标或团队信息,起止节点只放文字。
- 不要自己拼连线,用 `NodeFlow` 包住卡片。
- 不要改状态图标颜色,颜色由 `type` 决定。
