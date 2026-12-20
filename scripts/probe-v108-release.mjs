import { chromium } from 'playwright-core';
import fs from 'node:fs';
const BASE='https://weirholt.com';
const US='userscript/weirholt-zh.user.js';
const edge='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const char=JSON.parse(fs.readFileSync('private/character.json','utf8'));
const cid=(char.url.match(/id=(\d+)/)||[])[1];
const info=JSON.parse(fs.readFileSync('userscript/build-info.json','utf8'));
const browser=await chromium.launch({executablePath:edge,headless:true,args:['--no-sandbox','--disable-gpu']});
const out={capturedAt:new Date().toISOString(),version:info.version,sha256:info.sha256,raw:{},translated:{},errors:[]};
const clean=s=>(s||'').replace(/\u00a0/g,' ').replace(/[ \t]+/g,' ').replace(/\n+/g,' ').trim();
async function openCtx(overlay){
  const ctx=await browser.newContext({storageState:'private/session.json',viewport:{width:1440,height:1000}});
  if(overlay) await ctx.addInitScript({path:US});
  const page=await ctx.newPage();
  page.on('pageerror',e=>out.errors.push((overlay?'translated':'raw')+' pageerror: '+e.message));
  page.on('console',m=>{if(m.type()==='error')out.errors.push((overlay?'translated':'raw')+' console: '+m.text().slice(0,300));});
  return {ctx,page};
}
async function go(page,path){
  await page.goto(BASE+path,{waitUntil:'domcontentloaded',timeout:60000});
  await page.waitForSelector('[data-phx-main].phx-connected',{timeout:30000}).catch(()=>{});
  await page.waitForTimeout(2600);
}
async function snapshot(page,label){
  return await page.evaluate((label)=>{
    const clean=s=>(s||'').replace(/\u00a0/g,' ').replace(/[ \t]+/g,' ').replace(/\n+/g,' ').trim();
    const skipSel='script,style,noscript,template,title,code,pre,svg,math,textarea,[data-wh-zh-ignore]';
    const seen=new Map();const residual=[];
    const add=(text,kind,el,attr)=>{const s=clean(text);if(!s||!/[A-Za-z]/.test(s)||s.length>420)return;if(seen.has(s))return;const row={text:s,kind,attr:attr||null,tag:el?.tagName||null,id:el?.id||null,cls:String(el?.className||'').slice(0,110)};seen.set(s,row);residual.push(row);};
    const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode(n){const p=n.parentElement;if(!p||p.closest(skipSel))return NodeFilter.FILTER_REJECT;return NodeFilter.FILTER_ACCEPT;}});let n;
    while(n=w.nextNode()){const p=n.parentElement;if(p.closest('option,optgroup,select')){add(n.nodeValue,'text',p);continue;}const r=p.getBoundingClientRect(),cs=getComputedStyle(p);if(!(r.width>0&&r.height>0&&cs.display!=='none'&&cs.visibility!=='hidden'))continue;add(n.nodeValue,'text',p);}
    for(const attr of ['placeholder','aria-label','title','alt','label'])for(const el of document.querySelectorAll('['+attr+']')){if(attr==='label'&&el.tagName!=='OPTGROUP')continue;add(el.getAttribute(attr),'attr',el,attr);}
    const selects=[...document.querySelectorAll('select')].map(s=>({id:s.id||null,name:s.name||null,disabled:s.disabled,value:s.value,title:s.getAttribute('title'),options:[...s.options].map(o=>({text:clean(o.textContent),value:o.value,selected:o.selected})),groups:[...s.querySelectorAll('optgroup')].map(g=>({label:g.getAttribute('label'),text:clean(g.textContent)}))}));
    const labels=[...document.querySelectorAll('label')].map(l=>({text:clean(l.innerText||l.textContent),own:[...l.childNodes].filter(x=>x.nodeType===3).map(x=>clean(x.nodeValue)).filter(Boolean).join(' '),for:l.getAttribute('for')})).filter(x=>x.text);
    const countEl=document.querySelector('#quest-count');
    const questCount=countEl?clean(countEl.innerText||countEl.textContent):null;
    const badges=[];const badgeSeen=new Set();
    for(const li of document.querySelectorAll('#quests > li')){for(const e of li.querySelectorAll('span,div,p')){if(e.children.length)continue;const t=clean(e.textContent);if(t&&t.length<=50&&/completed|started|progress|available|locked|ready|done|级|完成|开始|进行|可接|交付|空闲/i.test(t)&&!badgeSeen.has(t)){badgeSeen.add(t);badges.push({text:t,cls:String(e.className||'').slice(0,120)});}}}
    const listCount=document.querySelectorAll('#quests > li').length;
    const itemCountEl=document.querySelector('#item-count');
    const itemInfo=itemCountEl?{id:itemCountEl.id,outer:itemCountEl.outerHTML,text:clean(itemCountEl.innerText||itemCountEl.textContent)}:null;
    const clearEl=[...document.querySelectorAll('a,button')].find(e=>/^(Clear filters|清除筛选)$/.test(clean(e.innerText||e.textContent)));
    const clearInfo=clearEl?{tag:clearEl.tagName,outer:clearEl.outerHTML}:null;
    return {label,url:location.href,questCount,listCount,questBadges:badges.slice(0,30),itemInfo,clearInfo,selects,labels,residualCount:residual.length,residual:residual.slice(0,180)};
  },label);
}
async function openHotbar(page){
  const wait=async()=>{try{await page.waitForFunction(()=>{const t=document.body.innerText||'';return t.includes('Put a skill')||t.includes('把技能、法术或食物');},null,{timeout:8000});return true;}catch(e){return false;}};
  await page.evaluate(()=>{const b=document.querySelector('#edit-hotbar');if(b)b.click();});
  let opened=await wait();
  if(!opened){await page.locator('#edit-hotbar').click({force:true}).catch(e=>out.errors.push('hotbar retry click '+e.message));opened=await wait();}
  await page.waitForTimeout(800);return opened;
}
async function snapshotHotbar(page){
  return await page.evaluate(()=>{
    const clean=s=>(s||'').replace(/\u00a0/g,' ').replace(/[ \t]+/g,' ').replace(/\n+/g,' ').trim();
    let best=null,bestLen=1e9;let n;const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode(x){return /Put a skill|Change the keys|把技能、法术或食物|可在“按键”按钮/.test(x.nodeValue||'')?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT;}});
    while(n=w.nextNode()){let a=n.parentElement;for(let i=0;a&&i<14;i++,a=a.parentElement){const t=clean(a.innerText||a.textContent);if((t.includes('Put a skill')||t.includes('把技能、法术或食物'))&&a.querySelector('optgroup')&&t.length<7000&&t.length<bestLen){best=a;bestLen=t.length;}}}
    const scope=best||document;
    const groups=[...scope.querySelectorAll('optgroup')].map(g=>({label:g.getAttribute('label'),options:[...g.querySelectorAll('option')].map(o=>clean(o.textContent))}));
    const buttons=[...scope.querySelectorAll('button')].map(b=>clean(b.innerText||b.textContent)).filter(Boolean).slice(0,30);
    const optionTexts=[...scope.querySelectorAll('option')].map(o=>clean(o.textContent)).slice(0,80);
    return {found:!!best,tag:best?.tagName||null,id:best?.id||null,cls:String(best?.className||'').slice(0,140),text:best?clean(best.innerText):null,groups,optionTexts,buttons};
  });
}
async function inspectPlay(page,overlay){
  const opened=await openHotbar(page);
  const modal=await snapshotHotbar(page);
  const snap=await snapshot(page,'hotbar');
  let runtime=null;if(overlay){
    await page.evaluate(()=>{const host=document.querySelector('#console')||document.body;const p=document.createElement('p');p.id='wh-release-prof';p.textContent='Your Sword proficiency rises to 2 (+0.2%).';host.appendChild(p);});
    let liveProf=false;try{await page.waitForFunction(()=>document.querySelector('#wh-release-prof')?.textContent==='你的剑熟练度提升至 2（+0.2%）。',null,{timeout:3000});liveProf=true;}catch(e){}
    const evalSamples=await page.evaluate(()=>{const api=window.__WEIRHOLT_ZH__||{};const t=s=>typeof api.translateCore==='function'?api.translateCore(s):null;return {apiKeys:Object.keys(api),liveProfText:document.querySelector('#wh-release-prof')?.textContent||null,profSword:t('Your Sword proficiency rises to 2 (+0.2%).'),profWood:t('Your Woodcutting proficiency rises to 2 (+0.2%).'),profFire:t('Your Fire Damage proficiency rises to 5 (+0.5%).'),viciousNips:t('The Red Fox viciously nips you for 4 damage!'),anyone:t('Anyone'),lvOption:t('Wayfareradte (lv 2 Warrior)'),count:t('149 quests · Wayfareradte has completed 1.'),countZero:t("149 quests LinLei hasn't completed yet.")};});
    runtime={liveProf,...evalSamples};
  }
  return {opened,modal,snapshot:snap,runtime};
}
for(const [key,overlay] of [['raw',false],['translated',true]]){
  const {ctx,page}=await openCtx(overlay);const rec={quests:[],items:[],play:null};
  await go(page,'/wiki/quests');
  rec.quests.push(await snapshot(page,key+'-quests-default'));
  if(await page.locator('#quest-filter-character').count()){
    await page.locator('#quest-filter-character').selectOption('634');
    let enabled=true;try{await page.waitForFunction(()=>{const s=document.querySelector('#quest-filter-status');return s&&!s.disabled;},null,{timeout:12000});}catch(e){enabled=false;out.errors.push(key+' quest status filter never enabled');}
    await page.waitForTimeout(700);rec.quests.push(await snapshot(page,key+'-quests-character'));
    if(enabled){for(const val of ['todo','done','']){await page.locator('#quest-filter-status').selectOption(val);await page.waitForTimeout(2300);rec.quests.push(await snapshot(page,key+'-quests-status-'+(val||'all')));await page.screenshot({path:'work/dynamic-capture/v108-release-'+key+'-quests-'+(val||'all')+'.png',fullPage:false}).catch(()=>{});}}
  }
  await go(page,'/wiki/items');rec.items.push(await snapshot(page,key+'-items-default'));
  if(await page.locator('#filter-character').count()){await page.locator('#filter-character').selectOption('634');await page.waitForTimeout(2400);rec.items.push(await snapshot(page,key+'-items-character'));}
  await go(page,'/play/'+cid);rec.play=await inspectPlay(page,overlay);
  await page.screenshot({path:'work/dynamic-capture/v108-release-'+key+'-hotbar.png',fullPage:false}).catch(()=>{});
  out[key]=rec;await ctx.close();
}
fs.writeFileSync('work/dynamic-capture/v108-release.json',JSON.stringify(out,null,2)+'\n');
const compact=rec=>({quests:rec.quests.map(q=>({label:q.label,count:q.questCount,listCount:q.listCount,badges:q.questBadges.map(b=>b.text),selects:q.selects.map(s=>({id:s.id,disabled:s.disabled,title:s.title,options:s.options.map(o=>o.text),groups:s.groups.map(g=>g.label)})),labels:q.labels.map(l=>l.own||l.text),residualCount:q.residualCount,residual:q.residual.map(x=>x.text)})),items:rec.items.map(q=>({label:q.label,selects:q.selects.map(s=>({id:s.id,title:s.title,options:s.options.map(o=>o.text)})),labels:q.labels.map(l=>l.own||l.text),residualCount:q.residualCount,residual:q.residual.map(x=>x.text),url:q.url})),play:rec.play?{opened:rec.play.opened,modal:rec.play.modal,snapshotResidualCount:rec.play.snapshot.residualCount,snapshotResidual:rec.play.snapshot.residual.map(x=>x.text),runtime:rec.play.runtime}:null});
console.log(JSON.stringify({version:out.version,capturedAt:out.capturedAt,errors:out.errors,translated:compact(out.translated),rawSummary:{quests:out.raw.quests.map(q=>({label:q.label,count:q.questCount,selects:q.selects.map(s=>({id:s.id,disabled:s.disabled,title:s.title,options:s.options.map(o=>o.text)}))})),items:out.raw.items.map(q=>({label:q.label,selects:q.selects.map(s=>({id:s.id,options:s.options.map(o=>o.text)}))})),play:out.raw.play?{opened:out.raw.play.opened,modal:out.raw.play.modal}:null}},null,2));
await browser.close();
