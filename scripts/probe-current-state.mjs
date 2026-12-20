import { chromium } from 'playwright-core';
import fs from 'node:fs';
const char=JSON.parse(fs.readFileSync('private/character.json','utf8'));const id=(char.url.match(/id=(\d+)/)||[])[1];
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--no-sandbox','--disable-gpu']});
const ctx=await browser.newContext({storageState:'private/session.json',viewport:{width:1440,height:1000}});const page=await ctx.newPage();
await page.goto('https://weirholt.com/play/'+id,{waitUntil:'domcontentloaded',timeout:60000});await page.waitForSelector('[data-phx-main].phx-connected',{timeout:30000}).catch(()=>{});await page.waitForTimeout(2500);
const data=await page.evaluate(()=>({url:location.href,title:document.title,text:document.body.innerText.slice(-2200),input:{readonly:document.querySelector('#command-input')?.readOnly,disabled:document.querySelector('#command-input')?.disabled,loading:document.querySelector('#command-input')?.getAttribute('data-phx-ref-loading')}}));
console.log(JSON.stringify(data,null,2));await page.screenshot({path:'screenshots/probe-current-state.png',fullPage:false});await browser.close();