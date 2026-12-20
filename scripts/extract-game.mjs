#!/usr/bin/env node
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
const BASE='https://weirholt.com';
const edge='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const account=JSON.parse(fs.readFileSync('private/account.json','utf8'));
const charMeta=JSON.parse(fs.readFileSync('private/character.json','utf8'));
const charId=(charMeta.url.match(/id=(\d+)/)||[])[1];
if(!charId) throw new Error('Character id missing from private/character.json');
const OUT='site/authenticated'; const STATES=path.join(OUT,'states'); const PAGES=path.join(OUT,'pages'); fs.mkdirSync(STATES,{recursive:true}); fs.mkdirSync(PAGES,{recursive:true});
const browser=await chromium.launch({executablePath:edge,headless:true,args:['--no-sandbox','--disable-gpu']});
const context=await browser.newContext({storageState:'private/session.json',viewport:{width:1440,height:1000}});
const page=await context.newPage();
const results=[]; const rawStrings={};
async function snapshot(kind,dir,name,label){
  await page.waitForTimeout(350);
  const html=await page.content();
  fs.writeFileSync(path.join(dir,name+'.html'),'<!DOCTYPE html>\n'+html+'\n');
  const snap=await page.evaluate(()=>{
    const clean=s=>(s||'').replace(/\u00a0/g,' ').replace(/\s+/g,' ').trim();
    const strings=[]; const seen=new Set();
    const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode(n){const p=n.parentElement;if(!p||p.closest('script,style,noscript,template,svg'))return NodeFilter.FILTER_REJECT;return NodeFilter.FILTER_ACCEPT;}});
    let n; while((n=w.nextNode())){const v=clean(n.nodeValue); if(v&&!seen.has(v)){seen.add(v);strings.push(v);}}
    const attrs=[]; const aset=new Set();
    for(const el of document.querySelectorAll('[placeholder],[aria-label],[title],[alt]')) for(const a of ['placeholder','aria-label','title','alt']){const v=clean(el.getAttribute(a));if(v&&!aset.has(a+'\u0000'+v)){aset.add(a+'\u0000'+v);attrs.push({attr:a,value:v});}}
    return {url:location.href,title:document.title,innerText:document.body.innerText,strings,attrs};
  });
  fs.writeFileSync(path.join(dir,name+'.txt'),snap.innerText+'\n');
  rawStrings[name]={label,url:snap.url,title:snap.title,strings:snap.strings,attrs:snap.attrs};
  try{await page.screenshot({path:path.join(dir,name+'.png'),fullPage:false});}catch{}
  results.push({name,label,url:snap.url,title:snap.title,textLen:snap.innerText.length,stringCount:snap.strings.length,attrCount:snap.attrs.length});
  console.log('captured',name,snap.innerText.length);
}
async function gotoFresh(url){
  await page.goto(url,{waitUntil:'domcontentloaded',timeout:60000});
  await page.waitForSelector('[data-phx-main].phx-connected',{timeout:30000}).catch(()=>{});
  await page.waitForTimeout(900);
}
async function act(a){
  if(typeof a==='string'){
    const loc=page.locator(a).first(); const c=await loc.count(); if(!c) throw new Error('selector not found: '+a);
    await loc.evaluate(el=>el.click()); await page.waitForTimeout(650);
  }else if(a.kind==='textButton'){
    const loc=page.locator(a.selector).filter({hasText:a.text}).first(); const c=await loc.count(); if(!c) throw new Error('text button not found: '+a.selector+' '+a.text);
    await loc.evaluate(el=>el.click()); await page.waitForTimeout(650);
  }else if(a.kind==='fill'){
    const loc=page.locator(a.selector).first(); if(!(await loc.count())) throw new Error('input not found: '+a.selector);
    await loc.fill(a.value); await page.waitForTimeout(200); await loc.press('Enter'); await page.waitForTimeout(1200);
  }else if(a.kind==='eval'){
    await page.evaluate(a.code); await page.waitForTimeout(650);
  }
}
try{
  // Authenticated non-game pages
  for(const [name,rel] of [['characters','/characters'],['characters-selected','/characters?id='+charId],['characters-new','/characters?new'],['settings','/users/settings']]){
    await gotoFresh(BASE+rel); await snapshot('page',PAGES,name,name); }
  // Game UI panels. Reload before each case so overlays do not interfere.
  const cases=[
    ['play-initial','Initial game screen / Hollowbrook room',[]],
    ['play-ranks','Ranks / leaderboard panel',['#leaderboard-button']],
    ['play-meter','Damage/combat meter panel',['#meter-button']],
    ['play-teleport','Teleport destinations panel',['#teleport-button']],
    ['play-inventory','Inventory panel',['#inventory-button']],
    ['play-character','Character / level-up panel',['#level-up-button']],
    ['play-quests','Quests panel',['#quests-button']],
    ['play-examine','Examine panel',['#examine-button']],
    ['play-rotation','Rotation editor',['#rotation-button']],
    ['play-ability-bash','Bash ability info',['#ability-info-bash']],
    ['play-cards','Cards tool',['#cards-button']],
    ['play-storage','Storage tool',['#storage-button']],
    ['play-compound','Compound tool',['#compound-button']],
    ['play-hunt','Hunt tool',['#hunt-button']],
    ['play-autogather','Auto-gather tool',['#autogather-button']],
    ['play-keys','Keybindings tool',['#keybindings-button']],
    ['play-display','Display settings tool',['#display-button']],
    ['play-chat-help','Chat command help output',[{kind:'fill',selector:'#command-input',value:'help'}]],
    ['play-stats-guild','Character side panel: Guild tab',[{kind:'textButton',selector:'button[phx-click="stats_tab"]',text:'Guild'}]],
    ['play-stats-effects','Character side panel: Effects tab',[{kind:'textButton',selector:'button[phx-click="stats_tab"]',text:'Effects'}]],
    ['play-stats-group','Character side panel: Group tab',[{kind:'textButton',selector:'button[phx-click="stats_tab"]',text:'Group'}]]
  ];
  for(const [name,label,actions] of cases){
    try{ await gotoFresh(BASE+'/play/'+charId); for(const a of actions) await act(a); await page.waitForTimeout(500); await snapshot('state',STATES,name,label); }
    catch(e){ console.error('FAILED',name,e.message); rawStrings[name]={label,error:e.message}; results.push({name,label,error:e.message}); }
  }
}finally{
  fs.writeFileSync('extract/data/game-strings-raw.json',JSON.stringify({source:BASE,characterId:Number(charId),account:account.username,generatedAt:new Date().toISOString(),states:rawStrings},null,2)+'\n');
  fs.writeFileSync('extract/data/game-states-index.json',JSON.stringify({source:BASE,generatedAt:new Date().toISOString(),states:results},null,2)+'\n');
  await browser.close();
}
const failed=results.filter(r=>r.error); console.log(JSON.stringify({ok:failed.length===0,total:results.length,failed,states:results},null,2));
if(failed.length) process.exitCode=2;
