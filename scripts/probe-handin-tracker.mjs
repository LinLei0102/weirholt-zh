import { chromium } from 'playwright-core';
import fs from 'node:fs';
const char=JSON.parse(fs.readFileSync('private/character.json','utf8'));const id=(char.url.match(/id=(\d+)/)||[])[1];
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--no-sandbox','--disable-gpu']});
const ctx=await browser.newContext({storageState:'private/session.json',viewport:{width:1440,height:1000}});
await ctx.addInitScript({path:'userscript/weirholt-zh.user.js'});
const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
async function fresh(){await page.goto('https://weirholt.com/play/'+id,{waitUntil:'domcontentloaded',timeout:60000});await page.waitForSelector('[data-phx-main].phx-connected',{timeout:30000}).catch(()=>{});await page.waitForTimeout(2400);}
async function inspect(label){return await page.evaluate((label)=>{
  const clean=s=>(s||'').replace(/\u00a0/g,' ').replace(/[ \t]+/g,' ').replace(/\n+/g,' ').trim();
  const vis=e=>{if(!e)return false;const r=e.getBoundingClientRect(),cs=getComputedStyle(e);return r.width>0&&r.height>0&&cs.display!=='none'&&cs.visibility!=='hidden';};
  const skipSel='script,style,noscript,template,title,code,pre,svg,math,textarea,[data-wh-zh-ignore]';
  const seen=new Map();const residual=[];
  const add=(text,kind,el,attr)=>{const s=clean(text);if(!s||!/[A-Za-z]/.test(s))return;if(seen.has(s))return;const par=el?.closest('[id]');const row={text:s,kind,attr:attr||null,tag:el?.tagName||null,id:par?.id||el?.id||null,cls:String(el?.className||'').slice(0,100)};seen.set(s,row);residual.push(row);};
  const hand=[];const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode(n){const p=n.parentElement;if(!p||p.closest(skipSel)||!vis(p))return NodeFilter.FILTER_REJECT;return NodeFilter.FILTER_ACCEPT;}});let n;
  while(n=w.nextNode()){const s=clean(n.nodeValue);if(!s)continue;const p=n.parentElement;add(n.nodeValue,'text',p);if(/hand in|交给|交付地点/i.test(s)){const chain=[];let a=p;for(let i=0;a&&i<6;i++,a=a.parentElement){chain.push({tag:a.tagName,id:a.id||null,cls:String(a.className||'').slice(0,140),text:clean(a.innerText).slice(0,400)});}hand.push({where:'text',text:s,html:p.outerHTML.slice(0,1600),chain});}}
  for(const attr of ['placeholder','aria-label','title','alt'])for(const el of document.querySelectorAll('['+attr+']')){if(!vis(el)||el.closest(skipSel))continue;const v=el.getAttribute(attr);add(v,'attr',el,attr);if(/hand in|交给|交付地点/i.test(v||''))hand.push({where:'attr:'+attr,text:v,html:el.outerHTML.slice(0,1600)});}
  const text=document.body.innerText;const contexts=[];const re=/hand in|交给|Empty Larder|空食橱|READY TO|可交付/gi;let m;while((m=re.exec(text)))contexts.push(text.slice(Math.max(0,m.index-120),m.index+220).replace(/\n+/g,' | '));
  const questEls=[...document.querySelectorAll('[id*="quest" i],[id*="track" i],[id*="objective" i]')].filter(vis).map(el=>({tag:el.tagName,id:el.id,cls:String(el.className||'').slice(0,100),text:clean(el.innerText).slice(0,500),html:el.outerHTML.slice(0,1400)}));
  return {label,residual,residualCount:residual.length,hand,contexts:contexts.slice(0,12),questEls:questEls.slice(0,25),bodyTail:text.slice(-1800),title:document.title};
},label);}
const out={capturedAt:new Date().toISOString(),errors,states:[]};await fresh();
out.states.push(await inspect('base'));await page.screenshot({path:'work/dynamic-capture/handin-tracker-base.png'});
const qb=page.locator('#quests-button').first();if(await qb.count()){await qb.evaluate(el=>el.click());await page.waitForTimeout(1200);out.states.push(await inspect('quests-open'));await page.screenshot({path:'work/dynamic-capture/handin-tracker-quests.png'});if(await page.locator('#quest-tabs-journal').count()){await page.locator('#quest-tabs-journal').click();await page.waitForTimeout(900);out.states.push(await inspect('journal'));}}
fs.writeFileSync('work/dynamic-capture/handin-tracker.json',JSON.stringify(out,null,2)+'\n');
console.log(JSON.stringify({errors:out.errors,states:out.states.map(s=>({label:s.label,residualCount:s.residualCount,residual:s.residual.slice(0,45),hand:s.hand,contexts:s.contexts.slice(0,8),questIds:s.questEls.map(e=>e.id),bodyTail:s.bodyTail.slice(0,900)}))},null,2));await browser.close();
