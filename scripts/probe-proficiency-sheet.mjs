import { chromium } from 'playwright-core';
import fs from 'node:fs';
const ch=JSON.parse(fs.readFileSync('private/character.json','utf8'));const id=(ch.url.match(/id=(\d+)/)||[])[1];
const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--no-sandbox','--disable-gpu']});
const c=await b.newContext({storageState:'private/session.json',viewport:{width:1440,height:1200}});const p=await c.newPage();
await p.goto('https://weirholt.com/play/'+id,{waitUntil:'domcontentloaded',timeout:60000});await p.waitForSelector('[data-phx-main].phx-connected',{timeout:30000});await p.waitForTimeout(2000);
await p.locator('#level-up-button').evaluate(el=>el.click());await p.waitForTimeout(2000);
const out=await p.evaluate(()=>{const t=s=>(s||'').replace(/\s+/g,' ').trim();const body=document.body.innerText;const idx=body.indexOf('Proficiencies');const panel=[...document.querySelectorAll('div,section,main')].filter(el=>/Proficiencies/.test(t(el.innerText))).sort((a,b)=>a.innerText.length-b.innerText.length)[0];return {idx,tail:idx>=0?body.slice(Math.max(0,idx-500),idx+5000):body.slice(-5000), smallest:panel?panel.innerText.slice(0,5000):null};});
fs.writeFileSync('work/dynamic-capture/proficiency-sheet.json',JSON.stringify(out,null,2)+'\n');console.log(JSON.stringify(out,null,2));await b.close();