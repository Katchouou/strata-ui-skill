import { useState } from 'react';
import {
  Avatar,
  BellIcon,
  Header,
  IconButton,
  NavDataIcon,
  NavImportIcon,
  NavMembersIcon,
  NavSettingsIcon,
  NavStatsIcon,
  NavWorkflowIcon,
  Navigation,
  SettingsIcon,
  type NavigationItem,
} from '../../src';

const TOP_TABS = [
  { key: 'workbench', label: '工作台' },
  { key: 'tasks', label: '任务中心' },
  { key: 'team', label: '团队中心' },
];

const NAV_ITEMS: NavigationItem[] = [
  { key: 'data', icon: <NavDataIcon />, label: '数据条目' },
  { key: 'stats', icon: <NavStatsIcon />, label: '任务统计' },
  { key: 'members', icon: <NavMembersIcon />, label: '成员配置' },
  { key: 'workflow', icon: <NavWorkflowIcon />, label: '工作流' },
  { key: 'import', icon: <NavImportIcon />, label: '导入导出' },
  { key: 'settings', icon: <NavSettingsIcon />, label: '任务设置' },
];

// Figma vector colors of the two header icons: gear #979797, bell #AAAAAA.
const HEADER_EXTRA = (
  <>
    <IconButton variant="default" icon={<SettingsIcon />} aria-label="设置" style={{ color: '#979797' }} />
    <IconButton variant="default" icon={<BellIcon />} aria-label="通知" style={{ color: '#AAAAAA' }} />
    <Avatar />
  </>
);

// Same sections as reference/examples/_accept-nav-header.html, plus a live layout.
export function NavHeaderDemo() {
  const [tab, setTab] = useState('tasks');
  const [menu, setMenu] = useState('data');
  const [collapsed, setCollapsed] = useState(false);
  const tabLabel = TOP_TABS.find((t) => t.key === tab)?.label;
  const menuLabel = NAV_ITEMS.find((i) => i.key === menu)?.label;

  return (
    <div className="demo-navheader">
      <div className="wrap">
        <h1>Navigation & Header · React 组件（对照 reference/examples/_accept-nav-header.html）</h1>
        <p className="sub">
          Nav 蓝条清晰 · Header 蓝条不变 · Header 右侧 icon button hover(灰底+icon变#F2F2F2) · 展开态收起按钮右对齐 · Nav 高796 · 点击直接切换,不滑动
        </p>

        <h2>Header（右侧 gear/bell 悬停：灰底 + icon 变 #F2F2F2）</h2>
        <Header items={TOP_TABS} defaultActiveKey="tasks" extra={HEADER_EXTRA} style={{ width: 1200 }} />

        <h2>Navigation（蓝条清晰；展开态收起按钮右对齐）</h2>
        <div className="row">
          <div>
            <div className="cl">Collapse 64</div>
            <Navigation items={NAV_ITEMS} defaultCollapsed style={{ height: 796 }} />
          </div>
          <div>
            <div className="cl">Expand 162</div>
            <Navigation items={NAV_ITEMS} style={{ height: 796 }} />
          </div>
        </div>

        <h2>交互示例（点标签 / 菜单直接切换；底部按钮收起后悬停图标出 Tooltip）</h2>
        <div className="layout">
          <Header items={TOP_TABS} activeKey={tab} onChange={setTab} extra={HEADER_EXTRA} />
          <div className="layout-body">
            <Navigation
              items={NAV_ITEMS}
              activeKey={menu}
              onChange={setMenu}
              collapsed={collapsed}
              onCollapsedChange={setCollapsed}
            />
            <div className="layout-main">
              <div className="cl">当前页面</div>
              <div className="layout-title">
                {tabLabel} / {menuLabel}
              </div>
              <div className="cl">导航{collapsed ? '已收起(64)' : '已展开(162)'}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
