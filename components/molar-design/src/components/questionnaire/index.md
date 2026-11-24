# Questionnaire 问卷

工具编辑页里的问卷组件。Figma Tool Container set 里的 `Type=Component - Questionnaire`:Preview `2195:27562`、Edit `2195:27877`。对照页 `reference/examples/_accept-tool.html` 的「Tool Container · Questionnaire」。

## 1 · 引入

```tsx
import { Questionnaire } from '@molar/design-system';
import type { Question, QuestionnaireValue } from '@molar/design-system';
```

## 2 · 用法

```tsx
// 问题数据:单选 / 多选 / 填空,子问题写在 children 里,trigger 写父问题的选项 key
const questions: Question[] = [
  {
    key: 'clear',
    title: '图像是否清晰？',
    options: [
      { key: 'yes', label: '清晰' },
      { key: 'no', label: '不清晰' },
    ],
    children: [
      {
        key: 'why',
        title: '不清晰的原因',
        type: 'multiple',
        trigger: 'no', // 选了「不清晰」才出现,编号 Q1.1
        options: [
          { key: 'blur', label: '模糊' },
          { key: 'dark', label: '过暗' },
        ],
      },
    ],
  },
  { key: 'note', title: '备注', type: 'text' },
];

// Edit:显示题型药丸,点卡片选中(#51A2FF 描边),子问题全部展开、不缩进
const [selected, setSelected] = useState<string | null>(null);
<Questionnaire name="questionnaire_1" questions={questions} selectedKey={selected} onSelect={setSelected} />

// Preview:可以勾选 / 输入,子问题在触发选项被选中时出现,缩进 24
const [answers, setAnswers] = useState<QuestionnaireValue>({});
<Questionnaire name="questionnaire_1" mode="preview" questions={questions} value={answers} onChange={setAnswers} />
// answers 形如 { clear: 'no', why: ['blur'], note: '…' }

// 展示标题关掉:不要名字那一行(配合侧边「容器设置 · 展示标题」开关)
<Questionnaire name="questionnaire_1" mode="preview" showName={false} questions={questions} />

// Figma 里的子级问题块:标题 + 两格 160 高的区域
{ key: 'q1-1', title: '子级问题', trigger: 'o1', cells: ['Markdown源码', 'Markdown示例'] }
```

## 3 · 选哪种 / 状态

| 模式 | 药丸 | 选项 | 子问题 | 点卡片 |
|---|---|---|---|---|
| `edit`(默认) | 显示 单选 / 多选 / 填空 | 只展示空框,不能勾 | 全部显示,不缩进 | 选中该卡(#51A2FF 描边) |
| `preview` | 不显示 | 单选 = 单选框行为,多选 = 复选框行为;填空 = 输入框 | 触发选项被选中才显示,缩进 24 | 无 |

| 题型 `type` | Edit 药丸 | Preview 行为 |
|---|---|---|
| `single`(默认) | 单选 | 点一项选中,再点另一项切换 |
| `multiple` | 多选 | 每项独立勾选 / 取消 |
| `text` | 填空 | 小号 Outline 输入框,占位「请输入」 |

| 选项框 | 颜色 |
|---|---|
| 未选 | #5C5C63 空框 |
| 按下 | #51A2FF |
| 已选 | rgba(0,106,255,.8) 实心 + 白色勾 |
| 已选悬停 | #006AFF |

- 子问题编号按树自动算:`Q1`、`Q1.1`、`Q1.2`、`Q2`…
- 子问题的灰色说明默认是「由Q1选择「<选项文字>」触发」,写 `description` 可以覆盖。
- 父问题改选后,不再满足触发条件的子问题(以及它下面的子问题)答案会从 `value` 里删掉。
- 想在 Preview 里像 Figma 一样直接展示子问题,传 `showAllChildren`。

## 4 · API

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `name` | `ReactNode` | 必填 | 头部名字,如 `questionnaire_1` |
| `showName` | `boolean` | `true` | 展示标题。`false` 时不渲染头部,第一张问题卡上方留 8;名字仍作为 `aria-label` |
| `questions` | `Question[]` | 必填 | 问题树 |
| `mode` | `'edit' \| 'preview'` | `'edit'` | 见上表 |
| `selectedKey` | `string \| null` | — | Edit 受控选中 |
| `defaultSelectedKey` | `string \| null` | `null` | Edit 非受控初始选中 |
| `onSelect` | `(key: string) => void` | — | Edit 点卡片(或聚焦后按 Enter / 空格) |
| `value` | `QuestionnaireValue` | — | Preview 受控答案 |
| `defaultValue` | `QuestionnaireValue` | `{}` | Preview 非受控初始答案 |
| `onChange` | `(value) => void` | — | Preview 每次作答,传整份答案 |
| `showAllChildren` | `boolean` | `false` | Preview 不按触发条件,子问题全部显示 |
| `textPlaceholder` | `string` | `'请输入'` | 填空输入框占位 |
| `className` / `style` | | | 作用在外层 `div` |

```ts
interface Question {
  key: string;                 // 整棵树里唯一
  title?: ReactNode;           // 默认「未命名问题」
  type?: 'single' | 'multiple' | 'text'; // 默认 single
  options?: { key: string; label: ReactNode }[];
  cells?: ReactNode[];         // 用两格区域代替选项(子级问题块);字符串按 #8894AE 标签样式画
  children?: Question[];       // 子问题
  trigger?: string;            // 子问题:父问题哪个选项触发;不写 = 一直显示
  description?: ReactNode;     // 编号后的灰色说明
}
type QuestionnaireValue = Record<string, string | string[] | undefined>; // 单选/填空 string,多选 string[]
```

## 5 · 尺寸规格

- **整体**:独立展示默认宽 459；在页面槽位中可随可用宽度伸缩。圆角 8,1px #242628,底部内边距 8,头部与内容间距 8。
- **展示标题关闭**:没有头部,上下内边距都是 8。
- **头部**:高 32,内边距 4 × 8,底 #17191A,下边 1px #242628;图标位 24(图标 12,#F2F2F2)+ 名字 12 / 20 #F2F2F2。
- **内容**:左右内边距 8,卡片间距 8。
- **问题卡**:内边距 8,间距 8,底 #101112,1px #242628,圆角 8;选中描边 #51A2FF。
- **编号行**:`Q1` 12 / 20 #F2F2F2;说明 12 / 20 #8894AE;药丸 高 20、内边距 0 × 8、圆角 12、底 #242628、文字 10 #F2F2F2。
- **选项**:行间距 4;框位 16(图形 14)+ 间距 6 + 文字 12 / 18 #AAAAAA。
- **子级问题块**:两格平分宽度,每格高 160,内边距 8 × 12,底 #101112,1px #242628;标签 12 / 20 #8894AE。Preview 缩进 24。

## 6 · 不要这样用

- 不要让两个问题(包括子问题)用同一个 `key`,答案和选中都按 key 存。
- 不要在 Edit 模式里期待勾选,Edit 只展示结构;要试答切到 `preview`。
- 不要把编号写进 `title`(如「Q1 图像是否清晰」),编号由组件按树算出来。
- 不要给子问题的 `trigger` 写父问题没有的选项 key,那样它在 Preview 里永远不会出现。
- 不要全局改写问卷样式。由父级决定槽位宽度；需要铺满时给当前 `Questionnaire` 传 `style={{ width: '100%', minWidth: 0 }}`，不改内部题卡、选项或状态。
