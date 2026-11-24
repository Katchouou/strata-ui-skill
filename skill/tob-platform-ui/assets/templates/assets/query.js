/* Shared query layout: <=4 compact; >4 expandable grid with a one-row preview. */
(()=>{'use strict';let serial=0;
function refreshPanel(panel){
  const grid=panel.querySelector('.query-fields');if(!grid)return;
  const fields=[...grid.children].filter(el=>el.classList.contains('query-field'));
  const actions=grid.querySelector('.query-actions');if(!actions)return;
  const gridMode=fields.length>4;
  panel.classList.toggle('query-grid',gridMode);panel.classList.toggle('query-compact',!gridMode);panel.dataset.queryCount=String(fields.length);
  if(!panel.dataset.queryId)panel.dataset.queryId='query-'+(++serial);
  fields.forEach((field,i)=>{const control=field.querySelector('input,select'),label=field.querySelector('.query-label');field.dataset.queryKind=control?.tagName==='SELECT'?'select':control?.type||'text';if(label&&control&&!control.hasAttribute('aria-label')){if(!label.id)label.id=panel.dataset.queryId+'-label-'+i;control.setAttribute('aria-labelledby',label.id)}});
  const columns=gridMode?getComputedStyle(grid).gridTemplateColumns.split(' ').filter(Boolean).length:1;
  const visible=Math.max(1,columns-1);
  const needsToggle=gridMode;
  const expanded=panel.dataset.queryExpanded==='true';
  fields.forEach((field,i)=>field.hidden=needsToggle&&!expanded&&i>=visible);
  let toggle=actions.querySelector('[data-query-toggle]');
  if(needsToggle&&!toggle){toggle=document.createElement('button');toggle.type='button';toggle.className='btn btn-text query-toggle';toggle.setAttribute('data-query-toggle','');actions.prepend(toggle);toggle.onclick=()=>{panel.dataset.queryExpanded=String(panel.dataset.queryExpanded!=='true');refreshPanel(panel);window.lucide?.createIcons()}}
  if(toggle){toggle.hidden=!needsToggle;toggle.setAttribute('aria-expanded',String(expanded));const text=expanded?'收起':'展开';if(toggle.dataset.label!==text){toggle.innerHTML='<span>'+text+'</span><i data-lucide="'+(expanded?'chevron-up':'chevron-down')+'"></i>';toggle.dataset.label=text}}
  const submit=actions.querySelector('button[type="submit"],button:not([type])'),reset=actions.querySelector('[type="reset"]');
  if(submit)submit.type='submit';
  const order=[submit,reset,toggle].filter(Boolean);
  if(order.some((button,i)=>actions.children[i]!==button))order.forEach(button=>actions.append(button));
}
function refresh(root=document){root.querySelectorAll('[data-query-panel]').forEach(refreshPanel)}
window.TobFilters={refresh};
window.addEventListener('DOMContentLoaded',()=>{refresh();window.lucide?.createIcons()});
window.addEventListener('resize',()=>{refresh();window.lucide?.createIcons()});
})();
