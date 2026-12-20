import { chromium } from 'playwright-core';
import fs from 'node:fs';
const char=JSON.parse(fs.readFileSync('private/character.json','utf8'));const id=(char.url.match(/id=(\d+)/)||[])[1];fs.mkdirSync('work/dynamic-capture',{recursive:true});
const saved=JSON.parse(fs.readFileSync('work/dynamic-capture/reach-rooms.json','utf8'));const rooms=Object.fromEntries(saved.rooms.map(r=>[r.key,r]));
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--no-sandbox','--disable-gpu']});
const ctx=await browser.newContext({storageState:'private/session.json',viewport:{width:1440,height:1000}});const page=await ctx.newPage();
await page.goto('https://weirholt.com/play/'+id,{waitUntil:'domcontentloaded',timeout:60000});await page.waitForSelector('[data-phx-main].phx-connected',{timeout:30000});await page.waitForTimeout(1800);
const cmdMap={north:'/n',south:'/s',east:'/e',west:'/w',up:'/u',down:'/d'};const opp={north:'south',south:'north',east:'west',west:'east'};
async function info(){return await page.evaluate(()=>{const t=s=>(s||'').replace(/\u00a0/g,' ').replace(/\s+/g,' ').trim();const logs=[...document.querySelectorAll('#console p')].map(p=>({n:Number((p.id.match(/\d+$/)||[0])[0]),text:t(p.innerText)})).filter(x=>x.text);const body=document.querySelector('body').innerText;const vm=body.match(/VITALS:[^\n]*\n(\d+) \/ (\d+)\n(\d+) \/ (\d+)/);const exp=body.match(/Exp\n(\d+) \(/);const lvl=body.match(/CHARACTER\n(?:[^\n]*\n){4}Level (\d+)\n/);return {logs,bodyTail:body.slice(-1300),scene:t(document.querySelector('#scene-name')?.innerText),desc:t(document.querySelector('#scene-description')?.innerText),exits:[...document.querySelectorAll('#scene-exits button')].map(b=>t(b.innerText)),zone:t(document.querySelector('#zone-name')?.innerText),coords:t(document.querySelector('#coordinates')?.innerText),hp:vm?Number(vm[1]):null,hpMax:vm?Number(vm[2]):null,res:vm?Number(vm[3]):null,resMax:vm?Number(vm[4]):null,exp:exp?Number(exp[1]):null,level:lvl?Number(lvl[1]):null,mobs:[...document.querySelectorAll('button[id^="mob-"]')].map(b=>({id:b.id,text:t(b.innerText),cls:(b.className||'').toString().slice(0,90)})),fighting:/\(fighting\)/.test(body)};});}
let maxLog=0;const timeline=[];let phase='init';const mark=p=>phase=p;let initialLevel=1;
async function drain(){const s=await info();const nl=s.logs.filter(l=>l.n>maxLog).sort((a,b)=>a.n-b.n);if(nl.length){maxLog=Math.max(...nl.map(l=>l.n));for(const l of nl)timeline.push({t:new Date().toISOString(),phase,...l});}return s;}
async function send(cmd,waitMs=500){try{for(let i=0;i<50;i++){const ro=await page.evaluate(()=>document.querySelector('#command-input')?.readOnly||false);if(!ro)break;await page.waitForTimeout(180);}await page.fill('#command-input',cmd);await page.locator('#command-input').press('Enter');}catch(e){return false;}await page.waitForTimeout(waitMs);await drain();return true;}
async function move(dir){const b=await info();await send(cmdMap[dir],0);let a=b;for(let i=0;i<35;i++){await page.waitForTimeout(140);a=await info();if(a.maxLog>b.maxLog||a.scene!==b.scene||a.coords!==b.coords)break;}await page.waitForTimeout(650);a=await drain();return {before:b,after:a,moved:a.scene!==b.scene||a.coords!==b.coords||a.zone!==b.zone};}
const keyOf=s=>s.zone+'|'+s.coords+'|'+s.scene;function pathDirs(f,t){if(f===t)return[];if(!rooms[f])return null;const q=[[f,[]]],seen=new Set([f]);while(q.length){const [k,p]=q.shift();for(const [d,nk] of Object.entries(rooms[k]?.linked||{})){if(seen.has(nk)||nk==='BLOCKED'||!rooms[nk])continue;const np=[...p,d];if(nk===t)return np;seen.add(nk);q.push([nk,np]);}}return null;}
let s=await info();maxLog=Math.max(...s.logs.map(l=>l.n));initialLevel=s.level??1;let curKey=keyOf(s);console.log('START',JSON.stringify({level:s.level,exp:s.exp,hp:s.hp,coords:s.coords,mobs:s.mobs}));
function save(){fs.writeFileSync('work/dynamic-capture/combat-roam2.json',JSON.stringify({capturedAt:new Date().toISOString(),initialLevel,current:{zone:s.zone,coords:s.coords,scene:s.scene,hp:s.hp,exp:s.exp,level:s.level},timeline},null,2)+'\n');}
const targets=Object.values(rooms).filter(r=>r.zone==='Tamarack Reach').map(r=>r.key);
const started=Date.now();let currentTargetIdx=0;let emptySince=Date.now();
for(const target of targets){
 if(Date.now()-started>245000)break;
 s=await drain();curKey=keyOf(s);initialLevel=initialLevel||s.level||1;
 const path=pathDirs(curKey,target);if(!path){console.log('nopath',curKey,target);continue;}
 mark('travel:'+target);let ok=true;for(const d of path){const r=await move(d);if(!r.moved){ok=false;break;}curKey=keyOf(r.after);}if(!ok){console.log('movefail',target);continue;}
 s=await drain();console.log('AT',s.coords,s.zone,'hp',s.hp,'exp',s.exp,'level',s.level,'mobs',s.mobs.map(m=>m.text));save();
 for(let fightLoop=0;fightLoop<260&&Date.now()-started<245000;fightLoop++){
  s=await drain();if(s.hp===0){mark('death');await page.waitForTimeout(1200);await drain();save();break;}
  if(s.level&&s.level>(initialLevel||1)){mark('level-up');await page.waitForTimeout(1400);await drain();save();break;}
  if(!s.fighting){
   if(s.mobs.length){emptySince=Date.now();const m=s.mobs[0];mark('engage:'+m.text);await page.evaluate((mid)=>{const el=document.getElementById(mid);if(el)el.click();},m.id);await page.waitForTimeout(240);await drain();try{await page.locator('#attack-button').evaluate(el=>el.click());}catch(e){}await page.waitForTimeout(350);await drain();}
   else{if(Date.now()-emptySince>1200)break;await page.waitForTimeout(200);}
   continue;
  }
  if(s.level&&s.level>initialLevel)break;
  if(s.res!==null&&s.res>=10){if(!globalThis.__lastBash||Date.now()-globalThis.__lastBash>3000){globalThis.__lastBash=Date.now();mark('bash');try{await page.locator('#ability-bash').evaluate(el=>el.click());}catch(e){}await page.waitForTimeout(300);await drain();}}
  await page.waitForTimeout(200);
 }
 s=await drain();save();console.log('AFTER_FIGHT',s.coords,'hp',s.hp,'exp',s.exp,'level',s.level,'mobs',s.mobs.length);
 if(s.level&&s.level>initialLevel){console.log('LEVEL_UP_ACHIEVED',s.level);break;}
 if(s.hp===0){console.log('DIED');break;}
}
s=await drain();const out={capturedAt:new Date().toISOString(),initialLevel,finalLevel:s.level,timeline,final:{zone:s.zone,coords:s.coords,scene:s.scene,hp:s.hp,res:s.res,exp:s.exp,level:s.level,mobs:s.mobs,bodyTail:s.bodyTail}};fs.writeFileSync('work/dynamic-capture/combat-roam2.json',JSON.stringify(out,null,2)+'\n');
console.log('DONE',JSON.stringify({elapsedSec:Math.round((Date.now()-started)/1000),initialLevel,finalLevel:s.level,hp:s.hp,exp:s.exp,entries:timeline.length,unique:[...new Set(timeline.map(x=>x.text))]},null,2));await browser.close();