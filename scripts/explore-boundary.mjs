import { chromium } from 'playwright-core';
import fs from 'node:fs';
const char=JSON.parse(fs.readFileSync('private/character.json','utf8'));const id=(char.url.match(/id=(\d+)/)||[])[1];
const data=JSON.parse(fs.readFileSync('work/dynamic-capture/hollowbrook-rooms.json','utf8'));const rooms=Object.fromEntries(data.rooms.map(r=>[r.key,r]));
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--no-sandbox','--disable-gpu']});
const ctx=await browser.newContext({storageState:'private/session.json',viewport:{width:1440,height:1000}});const page=await ctx.newPage();
await page.goto('https://weirholt.com/play/'+id,{waitUntil:'domcontentloaded',timeout:60000});await page.waitForSelector('[data-phx-main].phx-connected',{timeout:30000});await page.waitForTimeout(1800);
const cmdMap={north:'/n',south:'/s',east:'/e',west:'/w',up:'/u',down:'/d'};const opp={north:'south',south:'north',east:'west',west:'east',up:'down',down:'up'};
async function state(){return await page.evaluate(()=>{const t=s=>(s||'').replace(/\u00a0/g,' ').replace(/\s+/g,' ').trim();const logs=[...document.querySelectorAll('#console p')].map(p=>({n:Number((p.id.match(/\d+$/)||[0])[0]),text:t(p.innerText)})).filter(x=>x.text);return {scene:t(document.querySelector('#scene-name')?.innerText),desc:t(document.querySelector('#scene-description')?.innerText),exits:[...document.querySelectorAll('#scene-exits button')].map(b=>t(b.innerText)),zone:t(document.querySelector('#zone-name')?.innerText),coords:t(document.querySelector('#coordinates')?.innerText),max:Math.max(0,...logs.map(x=>x.n)),logs};});}
async function sendWait(dir){const before=await state();await page.fill('#command-input',cmdMap[dir]||dir);await page.locator('#command-input').press('Enter');let now=before;for(let i=0;i<20;i++){await page.waitForTimeout(100);now=await state();if(now.max>before.max)break;}await page.waitForTimeout(300);now=await state();return {before,after:now,newLogs:now.logs.filter(l=>l.n>before.max).map(l=>l.text),moved:now.scene!==before.scene||now.coords!==before.coords||now.zone!==before.zone};}
const keyOf=s=>s.zone+'|'+s.coords+'|'+s.scene;
function pathDirs(fromKey,toKey){const q=[[fromKey,[]]],seen=new Set([fromKey]);while(q.length){const [k,p]=q.shift();for(const [d,nk] of Object.entries(rooms[k]?.linked||{})){if(seen.has(nk)||nk==='BLOCKED'||!rooms[nk])continue;const np=[...p,d];if(nk===toKey)return np;seen.add(nk);q.push([nk,np]);}}return null;}
const start=await state();console.log('START',JSON.stringify(start));let path=pathDirs(keyOf(start),'Hollowbrook|0, 3|West Gate');console.log('PATH',JSON.stringify(path));
const trace=[];
if(path){for(const d of path){const r=await sendWait(d);trace.push({cmd:cmdMap[d],newLogs:r.newLogs,after:{zone:r.after.zone,coords:r.after.coords,scene:r.after.scene}});}}
let at=await state();console.log('AT_GATE',JSON.stringify(at));
const boundary=[];
for(const dir of at.exits.filter(d=>d!=='east')){
  const r=await sendWait(dir);boundary.push({dir,newZone:r.after.zone,newCoords:r.after.coords,newScene:r.after.scene,newDesc:r.after.desc,newLogs:r.newLogs,moved:r.moved});
  if(r.moved){const back=await sendWait(opp[dir]);boundary[boundary.length-1].returnMoved=back.moved;boundary[boundary.length-1].returnLogs=back.newLogs;}
}
console.log('BOUNDARY',JSON.stringify(boundary,null,2));console.log('TRACE',JSON.stringify(trace,null,2));
fs.writeFileSync('work/dynamic-capture/boundary-probe.json',JSON.stringify({capturedAt:new Date().toISOString(),trace,boundary},null,2)+'\n');await browser.close();