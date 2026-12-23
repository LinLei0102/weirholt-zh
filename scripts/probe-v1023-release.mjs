import { chromium } from 'playwright-core';
import fs from 'node:fs';
const char=JSON.parse(fs.readFileSync('private/character.json','utf8'));
const id=(char.url.match(/id=(\d+)/)||[])[1];
const edge='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const url='https://weirholt.com/play/'+id;
const norm=s=>(s||'').replace(/[\u200b-\u200d\u2060\ufeff\u00ad]/g,'').replace(/\u00a0/g,' ').replace(/\s+/g,' ').trim();
const browser=await chromium.launch({executablePath:edge,headless:true,args:['--no-sandbox','--disable-gpu']});
const errors=[],checks=[];
function check(name,ok,detail){checks.push({name,ok:!!ok,detail:detail??null});}
let liveHits=[];
try{
  const ctx=await browser.newContext({storageState:'private/session.json',viewport:{width:1440,height:1000}});
  await ctx.addInitScript({path:'userscript/weirholt-zh.user.js'});
  const page=await ctx.newPage();
  page.on('pageerror',e=>errors.push('overlay: '+e.message));
  await page.goto(url,{waitUntil:'domcontentloaded',timeout:60000});
  await page.waitForSelector('[data-phx-main].phx-connected',{timeout:30000});
  // Poll briefly for a real flash toast on reconnect
  for(let i=0;i<30;i++){
    const hits=await page.evaluate(()=>[...document.querySelectorAll('body *')].filter(el=>el.children.length===0&&/welcome back|欢迎回来/i.test(el.textContent||'')).map(el=>({text:(el.textContent||'').trim(),cls:typeof el.className==='string'?el.className:'',html:el.parentElement?.outerHTML.slice(0,400)})));
    if(hits.length){liveHits=hits;break;}
    await page.waitForTimeout(200);
  }
  check('overlay API version is 1.0.23',await page.evaluate(()=>window.__WEIRHOLT_ZH__?.version)==='1.0.23');
  const injectedHtml=[
    "<div id='wh-v123-toast' class='alert alert-info shadow-lg text-blue-100'><svg class='h-5 w-5'></svg><span>Welcome back!</span></div>",
    "<div id='wh-v123-toast-player' class='alert alert-info shadow-lg'><span>Welcome back, Wayfareradte!</span></div>"
  ].join('');
  await page.evaluate((html)=>{const wrap=document.createElement('div');wrap.id='wh-v123-wrap';wrap.innerHTML=html;document.body.appendChild(wrap);},injectedHtml);
  await page.waitForFunction(()=>document.querySelector('#wh-v123-toast')?.textContent.includes('欢迎回来！'),{timeout:5000}).catch(()=>{});
  const snap=()=>page.evaluate(()=>{const g=id=>document.querySelector('#'+id);const t=s=>(s||'').replace(/\s+/g,' ').trim();const a=g('wh-v123-toast'),b=g('wh-v123-toast-player');return {toast:t(a?.textContent),toastClass:a?.className||null,toastSvg:a?.querySelector('svg')!==null,player:t(b?.textContent),playerClass:b?.className||null};});
  const zh=await snap();
  check('injected welcome-back toast localized with icon and classes preserved',zh.toast==='欢迎回来！'&&zh.toastClass==='alert alert-info shadow-lg text-blue-100'&&zh.toastSvg&&zh.player==='欢迎回来，Wayfareradte！',zh);
  await page.screenshot({path:'work/dynamic-capture/v1023-overlay-zh.png',fullPage:false});
  await page.evaluate(()=>window.__WEIRHOLT_ZH__.setEnabled(false));await page.waitForTimeout(700);
  const restored=await snap();
  check('toggle off restores English toast',restored.toast==='Welcome back!'&&restored.player==='Welcome back, Wayfareradte!'&&restored.toastClass==='alert alert-info shadow-lg text-blue-100',restored);
  await page.evaluate(()=>window.__WEIRHOLT_ZH__.setEnabled(true));await page.waitForTimeout(700);
  const relocalized=await snap();
  check('toggle on re-applies Chinese toast',relocalized.toast==='欢迎回来！'&&relocalized.player==='欢迎回来，Wayfareradte！',relocalized);
  await ctx.close();
}finally{await browser.close();}
const report={generatedAt:new Date().toISOString(),ok:checks.every(c=>c.ok)&&errors.length===0,liveHits,checks,errors};
fs.writeFileSync('work/dynamic-capture/v1023-release-overlay.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report,null,2));
if(!report.ok)process.exitCode=2;
