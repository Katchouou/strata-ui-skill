import { useState } from 'react';
import { Dropdown, Filter, FilterGroup, FilterPanel, Search } from '../../src';
import type { FilterCondition, SearchProps, SelectOption } from '../../src';

// Same sections as reference/examples/_accept-search-filter.html. The static rows use the replicated
// .is-hover / .is-active classes; the toolbar at the bottom is fully live.
const SEARCH_ROWS: Array<{ label: string; props: SearchProps }> = [
  { label: 'Rest', props: {} },
  { label: 'Hover', props: { className: 'is-hover' } },
  // the reference draws a static blinking caret + "请输入"; a real input shows the placeholder instead
  { label: 'Active', props: { className: 'is-active', placeholder: '请输入' } },
  // has-value (added automatically) shows the clear X, so it disappears once cleared
  { label: 'Typing', props: { className: 'is-active', defaultValue: '数据同步' } },
  { label: 'Disable', props: { disabled: true } },
];

const FIELDS: SelectOption[] = [
  { value: 'status', label: '状态' },
  { value: 'node', label: '当前节点' },
  { value: 'tool', label: '数据类型' },
];

const VALUES: Record<string, SelectOption[]> = {
  status: [
    { value: 'active', label: '进行中' },
    { value: 'not-started', label: '未开始' },
    { value: 'completed', label: '已完成' },
    { value: 'paused', label: '已暂停' },
  ],
  node: [
    { value: 'annotation', label: '标注' },
    { value: 'review', label: '审核' },
    { value: 'acceptance', label: '验收' },
  ],
  tool: [
    { value: 'image', label: '图像' },
    { value: 'text', label: '文本' },
    { value: 'audio', label: '音频' },
  ],
};
const valuesOf = (field: string | number | null) => (field == null ? [] : VALUES[field] ?? []);

const STATUS = VALUES.status;

function Toolbar() {
  // multi filter: count = applied conditions; starts with one so it matches the reference (Selected · 1)
  const [applied, setApplied] = useState<FilterCondition[]>([{ field: 'status', value: 'active' }]);
  const [draft, setDraft] = useState<FilterCondition[]>(applied);
  const [status, setStatus] = useState<string | number | null>(null);
  const [query, setQuery] = useState('');

  return (
    <>
      <FilterGroup>
        <Dropdown
          onOpenChange={(open) => open && setDraft(applied.length ? applied : [{ field: null, value: null }])}
          panel={({ close }) => (
            <FilterPanel
              fields={FIELDS}
              values={valuesOf}
              conditions={draft}
              onConditionsChange={setDraft}
              onClear={() => setApplied([])}
              onApply={(rows) => {
                setApplied(rows);
                close();
              }}
            />
          )}
        >
          <Filter type="multi" count={applied.length} selected={applied.length > 0} />
        </Dropdown>
        <Dropdown
          menu={{
            items: STATUS.map((o) => ({ key: o.value, label: o.label })),
            mode: 'single',
            selectedKeys: status == null ? [] : [status],
            onItemClick: (key) => setStatus(key as string),
          }}
        >
          <Filter label={STATUS.find((o) => o.value === status)?.label} />
        </Dropdown>
        <Search value={query} onChange={(e) => setQuery(e.target.value)} />
      </FilterGroup>
      <p className="note">
        已应用：
        {applied.length
          ? applied
              .map((r) => `${FIELDS.find((f) => f.value === r.field)?.label}=${valuesOf(r.field).find((v) => v.value === r.value)?.label}`)
              .join('，')
          : '无'}
        {' · '}状态：{STATUS.find((o) => o.value === status)?.label ?? '未选'}
        {' · '}搜索：{query || '空'}
      </p>
    </>
  );
}

export function SearchFilterDemo() {
  return (
    <div className="demo-search-filter">
      <div className="wrap" id="ref-specimens">
        <h1>Search / Filter / Filter Group · 验收（2074:9531 / 2081:7611 / 2102:8609）</h1>
        <p className="sub">
          Search 255×32 #0B0D0E · 清除叉号仅 Typing(有内容)出现,承载清空功能 · Filter Default 136固定/Multi 84 · 计数“1”仅 Selected 出现且 #51A2FF · Disable opacity .4
        </p>

        <h2>Search 搜索框</h2>
        <table className="vt">
          <tbody>
            <tr>
              <th />
              <th>Outline</th>
              <th>Fill</th>
            </tr>
            {SEARCH_ROWS.map((r) => (
              <tr key={r.label}>
                <td className="rl">{r.label}</td>
                <td>
                  <Search {...r.props} />
                </td>
                <td>
                  <Search variant="fill" {...r.props} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <h2>Filter · Default 选择型（136）</h2>
        <div className="fgrid">
          <span className="fcl">Rest</span>
          <span className="fcol"><Filter /></span>
          <span className="fcl">Rest w value</span>
          <span className="fcol"><Filter label="进行中" /></span>
          <span className="fcl">Hover</span>
          <span className="fcol"><Filter className="is-hover" /></span>
          <span className="fcl">Active</span>
          <span className="fcol"><Filter active /></span>
          <span className="fcl">Disable</span>
          <span className="fcol"><Filter disabled /></span>
        </div>

        <h2>Filter · Multi Group 筛选型（84）</h2>
        <div className="fgrid">
          <span className="fcl">Rest</span>
          <span className="fcol"><Filter type="multi" count={1} /></span>
          <span className="fcl">Hover</span>
          <span className="fcol"><Filter type="multi" count={1} className="is-hover" /></span>
          <span className="fcl">Active</span>
          <span className="fcol"><Filter type="multi" count={1} active /></span>
          <span className="fcl">Selected</span>
          <span className="fcol"><Filter type="multi" count={1} selected /></span>
          <span className="fcl">Disable</span>
          <span className="fcol"><Filter type="multi" count={1} disabled /></span>
        </div>

        <h2>Filter Group 筛选面板</h2>
        <FilterPanel
          fields={FIELDS}
          values={valuesOf}
          defaultConditions={[
            { field: null, value: null },
            { field: null, value: null },
          ]}
        />

        <h2>应用示例 — 工具条</h2>
        <Toolbar />
      </div>
    </div>
  );
}
