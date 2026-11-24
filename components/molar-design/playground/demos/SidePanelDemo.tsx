import { useState } from 'react';
import {
  AddIcon,
  ArrowDownIcon,
  Button,
  Checkbox,
  DotsIcon,
  Dropdown,
  Field,
  FunnelOutlineIcon,
  Input,
  ListSortIcon,
  PlusSmallIcon,
  Search,
  SidePanel,
  SidePanelAdd,
  SidePanelCheckGroup,
  SidePanelDivider,
  SidePanelExpand,
  SidePanelExpandItem,
  SidePanelLabel,
  type SidePanelLabelStatus,
  SidePanelList,
  SidePanelNodeGroup,
  SidePanelNodeItem,
  SidePanelOption,
  SidePanelTeam,
  SidePanelTitleRow,
  SidePanelToggle,
  SidePanelToolbar,
  TuningIcon,
  toast,
} from '../../src';

const WORKFLOW_TABS = [
  { key: 'node', label: '节点配置' },
  { key: 'team', label: '团队配置' },
];

const TOOL_ACTIONS = [
  { key: 'sort', icon: <ListSortIcon />, label: '列表' },
  { key: 'tune', icon: <TuningIcon />, label: '调节' },
  { key: 'filter', icon: <FunnelOutlineIcon />, label: '筛选' },
  { key: 'more', icon: <DotsIcon />, label: '更多' },
];

function NodeConfig() {
  return (
    <>
      <Field label="节点名称">
        <Input defaultValue="标注" />
      </Field>
      <SidePanelCheckGroup label="可打回至">
        <Checkbox defaultChecked>标注</Checkbox>
        <Checkbox>标注内审</Checkbox>
        <Checkbox>审核</Checkbox>
      </SidePanelCheckGroup>
      <SidePanelDivider />
      <SidePanelTitleRow
        title="快捷通过"
        extra={<Button variant="brandText" icon={<AddIcon />}>添加团队</Button>}
      />
      <SidePanelTitleRow
        title="快捷打回"
        extra={<Button variant="brandText" icon={<AddIcon />}>添加团队</Button>}
      />
    </>
  );
}

function TeamConfig({ teams, onRemove }: { teams: string[]; onRemove?: (i: number) => void }) {
  return (
    <>
      <SidePanelTitleRow
        title={`已添加团队（${teams.length}/60）`}
        extra={<Button variant="ghost" size="small" iconOnly icon={<PlusSmallIcon />} aria-label="添加团队" />}
      />
      <Search placeholder="搜索团队" style={{ width: '100%' }} />
      {teams.map((name, i) => (
        <SidePanelTeam key={`${name}-${i}`} name={name} onRemove={() => onRemove?.(i)} />
      ))}
    </>
  );
}

const DELETE_ALL = (onClick?: () => void) => (
  <Button variant="secondary" onClick={onClick}>
    <span style={{ color: '#D44D64' }}>全部删除</span>
  </Button>
);

const QUESTION_TYPES = ['单选', '多选', '填空'];

// Regular menu (no check mark) as wide as the box; picking a row writes it into the box.
function QuestionType() {
  const [type, setType] = useState(QUESTION_TYPES[0]);
  return (
    <Dropdown
      matchWidth
      menu={{
        items: QUESTION_TYPES.map((t) => ({ key: t, label: t })),
        onItemClick: (key) => setType(String(key)),
      }}
    >
      <Input
        variant="fill"
        readOnly
        value={type}
        suffix={<ArrowDownIcon />}
        // a read-only input does not click on Enter / Space like a button does
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), e.currentTarget.click())}
      />
    </Dropdown>
  );
}

// A question's 添加子问题 nests a new question under it; numbering follows the tree (Q1, Q1.1, Q1.2, Q2 …).
type Question = { id: number; children: Question[] };

let questionId = 1;
const newQuestion = (): Question => ({ id: ++questionId, children: [] });

// Display order: each question followed by its sub-questions
function numbered(qs: Question[], prefix = ''): { q: Question; no: string }[] {
  return qs.flatMap((q, i) => {
    const no = prefix ? `${prefix}.${i + 1}` : `${i + 1}`;
    return [{ q, no }, ...numbered(q.children, no)];
  });
}

const removeQuestion = (qs: Question[], id: number): Question[] =>
  qs.filter((q) => q.id !== id).map((q) => ({ ...q, children: removeQuestion(q.children, id) }));

const addSubQuestion = (qs: Question[], id: number): Question[] =>
  qs.map((q) =>
    q.id === id ? { ...q, children: [...q.children, newQuestion()] } : { ...q, children: addSubQuestion(q.children, id) },
  );

function ConfigBody({ questions, setQuestions }: { questions: Question[]; setQuestions?: (q: Question[]) => void }) {
  return (
    <>
      <Field label="名称">
        <Input placeholder="请输入" />
      </Field>
      <SidePanelDivider />
      <Field label="名称">
        <Input placeholder="请输入" suffix={<ArrowDownIcon />} />
      </Field>
      <SidePanelToggle label="必填" defaultChecked />
      {numbered(questions).map(({ q, no }) => (
        <SidePanelExpand
          key={q.id}
          title={`Q${no} 未命名问题`}
          onDelete={() => setQuestions?.(removeQuestion(questions, q.id))}
        >
          <SidePanelExpandItem label="问题">
            <Input variant="fill" placeholder="请输入" />
          </SidePanelExpandItem>
          <SidePanelExpandItem label="问题类型">
            <QuestionType />
          </SidePanelExpandItem>
          <SidePanelExpandItem
            label="选项"
            extra={<Button variant="ghost" size="medium" icon={<PlusSmallIcon />}>新增选项</Button>}
          >
            <SidePanelOption
              name="选项1"
              onRemove={() => toast.info('删除选项1')}
              onAddChild={() => setQuestions?.(addSubQuestion(questions, q.id))}
            >
              <Input variant="fill" placeholder="请输入" />
            </SidePanelOption>
          </SidePanelExpandItem>
        </SidePanelExpand>
      ))}
      <SidePanelAdd onAdd={() => setQuestions?.([...questions, newQuestion()])} />
    </>
  );
}

// Same sections as reference/examples/_accept-sidepanel-workflow.html, built from the
// SidePanel shell + pieces, plus live state (tab switching, remove team, add/delete question).
export function SidePanelDemo() {
  const [teams, setTeams] = useState(['MooreData Product Team', 'MooreData Product Team']);
  const [questions, setQuestions] = useState<Question[]>([{ id: 1, children: [] }]);
  const [mode, setMode] = useState('标注');
  const [labels, setLabels] = useState([1, 2, 3, 4]);

  return (
    <div className="demo-sidepanel">
      <div className="wrap">
        <h1>Side Panel · React 组件（对照 reference/examples/_accept-sidepanel-workflow.html）</h1>
        <p className="sub">
          SidePanel 外壳(3 种:工作流 / 工具内 / 工具配置)+ 专用小件,内部表单直接用 Field · Input · Search · Checkbox · Toggle · Button · Switcher。
        </p>

        <h2>工作流（250×780）</h2>
        <p className="sub">
          顶部 Tab(节点配置/团队配置,直接切换) · 节点配置=Form+可打回至(3 Checkbox)+快捷通过/打回 · 团队配置=标题+加号+Search+Team行+全部删除(footer 贴底)
        </p>
        <div className="row">
          <div className="col">
            <div className="cl">Tab：节点配置</div>
            <SidePanel tabs={WORKFLOW_TABS} defaultActiveKey="node" style={{ height: 780 }}>
              <NodeConfig />
            </SidePanel>
          </div>
          <div className="col">
            <div className="cl">Tab：团队配置</div>
            <SidePanel tabs={WORKFLOW_TABS} defaultActiveKey="team" footer={DELETE_ALL()} style={{ height: 780 }}>
              <TeamConfig teams={['MooreData Product Team', 'MooreData Product Team']} />
            </SidePanel>
          </div>
          <div className="col">
            <div className="cl">交互：点 Tab 切换 · 减号移除团队 · 全部删除</div>
            <WorkflowLive teams={teams} setTeams={setTeams} />
          </div>
        </div>

        <h2>工具内（276×860）</h2>
        <p className="sub">
          顶部 Switcher(标注/修订) + 4 个 16×16 图标按钮 · 标注=帧标签列表(鼠标移到行最右侧才滑出 锁/眼/删,删除悬停变红) · 修订=节点组卡片(每项悬停变 #242628)
        </p>
        <div className="row">
          <div className="col">
            <div className="cl">标注(鼠标移到行上看悬停态)</div>
            <ToolPanel mode="标注" />
          </div>
          <div className="col">
            <div className="cl">修订</div>
            <ToolPanel mode="修订" />
          </div>
          <div className="col">
            <div className="cl">交互：切换标注/修订 · 移到行最右侧出按钮 · 点删除移除该行</div>
            <SidePanel kind="tool" style={{ height: 860 }}>
              <SidePanelToolbar options={['标注', '修订']} value={mode} onChange={setMode} actions={TOOL_ACTIONS} />
              {mode === '标注' ? (
                <SidePanelList>
                  {labels.map((n) => (
                    <SidePanelLabel
                      key={n}
                      index={n}
                      name="标签名称"
                      frame={`第${n}帧`}
                      status={FIGMA_STATUS[n] ?? 'none'}
                      onLock={() => toast.info(`锁定 #${n}`)}
                      onHide={() => toast.info(`隐藏 #${n}`)}
                      onDelete={() => setLabels(labels.filter((x) => x !== n))}
                    />
                  ))}
                </SidePanelList>
              ) : (
                <NodeGroup />
              )}
            </SidePanel>
          </div>
        </div>

        <h2>工具配置（280×796）</h2>
        <p className="sub">
          组件设置标题 · Form(名称)×2 + Divider · 必填 Toggle · Expand 组(悬停标题行出删除;点标题行折叠) · 新增问题 + 加号
        </p>
        <div className="row">
          <div className="col">
            <div className="cl">对照 Figma</div>
            <SidePanel kind="config" title="组件设置" style={{ height: 796 }}>
              <ConfigBody questions={[{ id: 1, children: [] }]} />
            </SidePanel>
          </div>
          <div className="col">
            <div className="cl">交互：新增问题(Q2…) / 添加子问题(Q1.1…) / 删除问题 / 折叠({numbered(questions).length} 个问题)</div>
            <SidePanel kind="config" title="组件设置" style={{ minHeight: 796 }}>
              <ConfigBody questions={questions} setQuestions={setQuestions} />
            </SidePanel>
          </div>
        </div>
      </div>
    </div>
  );
}

function WorkflowLive({ teams, setTeams }: { teams: string[]; setTeams: (t: string[]) => void }) {
  const [tab, setTab] = useState('team');
  return (
    <SidePanel
      tabs={WORKFLOW_TABS}
      activeKey={tab}
      onChange={setTab}
      footer={tab === 'team' ? DELETE_ALL(() => setTeams([])) : undefined}
      style={{ height: 780 }}
    >
      {tab === 'node' ? (
        <NodeConfig />
      ) : (
        <TeamConfig teams={teams} onRemove={(i) => setTeams(teams.filter((_, j) => j !== i))} />
      )}
    </SidePanel>
  );
}

function NodeGroup() {
  return (
    <SidePanelNodeGroup caption="节点：整数团队123验收" title="标签/组">
      <SidePanelNodeItem index={1} name="标签名称" frame="第n帧" reason="判错原因：场景判断需要修订" />
      <SidePanelNodeItem index={2} name="标签名称" frame="第n帧" reason="判错原因：场景判断需要修订" />
    </SidePanelNodeGroup>
  );
}

// Figma 2878:52982: row 1 标注完成, row 3 标注一半, the rest 未标注
const FIGMA_STATUS: Record<number, SidePanelLabelStatus> = { 1: 'done', 3: 'partial' };

// 标注 tab = frame-label list, 修订 tab = node group.
function ToolPanel({ mode }: { mode: '标注' | '修订' }) {
  const noop = () => {};
  return (
    <SidePanel kind="tool" style={{ height: 860 }}>
      <SidePanelToolbar options={['标注', '修订']} value={mode} actions={TOOL_ACTIONS} />
      {mode === '标注' ? (
        <SidePanelList>
          {[1, 2, 3, 4, 5, 6, 7].map((n) => (
            <SidePanelLabel
              key={n}
              index={1}
              name="标签名称"
              frame="第n帧"
              status={FIGMA_STATUS[n] ?? 'none'}
              onLock={noop}
              onHide={noop}
              onDelete={noop}
            />
          ))}
        </SidePanelList>
      ) : (
        <NodeGroup />
      )}
    </SidePanel>
  );
}
