import { Switcher, Toggle } from '../../src';
import { BellIcon } from '../../src/icons';

// Same sections as reference/examples/_accept-switcher-toggle.html.
export function SwitcherToggleDemo() {
  return (
    <div className="demo-st">
      <div className="wrap">
        <h1>Switcher & Toggle · React 组件（对照 reference/examples/_accept-switcher-toggle.html）</h1>
        <p className="sub">Switcher 分段(文字/图标两种应用,带滑动切换) · Toggle 开关(单独 / 带边框容器) · 全部状态</p>

        <h2>Switcher 单项状态</h2>
        <div className="row" style={{ gap: 24 }}>
          <div className="cell">
            <span className="cl">Rest</span>
            <span className="m-switcher" style={{ padding: 4 }}>
              <button type="button" className="m-switcher__item">Content</button>
            </span>
          </div>
          <div className="cell">
            <span className="cl">Hover</span>
            <span className="m-switcher" style={{ padding: 4 }}>
              <button type="button" className="m-switcher__item is-hover">Content</button>
            </span>
          </div>
          <div className="cell">
            <span className="cl">Select</span>
            <Switcher animated={false} options={['Content']} style={{ padding: 4 }} />
          </div>
          <div className="cell">
            <span className="cl">Disable</span>
            <Switcher animated={false} options={[{ value: 'a', label: 'Content', disabled: true }]} defaultValue="none" style={{ padding: 4 }} />
          </div>
        </div>

        <h2>应用：文字 Switcher（点击丝滑切换）</h2>
        <Switcher options={['Content', 'Content 2']} />

        <h2>应用：图标 Switcher</h2>
        <Switcher
          options={[
            { value: 'a', icon: <BellIcon />, ariaLabel: '选项 A' },
            { value: 'b', icon: <BellIcon />, ariaLabel: '选项 B' },
          ]}
        />

        <h2>Toggle 开关</h2>
        <table className="vt">
          <tbody>
            <tr>
              <th />
              <th>Off</th>
              <th>On</th>
            </tr>
            <tr>
              <td className="rl">Default</td>
              <td><Toggle /></td>
              <td><Toggle defaultChecked /></td>
            </tr>
            <tr>
              <td className="rl">Disable</td>
              <td><Toggle disabled /></td>
              <td><Toggle defaultChecked disabled /></td>
            </tr>
          </tbody>
        </table>

        <h2>带边框 Toggle（标题旁，#242628 容器）</h2>
        <div className="row" style={{ gap: 20 }}>
          <Toggle label="预览" bordered />
          <Toggle label="预览" bordered defaultChecked />
        </div>

        <h2>带标签 Toggle（Label before / After）</h2>
        <div className="row" style={{ gap: 40 }}>
          <Toggle label="预览" defaultChecked />
          <Toggle label="预览" labelPlacement="after" defaultChecked />
        </div>
      </div>
    </div>
  );
}

