import { chromium } from 'playwright-core';
import fs from 'node:fs';
const char=JSON.parse(fs.readFileSync('private/character.json','utf8'));const id=(char.url.match(/id=(\d+)/)||[])[1];
const saved=JSON.parse(fs.readFileSync('work/dynamic-capture/hollowbrook-rooms.json','utf8'));const rooms=Object.fromEntries(saved.rooms.map(r=>[r.key,r]));
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--no-sandbox','--disable-gpu']});
const ctx=await browser.newContext({storageState:'private/session.json',viewport:{width:1440,height:1000}});const page=await ctx.newPage();
await page.goto('https://weirholt.com/play/'+id,{waitUntil:'domcontentloaded',timeout:60000});await page.waitForSelector('[data-phx-main].phx-connected',{timeout:30000});await page.waitForTimeout(2000);
const cmdMap={north:'/n',south:'/s',east:'/e',west:'/w'};const opp={north:'south',south:'north',east:'west',west:'east'};
async function st(){return await page.evaluate(()=>{const t=s=>(s||'').replace(/\u00a0/g,' ').replace(/\s+/g,' ').trim();const logs=[...document.querySelectorAll('#console p')].map(p=>({n:Number((p.id.match(/\d+$/)||[0])[0]),text:t(p.innerText)})).filter(x=>x.text);return {scene:t(document.querySelector('#scene-name')?.innerText),desc:t(document.querySelector('#scene-description')?.innerText),exits:[...document.querySelectorAll('#scene-exits button')].map(b=>t(b.innerText)),zone:t(document.querySelector('#zone-name')?.innerText),coords:t(document.querySelector('#coordinates')?.innerText),max:Math.max(0,...logs.map(x=>x.n)),logs,targets:[...document.querySelectorAll('button[id^="target-"]')].map(b=>({id:b.id,text:t(b.innerText)})),tail:document.body.innerText.slice(-1100)};});}
async function send(c){const b=await st();await page.fill('#command-input',c);await page.locator('#command-input').press('Enter');let n=b;for(let i=0;i<30;i++){await page.waitForTimeout(150);n=await st();if(n.max>b.max)break;}await page.waitForTimeout(900);return {before:b,after:await st(),newLogs:(await st()).logs.filter(l=>l.n>b.max).map(l=>l.text)};}
const keyOf=s=>s.zone+'|'+s.coords+'|'+s.scene;
function pathDirs(f,t){const q=[[f,[]]],seen=new Set([f]);while(q.length){const [k,p]=q.shift();for(const [d,nk] of Object.entries(rooms[k]?.linked||{})){if(seen.has(nk)||nk==='BLOCKED'||!rooms[nk])continue;const np=[...p,d];if(nk===t)return np;seen.add(nk);q.push([nk,np]);}}return null;}
let cur=await st();console.log('START',JSON.stringify({zone:cur.zone,coords:cur.coords,scene:cur.scene}));
if(cur.scene!=='West Gate'&&cur.scene!=='Edge of the Reach'){
 const p=pathDirs(keyOf(cur),'Hollowbrook|0, 3|West Gate');console.log('PATH_TO_GATE',p);
 if(p)for(const d of p){const r=await send(cmdMap[d]);cur=r.after;}
}
if(cur.zone!=='Tamarack Reach'){const r=await send('/w');cur=r.after;console.log('ENTER',JSON.stringify({zone:cur.zone,coords:cur.coords,scene:cur.scene,desc:cur.desc,exits:cur.exits,targets:cur.targets,tail:cur.tail,newLogs:r.newLogs}));}
const base=cur;const out=[];
for(const dir of ['north','south','east','west']){if(!base.exits.includes(dir))continue;
  const a=await send(cmdMap[dir]);const moved=a.after.coords!==base.coords||a.after.scene!==base.scene||a.after.zone!==base.zone;
  const rec={dir,moved,zone:a.after.zone,coords:a.after.coords,scene:a.after.scene,desc:a.after.desc,exits:a.after.exits,targets:a.after.targets,newLogs:a.newLogs};
  if(moved){const back=await send(cmdMap[opp[dir]]);rec.returned=back.after.coords===base.coords&&back.after.scene===base.scene&&back.after.zone===base.zone;rec.returnLogs=back.newLogs;}
  out.push(rec);console.log('DIR',JSON.stringify(rec));
  if(moved&&!rec.returned){console.log('NOT_RETURNED_CURRENT',JSON.stringify({zone:(await st()).zone,coords:(await st()).coords,scene:(await st()).scene}));break;}
}
fs.writeFileSync('work/dynamic-capture/wilderness-neighbors.json',JSON.stringify({capturedAt:new Date().toISOString(),base:{zone:base.zone,coords:base.coords,scene:base.scene,desc:base.desc},out},null,2)+'\n');await browser.close();