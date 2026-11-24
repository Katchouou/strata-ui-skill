import { Button, type ButtonProps } from '../../src';
import { BellIcon, PlusIcon } from '../../src/icons';

// Static state demos use the replicated .is-hover / .is-pressed classes;
// in real use, :hover / :active apply automatically.
const STATES: Array<{ label: string; props: Partial<ButtonProps> }> = [
  { label: 'Rest', props: {} },
  { label: 'Hover', props: { className: 'is-hover' } },
  { label: 'Pressed', props: { className: 'is-pressed' } },
  { label: 'Disable', props: { disabled: true } },
];

function StateRow(base: ButtonProps) {
  return (
    <div className="srow">
      {STATES.map((s) => (
        <Button key={s.label} {...base} {...s.props} />
      ))}
    </div>
  );
}

const text = (p: ButtonProps): ButtonProps => ({ icon: <PlusIcon />, children: '新建任务', ...p });
const iconOnly = (p: ButtonProps): ButtonProps => ({ iconOnly: true, icon: <BellIcon />, ...p });

export function ButtonDemo() {
  return (
    <div className="demo-button"><div className="wrap">
      <h1>Button 按钮 · React 组件（对照 reference/examples/_accept-button.html）</h1>
      <p className="sub">icon↔文字 gap=8 · icon 按钮 rest 图标 #AAAAAA · Disable=opacity 0.4 · 按钮 hug 内容</p>
      <div className="states-head">
        {STATES.map((s) => (
          <span key={s.label}>{s.label}</span>
        ))}
      </div>

      <div className="grp">
        <div className="gcol-label">Text</div>
        <div className="gcol-body">
          <div className="sz-label">Large Size</div>
          <StateRow {...text({ variant: 'primary' })} />
          <StateRow {...text({ variant: 'secondary' })} />
          <StateRow {...text({ variant: 'outline' })} />
          <div className="sz-label">Small Size</div>
          <StateRow {...text({ variant: 'primary', size: 'small' })} />
          <StateRow {...text({ variant: 'secondary', size: 'small' })} />
          <StateRow {...text({ variant: 'outline', size: 'small' })} />
          <div className="sz-label">Transparency</div>
          <StateRow {...text({ variant: 'ghost', size: 'small' })} />
        </div>
      </div>

      <div className="grp">
        <div className="gcol-label">Icon</div>
        <div className="gcol-body">
          <div className="sz-label">Large Size (Subtle Grey)</div>
          <StateRow {...iconOnly({ variant: 'subtle' })} />
          <div className="sz-label">Small Size (Subtle Grey)</div>
          <StateRow {...iconOnly({ variant: 'subtle', size: 'small' })} />
          <div className="sz-label">Large Icon Fill Button</div>
          <StateRow {...iconOnly({ variant: 'iconFill' })} />
          <div className="sz-label">Small Icon Fill Button</div>
          <StateRow {...iconOnly({ variant: 'iconFill', size: 'small' })} />
        </div>
      </div>

      <div className="grp">
        <div className="gcol-label">Extra</div>
        <div className="gcol-body">
          <div className="sz-label">brandText（添加团队，组件 2102:7617）</div>
          <StateRow {...text({ variant: 'brandText', children: '添加团队' })} />
          <div className="sz-label">chevron（Figma 布尔 Chevron）</div>
          <StateRow {...text({ variant: 'secondary', chevron: true })} />
          <div className="sz-label">Medium 28 / Mini 16（icon only）</div>
          <div className="srow">
            <Button variant="primary" size="medium" icon={<PlusIcon />}>
              新建任务
            </Button>
            <Button variant="subtle" size="medium" iconOnly icon={<BellIcon />} />
            <Button variant="subtle" size="mini" iconOnly icon={<BellIcon />} />
          </div>
        </div>
      </div>
    </div></div>
  );
}
