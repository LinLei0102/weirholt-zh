import { chromium } from 'playwright-core';
import fs from 'node:fs';
const char=JSON.parse(fs.readFileSync('private/character.json','utf8'));const id=(char.url.match(/id=(\d+)/)||[])[1];
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--no-sandbox','--disable-gpu']});
const ctx=await browser.newContext({storageState:'private/session.json',viewport:{width:1440,height:1000}});
async function readState(page){return await page.evaluate(()=>{const t=s=>(s||'').replace(/\s+/g,' ').trim();return {zone:t(document.querySelector('#zone-name')?.innerText),coords:t(document.querySelector('#coordinates')?.innerText),scene:t(document.querySelector('#scene-name')?.innerText)};});}
async function open(){const page=await ctx.newPage();await page.goto('https://weirholt.com/play/'+id,{waitUntil:'domcontentloaded',timeout:60000});await page.waitForSelector('[data-phx-main].phx-connected',{timeout:30000});await page.waitForTimeout(2000);return page;}
for(const c of ['/s','/e','/s','/w']){
 const page=await open();const s=await readState(page);console.log('BEFORE',c,JSON.stringify(s));if(s.scene==='West Gate'||s.zone==='Hollowbrook'&&s.scene==='West Gate'){await page.close();break;}
 try{await page.fill('#command-input',c);await page.locator('#command-input').press('Enter');await page.waitForTimeout(1600);}catch(e){console.log('cmd err',e.message.slice(0,100));}
 await page.close();
}
const final=await open();console.log('FINAL',JSON.stringify(await readState(final)));await final.close();await browser.close();