import { chromium } from 'playwright-core';
import fs from 'node:fs';
const char=JSON.parse(fs.readFileSync('private/character.json','utf8'));const id=(char.url.match(/id=(\d+)/)||[])[1];
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--no-sandbox','--disable-gpu']});
const ctx=await browser.newContext({storageState:'private/session.json',viewport:{width:1440,height:1000}});const page=await ctx.newPage();
await page.goto('https://weirholt.com/play/'+id,{waitUntil:'domcontentloaded',timeout:60000});await page.waitForSelector('[data-phx-main].phx-connected',{timeout:30000});await page.waitForTimeout(2000);
const st=()=>page.evaluate(()=>{const t=s=>(s||'').replace(/\u00a0/g,' ').replace(/\s+/g,' ').trim();return {scene:t(document.querySelector('#scene-name')?.innerText),zone:t(document.querySelector('#zone-name')?.innerText),coords:t(document.querySelector('#coordinates')?.innerText),exits:[...document.querySelectorAll('#scene-exits button')].map(b=>t(b.innerText))};});
async function move(c){const b=await st();for(let i=0;i<30;i++){const ready=await page.evaluate(()=>{const el=document.querySelector('#command-input');return el&&!el.readOnly&&!el.disabled;});if(ready)break;await page.waitForTimeout(150);}await page.fill('#command-input',c);await page.locator('#command-input').press('Enter');let a=b;for(let i=0;i<60;i++){await page.waitForTimeout(160);a=await st();if(a.coords!==b.coords||a.scene!==b.scene||a.zone!==b.zone)break;}await page.waitForTimeout(650);return await st();}
let s=await st(); console.log('START',JSON.stringify(s));
const plan=['/s','/w','/w','/w','/w','/w','/n'];
for(const c of plan){s=await st(); if(s.scene==="Marta's General Goods")break; const before=s; const a=await move(c); console.log(c,JSON.stringify(a)); if(a.scene===before.scene&&a.coords===before.coords){ console.log('blocked at',before.scene,before.coords,'exits',before.exits); break; }}
s=await st(); console.log('END',JSON.stringify(s));
await page.screenshot({path:'work/dynamic-capture/tmp-marta-raw.png'});
await browser.close();
