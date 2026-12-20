import { chromium } from 'playwright-core';
import fs from 'node:fs';
const char=JSON.parse(fs.readFileSync('private/character.json','utf8'));const id=(char.url.match(/id=(\d+)/)||[])[1];
const edge='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const url='https://weirholt.com/play/'+id;
const norm=s=>(s||'').replace(/\s+/g,' ').trim();
async function prep(page){
  await page.goto(url,{waitUntil:'domcontentloaded',timeout:60000});
  await page.waitForSelector('[data-phx-main].phx-connected',{timeout:30000});
  await page.waitForTimeout(2200);
}
async function newestLogs(page){
  return await page.evaluate(()=>[...document.querySelectorAll('#console > [id^="log-"]')].map(el=>({id:+(el.id.replace('log-',''))||0,cls:el.className||'',text:(el.innerText||'').replace(/\s+/g,' ').trim()})));
}
async function act(page,phase,fn,collected){
  const before=await newestLogs(page); const maxId=before.reduce((m,x)=>Math.max(m,x.id),0);
  await fn(); await page.waitForTimeout(1300);
  const after=await newestLogs(page); const fresh=after.filter(x=>x.id>maxId);
  collected.push({phase,fresh});
  return fresh;
}
async function cmd(page,c){await page.fill('#command-input',c);await page.locator('#command-input').press('Enter');}
async function clickSel(page,sel){const el=page.locator(sel).first();if(!(await el.count()))throw new Error('missing '+sel);await el.evaluate(e=>e.click());}
async function runFlow(page,label){
  const collected=[];
  await act(page,label+': ensure off',()=>cmd(page,'/auto off'),collected);
  await act(page,'click aggressive',()=>clickSel(page,'#auto-stance-aggressive'),collected);
  await act(page,'click defensive',()=>clickSel(page,'#auto-stance-defensive'),collected);
  await act(page,'click defensive again',()=>clickSel(page,'#auto-stance-defensive'),collected);
  await act(page,'click aggressive again',()=>clickSel(page,'#auto-stance-aggressive'),collected);
  await act(page,'click aggressive duplicate',()=>clickSel(page,'#auto-stance-aggressive'),collected);
  await act(page,'toggle on aggressive',()=>cmd(page,'/auto'),collected);
  await act(page,'auto on while on',()=>cmd(page,'/auto on'),collected);
  await act(page,'toggle off in between',()=>cmd(page,'/auto off'),collected);
  await act(page,'toggle on again',()=>cmd(page,'/auto'),collected);
  await act(page,'switch defensive while on',()=>cmd(page,'/auto defensive'),collected);
  await act(page,'turn off',()=>cmd(page,'/auto off'),collected);
  await act(page,'defensive while off',()=>cmd(page,'/auto defensive'),collected);
  await act(page,'turn on defensive',()=>cmd(page,'/auto'),collected);
  await act(page,'turn off again',()=>cmd(page,'/auto off'),collected);
  await act(page,'already off',()=>cmd(page,'/auto off'),collected);
  await act(page,'stop no target',()=>cmd(page,'/stop'),collected);
  await page.evaluate(()=>{const d=document.createElement('div');d.id='wh-v119-injected-still';d.className='whitespace-pre-wrap text-sky-300';d.innerHTML='<span>Auto-grind is still on (aggressive). Type /auto off to stop.</span>';document.querySelector('#console').appendChild(d);});
  await page.waitForTimeout(900);
  const injected=norm(await page.locator('#wh-v119-injected-still').innerText());
  const injectedClass=await page.locator('#wh-v119-injected-still').getAttribute('class');
  const injectedSpan=await page.locator('#wh-v119-injected-still span').count();
  const state=await page.evaluate(()=>({grind:document.querySelector('#auto-grind-state')?.innerText?.trim(),stanceAgg:document.querySelector('#auto-stance-aggressive')?.getAttribute('aria-checked'),stanceDef:document.querySelector('#auto-stance-defensive')?.getAttribute('aria-checked')}));
  return {collected,injected,injectedClass,injectedSpan,state};
}
const browser=await chromium.launch({executablePath:edge,headless:true,args:['--no-sandbox','--disable-gpu']});
const errors=[]; const checks=[];
function check(name,ok,detail){checks.push({name,ok:!!ok,detail:detail??null});}
const rawCtx=await browser.newContext({storageState:'private/session.json',viewport:{width:1440,height:1000}});const rawPage=await rawCtx.newPage();rawPage.on('pageerror',e=>errors.push('raw: '+e.message));
let rawResult=null,overlayResult=null,restored=null,relocalized=null;
try{
  await prep(rawPage); rawResult=await runFlow(rawPage,'raw');
  check('raw page has no userscript API',await rawPage.evaluate(()=>typeof window.__WEIRHOLT_ZH__==='undefined'));
  await rawPage.screenshot({path:'work/dynamic-capture/v1019-release-raw.png',fullPage:false});
  await rawCtx.close();
  const ctx=await browser.newContext({storageState:'private/session.json',viewport:{width:1440,height:1000}});await ctx.addInitScript({path:'userscript/weirholt-zh.user.js'});const page=await ctx.newPage();page.on('pageerror',e=>errors.push('overlay: '+e.message));
  await prep(page);
  check('overlay API version is 1.0.19',await page.evaluate(()=>window.__WEIRHOLT_ZH__?.version)==='1.0.19');
  overlayResult=await runFlow(page,'overlay');
  await page.screenshot({path:'work/dynamic-capture/v1019-release-overlay-zh.png',fullPage:false});
  const snap=()=>page.evaluate(()=>{const logs=[...document.querySelectorAll('#console > [id^="log-"]')].map(el=>(el.innerText||'').replace(/\s+/g,' ').trim());const inj=document.querySelector('#wh-v119-injected-still');return {logs,injected:(inj?.innerText||'').replace(/\s+/g,' ').trim(),injectedClass:inj?.className||null,injectedSpan:inj?.querySelector('span')!==null};});
  await page.evaluate(()=>window.__WEIRHOLT_ZH__.setEnabled(false)); await page.waitForTimeout(700); restored=await snap();
  await page.screenshot({path:'work/dynamic-capture/v1019-release-overlay-en.png',fullPage:false});
  await page.evaluate(()=>window.__WEIRHOLT_ZH__.setEnabled(true)); await page.waitForTimeout(900); relocalized=await snap();
  await page.screenshot({path:'work/dynamic-capture/v1019-release-overlay-rezh.png',fullPage:false});
  await page.evaluate(()=>window.__WEIRHOLT_ZH__.setEnabled(true));
  await ctx.close();
}catch(e){errors.push('harness: '+(e.stack||e.message));}
await browser.close();
const rawTexts=new Set();for(const s of rawResult?.collected||[])for(const f of s.fresh)rawTexts.add(f.text);
const overlayTexts=new Set();for(const s of overlayResult?.collected||[])for(const f of s.fresh)overlayTexts.add(f.text);
const expectedRaw=[
  'Auto-grind is on: you fight whatever is in the room with you.',
  'Auto-grind is on: you only fight what attacks you.',
  'Auto-grind is already on.',
  "Auto-grind is off. You finish the fight you're in.",
  'Auto-grind is already off.',
  'Auto-grind is aggressive: you fight whatever is in the room with you.',
  'Auto-grind is already aggressive.',
  'Auto-grind is defensive: you only fight what attacks you.',
  'Auto-grind is already defensive.',
  "You aren't attacking anything."
];
const expectedZh=[
  '自动刷怪已开启：你会与房间里的任何生物战斗。',
  '自动刷怪已开启：你只会与攻击你的生物战斗。',
  '自动刷怪已经开启。',
  '自动刷怪已关闭。你会打完当前这场战斗。',
  '自动刷怪已经关闭。',
  '自动刷怪处于进攻姿态：你会与房间里的任何生物战斗。',
  '自动刷怪已经处于进攻姿态。',
  '自动刷怪处于防御姿态：你只会与攻击你的生物战斗。',
  '自动刷怪已经处于防御姿态。',
  '你没有在攻击任何目标。'
];
const missingRaw=expectedRaw.filter(x=>!rawTexts.has(x));
const missingZh=expectedZh.filter(x=>!overlayTexts.has(x));
const leftoverEnInOverlay=expectedRaw.filter(x=>overlayTexts.has(x));
check('raw live-flow captured every auto-grind stance/status line and attack status',missingRaw.length===0,{missingRaw,rawTexts:[...rawTexts]});
check('overlay live-flow translated every auto-grind stance/status line and attack status',missingZh.length===0&&leftoverEnInOverlay.length===0,{missingZh,leftoverEnInOverlay,overlayTexts:[...overlayTexts]});
const stillEn='Auto-grind is still on (aggressive). Type /auto off to stop.';
const stillZh='自动刷怪仍在开启（进攻姿态）。输入 /auto off 即可停止。';
check('raw page injected screenshot line stays English with class and span',rawResult?.injected===stillEn&&/text-sky-300/.test(rawResult?.injectedClass||'')&&rawResult.injectedSpan===1,rawResult&&{injected:rawResult.injected,injectedClass:rawResult.injectedClass,injectedSpan:rawResult.injectedSpan});
check('overlay translated screenshot still-on notice and kept class/span',overlayResult?.injected===stillZh&&/whitespace-pre-wrap/.test(overlayResult?.injectedClass||'')&&/text-sky-300/.test(overlayResult?.injectedClass||'')&&overlayResult.injectedSpan===1,overlayResult&&{injected:overlayResult.injected,injectedClass:overlayResult.injectedClass,injectedSpan:overlayResult.injectedSpan});
check('overlay toggled off restores exact English still-on notice and span',restored?.injected===stillEn&&restored.injectedSpan===true&&restored.logs.includes('Auto-grind is already off.'),restored&&{injected:restored.injected,hasEn:restored.logs.includes('Auto-grind is already off.')});
check('overlay toggled on re-localizes still-on notice',relocalized?.injected===stillZh&&relocalized.injectedSpan===true&&relocalized.logs.includes('自动刷怪已经关闭。'),relocalized&&{injected:relocalized.injected,hasZh:relocalized.logs.includes('自动刷怪已经关闭。')});
check('both flows leave auto-grind off',rawResult?.state?.grind==='OFF'&&(overlayResult?.state?.grind==='关'||overlayResult?.state?.grind==='OFF'),{raw:rawResult?.state,overlay:overlayResult?.state});
const result={capturedAt:new Date().toISOString(),version:'1.0.19',cid:id,mode:'Live command/stance-button flow captured on the raw page and on the real userscript-loaded page (auto-grind is restored to OFF). The screenshot still-on line was not naturally triggered in this probe and was verified by DOM injection on both real pages, with toggle restore/re-localize; not claimed as native random trigger.',errors,raw:{flow:rawResult},overlay:{flow:overlayResult,restored,relocalized},checks,ok:errors.length===0&&checks.every(c=>c.ok)};
fs.writeFileSync('work/dynamic-capture/v1019-release-overlay.json',JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify({ok:result.ok,errors,checks:checks.map(c=>({name:c.name,ok:c.ok})),raw:rawResult&&{injected:rawResult.injected,state:rawResult.state},overlay:overlayResult&&{injected:overlayResult.injected,state:overlayResult.state},restored:restored&&{injected:restored.injected},relocalized:relocalized&&{injected:relocalized.injected}},null,2));
if(!result.ok)process.exitCode=2;
