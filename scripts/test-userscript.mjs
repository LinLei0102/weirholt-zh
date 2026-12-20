#!/usr/bin/env node
import { chromium } from 'playwright-core';
import fs from 'node:fs';
const BASE='https://weirholt.com';
const US='userscript/weirholt-zh.user.js';
const edge='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser=await chromium.launch({executablePath:edge,headless:true,args:['--no-sandbox','--disable-gpu']});
const report={generatedAt:new Date().toISOString(),checks:[],errors:[]};
function add(name,ok,detail){report.checks.push({name,ok:!!ok,detail:detail??null});}
try{
  // 1) Anonymous landing page
  const anon=await browser.newContext({viewport:{width:1440,height:1000}});
  await anon.addInitScript({path:US});
  const p=await anon.newPage();
  p.on('pageerror',e=>report.errors.push('anonymous pageerror: '+e.message));
  await p.goto(BASE+'/',{waitUntil:'networkidle',timeout:60000});
  await p.waitForTimeout(600);
  try { await p.waitForFunction(()=>/登录 · 维尔霍尔特/.test(document.title),null,{timeout:4000}); } catch(e) { await p.waitForTimeout(400); }
  const landing=await p.evaluate(()=>({title:document.title,text:document.body.innerText,stats:window.__WEIRHOLT_ZH__?.getStats(),tests:['Log in','Wiki','Changelog','Sign up'].map(x=>[x,window.__WEIRHOLT_ZH__?.translateCore(x)])}));
  add('anonymous title localized',/登录 · 维尔霍尔特/.test(landing.title),landing.title);
  add('anonymous navigation localized',['百科','更新日志','注册','登录'].every(x=>landing.text.includes(x)),landing.text.slice(0,260));
  add('anonymous core unit lookups',landing.tests.every(x=>x[1]&&x[1]!==x[0]),landing.tests);
  add('anonymous script stats present',landing.stats&&landing.stats.textHits>0,landing.stats);
  await p.screenshot({path:'screenshots/userscript-login.png',fullPage:false});
  await anon.close();

  // 2) Authenticated game page + dynamic panels + toggle
  const ctx=await browser.newContext({storageState:'private/session.json',viewport:{width:1440,height:1000}});
  await ctx.addInitScript({path:US});
  const page=await ctx.newPage();
  page.on('pageerror',e=>report.errors.push('game pageerror: '+e.message));
  page.on('console',m=>{if(m.type()==='error')report.errors.push('game console: '+m.text());});
  const char=JSON.parse(fs.readFileSync('private/character.json','utf8'));
  const cid=(char.url.match(/id=(\d+)/)||[])[1];
  await page.goto(BASE+'/play/'+cid,{waitUntil:'domcontentloaded',timeout:60000});
  await page.waitForSelector('[data-phx-main].phx-connected',{timeout:30000});
  await page.waitForTimeout(1800);
  const initial=await page.evaluate(()=>({title:document.title,text:document.body.innerText,placeholder:document.querySelector('#command-input')?.getAttribute('placeholder'),rankTitle:document.querySelector('#leaderboard-button')?.getAttribute('title'),stats:window.__WEIRHOLT_ZH__?.getStats()}));
  add('game initial UI localized',['排行榜','统计','传送','更多','背包','角色','任务','查看','自动刷怪','技能循环','重击','无目标','房间目标'].every(x=>initial.text.includes(x)),initial.text.slice(0,1600));
  add('game placeholder translated',initial.placeholder==='输入聊天内容，或输入 /help 查看命令',initial.placeholder);
  add('game tooltip translated',/排行榜：查看各榜排名/.test(initial.rankTitle||''),initial.rankTitle);
  add('game stats present',initial.stats&&initial.stats.textHits>20,initial.stats);
  await page.screenshot({path:'screenshots/userscript-game-initial.png',fullPage:false});

  // LiveView dynamic panel inserted after script first rendered
  const openPanel = async (selector, needle) => {
    for (let i = 0; i < 3; i++) {
      await page.locator(selector).first().evaluate(el=>el.click());
      try { await page.waitForFunction((n)=>document.body.innerText.includes(n), needle, { timeout: 3000 }); return; } catch (e) { await page.waitForTimeout(700); }
    }
  };
  await openPanel('#inventory-button','背包 · Wayfareradte');
  await page.waitForTimeout(350);
  const inv=await page.evaluate(()=>({text:document.body.innerText,stats:window.__WEIRHOLT_ZH__?.getStats()}));
  add('dynamic inventory panel localized',['背包 · Wayfareradte','装备','工具','材料','已装备','主手','副手','头部','胸部','手部','腿部','脚部','戒指'].every(x=>inv.text.includes(x)),inv.text.slice(-1700));
  add('dynamic attributes used after mutation',inv.stats&&inv.stats.textHits>initial.stats.textHits,{before:initial.stats,after:inv.stats});
  await page.screenshot({path:'screenshots/userscript-game-inventory.png',fullPage:false});

  // Server message inserted via LIVEVIEW: help output
  await page.locator('#command-input').fill('help');
  await page.locator('#command-input').press('Enter');
  await page.waitForTimeout(1600);
  const help=await page.evaluate(()=>({text:document.body.innerText,input:document.querySelector('#command-input')?.value,stats:window.__WEIRHOLT_ZH__?.getStats()}));
  add('typed command input is not rewritten',help.input===''||help.input==='help',help.input);
  add('server-updated log gets Chinese where dictionary applies',help.text.includes('说')&&help.stats.textHits>=inv.stats.textHits,help.text.slice(-600));
  await page.screenshot({path:'screenshots/userscript-game-help.png',fullPage:false});

  // Toggle off restores English, toggle on re-applies
  const off=await page.evaluate(()=>{window.__WEIRHOLT_ZH__.setEnabled(false);return {enabled:window.__WEIRHOLT_ZH__.getEnabled(),stats:window.__WEIRHOLT_ZH__.getStats()};});
  await page.waitForTimeout(500);
  const offText=await page.locator('body').innerText();
  add('toggle off restores English',off.enabled===false&&offText.includes('Inventory')&&offText.includes('Leaderboards')===false?true:offText.includes('Ranks')&&offText.includes('Inventory'),offText.slice(0,900));
  const on=await page.evaluate(()=>{window.__WEIRHOLT_ZH__.setEnabled(true);return window.__WEIRHOLT_ZH__.getStats();});
  await page.waitForTimeout(500);
  const onText=await page.locator('body').innerText();
  add('toggle on re-applies Chinese',on.enabled!==false&&onText.includes('排行榜')&&onText.includes('背包'),{stats:on,slice:onText.slice(0,500)});
  await ctx.close();

  // 3) Big public wiki page performance/localization
  const wiki=await browser.newContext({viewport:{width:1440,height:1000}});
  await wiki.addInitScript({path:US});
  const wp=await wiki.newPage();
  wp.on('pageerror',e=>report.errors.push('wiki pageerror: '+e.message));
  const t0=Date.now(); await wp.goto(BASE+'/wiki/items',{waitUntil:'domcontentloaded',timeout:90000}); await wp.waitForTimeout(1500);
  const w=await wp.evaluate(()=>({title:document.title,text:document.body.innerText.slice(0,1800),stats:window.__WEIRHOLT_ZH__?.getStats()}));
  add('large wiki page title localized',/物品 · 百科/.test(w.title),w.title);
  add('large wiki page UI localized',['搜索物品','筛选','任意栏位','可用职业','排序方式'].some(x=>w.text.includes(x))&&w.stats.textHits>100,{elapsedMs:Date.now()-t0,stats:w.stats,head:w.text.slice(0,500)});
  await wiki.close();
}catch(e){report.errors.push('harness: '+e.stack);}
await browser.close();
const failed=report.checks.filter(c=>!c.ok);
report.ok=report.checks.length>0&&failed.length===0&&report.errors.length===0;
report.summary={checks:report.checks.length,failed:failed.length,errors:report.errors.length};
fs.writeFileSync('extract/userscript-test-report.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report,null,2)); if(!report.ok) process.exitCode=2;
