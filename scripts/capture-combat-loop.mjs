import { chromium } from 'playwright-core';
import fs from 'node:fs';
const char=JSON.parse(fs.readFileSync('private/character.json','utf8'));const id=(char.url.match(/id=(\d+)/)||[])[1];fs.mkdirSync('work/dynamic-capture',{recursive:true});
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--no-sandbox','--disable-gpu']});
const ctx=await browser.newContext({storageState:'private/session.json',viewport:{width:1440,height:1000}});const page=await ctx.newPage();
await page.goto('https://weirholt.com/play/'+id,{waitUntil:'domcontentloaded',timeout:60000});await page.waitForSelector('[data-phx-main].phx-connected',{timeout:30000});await page.waitForTimeout(1800);
async function info(){return await page.evaluate(()=>{const t=s=>(s||'').replace(/\u00a0/g,' ').replace(/\s+/g,' ').trim();const logs=[...document.querySelectorAll('#console p')].map(p=>({n:Number((p.id.match(/\d+$/)||[0])[0]),text:t(p.innerText)})).filter(x=>x.text);const body=document.querySelector('body').innerText;const vm=body.match(/VITALS:[^\n]*\n(\d+) \/ (\d+)\n(\d+) \/ (\d+)/);const lvl=body.match(/\nCHARACTER\n[^\n]*\n[^\n]*\n[^\n]*\n[^\n]*\n[^\n]*\nLevel (\d+)\n/);return {logs,bodyTail:body.slice(-1400),hp:vm?Number(vm[1]):null,hpMax:vm?Number(vm[2]):null,res:vm?Number(vm[3]):null,resMax:vm?Number(vm[4]):null,mobs:[...document.querySelectorAll('button[id^="mob-"]')].map(b=>({id:b.id,text:t(b.innerText),cls:(b.className||'').toString().slice(0,100)})),fighting:/\(fighting\)/.test(body),level:lvl?Number(lvl[1]):null};});}
let maxLog=0;const timeline=[];let phase='init';const mark=p=>phase=p;
async function drain(){const s=await info();const nl=s.logs.filter(l=>l.n>maxLog).sort((a,b)=>a.n-b.n);if(nl.length){maxLog=Math.max(...nl.map(l=>l.n));for(const l of nl)timeline.push({t:new Date().toISOString(),phase,...l});}return s;}
let s=await info();maxLog=Math.max(...s.logs.map(l=>l.n));const initialLevel=s.level;console.log('START',JSON.stringify({hp:s.hp,res:s.res,mobs:s.mobs,level:s.level}));
const started=Date.now();let lastBash=0,lastLogStatus=0,noMobSince=Date.now(),kills=0;
while(Date.now()-started<260000){
  await page.waitForTimeout(220);s=await drain();
  if(Date.now()-lastLogStatus>10000){lastLogStatus=Date.now();console.log('STATUS',JSON.stringify({sec:Math.round((Date.now()-started)/1000),hp:s.hp,res:s.res,level:s.level,mobs:s.mobs.map(m=>m.text),fighting:s.fighting,kills,tail:s.bodyTail.slice(-180)}));}
  if(s.hp===0){mark('death');await page.waitForTimeout(1200);await drain();break;}
  if(s.level&&s.level>initialLevel){mark('level-up-finished');await page.waitForTimeout(1500);await drain();break;}
  if(!s.fighting){
    if(s.mobs.length){noMobSince=Date.now();const m=s.mobs[0];mark('engage:'+m.text);await page.evaluate((mid)=>{const el=document.getElementById(mid);if(el)el.click();},m.id);await page.waitForTimeout(300);await drain();try{await page.locator('#attack-button').evaluate(el=>el.click());}catch(e){console.log('attackClickFail',e.message);}await page.waitForTimeout(400);await drain();}
    else{noMobSince??=Date.now();if(Date.now()-noMobSince>45000){mark('room-empty-timeout');break;}if(Date.now()-noMobSince>8000&&Date.now()-lastLogStatus>8000){mark('waiting-for-wanderers');}}
    continue;
  }
  if(s.res!==null&&s.res>=10&&Date.now()-lastBash>3500){lastBash=Date.now();mark('bash');try{await page.locator('#ability-bash').evaluate(el=>el.click());}catch(e){}await page.waitForTimeout(350);await drain();}
  if(timeline.some(x=>x.phase?.startsWith('engage')&&/You have slain/.test(x.text))&&!s.fighting){kills++;mark('post-kill');}
}
s=await drain();const out={capturedAt:new Date().toISOString(),characterId:Number(id),initialLevel,finalLevel:s.level,timeline,final:{hp:s.hp,hpMax:s.hpMax,res:s.res,resMax:s.resMax,level:s.level,mobs:s.mobs,bodyTail:s.bodyTail}};fs.writeFileSync('work/dynamic-capture/combat-loop.json',JSON.stringify(out,null,2)+'\n');
console.log('DONE',JSON.stringify({elapsedSec:Math.round((Date.now()-started)/1000),initialLevel,finalLevel:s.level,hp:s.hp,entries:timeline.length,unique:[...new Set(timeline.map(x=>x.text))]},null,2));await browser.close();