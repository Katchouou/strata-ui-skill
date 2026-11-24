import { Switcher, Tabs } from '../../src';

// Same sections as reference/examples/_accept-tab.html.
// Tab Type "Fill" in Figma = the Switcher component; Type "Outline" = Tabs.
export function TabsDemo() {
  return (
    <div className="demo-tabs">
      <div className="wrap">
        <h1>Tab · React 组件（对照 reference/examples/_accept-tab.html）</h1>
        <p className="sub">
          两种 Type。Fill = 与 Switcher 完全一致(用 Switcher 组件)。Outline = Tabs 组件,下划线式(文字 Rest#8894AE / Hover·Select#FFFFFF / Disable#F2F2F2@60%;选中底部 24×2 渐变下划线 rgba(44,135,255,.8)→#006CFF)。
        </p>

        <h2>Fill（药丸型 · Switcher 组件）</h2>
        <div className="row">
          <div className="col">
            <div className="cl">Fill · Rest</div>
            <div className="m-switcher" style={{ padding: 4 }}>
              <span className="m-switcher__item">Content</span>
            </div>
          </div>
          <div className="col">
            <div className="cl">Fill · Hover</div>
            <div className="m-switcher" style={{ padding: 4 }}>
              <span className="m-switcher__item is-hover">Content</span>
            </div>
          </div>
          <div className="col">
            <div className="cl">Fill · Select</div>
            <Switcher animated={false} options={['Content']} style={{ padding: 4 }} />
          </div>
          <div className="col">
            <div className="cl">Fill · Disable</div>
            <Switcher animated={false} options={[{ value: 'a', label: 'Content', disabled: true }]} defaultValue="none" style={{ padding: 4 }} />
          </div>
        </div>

        <h2>Outline（下划线型 · Tabs 组件）</h2>
        <div className="row">
          <div className="col">
            <div className="cl">Outline · Rest</div>
            <button type="button" className="m-tab">Content</button>
          </div>
          <div className="col">
            <div className="cl">Outline · Hover</div>
            <button type="button" className="m-tab is-hover">Content</button>
          </div>
          <div className="col">
            <div className="cl">Outline · Select</div>
            <Tabs animated={false} items={[{ key: 'a', label: 'Content' }]} />
          </div>
          <div className="col">
            <div className="cl">Outline · Disable</div>
            <Tabs animated={false} items={[{ key: 'a', label: 'Content', disabled: true }]} activeKey="none" />
          </div>
        </div>

        <h2>应用示例（点击可丝滑切换）</h2>
        <p className="sub2">Fill 分段容器（Switcher,滑动指示器）</p>
        <div className="row">
          <Switcher options={[{ value: '1', label: 'Content' }, { value: '2', label: 'Content' }, { value: '3', label: 'Content' }]} />
        </div>
        <p className="sub2">Outline 标签行（Tabs,gap16,下划线丝滑滑动）</p>
        <div className="row">
          <Tabs
            items={[
              { key: '1', label: 'Content' },
              { key: '2', label: 'Content' },
              { key: '3', label: 'Content' },
            ]}
          />
        </div>
      </div>
    </div>
  );
}
