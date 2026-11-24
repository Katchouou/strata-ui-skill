/** Call from the documented ego-browser nodejs runtime with an existing Page handle. */
export async function runBrowserChecks(page, fixtureUrl) {
  const passed=[];
  const observations=[];
  const check=(condition,message)=>{if(!condition)throw new Error(message);};
  await page.goto(fixtureUrl);
  const rows=await page.evaluate(()=>[...document.querySelectorAll('[id^=matrix-]')].map(n=>({id:n.id,caption:!!n.querySelector('.m-field__caption'),error:!!n.querySelector('.m-field__error'),invalid:n.querySelector('input').getAttribute('aria-invalid')})));
  for(const row of rows){const [,caption,error]=row.id.split('-');check(row.caption===Boolean(Number(caption))&&row.error===Boolean(Number(error))&&(row.invalid==='true')===row.error,'Caption/Error matrix changed');}
  passed.push('F01-F04');
  check(await page.evaluate(()=>!document.querySelector('#message-only .m-input').classList.contains('is-error')&&!!document.querySelector('#message-only .m-field__error')&&document.querySelector('#state-only .m-input').classList.contains('is-error')&&!document.querySelector('#state-only .m-field__error')),'Field/Input channels became coupled');
  passed.push('F05');
  await page.focus('#matrix-1-1 input');
  check(await page.evaluate(()=>getComputedStyle(document.querySelector('#matrix-1-1 .m-input')).borderColor)==='rgb(212, 77, 100)','Outline focus/error precedence changed');
  await page.focus('#fill-error input');
  check(await page.evaluate(()=>getComputedStyle(document.querySelector('#fill-error input')).color)==='rgb(242, 242, 242)','Fill error must retain normal value color');
  check(await page.evaluate(()=>getComputedStyle(document.querySelector('#fill-error .m-input')).borderColor)==='rgb(212, 77, 100)','Fill error must retain red stroke');
  observations.push(await page.evaluate(()=>({case:'F06',color:getComputedStyle(document.querySelector('#fill-error input')).color,background:getComputedStyle(document.querySelector('#fill-error .m-input')).backgroundImage})));
  passed.push('F06');
  for(const id of ['disabled-clear','readonly-clear']){
    const before=await page.evaluate(id=>document.querySelector('#'+id+' input').value,id);
    await page.click('#'+id+' .m-input__clear');
    const after=await page.evaluate(id=>document.querySelector('#'+id+' input').value,id);
    observations.push({case:id,conflict:before!==after,before,after});
  }
  for(const mode of ['change','blur','submit']){
    const root='#trigger-'+mode;
    await page.fill(root+' input','a');
    check(await page.evaluate(({root,expected})=>!!document.querySelector(root+' .m-field__error')===expected,{root,expected:mode==='change'}),'Unexpected validation trigger '+mode);
    if(mode==='blur')await page.click(root+' h2');
    if(mode==='submit')await page.click(root+' button[type=submit]');
    check(await page.evaluate(root=>!!document.querySelector(root+' .m-field__error'),root),'Error absent after trigger '+mode);
    await page.click(root+' .m-toggle');
    check(await page.evaluate(root=>!!document.querySelector(root+' .m-field__error'),root),'Caption altered validation '+mode);
    passed.push('V-'+mode);
  }
  await page.fill('#async-form input','');
  await page.click('#async-form button[type=submit]');
  check(await page.evaluate(()=>document.querySelector('#async-form').dataset.requests==='0'),'Invalid input submitted');
  await page.fill('#async-form input','保留数据');
  await page.click('#async-form button[type=submit]');
  check(await page.evaluate(()=>document.querySelector('#async-form button').disabled),'Pending button enabled');
  await page.evaluate(()=>{document.querySelector('#async-form form').requestSubmit();document.querySelector('#async-form form').requestSubmit();});
  check(await page.evaluate(()=>document.querySelector('#async-form').dataset.requests==='1'),'Duplicate request accepted');
  await page.waitForFunction(()=>document.querySelector('#async-form').textContent.includes('请求失败'),undefined,{timeout:4000});
  check(await page.evaluate(()=>document.querySelector('#async-form input').value==='保留数据'&&!document.querySelector('#async-form .m-field__error')),'Failure lost input or conflated field error');
  await page.click('#async-form button[type=submit]');
  await page.waitForFunction(()=>document.querySelector('#async-form').textContent.includes('保存成功'),undefined,{timeout:4000});
  passed.push('S01');
  await page.click('#open-dialog');
  await page.waitForSelector('[role=dialog]',{state:'visible',timeout:3000});
  check(await page.evaluate(()=>document.querySelector('[role=dialog]').contains(document.activeElement)),'Dialog focus escaped');
  await page.keyboard.press('Shift+Tab');
  check(await page.evaluate(()=>document.querySelector('[role=dialog]').contains(document.activeElement)),'Dialog backward tab escaped');
  await page.click('button[aria-label="dialog-select"]');
  await page.waitForSelector('[role=listbox]',{state:'visible',timeout:3000});
  await page.keyboard.press('Escape');
  check(await page.evaluate(()=>!!document.querySelector('[role=dialog]')&&!document.querySelector('[role=listbox]')),'Nested Escape broke layering');
  await page.keyboard.press('Escape');
  await page.waitForSelector('[role=dialog]',{state:'hidden',timeout:3000});
  check(await page.evaluate(()=>document.activeElement.id==='open-dialog'),'Dialog did not restore focus');
  passed.push('D01');
  await page.fill('input[aria-label="table-search"]','不存在');
  check(await page.evaluate(()=>document.querySelector('#table-test').textContent.includes('无搜索结果')),'No-result state absent');
  await page.click('#table-test .m-search__clear');
  check(await page.evaluate(()=>document.querySelectorAll('#table-test tbody tr').length===2),'Search clear failed');
  passed.push('T01');
  await page.click('#loading-toast');
  await page.waitForFunction(()=>document.body.textContent.includes('已完成'),undefined,{timeout:3000});
  passed.push('Toast replacement');
  return {passed,observations,limits:['Dialog forward cycling not exhaustively tested','Media, complex drag/drop and full screenshot diffs not executed']};
}
