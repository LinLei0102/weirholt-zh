import { chromium } from 'playwright-core';
import fs from 'node:fs';
const char=JSON.parse(fs.readFileSync('private/character.json','utf8'));const id=(char.url.match(/id=(\d+)/)||[])[1];
const edge='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const url='https://weirholt.com/play/'+id;
const norm=s=>(s||'').replace(/[\u200b-\u200d\u2060\ufeff\u00ad]/g,'').replace(/\u00a0/g,' ').replace(/\s+/g,' ').trim();
async function prep(page){
  await page.goto(url,{waitUntil:'domcontentloaded',timeout:60000});
  await page.waitForSelector('[data-phx-main].phx-connected',{timeout:30000});
  await page.waitForTimeout(2500);
}
async function snap(page){
  return await page.evaluate(()=>{
    const t=s=>(s||'').replace(/[\u200b-\u200d\u2060\ufeff\u00ad]/g,'').replace(/\u00a0/g,' ').replace(/\s+/g,' ').trim();
    const text=document.querySelector('#next-step-text');
    const label=document.querySelector('#next-step .font-semibold.uppercase');
    const inj7=document.querySelector('#wh-v1020-inj-7');
    const injQ=document.querySelector('#wh-v1020-inj-q');
    const injZw=document.querySelector('#wh-v1020-inj-zw');
    const read=el=>el?{raw:el.textContent,norm:t(el.textContent),cls:el.className||null,children:el.children.length}:null;
    return {text:read(text),label:label?t(label.textContent):null,labelCls:label?.className||null,inj7:read(inj7),injQ:read(injQ),injZw:read(injZw)};
  });
}
const browser=await chromium.launch({executablePath:edge,headless:true,args:['--no-sandbox','--disable-gpu']});
const errors=[]; const checks=[];
function check(name,ok,detail){checks.push({name,ok:!!ok,detail:detail??null});}
let rawSnap=null,overlaySnap=null,restored=null,relocalized=null;
try{
  const rawCtx=await browser.newContext({storageState:'private/session.json',viewport:{width:1440,height:1000}});const rawPage=await rawCtx.newPage();rawPage.on('pageerror',e=>errors.push('raw: '+e.message));
  await prep(rawPage);
  rawSnap=await snap(rawPage);
  check('raw page has no userscript API',await rawPage.evaluate(()=>typeof window.__WEIRHOLT_ZH__==='undefined'));
  await rawPage.screenshot({path:'work/dynamic-capture/v1020-raw.png',fullPage:false});
  await rawCtx.close();

  const ctx=await browser.newContext({storageState:'private/session.json',viewport:{width:1440,height:1000}});await ctx.addInitScript({path:'userscript/weirholt-zh.user.js'});const page=await ctx.newPage();page.on('pageerror',e=>errors.push('overlay: '+e.message));
  await prep(page);
  check('overlay API version is 1.0.20',await page.evaluate(()=>window.__WEIRHOLT_ZH__?.version)==='1.0.20');
  const base=await snap(page);
  overlaySnap=base;
  await page.screenshot({path:'work/dynamic-capture/v1020-overlay-zh.png',fullPage:false});
  const ns=page.locator('#next-step'); if(await ns.count()) await ns.screenshot({path:'work/dynamic-capture/v1020-next-step-zh.png'});
  await page.evaluate(()=>{
    const wrap=document.createElement('div');wrap.id='wh-v1020-wrap';
    wrap.innerHTML="<span id='wh-v1020-inj-7' class='line-clamp-2 min-w-0 flex-1 text-base-content/80 lg:line-clamp-1'>Go back to Brannoc (the 7 on the map) to hand in a quest.</span><span id='wh-v1020-inj-q' class='line-clamp-2 min-w-0 flex-1 text-base-content/80 lg:line-clamp-1'>Go back to Brannoc (the ? on the map) to hand in a quest.</span><span id='wh-v1020-inj-zw' class='line-clamp-2 min-w-0 flex-1 text-base-content/80 lg:line-clamp-1'>Go back to Brannoc (the \u200b7 on the map) to hand in a quest.</span>";
    document.body.appendChild(wrap);
  });
  await page.waitForFunction(()=>document.querySelector('#wh-v1020-inj-7')?.textContent==='回到布拉诺克那里（地图上的 7 号标记）交付任务。'&&document.querySelector('#wh-v1020-inj-q')?.textContent==='回到布拉诺克那里（地图上的标记）交付任务。'&&document.querySelector('#wh-v1020-inj-zw')?.textContent==='回到布拉诺克那里（地图上的 7 号标记）交付任务。',{timeout:5000}).catch(()=>{});
  const injected=await snap(page); overlaySnap={...base,injected};
  await page.evaluate(()=>window.__WEIRHOLT_ZH__.setEnabled(false)); await page.waitForTimeout(700); restored=await snap(page);
  await page.screenshot({path:'work/dynamic-capture/v1020-overlay-en.png',fullPage:false});
  await page.evaluate(()=>window.__WEIRHOLT_ZH__.setEnabled(true)); await page.waitForTimeout(900); relocalized=await snap(page);
  await page.screenshot({path:'work/dynamic-capture/v1020-overlay-rezh.png',fullPage:false});
  if(await ns.count()) await ns.screenshot({path:'work/dynamic-capture/v1020-next-step-rezh.png'});
  await ctx.close();
}catch(e){errors.push('harness: '+(e.stack||e.message));}
await browser.close();
const rawTextExpected='Go back to Marta (the ? on the map) to hand in a quest.';
const rawTextZh='回到玛塔那里（地图上的标记）交付任务。';
const brannoc7Zh='回到布拉诺克那里（地图上的 7 号标记）交付任务。';
const brannocQZh='回到布拉诺克那里（地图上的标记）交付任务。';
check('raw live next-step is English hand-in hint with unresolved marker',rawSnap?.text?.norm===rawTextExpected&&rawSnap?.label==='Next',rawSnap);
check('overlay live next-step translated to Chinese with Next label',overlaySnap?.text?.norm===rawTextZh&&overlaySnap?.label==='下一步'&&/line-clamp-2/.test(overlaySnap?.text?.cls||'')&&overlaySnap?.text?.children===0&&/font-semibold/.test(overlaySnap?.labelCls||''),overlaySnap);
check('overlay injected Brannoc numbered, unresolved and hidden-char hints translated',overlaySnap?.injected?.inj7?.norm===brannoc7Zh&&overlaySnap?.injected?.injQ?.norm===brannocQZh&&overlaySnap?.injected?.injZw?.norm===brannoc7Zh&&/line-clamp-2/.test(overlaySnap?.injected?.inj7?.cls||'')&&/line-clamp-2/.test(overlaySnap?.injected?.injQ?.cls||'')&&/line-clamp-2/.test(overlaySnap?.injected?.injZw?.cls||''),overlaySnap?.injected);
check('overlay toggled off restores exact English next-step and injected hints',restored?.text?.raw===rawSnap?.text?.raw?restored?.text?.norm===rawTextExpected:restored?.text?.norm===rawTextExpected&&restored?.label==='Next'&&restored?.inj7?.norm==='Go back to Brannoc (the 7 on the map) to hand in a quest.'&&restored?.injQ?.norm==='Go back to Brannoc (the ? on the map) to hand in a quest.'&&restored?.injZw?.norm==='Go back to Brannoc (the 7 on the map) to hand in a quest.',restored);
check('overlay toggled on re-localizes live next-step and injected hints',relocalized?.text?.norm===rawTextZh&&relocalized?.label==='下一步'&&relocalized?.inj7?.norm===brannoc7Zh&&relocalized?.injQ?.norm===brannocQZh&&relocalized?.injZw?.norm===brannoc7Zh,relocalized);
const result={capturedAt:new Date().toISOString(),version:'1.0.20',cid:id,mode:'Live next-step hand-in hint observed on the real game page in Hollowbrook (unresolved ? marker); numbered 7, unresolved ?, and zero-width-character 7 variants verified by DOM injection on the real userscript-loaded page, including toggle restore/re-localize.',errors,raw:rawSnap,overlay:overlaySnap,restored,relocalized,checks,ok:errors.length===0&&checks.every(c=>c.ok)};
fs.writeFileSync('work/dynamic-capture/v1020-release-overlay.json',JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify({ok:result.ok,errors,checks:checks.map(c=>({name:c.name,ok:c.ok})),raw:rawSnap&&{text:rawSnap.text?.norm,label:rawSnap.label},overlay:overlaySnap&&{text:overlaySnap.text?.norm,label:overlaySnap.label,injected:overlaySnap.injected&&{inj7:overlaySnap.injected.inj7?.norm,injQ:overlaySnap.injected.injQ?.norm,injZw:overlaySnap.injected.injZw?.norm}},restored:restored&&{text:restored.text?.norm,label:restored.label},relocalized:relocalized&&{text:relocalized.text?.norm,label:relocalized.label}},null,2));
if(!result.ok)process.exitCode=2;
