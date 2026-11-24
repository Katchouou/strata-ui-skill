# Toast 轻提示

操作完成后在页面顶部短暂出现的一行反馈。Figma Toast `2145:24294`。

## 1 · 引入

```tsx
import { Toaster, toast } from '@molar/design-system';
```

## 2 · 用法

在应用根部放**一次** `<Toaster />`,之后任何地方都用 `toast.xxx()` 调用,不需要自己管理显示状态。

```tsx
// App.tsx
export function App() {
  return (
    <>
      <Routes />
      <Toaster />
    </>
  );
}

// 任意组件里
toast.success('保存成功');
toast.error('保存失败,请重试');
toast.warning('还有 3 项未填写');
toast.info('已复制到剪贴板');

// loading 不会自动消失;用同一个 id 把它换成结果
const id = toast.loading('上传中…');
await upload();
toast.success('上传完成', { id });
```

没有放 `<Toaster />` 时调用 `toast()`,控制台会给出警告。

## 3 · 状态

| `status` | Figma Status | 图标 | 图标颜色 |
|---|---|---|---|
| `success` | Success | 对勾圆 | #51A2FF |
| `info` | Rest | 信息圆 | #AAAAAA |
| `error` | Error | 叉号圆 | #D44D64 |
| `warning` | Warning | 感叹号圆 | #FFA314 |
| `loading` | Loading | 时钟圆(静态,不旋转) | #AAAAAA |

## 4 · 位置与时长

页面顶部居中,距顶 24px,多条从上往下堆叠,间距 8px。普通状态 3 秒后自动消失;`loading` 默认不消失,需要 `toast.close(id)` 或用同一个 `id` 替换。点 ✕ 立即关闭。

## 5 · API

### toast

| 方法 | 说明 |
|---|---|
| `toast.success(content, options?)` | 返回 id |
| `toast.info(content, options?)` | 返回 id |
| `toast.error(content, options?)` | 返回 id |
| `toast.warning(content, options?)` | 返回 id |
| `toast.loading(content, options?)` | 返回 id,默认不自动消失 |
| `toast.close(id)` | 关闭一条 |
| `toast.closeAll()` | 关闭全部 |

### options

| 字段 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `duration` | `number` | `3000`;loading 为 `0` | 毫秒,`0` 表示不自动消失 |
| `closable` | `boolean` | `true` | 是否显示 ✕ |
| `id` | `string` | 自动生成 | 传入已存在的 id 时原地替换那一条 |

### `<Toast>`(静态展示用)

页面里请用 `toast()`。`<Toast>` 只在需要把提示条画在固定位置时使用(如文档、示例)。

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `status` | `'success' \| 'info' \| 'error' \| 'loading' \| 'warning'` | `'info'` | |
| `showIcon` | `boolean` | `true` | Figma "Icon before" |
| `closable` | `boolean` | `true` | Figma "Icon after" |
| `onClose` | `() => void` | — | 点 ✕ |
| `children` | `ReactNode` | — | 文字,单行 |

## 6 · 尺寸规格

高 36 · 内边距 8×24 · 圆角 8 · 底色 #2D3036 · 阴影 0 8 8.3 rgba(16,17,18,.22) · 图标 16 与文字间距 6 · 文字 14/#F2F2F2 · ✕ 12/#AAAAAA,与文字间距 12。

## 7 · 不要这样用

- 文字只写一句短话,不要换行;需要用户做决定时用 [Dialog](../dialog/index.md)。
- 表单字段的错误放在字段下方(Field `error`),不要用 toast 提示。
- 不要用 `toast.error` 提示可预见的校验问题,它用于操作失败。
