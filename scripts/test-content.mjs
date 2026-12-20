#!/usr/bin/env node
import { chromium } from 'playwright-core';
import fs from 'node:fs';
const BASE='https://weirholt.com'; const US='userscript/weirholt-zh.user.js';
const edge='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const locale=JSON.parse(fs.readFileSync('locales/zh-CN.json','utf8'));
const pack=JSON.parse(fs.readFileSync('locales/changelog-zh.json','utf8'));
const T=locale.translations;
const cjk=s=>/[\u3400-\u9fff]/.test(s||'');
const browser=await chromium.launch({executablePath:edge,headless:true,args:['--no-sandbox','--disable-gpu']});
const ctx=await browser.newContext({viewport:{width:1440,height:1000}});
await ctx.addInitScript({path:US});
const page=await ctx.newPage(); const errors=[]; page.on('pageerror',e=>errors.push(e.message)); page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
const report={generatedAt:new Date().toISOString(),checks:[],errors:[]};
function add(name,ok,detail){report.checks.push({name,ok:!!ok,detail:detail??null});}
async function goto(path){await page.goto(BASE+path,{waitUntil:'domcontentloaded',timeout:120000});await page.waitForTimeout(1800);}
try{
  // Item list + item detail (the 723-item page is large; allow load)
  await goto('/wiki/items');
  const itemPage=await page.evaluate(()=>({text:document.body.innerText,count:document.querySelectorAll('li[id^="item-"]').length,stats:window.__WEIRHOLT_ZH__?.getStats(),title:document.title}));
  const bronze=T['Bronze Sword']||'青铜剑'; const bronzeDesc=T['A leaf-shaped blade with a warm golden sheen.']||'A leaf-shaped blade with a warm golden sheen.';
  add('items page has 723 rows',itemPage.count===723,itemPage.count);
  add('items list names localized',itemPage.text.includes(bronze)&&itemPage.text.includes('世界中共有 723 件物品。'),{bronze,head:itemPage.text.slice(0,400)});
  add('items page title localized',itemPage.title==='物品 · 百科',itemPage.title);
  await goto('/wiki/items/bronze-sword');
  const detail=await page.evaluate(()=>({name:document.querySelector('#item-detail-name')?.innerText||'',text:document.querySelector('#item-detail')?.innerText||'',stats:window.__WEIRHOLT_ZH__?.getStats()}));
  add('item detail name localized',detail.name===bronze,detail.name);
  add('item detail description localized',detail.text.includes(T['A leaf-shaped blade with a warm golden sheen.']||bronzeDesc),detail.text.slice(0,500));
  await page.screenshot({path:'screenshots/userscript-wiki-item-detail.png',fullPage:false});

  // Quests page
  await goto('/wiki/quests');
  const questPage=await page.evaluate(()=>{const items=[...document.querySelectorAll('#quests > li[id^="quest-"]')];return {count:items.length,heads:items.map(x=>x.querySelector('h2')?.innerText||''),text:document.body.innerText,title:document.title,stats:window.__WEIRHOLT_ZH__?.getStats()};});
  add('quests page has 149 cards',questPage.count===149,questPage.count);
  add('all quest titles localized',questPage.heads.length===149&&questPage.heads.every(cjk),{untranslated:questPage.heads.filter(x=>!cjk(x)).slice(0,10)});
  add('quest description localized',questPage.text.includes(T['Marta has flour and nothing to put in a pie. Hares and grouse are thick in the spruce just outside the West Gate. Bring her meat.']||'Marta has flour'),{hasFirst:questPage.text.includes(T['Empty Larder']||'Empty Larder'),head:questPage.text.slice(0,500)});
  add('quests page title localized',questPage.title.includes('百科'),questPage.title);
  await page.screenshot({path:'screenshots/userscript-wiki-quests.png',fullPage:false});

  // Recipes page
  await goto('/wiki/recipes');
  const recipePage=await page.evaluate(()=>({text:document.body.innerText,title:document.title,stats:window.__WEIRHOLT_ZH__?.getStats(),rows:document.querySelectorAll('tr[id^="recipe-"]').length}));
  add('recipes page has 81 recipe rows',recipePage.rows===81,recipePage.rows);
  add('recipes stations and rows localized',['熔炉','铁砧','锯木坑','工作台','窑炉','石匠台','制革架','织机','炼金台','灶台','配方','需求','消耗','产出'].every(x=>recipePage.text.includes(x))&&recipePage.text.includes(T['Copper Bar']||'铜锭'),recipePage.text.slice(0,700));
  await page.screenshot({path:'screenshots/userscript-wiki-recipes.png',fullPage:false});

  // Changelog full page + structural replacement + reversible toggle
  await goto('/changelog');
  const logState=await page.evaluate(()=>{const arts=[...document.querySelectorAll('article')];return {count:arts.length,titles:arts.map(a=>a.querySelector('h2')?.innerText||''),bodies:arts.map(a=>a.querySelector('div.space-y-2')?.innerText||''),dates:arts.map(a=>a.querySelector('time[datetime]')?.innerText||''),firstTitle:arts[0]?.querySelector('h2')?.innerText||'',firstBody:arts[0]?.querySelector('div.space-y-2')?.innerText||'',stats:window.__WEIRHOLT_ZH__?.getStats(),title:document.title};});
  add('changelog has 138 articles',logState.count===138,logState.count);
  add('all changelog titles localized',logState.titles.length===138&&logState.titles.every(cjk),{untranslated:logState.titles.filter(x=>!cjk(x)).slice(0,5)});
  add('all changelog bodies localized',logState.bodies.every(x=>cjk(x)),{untranslatedIdx:logState.bodies.map((x,i)=>cjk(x)?-1:i).filter(i=>i>=0).slice(0,5)});
  add('all changelog dates localized',logState.dates.length===138&&logState.dates.every(x=>/年.*月.*日/.test(x)),logState.dates.slice(0,3));
  add('first changelog entry matches pack',logState.firstTitle===pack[0].title&&logState.firstBody.includes(pack[0].blocks[0].text.slice(0,20)),{title:logState.firstTitle,body:logState.firstBody.slice(0,100)});
  add('changelog pack hits recorded',logState.stats&&logState.stats.changelogHits>=138,logState.stats);
  await page.screenshot({path:'screenshots/userscript-changelog.png',fullPage:false});
  const off=await page.evaluate(()=>{window.__WEIRHOLT_ZH__.setEnabled(false);const a=document.querySelector('article');return {title:a?.querySelector('h2')?.innerText||'',body:a?.querySelector('div.space-y-2')?.innerText||'',date:a?.querySelector('time[datetime]')?.innerText||'',enabled:window.__WEIRHOLT_ZH__.getEnabled()};});
  await page.waitForTimeout(400);
  const off2=await page.evaluate(()=>{const a=document.querySelector('article');return {title:a?.querySelector('h2')?.innerText||'',body:a?.querySelector('div.space-y-2')?.innerText||''};});
  add('changelog toggle off restores original English',off.enabled===false&&off.title==='Join us on Discord'&&/The top bar of the game/.test(off.body)&&/^17 Dec 2026$/.test(off.date),{title:off.title,date:off.date,body:off.body.slice(0,100)});
  const on=await page.evaluate(()=>{window.__WEIRHOLT_ZH__.setEnabled(true);const a=document.querySelector('article');return {title:a?.querySelector('h2')?.innerText||'',body:a?.querySelector('div.space-y-2')?.innerText||'',stats:window.__WEIRHOLT_ZH__.getStats()};});
  await page.waitForTimeout(500);
  const on2=await page.evaluate(()=>{const a=document.querySelector('article');return {title:a?.querySelector('h2')?.innerText||'',body:a?.querySelector('div.space-y-2')?.innerText||''};});
  add('changelog toggle on re-applies Chinese',cjk(on2.title)&&cjk(on2.body)&&on.stats.changelogHits>=138,{title:on2.title,body:on2.body.slice(0,80),hits:on.stats.changelogHits});

  // Changelog category-filtered view
  await goto('/changelog?category=feature');
  const filtered=await page.evaluate(()=>({count:document.querySelectorAll('article').length,titles:[...document.querySelectorAll('article h2')].map(x=>x.innerText),stats:window.__WEIRHOLT_ZH__?.getStats()}));
  add('filtered changelog view localized',filtered.count>0&&filtered.titles.every(cjk),{count:filtered.count,untranslated:filtered.titles.filter(x=>!cjk(x)).slice(0,5)});
}catch(e){report.errors.push('harness: '+e.stack);}
await browser.close(); report.errors.push(...errors);
const failed=report.checks.filter(c=>!c.ok); report.ok=report.checks.length>0&&failed.length===0&&report.errors.length===0; report.summary={checks:report.checks.length,failed:failed.length,errors:report.errors.length};
fs.writeFileSync('extract/content-test-report.json',JSON.stringify(report,null,2)+'\n'); console.log(JSON.stringify(report,null,2)); if(!report.ok)process.exitCode=2;
