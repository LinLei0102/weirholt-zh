import { chromium } from 'playwright-core';
import fs from 'node:fs';
const char=JSON.parse(fs.readFileSync('private/character.json','utf8'));const id=(char.url.match(/id=(\d+)/)||[])[1];
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--no-sandbox','--disable-gpu']});
const ctx=await browser.newContext({storageState:'private/session.json',viewport:{width:1440,height:1000}});const page=await ctx.newPage();
await page.goto('https://weirholt.com/play/'+id,{waitUntil:'domcontentloaded',timeout:60000});await page.waitForSelector('[data-phx-main].phx-connected',{timeout:30000});await page.waitForTimeout(1800);
const data=await page.evaluate(()=>{const clean=s=>(s||'').replace(/\s+/g,' ').trim();const els=[...document.querySelectorAll('button,[role=button],a')].map(el=>({tag:el.tagName,id:el.id,cls:(el.className||'').toString().slice(0,120),text:clean(el.innerText).slice(0,120),click:el.getAttribute('phx-click'),title:el.getAttribute('title')})).filter(x=>/Snowshoe|Grouse|Red Fox|creature|target|attack/i.test(x.text+' '+x.id+' '+x.click+' '+x.title));return els;});
console.log(JSON.stringify(data,null,2));await browser.close();