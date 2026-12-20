import { chromium } from 'playwright-core';
import fs from 'node:fs';import crypto from 'node:crypto';
const BASE='https://weirholt.com',edge='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const built='userscript/weirholt-zh.user.js';const sha=crypto.createHash('sha256').update(fs.readFileSync(built)).digest('hex');
const char=JSON.parse(fs.readFileSync('private/character.json','utf8'));const cid=(char.url.match(/id=(\d+)/)||[])[1];
const browser=await chromium.launch({executablePath:edge,headless:true,args:['--no-sandbox','--disable-gpu']});
const ctx=await browser.newContext({storageState:'private/session.json',viewport:{width:1440,height:1000}});await ctx.addInitScript({path:built});
const page=await ctx.newPage();const out={capturedAt:new Date().toISOString(),artifact:{path:built,bytes:fs.statSync(built).size,sha256:sha},mode:'live authenticated /play/634 with built userscript; progress log rows injected into the live DOM because an actual Porcupine kill was not triggered',errors:[]};
page.on('pageerror',e=>out.errors.push(e.message));
const rows=[
['pines','The Girdled Pines: Slay Porcupine 2/5','环剥松林：击杀豪猪 2/5','text-amber-300 font-semibold'],
['slay','The Pale Mother: Slay The Pale Mother 1/1!','苍白之母：击杀苍白之母 1/1！','text-amber-300'],
['bring','The Trapper\'s Count: Bring Notched Stick 1/1','捕手的计数：带来刻痕木棍 1/1','text-emerald-300'],
['bringdot','Quills and Pelts: Bring Porcupine Quill 3/5.','尖刺与毛皮：带来豪猪刺 3/5。','text-emerald-300'],
['talk','Ask It Nothing: Talk to The Oldest Press 1/1','别问它任何事：与最古老的柜子交谈 1/1','text-sky-300'],
['talkbang','Small Beer: Talk to Marta 1/1!','淡啤酒：与玛塔交谈 1/1！','text-sky-300']
];
const extras=[['collect','Collect Porcupine Quill 3/5','收集豪猪刺 3/5'],['gather','Gather Grouse Feather 2/3','采集松鸡羽毛 2/3'],['find','Find Notched Stick 1/1','寻找刻痕木棍 1/1'],['use','Use A Cup of Clear Water 1/1','使用一杯清水 1/1'],['slayplain','Slay Porcupine 2/5','击杀豪猪 2/5']];
const catalogRows=[...rows,...extras];
try{
await page.goto(BASE+'/play/'+cid,{waitUntil:'domcontentloaded',timeout:60000});await page.waitForSelector('[data-phx-main].phx-connected',{timeout:30000}).catch(()=>{});await page.waitForTimeout(3000);
out.actual=await page.evaluate((catalogRows)=>{const api=window.__WEIRHOLT_ZH__;const clean=s=>(s||'').replace(/\s+/g,' ').trim();const con=document.querySelector('#console');const ns=document.querySelector('#next-step');return {runtime:api?.version||null,enabled:api?.getEnabled?.()??null,coord:clean(document.querySelector('#coordinates')?.innerText),scene:clean(document.querySelector('#scene-name')?.innerText),zone:clean(document.querySelector('#zone-name')?.innerText),nativeNextText:ns?clean(ns.innerText):null,nativeLogTail:[...(con?.querySelectorAll('p')||[])].slice(-5).map(p=>clean(p.innerText)),catalog:catalogRows.map(([id,raw,expected])=>({id,raw,expected,actual:api.translateCore(raw)}))};},catalogRows);
await page.evaluate(({rows,extras})=>{const wrap=document.createElement('div');wrap.id='wh-v115-live-wrap';wrap.style.cssText='padding:14px 16px;background:#101214;color:#e7e5e4;font-family:monospace;border-bottom:1px solid #333;';const title=document.createElement('div');title.id='wh-v115-live-caption';title.style.cssText='font-size:12px;color:#a8a29e;margin-bottom:8px;';title.textContent='v1.0.15 · live overlay verification · injected task-progress rows';wrap.appendChild(title);for(const [id,raw,expected,cls] of rows){const p=document.createElement('p');p.id='wh-v115-live-'+id;p.className=cls;p.style.margin='4px 0';const s=document.createElement('span');s.textContent=raw;p.appendChild(s);wrap.appendChild(p);}for(const [id,raw] of extras){const p=document.createElement('p');p.id='wh-v115-live-'+id;p.style.cssText='margin:4px 0;color:#d6d3d1;';p.textContent=raw;wrap.appendChild(p);}document.body.prepend(wrap);},{rows,extras:[...extras.map(([id,raw])=>[id,raw]),['_period','Quills and Pelts: Bring Porcupine Quill 3/5.']]});
await page.waitForFunction((expected)=>{const g=id=>document.querySelector('#wh-v115-live-'+id);return Object.entries(expected).every(([id,val])=>g(id)?.textContent===val);},Object.fromEntries(catalogRows.map(([id,raw,expected])=>[id,expected])),{timeout:5000});
const snap=()=>page.evaluate(()=>{const norm=s=>(s||'').replace(/\s+/g,' ').trim();const out={texts:{},classes:{},spans:{},children:{}};for(const el of document.querySelectorAll('#wh-v115-live-wrap p[id]')){const id=el.id.replace('wh-v115-live-','');out.texts[id]=norm(el.textContent);out.classes[id]=el.className||null;out.spans[id]=el.querySelectorAll('span').length;out.children[id]=el.children.length;}out.caption=norm(document.querySelector('#wh-v115-live-caption')?.textContent);return out;});
out.injected=await snap();await page.screenshot({path:'work/dynamic-capture/v1015-overlay.png'});
await page.evaluate(()=>window.__WEIRHOLT_ZH__.setEnabled(false));await page.waitForTimeout(450);out.restored=await snap();
await page.evaluate(()=>window.__WEIRHOLT_ZH__.setEnabled(true));await page.waitForTimeout(550);out.relocalized=await snap();
const allZh=s=>catalogRows.every(([id,raw,expected])=>s.texts[id]===expected);const allEn=s=>catalogRows.every(([id,raw])=>s.texts[id]===raw);const zh=out.injected,en=out.restored,re=out.relocalized;
out.ok=out.actual.runtime==='1.0.15'&&out.actual.enabled===true&&out.actual.catalog.every(x=>x.actual===x.expected)&&allZh(zh)&&allZh(re)&&allEn(en)&&zh.classes.pines==='text-amber-300 font-semibold'&&zh.spans.pines===1&&zh.children.pines===1&&zh.classes.bring==='text-emerald-300'&&zh.classes.talk==='text-sky-300'&&re.classes.pines==='text-amber-300 font-semibold'&&re.spans.pines===1&&re.children.pines===1&&en.classes.pines==='text-amber-300 font-semibold'&&en.spans.pines===1&&en.children.pines===1&&out.errors.length===0;
}catch(e){out.errors.push('fatal '+e.stack);out.ok=false;}finally{fs.writeFileSync('work/dynamic-capture/v1015-release-overlay.json',JSON.stringify(out,null,2));console.log(JSON.stringify(out,null,1));await browser.close();if(!out.ok)process.exitCode=2;}
