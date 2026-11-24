import React,{useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Field,Input,Button,Toggle,Select,Dialog,Toast,Toaster,toast,Search,Table,Dropdown} from '../src';
function ClearCase({id,disabled=false,readOnly=false}:{id:string;disabled?:boolean;readOnly?:boolean}){
 const [value,setValue]=useState('保留数据');
 return <article id={id}><Field label={id} description="独立帮助文字" error="示例错误"><Input aria-label={id} value={value} onChange={e=>setValue(e.target.value)} disabled={disabled} readOnly={readOnly} status="error" allowClear/></Field></article>;
}
function Validation({mode}:{mode:'change'|'blur'|'submit'}){
 const [value,setValue]=useState('');const [caption,setCaption]=useState(true);const [error,setError]=useState('');
 const validate=(v:string)=>v.trim().length<3?'至少三个字':'';
 return <article id={'trigger-'+mode}><h2>{mode}</h2><form onSubmit={e=>{e.preventDefault();setError(validate(value));}} noValidate>
 <Field label="验证字段" description={caption?'规则说明':''} error={error||undefined}><Input aria-label={'value-'+mode} value={value} status={error?'error':'default'} onChange={e=>{setValue(e.target.value);if(mode==='change')setError(validate(e.target.value));}} onBlur={()=>{if(mode==='blur')setError(validate(value));}}/></Field>
 <Toggle aria-label={'caption-'+mode} checked={caption} onChange={setCaption} label="显示辅助说明"/>
 <Button htmlType="submit">校验</Button></form></article>;
}
function AsyncForm(){
 const [value,setValue]=useState('任务A');const [error,setError]=useState('');const [message,setMessage]=useState('');const [pending,setPending]=useState(false);const [requests,setRequests]=useState(0);const count=useRef(0);const lock=useRef(false);
 async function submit(e:React.FormEvent){e.preventDefault();if(lock.current)return;if(!value.trim()){setError('请输入任务名');return;}setError('');lock.current=true;setPending(true);count.current++;setRequests(count.current);const first=count.current===1;await new Promise(resolve=>setTimeout(resolve,650));setMessage(first?'请求失败，请重试':'保存成功');setPending(false);lock.current=false;}
 return <article id="async-form" data-requests={requests}><h2>异步提交</h2><form onSubmit={submit} noValidate><Field label="任务名" description="可编辑" error={error||undefined}><Input aria-label="async-value" value={value} onChange={e=>setValue(e.target.value)} status={error?'error':'default'} disabled={pending}/></Field><Button htmlType="submit" disabled={pending}>{pending?'保存中':'保存'}</Button></form>{message&&<Toast status={message.includes('失败')?'error':'success'} closable={false}>{message}</Toast>}</article>;
}
function App(){
 const [open,setOpen]=useState(false);const [sel,setSel]=useState<string|number|null>(null);const [term,setTerm]=useState('');
 const rows=[{id:'a',name:'任务甲'},{id:'b',name:'任务乙'}].filter(r=>r.name.includes(term));
 return <main><h1>Molar 状态验证夹具</h1><section className="matrix">
 {[false,true].flatMap(caption=>[false,true].map(error=><article id={`matrix-${Number(caption)}-${Number(error)}`} key={`${caption}-${error}`}><Field label="名称" required={caption} description={caption?'独立说明':undefined} error={error?'格式错误':undefined}><Input aria-label={`matrix-${Number(caption)}-${Number(error)}`} status={error?'error':'default'} defaultValue="值"/></Field></article>))}
 <article id="message-only"><Field label="仅文案" error="格式错误" description="说明仍存在"><Input aria-label="message-only"/></Field></article>
 <article id="state-only"><Field label="仅外观"><Input aria-label="state-only" status="error"/></Field></article>
 <article id="fill-error"><Field label="Fill错误" error="格式错误"><Input aria-label="fill-error" variant="fill" status="error" defaultValue="值"/></Field></article>
 <article id="required"><Field label="必填星号" required><Input aria-label="required"/></Field></article>
 <ClearCase id="disabled-clear" disabled/><ClearCase id="readonly-clear" readOnly/>
 {(['change','blur','submit'] as const).map(mode=><Validation key={mode} mode={mode}/>)}<AsyncForm/>
 <article id="dialog-test"><Button id="open-dialog" onClick={()=>setOpen(true)}>打开对话框</Button><Dialog open={open} title="嵌套菜单" onClose={()=>setOpen(false)} onOk={()=>setOpen(false)}><Select aria-label="dialog-select" value={sel} options={[{value:'a',label:'选项甲'},{value:'b',label:'选项乙'}]} onChange={setSel}/></Dialog></article>
 <article id="feedback"><Button id="loading-toast" onClick={()=>{const id=toast.loading('处理中');setTimeout(()=>toast.success('已完成',{id}),300);}}>显示等待反馈</Button></article>
 <article id="table-test"><Search aria-label="table-search" value={term} onChange={e=>setTerm(e.target.value)}/><Table columns={[{key:'name',title:'名称',dataIndex:'name',sorter:(a,b)=>a.name.localeCompare(b.name)}]} dataSource={rows} rowKey="id"/>{!rows.length&&<p role="status">无搜索结果</p>}</article>
 </section><Toaster/></main>;
}
createRoot(document.getElementById('root')!).render(<App/>);
