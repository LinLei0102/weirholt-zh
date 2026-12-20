import { chromium } from 'playwright-core';
import fs from 'node:fs';
const char=JSON.parse(fs.readFileSync('private/character.json','utf8'));const id=(char.url.match(/id=(\d+)/)||[])[1];
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--no-sandbox','--disable-gpu']});
const ctx=await browser.newContext({storageState:'private/session.json',viewport:{width:1440,height:1000}});const page=await ctx.newPage();
await page.goto('https://weirholt.com/play/'+id,{waitUntil:'domcontentloaded',timeout:60000});await page.waitForSelector('[data-phx-main].phx-connected',{timeout:30000});await page.waitForTimeout(2200);
await page.locator('#quests-button').evaluate(e=>e.click());await page.waitForTimeout(1600);
const info=await page.evaluate(()=>{
 const root=document.querySelector('#game-panels')||document.body;
 const txt=root.innerText;
 return {text:txt.slice(-8000),html:root.innerHTML.slice(-20000),body:document.body.innerText.slice(-4000)};
});
console.log('PANEL TEXT TAIL:/n'+info.text.slice(-4500));
fs.writeFileSync('work/dynamic-capture/tmp-quest-panel.json',JSON.stringify(info,null,2));
await page.screenshot({path:'work/dynamic-capture/tmp-quest-panel.png'});
await browser.close();
