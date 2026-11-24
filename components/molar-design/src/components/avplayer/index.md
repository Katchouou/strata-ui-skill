# AVPlayer 音视频播放器

工具编辑页里音频 / 视频组件的预览。Figma Tool Container set 里的 `Component Preview`(`2878:52760`)。对照页 `reference/examples/_accept-tool.html` 的「Tool Container · Component Preview（Audio / Video 播放器）」。

样式和 Figma 一致,按钮都是真的:内部用原生 `<audio>` / `<video>` 播放。

## 1 · 引入

```tsx
import { AVPlayer } from '@molar/design-system';
import type { AVPlayerProps } from '@molar/design-system';
```

## 2 · 用法

```tsx
// 音频:播放 / 暂停 · 静音 · 重置(回到 0 秒)· 倍速
<AVPlayer name="Audio_1" src="/media/clip.m4a" />

// 视频:画面在上,控制条在下;播放 / 暂停 · 静音 · 循环 · 全屏 · 倍速;点画面也能播放 / 暂停
<AVPlayer type="video" name="Video_1" src="/media/clip.mp4" poster="/media/clip.jpg" />

// 受控倍速 / 循环 / 静音
const [speed, setSpeed] = useState(1);
<AVPlayer type="video" name="Video_1" src={url} speed={speed} onSpeedChange={setSpeed} />

// 外部控制:拿到原生元素
const media = useRef<HTMLMediaElement>(null);
<AVPlayer name="Audio_1" src={url} mediaRef={media} onTimeChange={(t) => console.log(t)} />
media.current?.play();

// 展示标题关掉:不要名字那一行(配合侧边「容器设置 · 展示标题」开关)
<AVPlayer name="Audio_1" src={url} showName={false} />

// 改时间文字(默认「3.25 / 12s」)
<AVPlayer name="Audio_1" src={url} formatTime={(c, d) => `${c.toFixed(1)}s / ${d.toFixed(1)}s`} />
```

## 3 · 选哪种 / 状态

| `type` | 按钮(从左到右) | 内容区 |
|---|---|---|
| `audio`(默认) | 播放 / 暂停 · 音量 · 重置 · 倍速 | 空,控制条贴底 |
| `video` | 播放 / 暂停 · 音量 · 循环 · 全屏 · 倍速 | 视频画面占满控制条以上的空间 |

| 控件 | 行为 |
|---|---|
| 播放 / 暂停 | 暂停时显示 ▶,播放时显示 ‖ |
| 音量 | 静音切换;静音时图标换成带 × 的喇叭 |
| 重置(音频) | 跳回 0 秒,不改变播放 / 暂停 |
| 循环(视频) | 开启后图标 #51A2FF,播完从头再播 |
| 全屏(视频) | 整个播放器进入浏览器全屏,再点或按 Esc 退出 |
| 倍速 | 打开下拉(默认 0.5x – 2x,单选打勾,宽度贴合内容),选完关闭 |
| 进度条 | 点击跳转,按住拖动连续跳转;聚焦后 ← → ↑ ↓ 每次 5 秒,Home / End 到头尾 |
| 悬停 / 聚焦 | 按钮悬停底 rgba(136,148,174,.1);键盘聚焦描边 #51A2FF |

- 没有 `src` 时按钮可以点但不起作用,进度条不可聚焦。
- 换 `src` 后时间和进度归零,倍速 / 静音 / 循环保留。

## 4 · API

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `type` | `'audio' \| 'video'` | `'audio'` | 见上表 |
| `name` | `ReactNode` | 必填 | 头部名字,如 `Audio_1` |
| `fill` | `boolean` | `false` | 填满父级(画布预览里用):不定宽、无外描边,音频内容区高 237,视频按画面比例 |
| `showName` | `boolean` | `true` | 展示标题。`false` 时不渲染名字那一行,内容区自己补上边框和 4 圆角;名字仍作为 `aria-label` |
| `src` | `string` | — | 媒体地址 |
| `poster` | `string` | — | 视频封面 |
| `speeds` | `number[]` | `[0.5, 0.75, 1, 1.25, 1.5, 2]` | 倍速菜单 |
| `speed` / `defaultSpeed` / `onSpeedChange` | `number` | `1` | 倍速,受控 / 非受控 |
| `loop` / `defaultLoop` / `onLoopChange` | `boolean` | `false` | 循环(只对视频生效) |
| `muted` / `defaultMuted` / `onMutedChange` | `boolean` | `false` | 静音 |
| `autoPlay` | `boolean` | — | 加载后自动播放(浏览器可能要求同时静音) |
| `formatTime` | `(current, duration) => ReactNode` | `「3.25 / 12s」` | 右侧时间文字 |
| `onPlayingChange` | `(playing: boolean) => void` | — | 开始 / 停止播放 |
| `onTimeChange` | `(time: number) => void` | — | 播放中和每次跳转后,单位秒 |
| `onEnded` | `() => void` | — | 播完(未开循环时) |
| `mediaRef` | `Ref<HTMLMediaElement>` | — | 原生 `<audio>` / `<video>` |
| `mediaProps` | `MediaHTMLAttributes` | — | 传给原生元素,如 `preload`、`crossOrigin` |
| `className` / `style` | | | 作用在外层 `div` |

## 5 · 尺寸规格

- **整体**:宽 554,圆角 4。
- **展示标题关闭**:没有头部,整体高 348(内容区最小高),内容区 1px #242628 四边、圆角 4。
- **头部**:高 32,内边距 4 × 8,底 #17191A,1px #242628;图标位 24(图标 12,#F2F2F2)+ 间距 4 + 名字 12 / 20 #F2F2F2。
- **内容区**:最小高 348,内边距 8,底 #0B0D0E,1px #242628(无上边);视频画面和控制条间距 8。
- **控制条**:按钮行和进度条间距 8,底部留 10。
  - 播放 / 暂停 24 × 24,圆角 4,1px #242628,图标 10。
  - 其他按钮 24 × 24,圆角 4,0.75px #242628,图标 12。
  - 倍速 高 24,内边距 2 × 8,圆角 4,1px #242628,文字 12 / 18 #F2F2F2 + 间距 8 + 箭头 12。
  - 按钮间距 8;时间 12 / 18 #5C5C63,靠右。
- **进度条**:可点区域高 10;轨道高 4、圆角 22、#17191A;填充 #8894AE;游标 2 × 10 白色,圆角 999。

## 6 · 不要这样用

- 不要把它当通用播放器塞进别的页面,它是工具编辑页的组件预览,宽度固定 554。
- 不要给音频传 `loop` 期待循环,音频没有循环按钮,`loop` 只对视频生效;需要时用 `mediaRef` 直接设。
- 不要自己再叠一层原生 `controls`,会出现两套控制条。
- 不要在 `formatTime` 里返回很长的文字,时间区和按钮行共用一行,太长会挤压按钮。
