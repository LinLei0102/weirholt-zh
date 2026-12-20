import { chromium } from 'playwright-core';
import fs from 'node:fs';
const char=JSON.parse(fs.readFileSync('private/character.json','utf8'));const id=(char.url.match(/id=(\d+)/)||[])[1];
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--no-sandbox','--disable-gpu']});
const ctx=await browser.newContext({storageState:'private/session.json',viewport:{width:1440,height:1000}});
async function st(page){return await page.evaluate(()=>{const t=s=>(s||'').replace(/\s+/g,' ').trim();return {zone:t(document.querySelector('#zone-name')?.innerText),coords:t(document.querySelector('#coordinates')?.innerText),scene:t(document.querySelector('#scene-name')?.innerText)};});}
async function open(){const p=await ctx.newPage();await p.goto('https://weirholt.com/play/'+id,{waitUntil:'domcontentloaded',timeout:60000});await p.waitForSelector('[data-phx-main].phx-connected',{timeout:30000});await p.waitForTimeout(2200);return p;}
let page=await open();let s=await st(page);console.log('START',JSON.stringify(s));
for(let i=0;i<5;i++){
 if(s.zone==='Hollowbrook')break;
 const cmd=s.scene==='Cart Trail'?'/e':s.scene==='Edge of the Reach'?'/e':s.scene==='Spruce Wood'&&s.coords==='23, 8'?'/s':'/e';
 try{await page.fill('#command-input',cmd);await page.locator('#command-input').press('Enter');}catch(e){console.log('fillerr',e.message.slice(0,80));}
 await page.waitForTimeout(3000);await page.close();page=await open();s=await st(page);console.log('AFTER',cmd,JSON.stringify(s));
}
console.log('FINAL',JSON.stringify(s));await page.close();await browser.close();