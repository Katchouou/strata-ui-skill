/* Basic pages share one field schema; advanced pages keep grouped forms and child tables. */
(()=>{'use strict';
const pages=window.TobPageRenderers=window.TobPageRenderers||{};
const schema=[
  {key:'name',label:'记录名称',type:'text',required:true,width:'medium',placeholder:'请输入记录名称'},
  {key:'category',label:'业务分类',type:'select',required:true,width:'medium',options:['日常事务','数据服务','资源申请','信息维护','协同支持','运营管理','其他事项']},
  {key:'priority',label:'优先级',type:'radio',width:'wide',options:['普通','较高','紧急']},
  {key:'tags',label:'关联标签',type:'multi',width:'medium',options:['资料核对','内容整理','协同办理','信息维护','服务支持','数据分析','质量检查']},
  {key:'quantity',label:'申请数量',type:'number',width:'compact',min:1,step:1,unit:'项'},
  {key:'date',label:'处理日期',type:'date',required:true,width:'medium'},
  {key:'description',label:'内容说明',type:'textarea',width:'wide',placeholder:'请输入内容说明'},
  {key:'attachments',label:'附件资料',type:'file',width:'wide'}
];
const asArray=value=>Array.isArray(value)?value:[];
const empty=value=>value===undefined||value===null||value==='';
function dateTimeText(value){return String(value).replace('T',' ')}
function renderForm(api,editing){
  const {$,$$,esc,icon,heading,toast}=api;const record=editing?api.current():{};let files=asArray(record.attachments).map(file=>typeof file==='string'?file:file.name);
  function control(f){const value=record[f.key];const common=`id="basic-${f.key}" name="${f.key}" ${f.required?'required':''}`;
    switch(f.type){
      case 'select':return `<select class="select" ${common}><option value="">请选择${f.label}</option>${f.options.map(option=>`<option ${value===option?'selected':''}>${option}</option>`).join('')}</select>`;
      case 'radio':return `<div class="basic-options" role="group" aria-labelledby="basic-label-${f.key}">${f.options.map((option,i)=>`<label class="basic-option"><input type="radio" name="${f.key}" value="${option}" ${value===option?'checked':''} ${f.required?'required':''}><span>${option}</span></label>`).join('')}</div>`;
      case 'checkbox':return `<div class="basic-options" role="group" aria-labelledby="basic-label-${f.key}">${f.options.map(option=>`<label class="basic-option"><input type="checkbox" name="${f.key}" value="${option}" ${asArray(value).includes(option)?'checked':''}><span>${option}</span></label>`).join('')}</div>`;
      case 'multi':return `<details class="basic-multi"><summary role="button" aria-label="关联标签多选" aria-expanded="false"><span class="basic-multi-value ${asArray(value).length?'':'placeholder'}">${asArray(value).length?esc(asArray(value).join('、')):'请选择标签，可多选'}</span>${icon('chevron-down')}</summary><div class="basic-multi-panel"><div class="basic-multi-toolbar"><span>可选择多个标签</span><button type="button" class="table-action" id="clear-basic-tags">清空</button></div>${f.options.map(option=>`<label class="basic-multi-option"><input type="checkbox" name="tags" value="${option}" ${asArray(value).includes(option)?'checked':''}><span>${option}</span></label>`).join('')}</div></details>`;
      case 'switch':return `<div class="basic-switch-line"><label class="basic-switch"><input type="checkbox" role="switch" id="basic-enabled" name="enabled" aria-label="启用提醒" ${value===true?'checked':''}><span class="basic-switch-track"></span></label><span id="basic-switch-state">${value===true?'已开启':'已关闭'}</span></div>`;
      case 'range':return `<div class="basic-range"><input type="range" ${common} min="0" max="100" step="1" value="${Number(value)||0}"><output class="tabular" for="basic-completion">${Number(value)||0}%</output></div>`;
      case 'textarea':return `<div class="basic-textarea"><textarea class="textarea" ${common} rows="4" maxlength="300" placeholder="${f.placeholder}">${esc(value||'')}</textarea><span class="basic-char-count tabular">${String(value||'').length}/300</span></div>`;
      case 'file':return `<input type="file" id="basic-attachments" multiple accept=".pdf,.doc,.docx,.png,.jpg,.jpeg" hidden><button type="button" class="btn btn-secondary" id="basic-upload">${icon('upload')}选择附件</button><p class="basic-hint">支持 PDF、Word、PNG、JPG，最多 5 个，单个不超过 10MB；仅展示文件名。</p><ul class="basic-files" id="basic-files"></ul>`;
      case 'number':return `<span class="basic-unit-control"><input class="input tabular" ${common} type="number" min="${f.min}" step="${f.step}" value="${esc(value??'')}" placeholder="请输入${f.label}"><span>${f.unit}</span></span>`;
      default:return `<input class="input ${['date','datetime-local','month'].includes(f.type)?'tabular':''}" ${common} type="${f.type}" value="${esc(value??'')}" ${['text','email'].includes(f.type)?'maxlength="80"':''} ${f.placeholder?'placeholder="'+f.placeholder+'"':''}>`;
    }
  }
  const rows=schema.map(f=>`<div class="basic-row" data-basic-field="${f.key}"><span class="form-label basic-label" id="basic-label-${f.key}">${f.required?'<span class="rs-req-mark">*</span> ':''}${['radio','checkbox','multi','switch','file'].includes(f.type)?f.label:`<label for="basic-${f.key}">${f.label}</label>`}</span><div class="basic-control basic-width-${f.width}">${control(f)}<div class="error-text" id="basic-error-${f.key}" aria-live="polite"></div></div></div>`).join('');
  $('#main').innerHTML=heading(editing?'编辑基础记录':'基础表单',editing)+`<section class="app-content"><section class="rs-section basic-card"><div class="rs-section-body"><form id="basic-record-form" class="basic-form" novalidate autocomplete="off"><div class="basic-fields">${rows}</div><div class="basic-inline-actions"><button class="btn btn-primary" type="submit">提交</button><a class="btn btn-secondary" href="list.html">取消</a></div></form></div></section></section>`;
  const form=$('#basic-record-form');$$('.basic-row input,.basic-row select,.basic-row textarea',form).forEach(el=>{if(el.id!=='basic-attachments')el.setAttribute('aria-describedby','basic-error-'+el.closest('[data-basic-field]').dataset.basicField)});
  form.oninput=e=>{api.setDirty(true);const row=e.target.closest('[data-basic-field]');if(row&&row.classList.contains('has-error')&&[...row.querySelectorAll('input:not([type="file"]),select,textarea')].every(el=>el.checkValidity())){row.classList.remove('has-error');$('#basic-error-'+row.dataset.basicField).textContent=''}};
  function showFiles(){$('#basic-files').innerHTML=files.map((name,i)=>`<li>${icon('file-text')}<span title="${esc(name)}">${esc(name)}</span><button type="button" class="icon-button" aria-label="移除附件 ${esc(name)}" data-basic-file-remove="${i}">${icon('x')}</button></li>`).join('');$$('[data-basic-file-remove]').forEach(button=>button.onclick=()=>{files.splice(+button.dataset.basicFileRemove,1);api.setDirty(true);showFiles()});api.icons()}
  $('#basic-upload').onclick=()=>$('#basic-attachments').click();
  $('#basic-attachments').onchange=e=>{const chosen=[...e.target.files];const allowed=/\.(pdf|docx?|png|jpe?g)$/i;if(chosen.some(file=>file.size>10*1024*1024||!allowed.test(file.name))){toast('请选择支持的文件格式，单个文件不超过 10MB');e.target.value='';return}const unique=[...new Set([...files,...chosen.map(file=>file.name)])];if(unique.length>5){toast('最多选择 5 个附件');e.target.value='';return}files=unique;api.setDirty(true);showFiles();e.target.value=''};
  $('.basic-multi').ontoggle=e=>e.target.querySelector('summary').setAttribute('aria-expanded',String(e.target.open));
  function updateTags(){const values=new FormData(form).getAll('tags');const text=$('.basic-multi-value');text.textContent=values.length?values.join('、'):'请选择标签，可多选';text.classList.toggle('placeholder',!values.length)}
  $$('[name="tags"]',form).forEach(el=>el.onchange=updateTags);$('#clear-basic-tags').onclick=()=>{$$('[name="tags"]',form).forEach(el=>el.checked=false);updateTags();api.setDirty(true)};
  $('#basic-description').oninput=e=>$('.basic-char-count').textContent=e.target.value.length+'/300';
  document.addEventListener('click',e=>{const popup=$('.basic-multi');if(popup&&!popup.contains(e.target))popup.open=false});
  form.addEventListener('keydown',e=>{if(e.key==='Escape')$('.basic-multi').open=false});
  form.onsubmit=e=>{e.preventDefault();let firstInvalid=null;
    schema.forEach(f=>{const row=$('[data-basic-field="'+f.key+'"]'),controls=$$('input:not([type="file"]),select,textarea',row);const bad=controls.find(el=>!el.checkValidity());row.classList.toggle('has-error',!!bad);$('#basic-error-'+f.key).textContent=bad?(bad.validity.valueMissing?'请填写'+f.label:bad.validity.typeMismatch?'请输入有效的邮箱地址':f.type==='number'?`请输入${f.min===1?'大于等于 1 的整数':'大于等于 0、最多两位小数的金额'}`:'请检查输入格式'):'';if(bad&&!firstInvalid)firstInvalid=bad;});
    if(firstInvalid){firstInvalid.focus();return}
    const data=new FormData(form),values=Object.fromEntries(data);values.tags=data.getAll('tags');values.quantity=data.get('quantity')===''?'':Number(data.get('quantity'));values.attachments=files;
    const row=editing?api.updateRecord(values):api.saveRecord({...values,items:[]});location.href='detail.html?id='+row.id;
  };
  showFiles();api.icons();
}
function renderDetail(api){
  const {$,esc,icon,heading,current}=api;const record=current();
  const format=f=>{const value=record[f.key];if(f.type==='file'){const names=asArray(value).map(file=>typeof file==='string'?file:file.name);return names.length?'<ul class="basic-read-files">'+names.map(name=>`<li>${icon('file-text')}<span>${esc(name)}</span></li>`).join('')+'</ul>':'-'}if(['multi','checkbox'].includes(f.type))return asArray(value).length?esc(value.join('、')):'-';if(f.type==='switch')return value===true?'已开启':value===false?'已关闭':'-';if(empty(value))return '-';if(f.key==='amount')return esc(Number(value).toLocaleString('zh-CN',{minimumFractionDigits:2,maximumFractionDigits:2}))+' 元';if(f.type==='range')return esc(value)+'%';if(f.key==='quantity')return esc(value)+' 项';if(f.type==='datetime-local')return esc(dateTimeText(value));return esc(value)};
  const rows=schema.map(f=>`<div class="basic-row" data-basic-field="${f.key}"><dt class="form-label basic-label">${f.required?'<span class="basic-required-spacer" aria-hidden="true">* </span>':''}${f.label}</dt><dd class="basic-read-value basic-width-${f.width} ${['number','date','datetime-local','month','range'].includes(f.type)?'tabular':''}">${format(f)}</dd></div>`).join('');
  $('#main').innerHTML=heading('基础详情页',false,`<a class="btn btn-primary" href="edit.html?id=${record.id}">${icon('pencil')}编辑</a>`)+`<section class="app-content"><section class="rs-section basic-card"><div class="rs-section-body"><dl class="basic-fields basic-detail-fields">${rows}</dl></div></section></section>`;api.icons();
}
pages.new=api=>renderForm(api,false);pages.edit=api=>renderForm(api,true);pages.detail=renderDetail;
})();
