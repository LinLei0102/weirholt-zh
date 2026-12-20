import { chromium } from 'playwright-core';
import fs from 'node:fs';
const BASE='https://weirholt.com';const edge='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const char=JSON.parse(fs.readFileSync('private/character.json','utf8'));const cid=(char.url.match(/id=(\d+)/)||[])[1];
const browser=await chromium.launch({executablePath:edge,headless:true,args:['--no-sandbox','--disable-gpu']});
const ctx=await browser.newContext({storageState:'private/session.json',viewport:{width:1440,height:1000}});const page=await ctx.newPage();
const out={capturedAt:new Date().toISOString(),characterId:cid,errors:[],steps:0,regions:{},rooms:new Set(),trace:[]};page.on('pageerror',e=>out.errors.push(e.message));
const summary=()=>({capturedAt:out.capturedAt,steps:out.steps,regions:out.regions,errors:out.errors.slice(0,10)});
try{
await page.goto(BASE+'/play/'+cid,{waitUntil:'domcontentloaded',timeout:60000});await page.waitForSelector('[data-phx-main].phx-connected',{timeout:30000}).catch(()=>{});await page.waitForTimeout(2500);
let seed=424242;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
async function sample(){return await page.evaluate(()=>{const clean=s=>(s||'').replace(/\s+/g,' ').trim();const tiles=[...document.querySelectorAll('#minimap [title]')].map(e=>e.getAttribute('title')||'').filter(Boolean);const bases=[...new Set(tiles.map(t=>clean(t.split(' · ')[0])))].filter(Boolean);const exits=[...document.querySelectorAll('#scene-exits button')].map(b=>({title:b.getAttribute('title')||'',text:clean(b.innerText)}));const loc=[...document.querySelectorAll('#minimap,#minimap *')].map(e=>clean(e.innerText)).filter(Boolean).join(' ').slice(0,250);const body=document.body.innerText;return {bases,exits,loc,placeholder:document.querySelector('#command-input')?.getAttribute('placeholder')||'',dead:/You are dead|You have been slain|Returning in \d+/.test(body),logs:body.split('\n').filter(x=>/region|area|Tamarack|Snowfield|Muskeg|Clearing|Pond|Still Water|Ridge|Spruce|Creek|Bridge|Trail|Stand|Marsh|Bog/i.test(x)).slice(-12)};});}
let m=await sample();const record=(m)=>{for(const b of m.bases){if(!out.regions[b])out.regions[b]={firstStep:out.steps,seen:0};out.regions[b].seen++;}for(const l of m.logs)out.rooms.add(l.slice(0,180));};record(m);console.log('start',JSON.stringify({bases:m.bases,exits:m.exits,dead:m.dead,placeholder:m.placeholder}));
let lastTitle='';const max=210;const started=Date.now();
for(let i=0;i<max;i++){
 if(m.dead||Date.now()-started>290000)break;const exits=m.exits.filter(e=>e.title);if(!exits.length)break;let pool=exits.length>1?exits.filter(e=>e.title!==lastTitle):exits;if(!pool.length)pool=exits;const pick=pool[Math.floor(rand()*pool.length)];lastTitle=pick.title;
 try{await page.locator('#scene-exits button').filter({has:page.locator('xpath=./..')}).count().catch(()=>0);const idx=m.exits.findIndex(e=>e.title===pick.title);await page.locator('#scene-exits button').nth(idx).evaluate(el=>el.click());}catch(e){out.errors.push('step '+out.steps+' click '+e.message.slice(0,100));break;}
 await page.waitForTimeout(520+m.exits.length*150);out.steps++;m=await sample();record(m);out.trace.push({step:out.steps,via:pick.title,bases:m.bases,dead:m.dead});fs.writeFileSync('work/dynamic-capture/v1013-roam-2.json',JSON.stringify({...out,rooms:[...out.rooms]},null,2));
}
}catch(e){out.errors.push('fatal '+e.message);}finally{out.rooms=[...out.rooms];fs.writeFileSync('work/dynamic-capture/v1013-roam-2.json',JSON.stringify(out,null,2));console.log(JSON.stringify(summary(),null,1));await browser.close();}
