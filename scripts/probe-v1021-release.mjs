import { chromium } from 'playwright-core';
import fs from 'node:fs';
const char=JSON.parse(fs.readFileSync('private/character.json','utf8'));const id=(char.url.match(/id=(\d+)/)||[])[1];
const edge='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const url='https://weirholt.com/play/'+id;
const norm=s=>(s||'').replace(/[\u200b-\u200d\u2060\ufeff\u00ad]/g,'').replace(/\u00a0/g,' ').replace(/\s+/g,' ').trim();
async function prep(page){
  await page.goto(url,{waitUntil:'domcontentloaded',timeout:60000});
  await page.waitForSelector('[data-phx-main].phx-connected',{timeout:30000});
  await page.waitForTimeout(3000);
  const qb=page.locator('#quests-button').first(); if(await qb.count()){ await qb.evaluate(el=>el.click()); await page.waitForTimeout(1500); }
}
const injectedHtml=[
  "<p id='wh-v1021-ysolde' class='rounded-lg bg-base-200 p-3 text-yellow-200'><span class='font-semibold not-italic text-base-content'>Old Ysolde:</span> \"The trees will scar over, dear. The woodcutter will be glad of it. Take this, it's what the stand would have cost them.\"</p>",
  "<p id='wh-v1021-brannoc' class='rounded-lg bg-base-200 p-3 text-yellow-200'><span class='font-semibold not-italic text-base-content'>Brannoc:</span> \"Good and sharp. Here, I made these up while you were gone. Nobody else to make them for.\"</p>",
  "<p id='wh-v1021-scene' class='font-semibold tracking-wide'>Aspen Stand</p>",
  "<p id='wh-v1021-wolf' class='text-stone-200'><span>A Timber Wolf (level 3). A big grey wolf, lean with the coming winter. It is not alone.</span></p>",
  "<p id='wh-v1021-hands' class='text-stone-200'><span>Nothing worn in your hands slot</span></p>",
  "<p id='wh-v1021-fine' class='text-red-400'><span>You're already in fine shape. Save the Bread for later.</span></p>",
  "<p id='wh-v1021-xp' class='text-emerald-300'><span>Digging XP +1</span></p>",
  "<p id='wh-v1021-fight' class='text-amber-300'><span>The fight interrupts your dirt patch work.</span></p>",
  "<p id='wh-v1021-back' class='text-sky-300'><span>You go back to the Dirt Patch.</span></p>",
  "<span id='wh-v1021-gather' class='tooltip' title='Gather bar: each action yields when it is full. A fight pauses it; leaving the room stops it.'>Gather bar</span>"
].join('');
async function snap(page){
  return await page.evaluate((html)=>{
    const t=s=>(s||'').replace(/[\u200b-\u200d\u2060\ufeff\u00ad]/g,'').replace(/\u00a0/g,' ').replace(/\s+/g,' ').trim();
    const read=id=>{const el=document.querySelector('#'+id);return el?{text:t(el.textContent),cls:el.className||null,children:el.children.length,span:el.querySelector('span')!==null,title:el.getAttribute('title')||null,speaker:t(el.querySelector('span')?.textContent)}:null;};
    const dialog=[...document.querySelectorAll('p.rounded-lg')].map(p=>({text:t(p.textContent),cls:p.className||null,spanCls:p.querySelector('span')?.className||null})).find(p=>/Old Ysolde|老伊索尔德/.test(p.text))||null;
    const keys=['ysolde','brannoc','scene','wolf','hands','fine','xp','fight','back','gather'];
    const inj={};for(const k of keys)inj[k]=read('wh-v1021-'+k);
    return {dialog,inj};
  },injectedHtml);
}
const browser=await chromium.launch({executablePath:edge,headless:true,args:['--no-sandbox','--disable-gpu']});
const errors=[]; const checks=[];
function check(name,ok,detail){checks.push({name,ok:!!ok,detail:detail??null});}
let rawSnap=null,overlaySnap=null,restored=null,relocalized=null;
const zh={
  scene:'白杨林',
  wolf:'森林狼（3 级）。一头大灰狼，因寒冬将至而身形消瘦。它并非独自一只。',
  hands:'手部装备栏为空',
  fine:'你的状态已经很好。把面包留到以后吧。',
  xp:'挖掘 经验 +1',
  fight:'战斗打断了你的泥土坑采集工作。',
  back:'你回到了泥土坑。',
  gather:'采集进度条'
};
const zhDialogueOk=s=>s?.speaker==='老伊索尔德：'&&s?.text.includes('“树会自己结疤的，亲爱的。樵夫会很高兴的。拿着这个，这本来是那片林子会让他们损失的数目。”');
const zhBrannocOk=s=>s?.speaker==='布拉诺克：'&&s?.text.includes('“不错，够尖。给，你不在的时候我做了这副。反正也没别人可送。”');
try{
  const rawCtx=await browser.newContext({storageState:'private/session.json',viewport:{width:1440,height:1000}});const rawPage=await rawCtx.newPage();rawPage.on('pageerror',e=>errors.push('raw: '+e.message));
  await prep(rawPage);
  rawSnap=await snap(rawPage);
  check('raw page has no userscript API',await rawPage.evaluate(()=>typeof window.__WEIRHOLT_ZH__==='undefined'));
  await rawPage.screenshot({path:'work/dynamic-capture/v1021-raw.png',fullPage:false});
  await rawCtx.close();

  const ctx=await browser.newContext({storageState:'private/session.json',viewport:{width:1440,height:1000}});await ctx.addInitScript({path:'userscript/weirholt-zh.user.js'});const page=await ctx.newPage();page.on('pageerror',e=>errors.push('overlay: '+e.message));
  await prep(page);
  check('overlay API version is 1.0.21',await page.evaluate(()=>window.__WEIRHOLT_ZH__?.version)==='1.0.21');
  const base=await snap(page);
  await page.screenshot({path:'work/dynamic-capture/v1021-overlay-zh.png',fullPage:false});
  await page.evaluate((html)=>{const wrap=document.createElement('div');wrap.id='wh-v1021-wrap';wrap.innerHTML=html;document.body.appendChild(wrap);},injectedHtml);
  await page.waitForFunction(()=>document.querySelector('#wh-v1021-scene')?.textContent==='白杨林'&&document.querySelector('#wh-v1021-hands')?.textContent==='手部装备栏为空'&&document.querySelector('#wh-v1021-gather')?.getAttribute('title')==='采集进度条：每次行动在进度条蓄满时产出。战斗会暂停它；离开房间则会中止它。',{timeout:5000}).catch(()=>{});
  const injected=await snap(page); overlaySnap={base,injected};
  check('overlay live Old Ysolde dialogue localized with speaker styles preserved',/^老伊索尔德：/.test(base.dialog?.text||'')&&base.dialog?.text.includes('法杖、小玩意儿')&&base.dialog?.spanCls==='font-semibold not-italic text-base-content'&&/rounded-lg/.test(base.dialog?.cls||''),base.dialog);
  const injOk=Object.keys(zh).every(k=>injected.inj[k]?.text===zh[k])&&zhDialogueOk(injected.inj.ysolde)&&zhBrannocOk(injected.inj.brannoc)&&injected.inj.gather.title==='采集进度条：每次行动在进度条蓄满时产出。战斗会暂停它；离开房间则会中止它。'&&/rounded-lg/.test(injected.inj.ysolde?.cls||'')&&injected.inj.ysolde?.speaker==='老伊索尔德：'&&injected.inj.wolf?.span===true&&injected.inj.wolf?.children===1&&injected.inj.fine?.cls==='text-red-400';
  check('overlay injected v1.0.21 strings localized with classes preserved',injOk,injected.inj);
  await page.evaluate(()=>window.__WEIRHOLT_ZH__.setEnabled(false)); await page.waitForTimeout(700); restored=await snap(page);
  await page.screenshot({path:'work/dynamic-capture/v1021-overlay-en.png',fullPage:false});
  await page.evaluate(()=>window.__WEIRHOLT_ZH__.setEnabled(true)); await page.waitForTimeout(900); relocalized=await snap(page);
  await page.screenshot({path:'work/dynamic-capture/v1021-overlay-rezh.png',fullPage:false});
  check('overlay toggled off restores English dialogue and injected strings',/^Old Ysolde:/.test(restored.dialog?.text||'')&&restored.inj.scene?.text==='Aspen Stand'&&restored.inj.hands?.text==='Nothing worn in your hands slot'&&restored.inj.gather?.text==='Gather bar'&&restored.inj.gather?.title==='Gather bar: each action yields when it is full. A fight pauses it; leaving the room stops it.',{dialog:restored.dialog,scene:restored.inj.scene,hands:restored.inj.hands,gather:restored.inj.gather});
  check('overlay toggled on re-localizes dialogue and injected strings',/^老伊索尔德：/.test(relocalized.dialog?.text||'')&&Object.keys(zh).every(k=>relocalized.inj[k]?.text===zh[k])&&zhDialogueOk(relocalized.inj.ysolde)&&zhBrannocOk(relocalized.inj.brannoc)&&relocalized.inj.gather.title==='采集进度条：每次行动在进度条蓄满时产出。战斗会暂停它；离开房间则会中止它。',{dialog:relocalized.dialog,inj:relocalized.inj});
  await ctx.close();
}catch(e){errors.push('harness: '+(e.stack||e.message));}
await browser.close();
const result={capturedAt:new Date().toISOString(),version:'1.0.21',cid:id,mode:'Live Old Ysolde quest dialogue observed in Hollowbrook; v1.0.21 dialogue/scene/creature/slot/food/XP/gather strings verified by DOM injection on the real userscript-loaded page including toggle restore/re-localize.',errors,raw:rawSnap,overlay:overlaySnap,restored,relocalized,checks,ok:errors.length===0&&checks.every(c=>c.ok)};
fs.writeFileSync('work/dynamic-capture/v1021-release-overlay.json',JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify({ok:result.ok,errors,checks:checks.map(c=>({name:c.name,ok:c.ok,detail:c.ok?undefined:c.detail})),dialog:{raw:rawSnap?.dialog?.text,zh:overlaySnap?.base?.dialog?.text,en:restored?.dialog?.text,rezh:relocalized?.dialog?.text}},null,2));
if(!result.ok)process.exitCode=2;
