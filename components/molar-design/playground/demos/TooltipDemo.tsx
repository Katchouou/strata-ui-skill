import { Button, Tooltip } from '../../src';
import type { TooltipAlign, TooltipPlacement } from '../../src';
import { TooltipCard } from '../../src/components/tooltip/Tooltip';

// Same sections as reference/examples/_accept-tooltip.html, followed by hover examples.
const BODY = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Quam ut eget consequat quis massa pulvinar sit link.';

// Figma Arrow Direction (arrow edge) → React placement (tooltip side)
const ROWS: Array<{ label: string; placement: TooltipPlacement; cells: Array<[string, TooltipAlign]> }> = [
  { label: 'Above target (arrow bottom)', placement: 'top', cells: [['Start', 'start'], ['Center', 'center'], ['End', 'end']] },
  { label: 'Below target (arrow top)', placement: 'bottom', cells: [['Start', 'start'], ['Center', 'center'], ['End', 'end']] },
  { label: 'Before target (arrow right)', placement: 'left', cells: [['Above', 'start'], ['Center', 'center'], ['Below', 'end']] },
  { label: 'After target (arrow left)', placement: 'right', cells: [['Above', 'start'], ['Center', 'center'], ['Below', 'end']] },
];

export function TooltipDemo() {
  return (
    <div className="demo-tooltip">
      <div className="wrap" id="ref-specimens">
        <h1>Tooltip · 验收（1:1）</h1>
        <p className="sub">深色 tooltip · 固定宽240 · pad 8/8/10/8 · gap4 · bg #2D3036 · 描边 #646B78@20% 1px · radius4 · 双层阴影 · 标题 14/600/#F2F2F2 + 正文 12/400/lh16/#F2F2F2 · 箭头 12×8 三角,可定位于 4 边 × start/center/end</p>
        <h2>主组件 · 标题+正文（默认箭头：下·End）</h2>
        <div className="stack">
          <TooltipCard title="Title Here" content={BODY} />
        </div>
        <h2>变体 · 仅正文</h2>
        <div className="stack">
          <TooltipCard content={BODY} />
        </div>
        <h2>定位矩阵（4 边 × 对齐）</h2>
        <div className="matrix">
          {ROWS.map((r) => (
            <div className="mrow" key={r.label}>
              <div className="rowlabel">{r.label}</div>
              <div className="cells">
                {r.cells.map(([cl, align]) => (
                  <div className="mcell" key={cl}>
                    <div className="cl">{cl}</div>
                    <TooltipCard title="Title Here" content={BODY} placement={r.placement} align={align} />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="wrap">
        <h2>交互示例(鼠标悬停 / Tab 键聚焦显示;靠近窗口边缘会自动翻到另一侧)</h2>
        <div className="hover-grid">
          <Tooltip title="Title Here" content={BODY}>
            <Button>top · end(默认)</Button>
          </Tooltip>
          <Tooltip content="仅正文的提示" placement="top" align="center">
            <Button>top · center</Button>
          </Tooltip>
          <Tooltip title="Title Here" content={BODY} placement="bottom" align="start">
            <Button>bottom · start</Button>
          </Tooltip>
          <Tooltip title="Title Here" content={BODY} placement="right" align="center">
            <Button>right · center</Button>
          </Tooltip>
          <Tooltip title="Title Here" content={BODY} placement="left" align="center">
            <Button>left · center</Button>
          </Tooltip>
        </div>
      </div>
    </div>
  );
}
