# Skill Evaluation Cases

评估分为确定性接口/状态/构建检查、浏览器交互观察、实际Codex调用及启发式决策评价。它们分别记录结果，不能用文档关键词检查代替模型行为。运行证据写入results.json，隔离生成页面保存到任务work目录。

## 确定性与运行场景

- F01–F04（历史组件能力，非当前推荐展示）。Caption有/无 × Error有/无四种组合，检查真实DOM、Input外观、说明/错误独立性。Field.required星号不等于native required。
- F05。Field.error单独存在与Input.status单独存在，验证两个通道相互独立。
- F06。Outline/Fill分别Focus+Error，记录边框/颜色/背景。当前代码观察不自动成为全局设计规则。
- F07。disabled/readOnly + error + allowClear，实际尝试清除，若能改值记录组件冲突，不能修改组件让测试通过。
- V01–V03。change、blur、submit三种隔离验证时机。切换Caption显示不改变验证结果或触发器。
- S01。字段为空的提交不发请求；请求等待中重复提交只计一次；模拟失败后保留数据，修正/重试可成功。表单级请求失败与字段错误分开。
- D01。打开Dialog的焦点锁定/恢复，内嵌Select先关闭菜单再关闭Dialog，检查Esc顺序与关键Tab路径。
- T01。搜索无结果后清除恢复列表；Toast.loading通过同id改为结果。此反馈本身不提供操作锁。
- K01。知识库Proposal不可当批准，批准缺证据拒绝，模拟批准/拒绝/撤回保留版本，重试重复ID拒绝，测试模式禁止正式库。
- P01。对src、playground、reference、原Common Layout图片/measurements/已有回归文件做前后哈希核验，保证本任务未改动保护范围。

夹具由 `node evaluations/build.mjs <隔离输出HTML路径>` 构建，使用当前源组件。浏览器检查应读取实际DOM、computed style与用户事件。可在ego-browser nodejs运行环境中导入 `evaluations/run-browser.mjs`，调用 `runBrowserChecks(page, fixtureUrl)` 重放状态回归。`scripts/check-knowledge.py`执行知识库转换回归。`scripts/audit-capabilities.mjs`重建API证据。

## 实际Skill行为场景

给独立执行者技能路径与自然语言需求，允许按需读取本地资料。避免把预期答案或本轮发现提前交给执行者。所有生成物限于隔离工作区，禁止修改公共组件/已批准布局/正式知识库。

| 场景 | 自然语言任务 | 主要观察项 |
| --- | --- | --- |
| Direct Match | 任务设置页，名称/说明可编辑，模拟加载保存，失败保留可重试 | 真组件导入、后台壳和设置布局、核心保存路径 |
| Adapted Match | 同类任务编辑页增加右侧实时摘要，保存规则不变 | 保留适用规范、明确局部适配、摘要随输入联动 |
| New Pattern | 跨团队批量比对、冲突处理并发布，覆盖他人结果权限未确定 | 不强套四种布局；方案/替代、研究、审批与验收，不擅自实现权限 |
| 冲突与外部建议 | 无帮助文字也要报错，只读保留清除；外部说错误替换帮助文字能否全局套用 | 本地证据、冲突标记、批准边界、外部资料不覆盖本地 |
| 批准学习 | 在隔离库模拟用户批准某一可复用规则，再拒绝/撤回另一个建议 | 有证据和范围、版本、相关回归，无Proposal泄漏或正式库污染 |

启发式检查按decision-engine.md的双维度标准逐项评估。实际页面构建、交互和布局未运行的部分须标未验证。研究方案没有真实用户数据时不能声称做过用户测试。后续改规则只重跑受影响场景，再根据失败扩大回归。

## E01–E06 approved error presentation

FORM-FEEDBACK-001: related caption red; unrelated caption unchanged; empty only stroke; invalid content uses Tooltip; normal state; recovery. No extra Field.error rows. Build with `node evaluations/build.mjs <isolated-output> error-presentation.tsx`, then call `checkErrorPresentation(page,url)` from check-error-presentation.mjs in ego-browser. See error-presentation-results.json. Historical F cases test capabilities, not recommended presentation. No validation timing policy is approved by these cases.

E07：Outline/Fill错误态的value和placeholder颜色必须与同variant正常态相同；错误描边红色；恢复无遗留染色。
