# Input / Field 状态与行为矩阵

以 src/components/input/{Input.tsx,interface.ts,input.css}、field/{Field.tsx,interface.ts,field.css,index.md}、playground/demos/{InputDemo,FieldDemo}.tsx 为证据。这里区分已证实渲染行为与尚待批准的产品策略。

Caption是本库Field.description呈现的辅助文字。Helper Text描述帮助用户理解字段的内容角色，并无单独HelperText组件。Validation Message是错误原因，Field.error是当前下方错误行的实现能力，并非所有错误的指定展示位置。Error State由Input.status='error'控制。Error Trigger是业务验证何时执行，属于页面逻辑，现有组件没有默认onBlur/submit验证器。Caption是否存在不参与验证条件。

| 场景 | 当前能力/规则 | 状态 |
| --- | --- | --- |
| 有Caption + 正常 | description渲染，Input默认正常 | CONFIRMED |
| 无Caption + 正常 | 不渲染caption，不影响输入 | CONFIRMED |
| 有Caption + Error（历史能力） | Field.error与description各自渲染，错误先于caption；Input需另传status | 代码能力；新页面展示改按下方已批准规则 |
| 无Caption + Error（历史能力） | 可渲染下方错误文案；status仍独立 | 代码能力；新页面不默认使用下方错误行 |
| 只传Field.error | 有错误文案，Input不会自动变红 | CONFIRMED；FieldDemo正展示两者独立 |
| 只传Input.status | 有红色错误态，无错误说明 | CONFIRMED能力；空缺值场景允许仅描边，见已批准规则 |
| required | Field显示星号；Input的原生required需页面自行传入 | 视觉CONFIRMED；自动约束UNDEFINED |
| Focus + Error，Outline | CSS同等特异性下error后置，红边保留，焦点仍可输入 | CODE_ONLY组合优先级，运行验证见结果 |
| Focus + Error，Fill | 红描边，文字/placeholder保持原色，可与focus背景高亮共存 | 用户批准的错误展示，已同步组件 |
| Disabled + Error | 原生input禁用，外框降透明度，error外观仍叠加 | CODE_ONLY组合；clear按钮风险另列 |
| Read-only + Error | native readOnly阻止输入编辑，error照常呈现 | CODE_ONLY组合；clear按钮风险另列 |
| disabled/readOnly + allowClear | 实现未对清除按钮设置disabled或guard；本轮受控夹具已复现两种情况下清空原值 | CONFLICT，不能作为只读安全保证；未穷举所有组合 |
| blur/submit/change验证 | 透传原生事件，页面选择验证时机；caption不改变时机 | 事件CONFIRMED，产品时机UNDEFINED |
| Field错误与表单错误 | 字段说明可复用Field；请求失败/全局约束由页面维护 | 页面级UNDEFINED，不归入Input规范 |
| Loading | Input无loading prop；Button也无loading prop | NOT_APPLICABLE于Input内置状态；页面需组合disabled与反馈 |
| 辅助文案的读屏关联 | Field未自动为文案生成id或给Input添加aria-describedby；Input已有aria-invalid | UNDEFINED自动关联规则；代码观察与可访问性缺口 |

## 已批准的错误展示规则（2026-11-18，FORM-FEEDBACK-001）

来源为本聊天用户三条明确说明和三张示意图，适用于后续表单原型的字段错误展示。取代此前“一律Field.error + Input.status”的调用建议；不抹掉历史代码能力证据，也不自动改写现有产品页面。

| 常驻下方提示 | 当前情形 | 描边 | 常驻提示 | 新增下方错误行 | Tooltip |
| --- | --- | --- | --- | --- | --- |
| 有 | 正常 | 默认 | 原样保留 | 不加 | 不加 |
| 有 | 违背提示明确描述的规则 | 红 | 原文保留、标红 | 不加 | 不默认添加 |
| 有 | 当前错误与提示描述无关 | 红 | 原文、原色保留 | 不加 | 不默认添加 |
| 无 | 正常/尚未触发验证 | 默认 | 无 | 不加 | 不加 |
| 无 | 已触发校验，仅未填写/未选择 | 红 | 无 | 不加 | 不加 |
| 无 | 已填写但违反规则，需解释具体错误原因 | 红 | 无 | 不加 | 用现有Tooltip展示错误原因 |

“没填”不等于一加载就报错；可选字段空值不能因此判错。错误出现时机继续由页面已有业务约定决定，本条没有批准统一的blur/change/submit默认值。

提示是否相关要根据实际违反的规则判断，不用“有提示 + 有错误”两个布尔值猜测。例如“最多30字、禁止空格”的提示只在相应规则失败时变红；验证码错误不能把无关的长度帮助文字变红。若无法确定关联，先明确规则依据，不能捏造错误。

### 使用当前组件组合

- 所有适用Input错误用真实的`status="error"`，不为红描边额外改字体颜色或组件样式。用户进一步明确输入文字不染红，已同步Input组件：Outline/Fill错误均红描边，值与placeholder保留各自正常色；正常态Fill仍无描边。不用页面后代CSS覆盖。
- 提示相关时：`Field.description`传带语义错误色的React节点，如`<span style={{color:'var(--molar-system-status-error)'}}>原提示</span>`；不同时传`Field.error`，避免重复行。正常/无关错误仍传原提示文本。此为页面组合，Field没有captionStatus/errorRelation之类API，也不会自动关联错误与提示。
- 无提示且空缺值：只传Input.status，不传Field.error或新description。
- 无提示且内容错误：以`Tooltip content={errorReason}`包裹Input，并传Input.status；不传Field.error。Tooltip不是Field标签旁的`tooltip`信息图标，也不是原生title或自绘气泡。Input可作为直接子节点，以便组件将aria-describedby传入真实输入；避免Tooltip再套Field导致关联落在外层。
- Tooltip已有hover/键盘focus以及受控open能力。此次用户没有指定报错即自动展开、持续时间或关闭策略；普通组合沿用组件默认触发能力，测试用例不将其提升为新的统一自动弹出规范。清除错误后移除错误Tooltip，并恢复正常描边/提示色。
- Field.description的读屏关联仍需页面显式ID/aria-describedby；Tooltip会写入自己的aria-describedby，组合其他说明时需检查实际DOM，不能声称自动合并。无额外错误文案的场景保留label和aria-invalid；本轮不声称完整读屏认证。

### 规范与组件文档同步

用户本次明确要求后，已对齐Input错误样式和Input/Field调用文档；历史“两通道都写”不再是页面默认规范。Field.error接口仍保留既有能力，未删除或改变公共API。源代码能渲染两行不代表页面应该显示两行。

页面需要异步提交时，维护idle/validating/submitting/failed/succeeded状态、同步防重复提交guard、可见反馈与保留数据。只有在具体任务语义明确后实现。把已有错误触发策略改成blur或change属于重要行为变更，需要确认。示范测试有不同触发时机以核对独立性，不将其中任何一种自动提升为默认规范。

发现只读clear冲突时可以在有授权的页面组合中不启用allowClear，以满足已有只读目标并记录限制；修改组件实现、统一禁用与错误优先级需用户批准。不得悄悄修改src组件来让测试通过。

用户参考截图：[提示相关](error-example-1.png)、[空缺仅描边](error-example-2.png)、[错误原因Tooltip](error-example-3.png)。仅提取本条明确规则，不从截图推导字段尺寸或新验证时机。
