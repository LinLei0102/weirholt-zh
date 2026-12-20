import { chromium } from 'playwright-core';
import fs from 'node:fs';
const char=JSON.parse(fs.readFileSync('private/character.json','utf8'));const id=(char.url.match(/id=(\d+)/)||[])[1];
const outDir='work/dynamic-capture';fs.mkdirSync(outDir,{recursive:true});
const edge='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser=await chromium.launch({executablePath:edge,headless:true,args:['--no-sandbox','--disable-gpu']});
const ctx=await browser.newContext({storageState:'private/session.json',viewport:{width:1440,height:1000}});const page=await ctx.newPage();
await page.goto('https://weirholt.com/play/'+id,{waitUntil:'domcontentloaded',timeout:60000});await page.waitForSelector('[data-phx-main].phx-connected',{timeout:30000});await page.waitForTimeout(2200);
const cmdMap={north:'/n',south:'/s',east:'/e',west:'/w',up:'/u',down:'/d'};
const opp={north:'south',south:'north',east:'west',west:'east',up:'down',down:'up'};
async function state(){return await page.evaluate(()=>{
  const txt=s=>(s||'').replace(/\u00a0/g,' ').replace(/\s+/g,' ').trim();
  const logs=[...document.querySelectorAll('#console p')].map(p=>({id:p.id,num:Number((p.id.match(/\d+$/)||[])[0]||0),text:txt(p.innerText)})).filter(x=>x.text);
  return {scene:txt(document.querySelector('#scene-name')?.innerText),desc:txt(document.querySelector('#scene-description')?.innerText),exits:[...document.querySelectorAll('#scene-exits button')].map(b=>txt(b.innerText)),zone:txt(document.querySelector('#zone-name')?.innerText),coords:txt(document.querySelector('#coordinates')?.innerText),logs,maxLog:Math.max(0,...logs.map(x=>x.num))};
});}
async function send(dir){const cmd=cmdMap[dir]||dir;await page.fill('#command-input',cmd);await page.locator('#command-input').press('Enter');}
async function sendWait(dir){const before=await state();await send(dir);let now=before;for(let i=0;i<45;i++){await page.waitForTimeout(150);now=await state();if(now.scene!==before.scene||now.maxLog>before.maxLog)break;}await page.waitForTimeout(450);now=await state();return {before,after:now,newLogs:now.logs.filter(l=>l.num>before.maxLog).map(l=>l.text),moved:now.scene!==before.scene||now.coords!==before.coords};}
const keyOf=s=>s.zone+'|'+s.coords+'|'+s.scene;
const start=await state();const startKey=keyOf(start);const initialLogs=start.logs.map(l=>l.text);
const rooms={};const actions=[];
rooms[startKey]={key:startKey,sceneName:start.scene,description:start.desc,zone:start.zone,coords:start.coords,exits:start.exits,linked:{},firstSeenLogs:[]};
let currentKey=startKey,current=start;const queue=[startKey];const visited=new Set([startKey]);
function pathDirs(fromKey,toKey){if(fromKey===toKey)return [];const q=[[fromKey,[]]],seen=new Set([fromKey]);while(q.length){const [k,p]=q.shift();for(const [d,nk] of Object.entries(rooms[k]?.linked||{})){if(seen.has(nk))continue;const np=[...p,d];if(nk===toKey)return np;seen.add(nk);q.push([nk,np]);}}return null;}
let stepCount=0;
while(queue.length&&Object.keys(rooms).length<60){
  const target=queue.shift();const path=pathDirs(currentKey,target);if(!path){console.log('unreachable',target);continue;}
  let ok=true;
  for(const d of path){const r=await sendWait(d);if(!r.moved){ok=false;actions.push({cmd:cmdMap[d],from:current,error:r.newLogs});break;}current=r.after;currentKey=keyOf(current);actions.push({cmd:cmdMap[d],travel:true,newLogs:r.newLogs});}
  if(!ok||currentKey!==target)continue;
  const exits=[...rooms[currentKey].exits];
  for(const dir of exits){
    if(rooms[currentKey].linked[dir])continue;
    const r=await sendWait(dir);stepCount++;
    if(r.moved){
      const nk=keyOf(r.after);
      actions.push({cmd:cmdMap[dir],from:currentKey,to:nk,newLogs:r.newLogs});
      if(!rooms[nk]){rooms[nk]={key:nk,sceneName:r.after.scene,description:r.after.desc,zone:r.after.zone,coords:r.after.coords,exits:r.after.exits,linked:{},firstSeenLogs:r.newLogs};if(r.after.zone==='Hollowbrook'&&!visited.has(nk)){visited.add(nk);queue.push(nk);}}
      rooms[currentKey].linked[dir]=nk;
      if(r.after.exits.includes(opp[dir]))rooms[nk].linked[opp[dir]]=currentKey;
      current=r.after;currentKey=nk;
      // return to the room being explored
      if(currentKey!==target){const back=opp[dir];const rr=await sendWait(back);actions.push({cmd:cmdMap[back],return:true,newLogs:rr.newLogs});if(rr.moved){current=rr.after;currentKey=keyOf(current);}else{console.error('return failed',dir,currentKey,target);break;}}
    }else{
      actions.push({cmd:cmdMap[dir],from:currentKey,blocked:true,newLogs:r.newLogs});rooms[currentKey].linked[dir]='BLOCKED';
    }
    await page.waitForTimeout(200);
  }
}
const result={capturedAt:new Date().toISOString(),characterId:Number(id),startKey,initialLogs,rooms:Object.values(rooms),actions,stats:{rooms:Object.keys(rooms).length,actions:actions.length,visitedQueued:visited.size,stepCount}};
fs.writeFileSync(outDir+'/hollowbrook-rooms.json',JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify({stats:result.stats,rooms:Object.values(rooms).map(r=>({zone:r.zone,coords:r.coords,name:r.sceneName,desc:r.description,exits:r.exits})),unknownLogs:[...new Set(actions.flatMap(a=>a.newLogs||[]))].slice(-120)},null,2));
await browser.close();