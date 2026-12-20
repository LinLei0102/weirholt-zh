import { chromium } from 'playwright-core';
import fs from 'node:fs';
const char=JSON.parse(fs.readFileSync('private/character.json','utf8'));const id=(char.url.match(/id=(\d+)/)||[])[1];
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--no-sandbox','--disable-gpu']});
const ctx=await browser.newContext({storageState:'private/session.json',viewport:{width:1440,height:1000}});const page=await ctx.newPage();
await page.goto('https://weirholt.com/play/'+id,{waitUntil:'domcontentloaded',timeout:60000});await page.waitForSelector('[data-phx-main].phx-connected',{timeout:30000});await page.waitForTimeout(2200);
const st=()=>page.evaluate(()=>{const t=s=>(s||'').replace(/\u00a0/g,' ').replace(/\s+/g,' ').trim();return {scene:t(document.querySelector('#scene-name')?.innerText),coords:t(document.querySelector('#coordinates')?.innerText),exits:[...document.querySelectorAll('#scene-exits button')].map(b=>t(b.innerText)),btns:[...document.querySelectorAll('button')].filter(b=>b.id&&/npc|quest|talk|shop/.test(b.id)).map(b=>({id:b.id,txt:t(b.innerText)}))};});
async function move(c){const b=await st();await page.fill('#command-input',c);await page.locator('#command-input').press('Enter');let a=b;for(let i=0;i<60;i++){await page.waitForTimeout(150);a=await st();if(a.coords!==b.coords||a.scene!==b.scene)break;}await page.waitForTimeout(650);return await st();}
let s=await st(); console.log('START',JSON.stringify({scene:s.scene,coords:s.coords,btns:s.btns}));
if(s.scene!=='The Curio Stall'){
  const dirs=['/s','/s','/s','/s','/s','/s'];
  for(const c of dirs){ s=await st(); if(s.scene==='The Curio Stall')break; const a=await move(c); console.log(c,a.scene,a.coords); }
}
s=await st(); console.log('AT',s.scene,s.coords,JSON.stringify(s.btns));
await page.screenshot({path:'work/dynamic-capture/tmp-curio-room.png'});
// click npc quest button
const qbtn=page.locator('button[id^="npc-quest-"]').first();
console.log('npc quest count',await qbtn.count());
if(await qbtn.count()){
  console.log('clicking',await qbtn.evaluate(e=>e.id+'|'+e.innerText));
  await qbtn.click({force:true}); await page.waitForTimeout(1500);
  const out=await page.evaluate(()=>{const q=document.querySelector('#quests'); const all=[...document.querySelectorAll('[id^=quest]')].filter(e=>!!(e.offsetWidth||e.offsetHeight)).map(e=>({id:e.id,txt:(e.innerText||'').replace(/\s+/g,' ').slice(0,120)})); return {text:q?.innerText, html:q?.innerHTML, all};});
  console.log('PANEL TEXT:/n'+(out.text||'').slice(0,3500));
  const i=(out.html||'').indexOf('Old Ysolde:');
  console.log('HTML around Old Ysolde:',i, (out.html||'').slice(Math.max(0,i-600),i+700));
  fs.writeFileSync('work/dynamic-capture/tmp-ysolde-panel.json',JSON.stringify(out,null,2));
  await page.screenshot({path:'work/dynamic-capture/tmp-curio-panel.png'});
}
await browser.close();
