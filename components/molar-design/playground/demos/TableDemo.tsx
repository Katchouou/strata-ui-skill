import { useState } from 'react';
import { IconButton, Label, MoreIcon, SortAscIcon, SortDescIcon, SortIcon, Table, TableFilterIcon } from '../../src';
import type { LabelCurrentNode, LabelNodeStatus, LabelToolType, TableColumn } from '../../src';

// Same sections as reference/examples/_accept-table.html. The table is live: sort icons reorder rows.
interface Row {
  id: string;
  name: string;
  tool: LabelToolType;
  node: LabelCurrentNode;
  status: LabelNodeStatus;
  count: number;
}

const DATA: Row[] = [
  { id: '1', name: 'IMG-20240931-A.jpg', tool: 'image', node: 'annotation', status: 'active', count: 1284 },
  { id: '2', name: '语音转写质检', tool: 'audio', node: 'review', status: 'completed', count: 356 },
  { id: '3', name: '三维点云分割', tool: 'point-cloud', node: 'acceptance', status: 'paused', count: 42018 },
  { id: '4', name: '文本情感标注', tool: 'text', node: 'internal-review', status: 'not-started', count: 0 },
];

const byText = (pick: (r: Row) => string) => (a: Row, b: Row) => pick(a).localeCompare(pick(b), 'zh');

const COLUMNS: TableColumn<Row>[] = [
  { key: 'name', title: '条目名称', dataIndex: 'name', filterable: true, sorter: byText((r) => r.name) },
  {
    key: 'tool',
    title: '数据类型',
    filterable: true,
    sorter: byText((r) => r.tool),
    render: (r) => <Label type="tool-type" status={r.tool} />,
  },
  {
    key: 'node',
    title: '当前节点',
    filterable: true,
    sorter: byText((r) => r.node),
    render: (r) => <Label type="current-node" status={r.node} />,
  },
  {
    key: 'status',
    title: '状态',
    filterable: true,
    sorter: byText((r) => r.status),
    render: (r) => <Label type="node-status" status={r.status} />,
  },
  {
    key: 'count',
    title: '处理条数',
    type: 'number',
    sorter: (a, b) => a.count - b.count,
    render: (r) => r.count.toLocaleString('en-US'),
  },
  { key: 'actions', title: '操作', type: 'actions', render: () => <IconButton icon={<MoreIcon />} aria-label="更多" /> },
];

const ICON_STATES = [
  { label: 'Sort Rest', icon: <SortIcon />, on: false },
  { label: 'Sort 升序', icon: <SortAscIcon />, on: true },
  { label: 'Sort 降序', icon: <SortDescIcon />, on: true },
  { label: 'Filter Rest', icon: <TableFilterIcon />, on: false },
  { label: 'Filter Press', icon: <TableFilterIcon />, on: true },
];

export function TableDemo() {
  type Field = 'name' | 'tool' | 'node' | 'status';
  const [filters, setFilters] = useState<Partial<Record<Field, string[]>>>({});
  const fields: Field[] = ['name', 'tool', 'node', 'status'];
  const applied = fields.filter((field) => filters[field]?.length);
  const rows = DATA.filter((row) => applied.every((field) => filters[field]?.includes(row[field])));
  const columns = COLUMNS.map((column): TableColumn<Row> => {
    const field = fields.find((key) => key === column.key);
    if (!field) return column;
    const single = field === 'status';
    const options = [...new Set(DATA.map((row) => row[field]))].map((key) => ({ key, label: key }));
    return { ...column, filterMenu: {
      mode: single ? 'single' : 'multiple',
      items: single ? [{ key: 'all', label: '全部' }, ...options] : options,
      selectedKeys: filters[field]?.length ? filters[field] : single ? ['all'] : [],
      onSelectionChange: (keys) => setFilters((prev) => ({ ...prev, [field]: keys.includes('all') ? [] : keys.map(String) })),
    } };
  });
  return (
    <div className="demo-table">
      <div className="wrap" id="ref-specimens">
        <h1>Table + Table Label · 验收（2808:39568 / 2850:48564 / 2151:31860 · 样例 2795:38901）</h1>
        <p className="sub">
          表头&amp;单元格均 h40 · 表头#242628/边框#323638/文字#AAAAAA · 单元格#101112 · Label 图标14/圆点6(方r2)/pill图标14 · Table Icon 可点击
        </p>

        <h2>Table Icon 状态（可点击）</h2>
        <div className="row" style={{ gap: 28 }}>
          {ICON_STATES.map((s) => (
            <div className="cell" key={s.label}>
              <span className="cl">{s.label}</span>
              <span
                className="ti"
                style={{
                  color: s.on
                    ? 'var(--system-brand-foreground-focus-select)'
                    : 'var(--molar-system-neutral-foreground-3)',
                }}
              >
                {s.icon}
              </span>
            </div>
          ))}
        </div>

        <h2>Table Label · 四种类型</h2>
        <div className="lblgrid">
          <div>
            <div className="cl">Node Status 节点状态</div>
            <div className="row">
              {(['active', 'not-started', 'completed', 'paused', 'ended'] as const).map((s) => (
                <Label key={s} type="node-status" status={s} />
              ))}
            </div>
          </div>
          <div>
            <div className="cl">Current Node 当前节点</div>
            <div className="row">
              {(['annotation', 'internal-review', 'review', 'acceptance'] as const).map((s) => (
                <Label key={s} type="current-node" status={s} />
              ))}
            </div>
          </div>
          <div>
            <div className="cl">Tool Type / Text 工具类型</div>
            <div className="row">
              {(['image', 'text', 'audio', 'point-cloud'] as const).map((s) => (
                <Label key={s} type="tool-type" status={s} />
              ))}
              <Label type="text-content" status="label">
                帕梅拉
              </Label>
            </div>
          </div>
        </div>

        <h2>应用示例 — 完整表格（点排序/筛选图标交互；行悬停变色）</h2>
        <Table columns={columns} dataSource={rows} filteredKeys={applied} rowKey="id" />
      </div>
    </div>
  );
}
