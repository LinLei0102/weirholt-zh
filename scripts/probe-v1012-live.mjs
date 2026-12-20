import { chromium } from 'playwright-core';
import fs from 'node:fs';
const BASE='https://weirholt.com';const edge='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const char=JSON.parse(fs.readFileSync('private/character.json','utf8'));const cid=(char.url.match(/id=(\d+)/)||[])[1];
const browser=await chromium.launch({executablePath:edge,headless:true,args:['--no-sandbox','--disable-gpu']});
const ctx=await browser.newContext({storageState:'private/session.json',viewport:{width:1440,height:1000}});const page=await ctx.newPage();
const out={capturedAt:new Date().toISOString(),cid,states:{},errors:[]};
page.on('pageerror',e=>out.errors.push('pageerror '+e.message));page.on('console',m=>{if(m.type()==='error')out.errors.push('console '+m.text().slice(0,280));});
const clean=s=>(s||'').replace(/\s+/g,' ').trim();
async function fresh(){for(let i=0;i<3;i++){try{await page.goto(BASE+'/play/'+cid,{waitUntil:'domcontentloaded',timeout:60000});break;}catch(e){if(i===2)throw e;}}await page.waitForSelector('#auto-grind-button',{timeout:30000}).catch(()=>{});await page.waitForTimeout(2400);}
async function clickEval(sel){const loc=page.locator(sel).first();if(!(await loc.count()))throw new Error('missing '+sel);await loc.evaluate(el=>el.click());}
async function logs(){return await page.evaluate(()=>({text:document.querySelector('#console')?.innerText||'',tail:[...document.querySelectorAll('#console p')].slice(-28).map(p=>({id:p.id,cls:p.className,text:p.innerText,html:p.outerHTML.slice(0,1300)}))}));}
async function gains(){return await page.evaluate(()=>{const all=[...document.querySelectorAll('span,p,div,h2,h3,h4')];const lab=all.find(e=>/^Gains this session$/i.test((e.textContent||'').trim()));const root=lab?.closest('aside');return {found:!!root,text:(root?.innerText||'').trim().slice(0,2200),html:(root?.outerHTML||'').slice(0,9000)};});}
try{
 await fresh();
 out.states.before={logs:await logs(),gains:await gains(),auto:await page.evaluate(()=>({html:document.querySelector('#auto-grind-button')?.outerHTML||null,pressed:document.querySelector('#auto-grind-button')?.getAttribute('aria-pressed')}))};
 const on=page.locator('#auto-grind-button').first();await on.click({force:true});
 let onSeen=false;for(let i=0;i<30;i++){await page.waitForTimeout(250);const t=await page.locator('body').innerText();if(/Auto-grind is on/i.test(t)){onSeen=true;break;}}
 out.states.on={seen:onSeen,logs:await logs(),auto:await page.evaluate(()=>({html:document.querySelector('#auto-grind-button')?.outerHTML||null,pressed:document.querySelector('#auto-grind-button')?.getAttribute('aria-pressed')}))};
 await page.screenshot({path:'work/dynamic-capture/v1012-raw-autog-on.png'});
 const off=page.locator('#auto-grind-button').first();await off.click({force:true});
 let offSeen=false;for(let i=0;i<30;i++){await page.waitForTimeout(250);const t=await page.locator('body').innerText();if(/Auto-grind is off/i.test(t)){offSeen=true;break;}}
 await page.waitForTimeout(900);out.states.off={seen:offSeen,logs:await logs(),gains:await gains(),auto:await page.evaluate(()=>({html:document.querySelector('#auto-grind-button')?.outerHTML||null,pressed:document.querySelector('#auto-grind-button')?.getAttribute('aria-pressed')}))};
 let gotClear=false;for(let i=0;i<68;i++){await page.waitForTimeout(300);const g=await gains();if(/Clear/.test(g.html||'')||/Clear/.test(g.text||'')){gotClear=true;break;}}
 out.states.gainsLater={gotClear,gains:await gains(),logs:await logs()};
 await page.screenshot({path:'work/dynamic-capture/v1012-raw-gains.png'});
 const still=await page.locator('#auto-grind-button').first().getAttribute('aria-pressed');if(still==='true'){await page.locator('#auto-grind-button').first().click({force:true});await page.waitForTimeout(900);}
 await fresh();
 let charOpen=false;for(let i=0;i<6;i++){try{await clickEval('#level-up-button');}catch(e){}await page.waitForTimeout(1600);if(await page.locator('#ability-tabs-skill').count()){charOpen=true;break;}}
 out.states.characterOpen={charOpen};
 if(charOpen){
  out.states.tabs={};const seen=new Set();
  for(const [key,id] of [['skill','ability-tabs-skill'],['spell','ability-tabs-spell'],['passive','ability-tabs-passive'],['all','ability-tabs-all'],['learned','ability-tabs-learned']]){
   try{const sel='#'+id;if(!(await page.locator(sel).count()))continue;await clickEval(sel);await page.waitForTimeout(1300);const list=await page.evaluate(()=>[...document.querySelectorAll('button[id^="catalog-"]')].map(b=>({id:b.id,text:(b.innerText||'').replace(/\s+/g,' ').trim().slice(0,500),title:b.title||null,aria:b.getAttribute('aria-label')||null})));out.states.tabs[key]={list};
   for(const item of list){if(seen.has(item.id))continue;seen.add(item.id);const loc=page.locator('#'+item.id).first();if(!(await loc.count())){out.errors.push('missing '+item.id);continue;}let ok=false;for(let a=0;a<5&&!ok;a++){await loc.scrollIntoViewIfNeeded().catch(()=>{});await loc.evaluate(el=>el.click());await page.waitForTimeout(650);const nm=await page.evaluate(()=>document.querySelector('#ability-details-name')?.innerText||'');if(nm&&item.text.includes(nm)){ok=true;} }if(!ok)await page.waitForTimeout(600);const detail=await page.evaluate(()=>{const d=document.querySelector('#ability-details');const nm=document.querySelector('#ability-details-name')?.innerText||null;if(!d)return null;return {name:nm,text:(d.innerText||'').trim(),html:d.outerHTML,parentText:(d.parentElement?.innerText||'').slice(-2400)};});out.states.tabs[key][item.id]={ok,detail};}
   }catch(e){out.errors.push('tab '+key+' '+e.message);}}
  await page.screenshot({path:'work/dynamic-capture/v1012-raw-ability.png'});
 }
}catch(e){out.errors.push('fatal '+e.stack);}
out.stateNames=Object.keys(out.states);fs.writeFileSync('work/dynamic-capture/v1012-live.json',JSON.stringify(out,null,2));
const T=out.states.tabs||{};console.log(JSON.stringify({states:out.stateNames,errors:out.errors,beforeGains:out.states.before?.gains?.text,onSeen:out.states.on?.seen,offSeen:out.states.off?.seen,gotClear:out.states.gainsLater?.gotClear,gainsLater:out.states.gainsLater?.gains?.text,charOpen:out.states.characterOpen,tabs:Object.fromEntries(Object.entries(T).map(([k,v])=>[k,v.list?v.list.map(x=>x.id):[]]))},null,1));
for(const [k,v] of Object.entries(T)){if(!v.list)continue;for(const x of v.list){if(x.id.startsWith('catalog-passive'))continue;const d=v[x.id]?.detail;if(d){console.log('### '+x.id+' | '+d.name);console.log(d.text);}}}
console.log('### LOGS ON/TAIL');console.log(out.states.on?.logs?.tail?.slice(-12).map(x=>x.text).join('\n'));console.log('### LOGS OFF/GAINS');console.log(out.states.off?.logs?.tail?.slice(-12).map(x=>x.text).join('\n'));console.log('### GAINS LATER');console.log(out.states.gainsLater?.gains?.text);
await browser.close();
