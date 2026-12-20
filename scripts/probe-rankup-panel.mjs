import { chromium } from 'playwright-core';
import fs from 'node:fs';
const char=JSON.parse(fs.readFileSync('private/character.json','utf8'));const id=(char.url.match(/id=(\d+)/)||[])[1];
const edge='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser=await chromium.launch({executablePath:edge,headless:true,args:['--no-sandbox','--disable-gpu']});
const ctx=await browser.newContext({storageState:'private/session.json',viewport:{width:1440,height:1000}});const page=await ctx.newPage();
await page.goto('https://weirholt.com/play/'+id,{waitUntil:'domcontentloaded',timeout:60000});await page.waitForSelector('[data-phx-main].phx-connected',{timeout:30000});await page.waitForTimeout(2200);
for(let i=0;i<4;i++){await page.locator('#level-up-button').evaluate(el=>el.click());await page.waitForTimeout(1200);if((await page.locator('body').innerText()).includes('Character Sheet'))break;}
const data=await page.evaluate(()=>({
  textTail:document.body.innerText.slice(-2500),
  controls:[...document.querySelectorAll('button,a,input')].map(b=>({tag:b.tagName,id:b.id,text:(b.innerText||'').trim().slice(0,120),title:b.getAttribute('title'),aria:b.getAttribute('aria-label'),click:b.getAttribute('phx-click'),ariaLabel:b.getAttribute('aria-label'),disabled:b.disabled})).filter(b=>/Rank up|Spend a stat|Bash|Strength|Rank|stat/i.test((b.text||'')+' '+(b.title||'')+' '+(b.aria||'')+' '+(b.click||''))).slice(-80)
}));
console.log(JSON.stringify(data,null,2));await page.screenshot({path:'screenshots/probe-rankup-panel.png',fullPage:false});await browser.close();