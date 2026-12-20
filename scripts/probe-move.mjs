import { chromium } from 'playwright-core';
import fs from 'node:fs';
const char=JSON.parse(fs.readFileSync('private/character.json','utf8'));const id=(char.url.match(/id=(\d+)/)||[])[1];
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--no-sandbox','--disable-gpu']});
const ctx=await browser.newContext({storageState:'private/session.json',viewport:{width:1440,height:1000}});const page=await ctx.newPage();
await page.goto('https://weirholt.com/play/'+id,{waitUntil:'domcontentloaded',timeout:60000});await page.waitForSelector('[data-phx-main].phx-connected',{timeout:30000});await page.waitForTimeout(2000);
async function st(){return await page.evaluate(()=>{const t=s=>(s||'').replace(/\s+/g,' ').trim();const logs=[...document.querySelectorAll('#console p')].map(p=>({id:p.id,n:Number((p.id.match(/\d+$/)||[0])[0]),text:t(p.innerText)})).filter(x=>x.text);return {scene:t(document.querySelector('#scene-name')?.innerText),desc:t(document.querySelector('#scene-description')?.innerText),exits:[...document.querySelectorAll('#scene-exits button')].map(b=>t(b.innerText)),zone:t(document.querySelector('#zone-name')?.innerText),coords:t(document.querySelector('#coordinates')?.innerText),max:Math.max(0,...logs.map(l=>l.n)),top:logs.slice(0,8)};});}
async function send(c){await page.fill('#command-input',c);await page.locator('#command-input').press('Enter');await page.waitForTimeout(1200);return await st();}
console.log('START',JSON.stringify(await st()));for(const c of ['/look','/n','/look','/s']){const s=await send(c);console.log('CMD',c,JSON.stringify(s));}
await browser.close();