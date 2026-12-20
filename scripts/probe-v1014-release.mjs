import { chromium } from 'playwright-core';
import fs from 'node:fs';import crypto from 'node:crypto';
const BASE='https://weirholt.com',edge='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const built='userscript/weirholt-zh.user.js';const sha=crypto.createHash('sha256').update(fs.readFileSync(built)).digest('hex');
const char=JSON.parse(fs.readFileSync('private/character.json','utf8'));const cid=(char.url.match(/id=(\d+)/)||[])[1];
const browser=await chromium.launch({executablePath:edge,headless:true,args:['--no-sandbox','--disable-gpu']});
const ctx=await browser.newContext({storageState:'private/session.json',viewport:{width:1440,height:1000}});await ctx.addInitScript({path:built});
const page=await ctx.newPage();const out={capturedAt:new Date().toISOString(),artifact:{path:built,bytes:fs.statSync(built).size,sha256:sha},errors:[]};
page.on('pageerror',e=>out.errors.push(e.message));
const rawHints=[
['A quest is under way.','有任务正在进行中。'],
['A quest is under way','有任务正在进行中'],
['A quest is underway.','有任务正在进行中。'],
['A quest is underway','有任务正在进行中'],
['A quest is ready to hand in.','有任务可以交付。'],
['A quest is ready to hand in','有任务可以交付'],
['Marta is here, waiting to hear how it went.','玛塔在这里，等着听事情的经过。'],
['Marta is here and has work for you.','玛塔在这里，有活儿交给你。'],
['Brannoc has work for you: look for the ! on the map.','布拉诺克有活儿给你：在地图上寻找 ! 标记。'],
['Go back to Marta (the 7 on the map) to hand in a quest.','回到玛塔那里（地图上的 7 号标记）交付任务。'],
['Go back to Brannoc to hand in a quest.','回到布拉诺克那里交付任务。'],
['Marta has nothing for you right now.','玛塔现在没有活儿交给你。'],
['Old Ysolde is here, waiting to hear how it went.','老伊索尔德在这里，等着听事情的经过。'],
['Old Ysolde is here and has work for you.','老伊索尔德在这里，有活儿交给你。'],
['Old Ysolde has work for you: look for the ! on the map.','老伊索尔德有活儿给你：在地图上寻找 ! 标记。'],
['Old Ysolde has nothing for you right now.','老伊索尔德现在没有活儿交给你。']
];
try{
await page.goto(BASE+'/play/'+cid,{waitUntil:'domcontentloaded',timeout:60000});await page.waitForSelector('[data-phx-main].phx-connected',{timeout:30000}).catch(()=>{});await page.waitForTimeout(3000);
out.actual=await page.evaluate((rawHints)=>{const api=window.__WEIRHOLT_ZH__;const ns=document.querySelector('#next-step');const clean=s=>(s||'').replace(/\s+/g,' ').trim();return {runtime:api?.version||null,enabled:api?.getEnabled?.()??null,nativeNextPresent:!!ns,nativeNextText:ns?clean(ns.innerText):null,coord:clean(document.querySelector('#coordinates')?.innerText),scene:clean(document.querySelector('#scene-name')?.innerText),zone:clean(document.querySelector('#zone-name')?.innerText),catalog:rawHints.map(([raw,expected])=>({raw,expected,actual:api.translateCore(raw)}))};},rawHints);
await page.evaluate(()=>{const wrap=document.createElement('div');wrap.id='wh-v114-live-wrap';wrap.style.cssText='padding:12px;background:#101214;color:#e7e5e4;font-family:monospace;';wrap.innerHTML=[
"<div id='wh-v114-next-step' role='status' style='display:flex;align-items:center;gap:8px;border:1px solid rgba(124,58,237,.4);background:rgba(124,58,237,.1);padding:8px 12px;border-radius:4px;'><span id='wh-v114-flag' style='color:#a78bfa;'>⚑</span><span id='wh-v114-label' style='font-weight:700;color:#a78bfa;text-transform:uppercase;'>Next</span><span id='wh-v114-text' style='flex:1;'>A quest is under way.</span><button id='wh-v114-btn' style='padding:2px 8px;border:1px solid #555;border-radius:4px;'>Quests</button></div>",
"<p id='wh-v114-title' style='margin:12px 0 4px;font-weight:700;color:#fff;'><span>Ashen Waste</span></p>",
"<p id='wh-v114-desc' style='margin:0;color:#a8a29e;'>Grey ash drifts down from a sky the colour of embers. Nothing grows. Nothing moves but you.</p>",
"<p id='wh-v114-revive' style='margin:10px 0 0;color:#34d399;font-weight:600;'><span>Light floods back. You return to the land of the living.</span></p>"
].join('');document.body.prepend(wrap);});
await page.waitForFunction(()=>document.querySelector('#wh-v114-text')?.textContent==='有任务正在进行中。'&&document.querySelector('#wh-v114-title')?.textContent==='灰烬荒原'&&document.querySelector('#wh-v114-revive')?.textContent==='光明重新涌现。你重返生者的世界。',{timeout:5000});
const snap=()=>page.evaluate(()=>({label:document.querySelector('#wh-v114-label')?.textContent,text:document.querySelector('#wh-v114-text')?.textContent,button:document.querySelector('#wh-v114-btn')?.textContent,title:document.querySelector('#wh-v114-title')?.textContent,desc:document.querySelector('#wh-v114-desc')?.textContent,revive:document.querySelector('#wh-v114-revive')?.textContent,spanCount:document.querySelector('#wh-v114-title')?.querySelectorAll('span').length}));
out.injected=await snap();await page.screenshot({path:'work/dynamic-capture/v1014-overlay.png'});
await page.evaluate(()=>window.__WEIRHOLT_ZH__.setEnabled(false));await page.waitForTimeout(450);out.restored=await snap();
await page.evaluate(()=>window.__WEIRHOLT_ZH__.setEnabled(true));await page.waitForTimeout(550);out.relocalized=await snap();
const zh=out.injected,en=out.restored,re=out.relocalized;
out.ok=out.actual.runtime==='1.0.14'&&out.actual.enabled===true&&out.actual.catalog.every(x=>x.actual===x.expected)&&zh.label==='下一步'&&zh.text==='有任务正在进行中。'&&zh.button==='任务'&&zh.title==='灰烬荒原'&&zh.desc==='灰色的灰烬从余烬色的天空飘落。这里寸草不生，除了你，再无任何东西移动。'&&zh.revive==='光明重新涌现。你重返生者的世界。'&&zh.spanCount===1&&en.label==='Next'&&en.text==='A quest is under way.'&&en.button==='Quests'&&en.title==='Ashen Waste'&&en.revive==='Light floods back. You return to the land of the living.'&&re.text==='有任务正在进行中。'&&re.title==='灰烬荒原'&&re.revive==='光明重新涌现。你重返生者的世界。'&&re.spanCount===1&&out.errors.length===0;
}catch(e){out.errors.push('fatal '+e.stack);out.ok=false;}finally{fs.writeFileSync('work/dynamic-capture/v1014-release-overlay.json',JSON.stringify(out,null,2));console.log(JSON.stringify(out,null,1));await browser.close();if(!out.ok)process.exitCode=2;}
