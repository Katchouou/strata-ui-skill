import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Button, Field, Input, Tooltip} from '../src';

// Isolated presentation specimens; these rules/values do not establish validation timing.
function App() {
 const [invalid,setInvalid]=useState(true);
 const status=invalid?'error':'default';
 return <main><h1>字段错误展示规则回归</h1><Button id="recover" onClick={()=>setInvalid(v=>!v)}>{invalid?'恢复正常':'展示错误'}</Button><section className="matrix" style={{marginTop:24}}>
  <article id="related"><h2>E01 提示与错误相关</h2><Field label="任务名称" htmlFor="related-input" description={<span id="related-help" style={invalid?{color:'var(--molar-system-status-error)'}:undefined}>最多30字，禁止空格</span>}><Input id="related-input" aria-describedby="related-help" status={status} defaultValue="含 空格"/></Field></article>
  <article id="unrelated"><h2>E02 提示与错误无关</h2><Field label="任务名称" htmlFor="unrelated-input" description="最多30字，禁止空格"><Input id="unrelated-input" status={status} defaultValue="已被占用的名称"/></Field></article>
  <article id="empty"><h2>E03 无提示，仅空缺</h2><Field label="分组名称" htmlFor="empty-input"><Input id="empty-input" status={status} placeholder="请输入"/></Field></article>
  <article id="invalid-content"><h2>E04 无提示，内容错误</h2><Field label="验证码" htmlFor="code-input">{invalid?<Tooltip content="验证码错误，请重新输入。" placement="bottom" align="start" fit><Input id="code-input" status="error" defaultValue="123456"/></Tooltip>:<Input id="code-input" defaultValue="123456"/>}</Field></article>
  <article id="normal"><h2>E05 正常，无提示</h2><Field label="备注" htmlFor="normal-input"><Input id="normal-input" placeholder="请输入" defaultValue="正常值"/></Field></article>
  <article id="fill-color"><h2>E07 Fill文字颜色</h2><Input id="fill-error-color" variant="fill" status={status} placeholder="请输入" defaultValue="输入文字"/><Input id="fill-normal-color" variant="fill" placeholder="请输入" defaultValue="正常文字"/></article>
 </section></main>;
}
createRoot(document.getElementById('root')!).render(<App/>);
