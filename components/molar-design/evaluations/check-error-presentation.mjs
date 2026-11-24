export async function checkErrorPresentation(page,url) {
 const passed=[];
 const check=(condition,label)=>{if(!condition)throw Error(label);passed.push(label);};
 await page.goto(url);
 await page.waitForSelector('#related-input',{state:'visible',timeout:4000});
 const state=await page.evaluate(()=>{
  const color=s=>getComputedStyle(document.querySelector(s)).color;
  const stroke=s=>getComputedStyle(document.querySelector(s+' .m-input')).borderColor;
  return {related:color('#related-help'),unrelated:color('#unrelated .m-field__caption'),red:stroke('#related'),unrelatedStroke:stroke('#unrelated'),emptyStroke:stroke('#empty'),contentStroke:stroke('#invalid-content'),errorRows:document.querySelectorAll('.m-field__error').length,emptyCaption:!!document.querySelector('#empty .m-field__caption'),normalInvalid:document.querySelector('#normal-input').getAttribute('aria-invalid')};
 });
 check(state.related==='rgb(212, 77, 100)'&&state.red==='rgb(212, 77, 100)','E01 related caption and stroke red');
 check(state.unrelated!=='rgb(212, 77, 100)'&&state.unrelatedStroke===state.red,'E02 unrelated caption unchanged, stroke red');
 check(state.emptyStroke===state.red&&!state.emptyCaption,'E03 empty only red stroke');
 check(await page.evaluate(()=>{
  const color=id=>getComputedStyle(document.getElementById(id)).color;
  const placeholder=id=>getComputedStyle(document.getElementById(id),'::placeholder').color;
  return ['related-input','unrelated-input','empty-input','code-input'].every(id=>color(id)===color('normal-input'))&&placeholder('empty-input')===placeholder('normal-input')&&color('fill-error-color')===color('fill-normal-color')&&placeholder('fill-error-color')===placeholder('fill-normal-color')&&getComputedStyle(document.querySelector('#fill-color .is-error')).borderColor==='rgb(212, 77, 100)';
 }),'E07 Outline/Fill values and placeholders retain normal colors');
 check(state.errorRows===0,'E01-E04 no new error row');
 check(!state.normalInvalid,'E05 normal not invalid');
 await page.click('#empty-input');
 await page.keyboard.press('Tab');
 await page.waitForSelector('[role=tooltip]',{state:'visible',timeout:3000});
 check(await page.evaluate(()=>{const tip=document.querySelector('[role=tooltip]');return tip.textContent.includes('验证码错误')&&document.querySelector('#code-input').getAttribute('aria-describedby')===tip.id;}),'E04 real Tooltip keyboard focus and association');
 await page.click('#recover');
 await page.waitForSelector('[role=tooltip]',{state:'hidden',timeout:3000});
 check(await page.evaluate(()=>!document.querySelector('input[aria-invalid="true"]')&&getComputedStyle(document.querySelector('#related-help')).color!=='rgb(212, 77, 100)'&&document.querySelector('#related-help').textContent==='最多30字，禁止空格'&&!document.querySelector('.m-field__error')),'E06 recovery restores color, retains caption and removes Tooltip');
 return {passed,state,knownGaps:[],limits:['presentation specimens, not validation timing policy','full screen-reader testing not executed']};
}
