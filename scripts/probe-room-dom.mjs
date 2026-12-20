import { chromium } from 'playwright-core';
import fs from 'node:fs';
const char=JSON.parse(fs.readFileSync('private/character.json','utf8'));const id=(char.url.match(/id=(\d+)/)||[])[1];
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--no-sandbox','--disable-gpu']});
const ctx=await browser.newContext({storageState:'private/session.json',viewport:{width:1440,height:1000}});const page=await ctx.newPage();
await page.goto('https://weirholt.com/play/'+id,{waitUntil:'domcontentloaded',timeout:60000});await page.waitForSelector('[data-phx-main].phx-connected',{timeout:30000});await page.waitForTimeout(2200);
const info=await page.evaluate(()=>{
 const clean=s=>(s||'').replace(/\s+/g,' ').trim();
 const els=[...document.querySelectorAll('body *')].filter(el=>el.children.length<=4&&/stone well|Clear Well|Type help for a list|Adventurers online/.test(clean(el.textContent)));
 return els.slice(0,20).map(el=>({tag:el.tagName,id:el.id,cls:(el.className||'').toString().slice(0,150),text:clean(el.textContent).slice(0,180),html:el.outerHTML.slice(0,1200)}));
});
console.log(JSON.stringify(info,null,2));await browser.close();