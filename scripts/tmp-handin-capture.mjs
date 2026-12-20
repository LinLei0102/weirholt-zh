import { chromium } from 'playwright-core';
import fs from 'node:fs';
const char=JSON.parse(fs.readFileSync('private/character.json','utf8'));const id=(char.url.match(/id=(\d+)/)||[])[1];
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--no-sandbox','--disable-gpu']});
const ctx=await browser.newContext({storageState:'private/session.json',viewport:{width:1440,height:1000}});const page=await ctx.newPage();
await page.goto('https://weirholt.com/play/'+id,{waitUntil:'domcontentloaded',timeout:60000});await page.waitForSelector('[data-phx-main].phx-connected',{timeout:30000});await page.waitForTimeout(2200);
const scene=await page.evaluate(()=>document.querySelector('#scene-name')?.innerText);
console.log('SCENE',scene);
await page.locator('#quests-button').evaluate(e=>e.click());
await page.waitForTimeout(1500);
const before=await page.evaluate(()=>({
  panel: document.querySelector('#game-panels')?.innerText.slice(-3000),
  buttons:[...document.querySelectorAll('button')].filter(b=>/hand in|abandon/i.test(b.innerText||'')).map(b=>({id:b.id,txt:b.innerText.trim(),click:b.getAttribute('phx-click'),value:b.getAttribute('phx-value')||b.getAttribute('data-phx-value')})),
  questHtml: document.querySelector('#game-panels')?.innerHTML.slice(-12000)
}));
console.log('BUTTONS',JSON.stringify(before.buttons));
console.log('BEFORE PANEL TAIL:/n'+before.panel);
fs.writeFileSync('work/dynamic-capture/tmp-quest-before.json',JSON.stringify(before,null,2));
const hand=page.locator('#quest-turn-in-empty-larder, #quest-turn-in-hands-for-the-harvest, button:has-text("Hand in")').first();
console.log('hand count',await hand.count());
if(await hand.count()){
  console.log('clicking', await hand.evaluate(e=>e.id+'|'+e.innerText).catch(()=>''));
  await hand.evaluate(e=>e.click());
  await page.waitForTimeout(2500);
  const after=await page.evaluate(()=>({
    logs:[...document.querySelectorAll('#console > *')].slice(-8).map(el=>({id:el.id,cls:el.className,html:el.outerHTML.slice(0,1600),text:el.innerText.replace(/\s+/g,' ')})),
    panel: document.querySelector('#game-panels')?.innerText.slice(-2500),
    panelHtml: [...document.querySelectorAll('#game-panels *')].filter(e=>/Quest complete|Fed and bedded|Old Ysolde|says|Marta:/i.test(e.innerText||'')&&e.children.length<8).slice(-6).map(e=>({tag:e.tagName,cls:(e.className||'').slice(0,200),html:e.outerHTML.slice(0,1500)})),
    next: document.querySelector('#next-step-text')?.textContent
  }));
  console.log('AFTER LOGS\n'+JSON.stringify(after.logs,null,1));
  console.log('AFTER PANEL TAIL:/n'+after.panel);
  console.log('AFTER PANEL HTML\n'+JSON.stringify(after.panelHtml,null,1));
  console.log('NEXT',after.next);
  fs.writeFileSync('work/dynamic-capture/tmp-quest-after.json',JSON.stringify(after,null,2));
  await page.screenshot({path:'work/dynamic-capture/tmp-quest-after.png'});
}
// go back to index by reload? leave
await browser.close();
