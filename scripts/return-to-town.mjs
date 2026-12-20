import { chromium } from 'playwright-core';
import fs from 'node:fs';
const char=JSON.parse(fs.readFileSync('private/character.json','utf8'));const id=(char.url.match(/id=(\d+)/)||[])[1];
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--no-sandbox','--disable-gpu']});
const ctx=await browser.newContext({storageState:'private/session.json',viewport:{width:1440,height:1000}});const page=await ctx.newPage();
await page.goto('https://weirholt.com/play/'+id,{waitUntil:'domcontentloaded',timeout:60000});await page.waitForSelector('[data-phx-main].phx-connected',{timeout:30000});await page.waitForTimeout(1800);
async function st(){return await page.evaluate(()=>{const t=s=>(s||'').replace(/\s+/g,' ').trim();return {zone:t(document.querySelector('#zone-name')?.innerText),coords:t(document.querySelector('#coordinates')?.innerText),scene:t(document.querySelector('#scene-name')?.innerText)};});}
async function cmd(c){for(let i=0;i<50;i++){if(!(await page.evaluate(()=>document.querySelector('#command-input')?.readOnly||false)))break;await page.waitForTimeout(150);}await page.fill('#command-input',c);await page.locator('#command-input').press('Enter');await page.waitForTimeout(850);return await st();}
let s=await st();console.log('START',JSON.stringify(s));
if(s.zone!=='Hollowbrook'){for(const c of ['/s','/s','/s','/e']){s=await cmd(c);console.log(c,JSON.stringify(s));if(s.zone==='Hollowbrook')break;}}
console.log('FINAL',JSON.stringify(s));await browser.close();