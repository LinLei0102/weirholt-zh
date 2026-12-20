import { chromium } from 'playwright-core';
import fs from 'node:fs';
const char=JSON.parse(fs.readFileSync('private/character.json','utf8'));const id=(char.url.match(/id=(\d+)/)||[])[1];
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--no-sandbox','--disable-gpu']});
const ctx=await browser.newContext({storageState:'private/session.json',viewport:{width:1440,height:1100}});const page=await ctx.newPage();
await page.goto('https://weirholt.com/play/'+id,{waitUntil:'domcontentloaded',timeout:60000});await page.waitForSelector('[data-phx-main].phx-connected',{timeout:30000});await page.waitForTimeout(2200);
const clean=s=>(s||'').replace(/\u00a0/g,' ').replace(/[ \t]+/g,' ').replace(/\n{2,}/g,'\n').trim();
async function snap(){return await page.evaluate(()=>{const t=s=>(s||'').replace(/\u00a0/g,' ').replace(/[ \t]+/g,' ').trim();const logs=[...document.querySelectorAll('#console p')].map(p=>({n:Number((p.id.match(/\d+$/)||[0])[0]),text:t(p.innerText)})).filter(x=>x.text).sort((a,b)=>a.n-b.n);const body=document.body.innerText;return {scene:t(document.querySelector('#scene-name')?.innerText),coords:t(document.querySelector('#coordinates')?.innerText),body,logs,active:document.activeElement?.id||null};});}
let maxLog=0;const timeline=[];
async function drain(phase){const s=await snap();const nl=s.logs.filter(l=>l.n>maxLog);if(nl.length)maxLog=Math.max(...nl.map(l=>l.n));for(const l of nl)timeline.push({t:new Date().toISOString(),phase,...l});return {scene:s.scene,coords:s.coords,body:s.body,newLogs:nl.map(l=>l.text)};}
async function waitNew(ms){await page.waitForTimeout(ms);return await drain('wait');}
const out={capturedAt:new Date().toISOString(),actions:[],timeline};
let s=await drain('init');maxLog=Math.max(0,...s.newLogs.length?[]:[]);
// click quest button
await page.locator('#quests-button').click({timeout:5000});let r=await waitNew(900);out.actions.push({action:'open_quests',newLogs:r.newLogs,hasDialog:/Quests ·/.test(r.body),questTail:r.body.slice(r.body.indexOf('Quests ·'))});
const accept=page.locator('#quest-accept-empty-larder');
out.acceptVisible=await accept.count();
if(out.acceptVisible){await accept.click();r=await waitNew(1600);out.actions.push({action:'accept_empty_larder',newLogs:r.newLogs,hasDialog:/Quests ·/.test(r.body),questTail:r.body.includes('Quests ·')?r.body.slice(r.body.indexOf('Quests ·')):r.body.slice(-2200)});}
// inspect journal tab if present
if(await page.locator('#quest-tabs-journal').count()){await page.locator('#quest-tabs-journal').click();r=await waitNew(800);out.actions.push({action:'journal_tab',newLogs:r.newLogs,questTail:r.body.includes('Quests ·')?r.body.slice(r.body.indexOf('Quests ·')):r.body.slice(-2200)});}
out.final=await drain('final');fs.writeFileSync('work/dynamic-capture/quests.json',JSON.stringify(out,null,2)+'\n');
console.log(JSON.stringify({timeline:timeline.map(x=>x.text),actions:out.actions.map(a=>({action:a.action,newLogs:a.newLogs,questTail:a.questTail?.slice(-1800)}))},null,2));await browser.close();