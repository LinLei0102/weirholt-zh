import { chromium } from 'playwright-core';
import fs from 'node:fs';
const char=JSON.parse(fs.readFileSync('private/character.json','utf8'));
const id=(char.url.match(/id=(\d+)/)||[])[1];
const edge='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser=await chromium.launch({executablePath:edge,headless:true,args:['--no-sandbox','--disable-gpu']});
for(const withUs of [false,true]){
  const ctx=await browser.newContext({storageState:'private/session.json',viewport:{width:1440,height:1000}});
  if(withUs) await ctx.addInitScript({path:'userscript/weirholt-zh.user.js'});
  const page=await ctx.newPage();
  await page.goto('https://weirholt.com/characters?id='+id,{waitUntil:'domcontentloaded',timeout:60000});
  await page.waitForSelector('[data-phx-main].phx-connected',{timeout:20000}).catch(()=>{}); await page.waitForTimeout(1500);
  const info=await page.evaluate(()=>{
    const clean=s=>(s||'').replace(/\s+/g,' ').trim();
    const matches=[];
    for(const el of document.querySelectorAll('main *')){const txt=clean(el.textContent);if(txt.length<100&&/Warrior|Hollowbrook|New character|新建角色/.test(txt)&&el.children.length<=2)matches.push({tag:el.tagName,cls:el.className,html:el.outerHTML.slice(0,600),text:txt});}
    return {title:document.title,text:document.body.innerText.slice(0,1800),snippets:matches.slice(0,20)};
  });
  console.log('=== withUs',withUs,'==='); console.log(JSON.stringify(info,null,2));
  await page.goto('https://weirholt.com/users/register',{waitUntil:'domcontentloaded',timeout:45000});await page.waitForTimeout(800);
  console.log('REGISTER_ATTRS',JSON.stringify(await page.evaluate(()=>[...document.querySelectorAll('[phx-disable-with]')].map(el=>({tag:el.tagName,id:el.id,disableWith:el.getAttribute('phx-disable-with'),text:el.innerText.trim()})))));
  await page.goto('https://weirholt.com/users/log-in',{waitUntil:'domcontentloaded',timeout:45000});await page.waitForTimeout(800);
  console.log('LOGIN_ATTRS',JSON.stringify(await page.evaluate(()=>[...document.querySelectorAll('[phx-disable-with]')].map(el=>({tag:el.tagName,id:el.id,disableWith:el.getAttribute('phx-disable-with'),text:el.innerText.trim()})))));
  await ctx.close();
}
await browser.close();