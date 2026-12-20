import { chromium } from 'playwright-core';
import fs from 'node:fs';
const char=JSON.parse(fs.readFileSync('private/character.json','utf8'));const id=(char.url.match(/id=(\d+)/)||[])[1];
const outDir='work/dynamic-capture';fs.mkdirSync(outDir,{recursive:true});const outFile=outDir+'/hollowbrook-rooms.json';
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--no-sandbox','--disable-gpu']});
const ctx=await browser.newContext({storageState:'private/session.json',viewport:{width:1440,height:1000}});const page=await ctx.newPage();
await page.goto('https://weirholt.com/play/'+id,{waitUntil:'domcontentloaded',timeout:60000});await page.waitForSelector('[data-phx-main].phx-connected',{timeout:30000});await page.waitForTimeout(1800);
const cmdMap={north:'/n',south:'/s',east:'/e',west:'/w',up:'/u',down:'/d'};const opp={north:'south',south:'north',east:'west',west:'east',up:'down',down:'up'};
async function state(){return await page.evaluate(()=>{const t=s=>(s||'').replace(/\u00a0/g,' ').replace(/\s+/g,' ').trim();const logs=[...document.querySelectorAll('#console p')].map(p=>({id:p.id,n:Number((p.id.match(/\d+$/)||[0])[0]),text:t(p.innerText)})).filter(x=>x.text);return {scene:t(document.querySelector('#scene-name')?.innerText),desc:t(document.querySelector('#scene-description')?.innerText),exits:[...document.querySelectorAll('#scene-exits button')].map(b=>t(b.innerText)),zone:t(document.querySelector('#zone-name')?.innerText),coords:t(document.querySelector('#coordinates')?.innerText),max:Math.max(0,...logs.map(x=>x.n))};});}
async function sendWait(dir){const before=await state();await page.fill('#command-input',cmdMap[dir]||dir);await page.locator('#command-input').press('Enter');let now=before;for(let i=0;i<18;i++){await page.waitForTimeout(100);now=await state();if(now.max>before.max)break;}await page.waitForTimeout(260);now=await state();return {before,after:now,newLogs:null,moved:now.scene!==before.scene||now.coords!==before.coords||now.zone!==before.zone};}
async function newLogsSince(max){return await page.evaluate((m)=>[...document.querySelectorAll('#console p')].filter(p=>Number((p.id.match(/\d+$/)||[0])[0])>m).map(p=>p.innerText.replace(/\s+/g,' ').trim()),max);}
const keyOf=s=>s.zone+'|'+s.coords+'|'+s.scene;
const start=await state();const startKey=keyOf(start);const rooms={};const actions=[];
rooms[startKey]={key:startKey,sceneName:start.scene,description:start.desc,zone:start.zone,coords:start.coords,exits:start.exits,linked:{}};
let current=start,currentKey=startKey;const queue=[startKey];const visited=new Set([startKey]);
function pathDirs(fromKey,toKey){if(fromKey===toKey)return[];const q=[[fromKey,[]]],seen=new Set([fromKey]);while(q.length){const [k,p]=q.shift();for(const [d,nk] of Object.entries(rooms[k]?.linked||{})){if(seen.has(nk)||nk==='BLOCKED')continue;const np=[...p,d];if(nk===toKey)return np;seen.add(nk);q.push([nk,np]);}}return null;}
function save(){fs.writeFileSync(outFile,JSON.stringify({capturedAt:new Date().toISOString(),characterId:Number(id),startKey,rooms:Object.values(rooms),actions,stats:{rooms:Object.keys(rooms).length,actions:actions.length,visited:visited.size}},null,2)+'\n');}
save();
while(queue.length&&Object.keys(rooms).length<45){
  const target=queue.shift();const path=pathDirs(currentKey,target);if(!path){console.log('unreachable',target);continue;}
  let ok=true;
  for(const d of path){const r=await sendWait(d);const nl=await newLogsSince(r.before.max);if(!r.moved){actions.push({cmd:cmdMap[d],from:currentKey,blocked:true,newLogs:nl});ok=false;break;}current=r.after;currentKey=keyOf(current);actions.push({cmd:cmdMap[d],from:target,travel:true,newLogs:nl});}
  if(!ok||currentKey!==target)continue;
  for(const dir of [...rooms[currentKey].exits]){
    if(rooms[currentKey].linked[dir])continue;
    const r=await sendWait(dir);const nl=await newLogsSince(r.before.max);
    if(r.moved){
      const nk=keyOf(r.after);actions.push({cmd:cmdMap[dir],from:currentKey,to:nk,newLogs:nl});
      if(!rooms[nk]){rooms[nk]={key:nk,sceneName:r.after.scene,description:r.after.desc,zone:r.after.zone,coords:r.after.coords,exits:r.after.exits,linked:{},firstSeenLogs:nl};if(r.after.zone==='Hollowbrook'&&!visited.has(nk)){visited.add(nk);queue.push(nk);console.log('room',Object.keys(rooms).length,r.after.zone,r.after.coords,r.after.scene);save();}}
      rooms[currentKey].linked[dir]=nk;if(r.after.exits.includes(opp[dir]))rooms[nk].linked[opp[dir]]=currentKey;
      current=r.after;currentKey=nk;
      if(currentKey!==target){
        const back=opp[dir];const rr=await sendWait(back);const nl2=await newLogsSince(rr.before.max);actions.push({cmd:cmdMap[back],return:true,newLogs:nl2});
        if(rr.moved){current=rr.after;currentKey=keyOf(current);}else{console.error('return failed',dir,currentKey,target);break;}
      }
    }else{actions.push({cmd:cmdMap[dir],from:currentKey,blocked:true,newLogs:nl});rooms[currentKey].linked[dir]='BLOCKED';}
  }
  save();
}
const result={capturedAt:new Date().toISOString(),characterId:Number(id),startKey,rooms:Object.values(rooms),actions,stats:{rooms:Object.keys(rooms).length,actions:actions.length,visited:visited.size}};fs.writeFileSync(outFile,JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify({stats:result.stats,rooms:Object.values(rooms).map(r=>({zone:r.zone,coords:r.coords,name:r.sceneName,desc:r.description})),boundaryLogs:actions.filter(a=>a.to&&!a.to.startsWith('Hollowbrook')).flatMap(a=>a.newLogs||[])},null,2));
await browser.close();