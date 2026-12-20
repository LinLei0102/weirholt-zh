import { chromium } from 'playwright-core';
import fs from 'node:fs';
const char=JSON.parse(fs.readFileSync('private/character.json','utf8'));const id=(char.url.match(/id=(\d+)/)||[])[1];
const outFile='work/dynamic-capture/reach-rooms.json';
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--no-sandbox','--disable-gpu']});
const ctx=await browser.newContext({storageState:'private/session.json',viewport:{width:1440,height:1000}});const page=await ctx.newPage();
await page.goto('https://weirholt.com/play/'+id,{waitUntil:'domcontentloaded',timeout:60000});await page.waitForSelector('[data-phx-main].phx-connected',{timeout:30000});await page.waitForTimeout(1800);
const cmdMap={north:'/n',south:'/s',east:'/e',west:'/w'};const opp={north:'south',south:'north',east:'west',west:'east'};
async function state(){return await page.evaluate(()=>{const t=s=>(s||'').replace(/\u00a0/g,' ').replace(/\s+/g,' ').trim();const logs=[...document.querySelectorAll('#console p')].map(p=>({n:Number((p.id.match(/\d+$/)||[0])[0]),text:t(p.innerText)})).filter(x=>x.text);return {scene:t(document.querySelector('#scene-name')?.innerText),desc:t(document.querySelector('#scene-description')?.innerText),exits:[...document.querySelectorAll('#scene-exits button')].map(b=>t(b.innerText)),zone:t(document.querySelector('#zone-name')?.innerText),coords:t(document.querySelector('#coordinates')?.innerText),max:Math.max(0,...logs.map(x=>x.n)),targets:[...document.querySelectorAll('button[id^="target-"]')].map(b=>({id:b.id,text:t(b.innerText),title:b.getAttribute('title')}))};});}
async function sendWait(dir){const before=await state();await page.fill('#command-input',cmdMap[dir]);await page.locator('#command-input').press('Enter');let now=before;for(let i=0;i<30;i++){await page.waitForTimeout(120);now=await state();if(now.max>before.max)break;}await page.waitForTimeout(700);now=await state();const newLogs=await page.evaluate((m)=>[...document.querySelectorAll('#console p')].filter(p=>Number((p.id.match(/\d+$/)||[0])[0])>m).map(p=>p.innerText.replace(/\s+/g,' ').trim()),before.max);return {before,after:now,newLogs,moved:now.scene!==before.scene||now.coords!==before.coords||now.zone!==before.zone};}
const keyOf=s=>s.zone+'|'+s.coords+'|'+s.scene;
const start=await state();const startKey=keyOf(start);const rooms={};const actions=[];
rooms[startKey]={key:startKey,sceneName:start.scene,description:start.desc,zone:start.zone,coords:start.coords,exits:start.exits,linked:{},targets:start.targets};
let current=start,currentKey=startKey;const queue=[startKey];const visited=new Set([startKey]);let foundTargetKey=start.targets.length?startKey:null;
function pathDirs(fromKey,toKey){if(fromKey===toKey)return[];const q=[[fromKey,[]]],seen=new Set([fromKey]);while(q.length){const [k,p]=q.shift();for(const [d,nk] of Object.entries(rooms[k]?.linked||{})){if(seen.has(nk)||nk==='BLOCKED'||!rooms[nk])continue;const np=[...p,d];if(nk===toKey)return np;seen.add(nk);q.push([nk,np]);}}return null;}
function save(){fs.writeFileSync(outFile,JSON.stringify({capturedAt:new Date().toISOString(),startKey,foundTargetKey,currentKey,rooms:Object.values(rooms),actions,stats:{rooms:Object.keys(rooms).length}},null,2)+'\n');}
save();
let outer=false;
while(queue.length&&Object.keys(rooms).length<22&&!outer){
 const target=queue.shift();const path=pathDirs(currentKey,target);if(!path)continue;let ok=true;
 for(const d of path){const r=await sendWait(d);if(!r.moved){ok=false;break;}current=r.after;currentKey=keyOf(current);actions.push({cmd:cmdMap[d],travel:true,newLogs:r.newLogs});}
 if(!ok||currentKey!==target)continue;
 for(const dir of [...rooms[currentKey].exits]){
  if(rooms[currentKey].linked[dir])continue;
  const r=await sendWait(dir);
  if(r.moved){
   const nk=keyOf(r.after);actions.push({cmd:cmdMap[dir],from:currentKey,to:nk,newLogs:r.newLogs});
   if(!rooms[nk]){rooms[nk]={key:nk,sceneName:r.after.scene,description:r.after.desc,zone:r.after.zone,coords:r.after.coords,exits:r.after.exits,linked:{},targets:r.after.targets,firstSeenLogs:r.newLogs};if(r.after.zone==='Tamarack Reach'&&!visited.has(nk)){visited.add(nk);queue.push(nk);}console.log('room',Object.keys(rooms).length,r.after.zone,r.after.coords,r.after.scene,'targets',r.after.targets.map(t=>t.text).join('|'));save();}
   rooms[currentKey].linked[dir]=nk;if(r.after.exits.includes(opp[dir]))rooms[nk].linked[opp[dir]]=currentKey;
   current=r.after;currentKey=nk;
   if(r.after.targets.length){foundTargetKey=nk;save();console.log('FOUND_TARGETS',nk,JSON.stringify(r.after.targets));outer=true;break;}
   if(currentKey!==target){const back=opp[dir];const rr=await sendWait(back);if(rr.moved){current=rr.after;currentKey=keyOf(current);actions.push({cmd:cmdMap[back],return:true,newLogs:rr.newLogs});}else{console.error('return failed',dir,currentKey,target);outer=true;break;}}
  }else{actions.push({cmd:cmdMap[dir],from:currentKey,blocked:true,newLogs:r.newLogs});rooms[currentKey].linked[dir]='BLOCKED';}
 }
 save();
}
const result={capturedAt:new Date().toISOString(),startKey,foundTargetKey,currentKey,current:{zone:current.zone,coords:current.coords,scene:current.scene,targets:current.targets},rooms:Object.values(rooms),actions,stats:{rooms:Object.keys(rooms).length,actions:actions.length}};fs.writeFileSync(outFile,JSON.stringify(result,null,2)+'\n');
console.log('DONE',JSON.stringify({stats:result.stats,foundTargetKey,currentKey,current:result.current,roomsWithTargets:Object.values(rooms).filter(r=>r.targets?.length).map(r=>({key:r.key,name:r.sceneName,coords:r.coords,targets:r.targets}))}));await browser.close();