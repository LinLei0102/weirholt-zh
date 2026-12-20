import { chromium } from 'playwright-core';
import fs from 'node:fs';
const BASE='https://weirholt.com';const edge='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const char=JSON.parse(fs.readFileSync('private/character.json','utf8'));const cid=(char.url.match(/id=(\d+)/)||[])[1];
const browser=await chromium.launch({executablePath:edge,headless:true,args:['--no-sandbox','--disable-gpu']});
const ctx=await browser.newContext({storageState:'private/session.json',viewport:{width:1440,height:1000}});await ctx.addInitScript({path:'userscript/weirholt-zh.user.js'});
const page=await ctx.newPage();const out={capturedAt:new Date().toISOString(),cid,states:{},errors:[]};
page.on('pageerror',e=>out.errors.push('pageerror '+e.message));page.on('console',m=>{if(m.type()==='error')out.errors.push('console '+m.text().slice(0,250));});
async function fresh(){for(let i=0;i<3;i++){try{await page.goto(BASE+'/play/'+cid,{waitUntil:'domcontentloaded',timeout:60000});break;}catch(e){if(i===2)throw e;}}await page.waitForSelector('[data-phx-main].phx-connected',{timeout:30000}).catch(()=>{});await page.waitForTimeout(2600);}
async function click(sel){const loc=page.locator(sel).first();if(!(await loc.count()))throw new Error('missing '+sel);await loc.evaluate(el=>el.click());await page.waitForTimeout(700);}
async function api(){return await page.evaluate(()=>({version:window.__WEIRHOLT_ZH__?.version,enabled:window.__WEIRHOLT_ZH__?.getEnabled?.()}));}
async function logs(){return await page.evaluate(()=>{const c=document.querySelector('#console');return {text:(c?.innerText||'').slice(-3500),tail:[...document.querySelectorAll('#console p')].slice(-18).map(p=>(p.innerText||'').replace(/\s+/g,' ').trim())};});}
async function auto(){return await page.evaluate(()=>{const b=document.querySelector('#auto-grind-button');return {pressed:b?.getAttribute('aria-pressed'),text:(b?.innerText||'').replace(/\s+/g,' ').trim(),state:document.querySelector('#auto-grind-state')?.innerText||null};});}
async function gains(){return await page.evaluate(()=>{const all=[...document.querySelectorAll('span,p,div,h2,h3,h4')];const lab=all.find(e=>/^(Gains this session|本次登录收获)$/i.test((e.textContent||'').trim()));const root=lab?.closest('aside');return {text:(root?.innerText||'').replace(/\s+/g,' ').trim().slice(0,1800),hasClear:!!root?.querySelector('button')};});}
async function snapSkills(){return await page.evaluate(()=>{const d=document.querySelector('#ability-details');return {name:(document.querySelector('#ability-details-name')?.innerText||'').trim(),status:(document.querySelector('#ability-details-status')?.innerText||'').trim(),text:(d?.innerText||'').replace(/\s+/g,' ').trim(),buttons:[...(d?.querySelectorAll('button')||[])].map(b=>({id:b.id,text:(b.innerText||'').trim(),title:b.getAttribute('title')||null}))};});}
let turnedOn=false;
try{
 await fresh();out.states.api=await api();
 out.states.base={logs:await logs(),auto:await auto(),gains:await gains(),bodyTail:(await page.locator('body').innerText()).slice(-2200)};
 await page.screenshot({path:'work/dynamic-capture/v1012-overlay-base.png'});
 try{
  await page.locator('#auto-grind-button').first().click({force:true});let on=false;
  for(let i=0;i<44;i++){await page.waitForTimeout(300);const a=await auto();if(a.pressed==='true'){on=true;turnedOn=true;const l=await logs();if(l.text.includes('自动刷怪已开启')||i>24)break;}}
  await page.waitForTimeout(1800);out.states.autoOn={seen:on,auto:await auto(),logs:await logs(),gains:await gains()};
  await page.screenshot({path:'work/dynamic-capture/v1012-overlay-autog-on.png'});
  if(turnedOn){for(let attempt=0;attempt<3;attempt++){const l=page.locator('#auto-grind-button').first();if(await l.count())await l.click({force:true});let off=false;for(let i=0;i<50;i++){await page.waitForTimeout(300);const a=await auto();if(a.pressed==='false'){off=true;break;}}if(off){turnedOn=false;break;}}
   await page.waitForTimeout(1400);out.states.autoOff={auto:await auto(),logs:await logs(),gains:await gains()};await page.screenshot({path:'work/dynamic-capture/v1012-overlay-autog-off.png'});
  }
 }catch(e){out.errors.push('auto '+e.message);}
 await fresh();let co=false;for(let i=0;i<6&&!co;i++){try{await click('#level-up-button');}catch(e){}await page.waitForTimeout(1500);if(await page.locator('#ability-tabs-skill').count())co=true;}
 out.states.charOpen=co;out.states.skills={};
 if(co){await click('#ability-tabs-skill');await page.waitForTimeout(1000);out.states.skillList=await page.evaluate(()=>[...document.querySelectorAll('button[id^="catalog-"]')].map(b=>({id:b.id,text:(b.innerText||'').replace(/\s+/g,' ').trim().slice(0,260),title:b.title||null})));
  for(const [id,label] of [['heroic-strike','英勇打击'],['war-cry','战吼'],['adrenaline-rush','肾上腺素激增'],['cleave','顺劈斩'],['enraged-regeneration','狂怒再生']]){try{let got=false;for(let a=0;a<7&&!got;a++){const loc=page.locator('#catalog-'+id).first();if(!(await loc.count()))break;await loc.scrollIntoViewIfNeeded().catch(()=>{});await loc.evaluate(el=>el.click());for(let w=0;w<14;w++){await page.waitForTimeout(280);const nm=await page.evaluate(()=>document.querySelector('#ability-details-name')?.innerText||'');if(nm.includes(label)){got=true;break;}}}const s=await snapSkills();s.clickedOk=got;out.states.skills[id]=s;if(!got)out.errors.push('skill mismatch '+id+' expected '+label+' got '+s.name);}catch(e){out.errors.push('skill '+id+' '+e.message);}}
  await page.screenshot({path:'work/dynamic-capture/v1012-overlay-skills.png'});
 }
}catch(e){out.errors.push('fatal '+e.stack);}
try{if(turnedOn){await page.locator('#auto-grind-button').first().click({force:true});await page.waitForTimeout(4000);out.states.cleanupAuto=await auto();if(out.states.cleanupAuto.pressed==='true')out.errors.push('auto-grind still pressed after cleanup');}}catch(e){out.errors.push('cleanup '+e.message);}
out.stateNames=Object.keys(out.states);fs.writeFileSync('work/dynamic-capture/v1012-release-overlay.json',JSON.stringify(out,null,2));
console.log(JSON.stringify({states:out.stateNames,errors:out.errors,api:out.states.api,baseAuto:out.states.base?.auto,baseGains:out.states.base?.gains,autoOn:out.states.autoOn&&{seen:out.states.autoOn.seen,auto:out.states.autoOn.auto,tail:out.states.autoOn.logs.tail.slice(-8)},autoOff:out.states.autoOff&&{auto:out.states.autoOff.auto,tail:out.states.autoOff.logs.tail.slice(-8)},cleanup:out.states.cleanupAuto,charOpen:out.states.charOpen,skills:Object.fromEntries(Object.entries(out.states.skills||{}).map(([k,v])=>[k,{ok:v.clickedOk,name:v.name,text:v.text}]))},null,2));
await browser.close();
