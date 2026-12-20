import { chromium } from 'playwright-core';
import fs from 'node:fs';
const char=JSON.parse(fs.readFileSync('private/character.json','utf8'));const id=(char.url.match(/id=(\d+)/)||[])[1];
const outFile='work/dynamic-capture/reach-rooms.json';const saved=JSON.parse(fs.readFileSync(outFile,'utf8'));const rooms=Object.fromEntries(saved.rooms.map(r=>[r.key,r]));
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--no-sandbox','--disable-gpu']});
const ctx=await browser.newContext({storageState:'private/session.json',viewport:{width:1440,height:1000}});const page=await ctx.newPage();
await page.goto('https://weirholt.com/play/'+id,{waitUntil:'domcontentloaded',timeout:60000});await page.waitForSelector('[data-phx-main].phx-connected',{timeout:30000});await page.waitForTimeout(1800);
const cmdMap={north:'/n',south:'/s',east:'/e',west:'/w'};const opp={north:'south',south:'north',east:'west',west:'east'};
async function state(){return await page.evaluate(()=>{const t=s=>(s||'').replace(/\u00a0/g,' ').replace(/\s+/g,' ').trim();const logs=[...document.querySelectorAll('#console p')].map(p=>({n:Number((p.id.match(/\d+$/)||[0])[0]),text:t(p.innerText)})).filter(x=>x.text);return {scene:t(document.querySelector('#scene-name')?.innerText),desc:t(document.querySelector('#scene-description')?.innerText),exits:[...document.querySelectorAll('#scene-exits button')].map(b=>t(b.innerText)),zone:t(document.querySelector('#zone-name')?.innerText),coords:t(document.querySelector('#coordinates')?.innerText),max:Math.max(0,...logs.map(x=>x.n)),targets:[...document.querySelectorAll('button[id^="target-"]')].map(b=>({id:b.id,text:t(b.innerText),title:b.getAttribute('title')}))};});}
async function sendWait(dir){const before=await state();for(let i=0;i<100;i++){const ro=await page.evaluate(()=>document.querySelector('#command-input')?.readOnly||false);if(!ro)break;await page.waitForTimeout(180);}await page.fill('#command-input',cmdMap[dir]);await page.locator('#command-input').press('Enter');let now=before;for(let i=0;i<30;i++){await page.waitForTimeout(120);now=await state();if(now.max>before.max)break;}await page.waitForTimeout(700);now=await state();const newLogs=await page.evaluate((m)=>[...document.querySelectorAll('#console p')].filter(p=>Number((p.id.match(/\d+$/)||[0])[0])>m).map(p=>p.innerText.replace(/\s+/g,' ').trim()),before.max);return {before,after:now,newLogs,moved:now.scene!==before.scene||now.coords!==before.coords||now.zone!==before.zone};}
const keyOf=s=>s.zone+'|'+s.coords+'|'+s.scene;const isPlayerTarget=t=>/<[^>]+>|(Warrior|Mage|Priest|Dikles|Assassin|Spiritmancer|Paladin)\s+\d+\s*$/.test(t.text);
const start=await state();const currentKey=keyOf(start);if(!rooms[currentKey])rooms[currentKey]={key:currentKey,sceneName:start.scene,description:start.desc,zone:start.zone,coords:start.coords,exits:start.exits,linked:{},targets:start.targets};
let current=start;const actions=[...(saved.actions||[])];const visited=new Set(Object.keys(rooms));
const queue=Object.values(rooms).filter(r=>r.zone==='Tamarack Reach'&&(r.exits||[]).some(d=>!r.linked||!r.linked[d])).map(r=>r.key);
for(const r of Object.values(rooms))if(r.zone==='Tamarack Reach'&&r.exits?.some(d=>!r.linked?.[d]))queue.push(r.key);
function pathDirs(fromKey,toKey){if(fromKey===toKey)return[];if(!rooms[fromKey])return null;const q=[[fromKey,[]]],seen=new Set([fromKey]);while(q.length){const [k,p]=q.shift();for(const [d,nk] of Object.entries(rooms[k]?.linked||{})){if(seen.has(nk)||nk==='BLOCKED'||!rooms[nk])continue;const np=[...p,d];if(nk===toKey)return np;seen.add(nk);q.push([nk,np]);}}return null;}
let found=null,lastKey=currentKey;function save(){fs.writeFileSync(outFile,JSON.stringify({capturedAt:new Date().toISOString(),startKey:saved.startKey,currentKey:lastKey,current:{zone:current.zone,coords:current.coords,scene:current.scene,targets:current.targets},foundTargetKey:found?.key||null,rooms:Object.values(rooms),actions,stats:{rooms:Object.keys(rooms).length}},null,2)+'\n');}
let iterations=0;
while(queue.length&&Object.keys(rooms).length<45&&iterations<140&&!found){
 iterations++;const target=queue.shift();let path=pathDirs(lastKey,target);
 if(!path){continue;}
 let ok=true;
 for(const d of path){const r=await sendWait(d);if(!r.moved){ok=false;break;}lastKey=keyOf(r.after);current=r.after;actions.push({cmd:cmdMap[d],travel:true,newLogs:r.newLogs});}
 if(!ok||lastKey!==target)continue;
 for(const dir of [...rooms[lastKey].exits]){
  if(rooms[lastKey].linked[dir])continue;
  const r=await sendWait(dir);
  if(r.moved){
   const nk=keyOf(r.after);actions.push({cmd:cmdMap[dir],from:lastKey,to:nk,newLogs:r.newLogs});
   if(!rooms[nk]){rooms[nk]={key:nk,sceneName:r.after.scene,description:r.after.desc,zone:r.after.zone,coords:r.after.coords,exits:r.after.exits,linked:{},targets:r.after.targets,firstSeenLogs:r.newLogs};if(r.after.zone==='Tamarack Reach'&&!visited.has(nk)){visited.add(nk);queue.push(nk);}if(r.after.targets?.length)console.log('TARGETS',nk,JSON.stringify(r.after.targets.map(t=>({text:t.text,player:isPlayerTarget(t)}))));save();}
   rooms[lastKey].linked[dir]=nk;if(r.after.exits.includes(opp[dir]))rooms[nk].linked[opp[dir]]=lastKey;
   lastKey=nk;current=r.after;
   if(r.after.targets?.some(t=>!isPlayerTarget(t))){found={key:nk,scene:r.after.scene,targets:r.after.targets.filter(t=>!isPlayerTarget(t))};save();break;}
   if(lastKey!==target){const back=opp[dir];const rr=await sendWait(back);if(rr.moved){lastKey=keyOf(rr.after);current=rr.after;actions.push({cmd:cmdMap[back],return:true,newLogs:rr.newLogs});}else{console.error('return failed',dir,lastKey,target);ok=false;break;}}
  }else{actions.push({cmd:cmdMap[dir],from:lastKey,blocked:true,newLogs:r.newLogs});rooms[lastKey].linked[dir]='BLOCKED';}
 }
 save();
}
save();console.log('DONE',JSON.stringify({rooms:Object.keys(rooms).length,iterations,found,lastKey,current:{zone:current.zone,coords:current.coords,scene:current.scene,targets:current.targets},roomsWithTargets:Object.values(rooms).filter(r=>r.targets?.length).map(r=>({key:r.key,coords:r.coords,scene:r.sceneName,targets:r.targets.map(t=>t.text)}))}));await browser.close();