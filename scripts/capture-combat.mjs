import { chromium } from 'playwright-core';
import fs from 'node:fs';
const char=JSON.parse(fs.readFileSync('private/character.json','utf8'));const id=(char.url.match(/id=(\d+)/)||[])[1];fs.mkdirSync('work/dynamic-capture',{recursive:true});
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--no-sandbox','--disable-gpu']});
const ctx=await browser.newContext({storageState:'private/session.json',viewport:{width:1440,height:1000}});const page=await ctx.newPage();
await page.goto('https://weirholt.com/play/'+id,{waitUntil:'domcontentloaded',timeout:60000});await page.waitForSelector('[data-phx-main].phx-connected',{timeout:30000});await page.waitForTimeout(1800);
async function info(){return await page.evaluate(()=>{const t=s=>(s||'').replace(/\u00a0/g,' ').replace(/\s+/g,' ').trim();const logs=[...document.querySelectorAll('#console p')].map(p=>({n:Number((p.id.match(/\d+$/)||[0])[0]),text:t(p.innerText)})).filter(x=>x.text);const body=document.querySelector('body').innerText;const vm=body.match(/VITALS:[^\n]*\n(\d+) \/ (\d+)\n(\d+) \/ (\d+)/);return {logs,bodyTail:body.slice(-1600),hp:vm?Number(vm[1]):null,hpMax:vm?Number(vm[2]):null,res:vm?Number(vm[3]):null,resMax:vm?Number(vm[4]):null,inputLocked:document.querySelector('#command-input')?.readOnly||false};});}
let maxLog=0;const timeline=[];let phase='init';function mark(p){phase=p;}async function drain(){const s=await info();const nl=s.logs.filter(l=>l.n>maxLog&&l.n>1).sort((a,b)=>a.n-b.n);if(nl.length){maxLog=Math.max(...nl.map(l=>l.n));for(const l of nl)timeline.push({t:new Date().toISOString(),phase,...l});}return s;}
async function send(cmd){for(let i=0;i<60;i++){const s=await info();if(!s.inputLocked){break;}await page.waitForTimeout(200);}try{await page.fill('#command-input',cmd);await page.locator('#command-input').press('Enter');}catch(e){await page.waitForTimeout(1200);await page.goto('https://weirholt.com/play/'+id,{waitUntil:'domcontentloaded',timeout:60000});await page.waitForSelector('[data-phx-main].phx-connected',{timeout:30000});await page.waitForTimeout(1500);await drain();return false;}await page.waitForTimeout(500);await drain();return true;}
let initial=await drain();maxLog=Math.max(...initial.logs.map(l=>l.n));console.log('START',JSON.stringify({hp:initial.hp,res:initial.res,tail:initial.bodyTail}));
mark('target');await send('/target Spruce Grouse');await page.waitForTimeout(700);await drain();
mark('examine');await send('/look Spruce Grouse');await page.waitForTimeout(700);await drain();
mark('attack');await send('/attack Spruce Grouse');
let started=Date.now();let nextBash=Date.now()+4200;let lastStatus=0;
while(Date.now()-started<50000){
  await page.waitForTimeout(250);let s=await drain();
  if(Date.now()-lastStatus>5000){lastStatus=Date.now();console.log('STATUS',JSON.stringify({sec:Math.round((Date.now()-started)/1000),hp:s.hp,res:s.res,targetPresent:/Spruce Grouse/.test(s.bodyTail)&&s.bodyTail.includes('CREATURES'),tail:s.bodyTail.slice(-260)}));}
  if(timeline.some(x=>x.phase==='attack'&&/slain|dies|is dead|defeated|you killed|falls/i.test(x.text))&&s.hp!==null){await page.waitForTimeout(1600);await drain();break;}
  if(s.res!==null&&s.res>=10&&Date.now()>=nextBash){mark('bash-cast');await send('/c bash');nextBash=Date.now()+7000;}
  if(s.hp===0){mark('death');await page.waitForTimeout(1200);await drain();break;}
}
let final=await drain();mark('post-combat');await page.waitForTimeout(1200);final=await drain();
const out={capturedAt:new Date().toISOString(),characterId:Number(id),timeline,final:{hp:final.hp,res:final.res,bodyTail:final.bodyTail}};fs.writeFileSync('work/dynamic-capture/combat-1.json',JSON.stringify(out,null,2)+'\n');
console.log('TIMELINE',JSON.stringify(timeline.map(x=>({phase:x.phase,text:x.text})),null,2));console.log('FINAL_TAIL',JSON.stringify(final.bodyTail));await browser.close();