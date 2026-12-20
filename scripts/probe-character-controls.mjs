import { chromium } from 'playwright-core';
import fs from 'node:fs';
const char=JSON.parse(fs.readFileSync('private/character.json','utf8'));const id=(char.url.match(/id=(\d+)/)||[])[1];
const edge='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser=await chromium.launch({executablePath:edge,headless:true,args:['--no-sandbox','--disable-gpu']});
const ctx=await browser.newContext({storageState:'private/session.json',viewport:{width:1440,height:1000}});const page=await ctx.newPage();
await page.goto('https://weirholt.com/play/'+id,{waitUntil:'domcontentloaded',timeout:60000});await page.waitForSelector('[data-phx-main].phx-connected',{timeout:30000});await page.waitForTimeout(1600);
console.log('INITIAL_LOG_TAIL',JSON.stringify((await page.locator('body').innerText()).slice(-1400)));
await page.locator('#level-up-button').evaluate(el=>el.click());await page.waitForTimeout(1200);
const data=await page.evaluate(()=>({
  buttons:[...document.querySelectorAll('button')].map(b=>({id:b.id,text:(b.innerText||'').trim().slice(0,100),title:b.getAttribute('title'),aria:b.getAttribute('aria-label'),click:b.getAttribute('phx-click'),value:b.getAttribute('phx-value')})).filter(b=>b.text||b.id||b.title||b.aria),
  inputs:[...document.querySelectorAll('input')].map(i=>({type:i.type,id:i.id,value:i.value,checked:i.checked})).slice(0,20),
  text:document.body.innerText.slice(-2600)
}));
console.log(JSON.stringify(data,null,2));await page.screenshot({path:'screenshots/probe-character-controls.png',fullPage:false});await browser.close();