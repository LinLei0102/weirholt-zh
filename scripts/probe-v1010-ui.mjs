import { chromium } from 'playwright-core';
import fs from 'node:fs';
const BASE='https://weirholt.com';
const edge='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const char=JSON.parse(fs.readFileSync('private/character.json','utf8'));
const cid=(char.url.match(/id=(\d+)/)||[])[1];
const browser=await chromium.launch({executablePath:edge,headless:true,args:['--no-sandbox','--disable-gpu']});
const ctx=await browser.newContext({storageState:'private/session.json',viewport:{width:1440,height:1000}});
const page=await ctx.newPage();
const out={capturedAt:new Date().toISOString(),cid,states:{},errors:[]};
page.on('pageerror',e=>out.errors.push('pageerror '+e.message));
page.on('console',m=>{if(m.type()==='error')out.errors.push('console '+m.text().slice(0,300));});
async function fresh(){for(let i=0;i<2;i++){try{await page.goto(BASE+'/play/'+cid,{waitUntil:'domcontentloaded',timeout:60000});break;}catch(e){if(i)throw e;}}await page.waitForSelector('[data-phx-main].phx-connected',{timeout:30000}).catch(()=>{});await page.waitForTimeout(2400);}
async function click(sel){const loc=page.locator(sel).first();if(!(await loc.count()))throw new Error('missing '+sel);await loc.evaluate(el=>el.click());}
async function waitText(t,ms=4000){try{await page.waitForFunction(x=>document.body.innerText.includes(x),t,{timeout:ms});return true;}catch(e){return false;}}
async function rawSnap(){return await page.evaluate(()=>{
 const clean=s=>(s||'').replace(/\u00a0/g,' ').replace(/[ \t]+/g,' ').replace(/\n+/g,' ').trim();
 const modalRoots=[...document.querySelectorAll('[role=dialog],[aria-modal=true],dialog,[id*=modal],[id*=inventory],[id*=rotation],[id*=meter],[class*=modal]')].filter(e=>{const r=e.getBoundingClientRect(),cs=getComputedStyle(e);return r.width>0&&r.height>0&&cs.display!=='none'&&cs.visibility!=='hidden';});
 const modal=modalRoots.map(e=>({tag:e.tagName,id:e.id||null,role:e.getAttribute('role'),cls:String(e.className||'').slice(0,160),len:(e.innerText||'').length,html:e.outerHTML})) .sort((a,b)=>a.len-b.len);
 return {url:location.href,text:document.body.innerText,html:document.body.innerHTML,modal};
});}
async function capture(label){out.states[label]=await rawSnap();}
try{
 await fresh(); await capture('base');
 out.states.baseMetadata=await page.evaluate(()=>{
  const clean=s=>(s||'').replace(/\u00a0/g,' ').replace(/\s+/g,' ').trim();
  const attrs=[];for(const e of document.querySelectorAll('[title],[placeholder],[aria-label]')){const r=e.getBoundingClientRect(),cs=getComputedStyle(e);if(r.width>0&&r.height>0&&cs.display!=='none'){const row={tag:e.tagName,id:e.id||null,cls:String(e.className||'').slice(0,100),title:e.getAttribute('title'),placeholder:e.getAttribute('placeholder'),aria:e.getAttribute('aria-label')};if(row.title||row.placeholder||row.aria)attrs.push(row);}}
  const inputs=[...document.querySelectorAll('input,textarea,select')].map(e=>({tag:e.tagName,id:e.id||null,type:e.getAttribute('type'),placeholder:e.getAttribute('placeholder'),aria:e.getAttribute('aria-label'),outer:e.outerHTML.slice(0,1000)}));
  const hotbar=[...document.querySelectorAll('[id^=hotbar],[id*=ability-info],[id*=action-bar]')].map(e=>({tag:e.tagName,id:e.id,title:e.getAttribute('title'),aria:e.getAttribute('aria-label'),outer:e.outerHTML.slice(0,4000)}));
  const channelText=[...document.querySelectorAll('body *')].filter(e=>e.children.length===0&&/broadcast|default channel|Type \(|channel/i.test(clean(e.textContent)||'')).map(e=>({tag:e.tagName,id:e.id||null,cls:String(e.className||'').slice(0,100),text:clean(e.textContent),parent:e.parentElement?.outerHTML.slice(0,1800)}));
  return {attrs,buttons:[...document.querySelectorAll('button[id],a[id]')].map(e=>({tag:e.tagName,id:e.id,text:clean(e.innerText).slice(0,80),phx:e.getAttribute('phx-click'),title:e.getAttribute('title')})),inputs,hotbar,channelText};
 });
 // inventory
 await fresh(); await click('#inventory-button'); await waitText('Inventory',5000); await page.waitForTimeout(900); await capture('inventory-default');
 out.states.inventoryButtons=await page.evaluate(()=>[...document.querySelectorAll('button')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0;}).map(e=>{const clean=s=>(s||'').replace(/\s+/g,' ').trim();return {id:e.id||null,text:clean(e.innerText||e.textContent),phx:e.getAttribute('phx-click'),title:e.getAttribute('title'),aria:e.getAttribute('aria-label'),cls:String(e.className||'').slice(0,120)};}).filter(x=>/inventory|equipment|tools|materials|all|equip/i.test((x.text||'')+' '+(x.phx||'')+' '+(x.id||''))));
 for(const tabName of ['Tools','Materials']){const loc=page.locator('button').filter({hasText:new RegExp('^\\s*'+tabName+'\\b','i')}).first();if(await loc.count()){await loc.evaluate(el=>el.click());await page.waitForTimeout(1300);await capture('inventory-'+tabName.toLowerCase());}else out.errors.push('missing inventory tab '+tabName);}
 // rotation
 await fresh(); await click('#rotation-button'); await waitText('Rotation',5000); await page.waitForTimeout(900); await capture('rotation-default');
 out.states.rotationButtonsDefault=await page.evaluate(()=>[...document.querySelectorAll('button')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0;}).map(e=>{const c=s=>(s||'').replace(/\s+/g,' ').trim();return {id:e.id||null,text:c(e.innerText||e.textContent),phx:e.getAttribute('phx-click'),title:e.getAttribute('title'),cls:String(e.className||'').slice(0,120)};}).filter(x=>/rule|condition|rotation|cast|save|cancel/i.test((x.text||'')+' '+(x.phx||'')+' '+(x.id||''))));
 let addLoc=page.locator('button').filter({hasText:/add.*rule/i}).first(); if(!(await addLoc.count()))addLoc=page.locator('button[phx-click*=rule]').first(); if(await addLoc.count()){await addLoc.evaluate(el=>el.click());await waitText('Choose a skill or spell',5000);await page.waitForTimeout(1000);await capture('rotation-added');}else out.errors.push('missing add rule button');
 out.states.rotationSelectsAdded=await page.evaluate(()=>[...document.querySelectorAll('select')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0;}).map(s=>({id:s.id,name:s.name,value:s.value,title:s.title,outer:s.outerHTML,options:[...s.options].map(o=>({text:o.textContent,value:o.value}))})));
 let condLoc=page.locator('button').filter({hasText:/\+\s*Condition/i}).first(); if(await condLoc.count()){await condLoc.evaluate(el=>el.click());await page.waitForTimeout(700);await capture('rotation-condition');}
 // meter
 await fresh(); await click('#meter-button'); await waitText('Damage',5000); await page.waitForTimeout(900); await capture('meter-default');
 out.states.meterButtons=await page.evaluate(()=>[...document.querySelectorAll('button')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0;}).map(e=>{const c=s=>(s||'').replace(/\s+/g,' ').trim();return {id:e.id||null,text:c(e.innerText||e.textContent),phx:e.getAttribute('phx-click'),title:e.getAttribute('title'),cls:String(e.className||'').slice(0,120)};}).filter(x=>/meter|damage|heal|taken|done|total|combat|fight|reset|stat/i.test((x.text||'')+' '+(x.phx||'')+' '+(x.id||''))));
 for(const tabName of ['Damage taken','Healing done','Healing taken','Total']){const loc=page.locator('button').filter({hasText:new RegExp('^\\s*'+tabName+'\\b','i')}).first();if(await loc.count()){await loc.evaluate(el=>el.click());await page.waitForTimeout(800);await capture('meter-'+tabName.toLowerCase().replace(/\s+/g,'-'));}}
}catch(e){out.errors.push('fatal '+e.stack);}
fs.writeFileSync('work/dynamic-capture/v1010-raw.json',JSON.stringify(out,null,2));
console.log(JSON.stringify({states:Object.keys(out.states),errors:out.errors}));
await browser.close();
