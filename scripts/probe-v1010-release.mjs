import { chromium } from 'playwright-core';
import fs from 'node:fs';
const BASE='https://weirholt.com';
const edge='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const char=JSON.parse(fs.readFileSync('private/character.json','utf8'));
const cid=(char.url.match(/id=(\d+)/)||[])[1];
const browser=await chromium.launch({executablePath:edge,headless:true,args:['--no-sandbox','--disable-gpu']});
const ctx=await browser.newContext({storageState:'private/session.json',viewport:{width:1440,height:1000}});
await ctx.addInitScript({path:'userscript/weirholt-zh.user.js'});
const page=await ctx.newPage();
const out={capturedAt:new Date().toISOString(),cid,userscript:'v1.0.10 overlay',states:{},errors:[]};
page.on('pageerror',e=>out.errors.push('pageerror '+e.message));
page.on('console',m=>{if(m.type()==='error')out.errors.push('console '+m.text().slice(0,300));});
async function fresh(){for(let i=0;i<2;i++){try{await page.goto(BASE+'/play/'+cid,{waitUntil:'domcontentloaded',timeout:60000});break;}catch(e){if(i)throw e;}}await page.waitForSelector('[data-phx-main].phx-connected',{timeout:30000}).catch(()=>{});await page.waitForTimeout(2400);}
async function click(sel){const loc=page.locator(sel).first();if(!(await loc.count()))throw new Error('missing '+sel);await loc.evaluate(el=>el.click());await page.waitForTimeout(1000);}
async function waitText(t,ms=5000){try{await page.waitForFunction(x=>document.body.innerText.includes(x),t,{timeout:ms});return true;}catch(e){return false;}}
async function channel(){return await page.evaluate(()=>{const l=document.querySelector('label[for="command-input"]');return {textContent:l?.textContent,innerText:l?.innerText,html:l?.outerHTML};});}
async function meter(){return await page.evaluate(()=>({kindDamage:document.querySelector('#meter-kind-damage')?.innerText,fight:document.querySelector('#meter-fight')?.innerText,total:document.querySelector('#meter-total')?.innerText||null,totalHtml:document.querySelector('#meter-total')?.outerHTML||null,empty:document.querySelector('#meter-empty')?.innerText||null,rows:[...document.querySelectorAll('#meter-rows button')].map(b=>({title:b.title,text:b.innerText}))}));}
try{
 await fresh();
 out.states.base={channel:await channel(),api:await page.evaluate(()=>({version:window.__WEIRHOLT_ZH__?.version,enabled:window.__WEIRHOLT_ZH__?.getEnabled?.()}))};
 const bcAll=page.locator('button[phx-click="set_channel"][phx-value-channel="broadcast"]');const bcCount=await bcAll.count();out.states.channelSwitch={bcCount};
 if(bcCount){for(let i=0;i<bcCount;i++){const b=bcAll.nth(i);if(await b.isVisible().catch(()=>false))await b.click({force:true}).catch(e=>out.errors.push('bc real '+e.message));else await b.evaluate(el=>el.click()).catch(()=>{});}for(let i=0;i<25;i++){await page.waitForTimeout(300);const c=await channel();if(/广播/.test(c.textContent||''))break;}out.states.channelBroadcast={channel:await channel()};}else out.errors.push('missing broadcast button');
 await fresh();
 let invOpen=false;for(let i=0;i<4;i++){try{await click('#inventory-button');await page.waitForSelector('#inventory-tab-tools',{timeout:4500,state:'attached'});invOpen=true;break;}catch(e){if(i===3)out.errors.push('inventory open '+e.message);}}if(!invOpen)throw new Error('inventory panel did not open');await page.waitForTimeout(900);
 out.states.inventoryText=(await page.locator('body').innerText()).slice(-5500);
 const gear=[]; const cnt=await page.locator('button[phx-click="inventory_select"]').count();
 for(let i=0;i<Math.min(cnt,12);i++){try{await page.locator('button[phx-click="inventory_select"]').nth(i).evaluate(el=>el.click());await page.waitForTimeout(650);gear.push(await page.evaluate(()=>({name:document.querySelector('#item-detail-name')?.innerText||null,title:document.querySelector('#item-detail-name')?.getAttribute('title')||null,detail:document.querySelector('#item-detail')?.innerText||null})));}catch(e){out.errors.push('gear '+i+' '+e.message);}}
 out.states.gearSelections=gear;
 await click('#inventory-tab-tools'); try{await page.waitForSelector('#tool-slots',{timeout:8000});}catch(e){out.errors.push('tools panel '+e.message);} await page.waitForTimeout(1100);
 out.states.tools=await page.evaluate(()=>({tab:document.querySelector('#inventory-tab-tools')?.innerText,head:document.querySelector('#tool-slots h3')?.innerText,empty:document.querySelector('#tool-backpack-empty')?.innerText,emptyHtml:document.querySelector('#tool-backpack-empty')?.outerHTML,tier:document.querySelector('#tool-slot-axe-tier')?.innerText,unequip:document.querySelector('#unequip-tool-axe')?.innerText,unequipTitle:document.querySelector('#unequip-tool-axe')?.getAttribute('title')||null,section:document.querySelector('#tool-slots')?.innerText}));
 await click('#inventory-tab-materials'); try{await page.waitForSelector('#materials-loot',{timeout:8000});}catch(e){out.errors.push('materials panel '+e.message);} await page.waitForTimeout(1000);
 out.states.materials=await page.evaluate(()=>({loot:document.querySelector('#materials-loot')?.innerText,heading:document.querySelector('#materials-loot h3')?.innerText}));
 await fresh();
 await click('#rotation-button'); for(let i=0;i<3;i++){try{await page.waitForSelector('#rotation-add-rule',{timeout:5000});break;}catch(e){if(i===2)throw e;await click('#rotation-button');}}
 await click('#rotation-add-rule'); await page.waitForSelector('#rotation-rule-0',{timeout:9000}); await page.waitForTimeout(1100);
 out.states.rotationRule=await page.evaluate(()=>{const r=document.querySelector('#rotation-rule-0');const sel=document.querySelector('#rotation-rule-0-ability');return {text:r?.innerText,selectLabel:sel?.getAttribute('aria-label'),options:sel?[...sel.options].map(o=>o.textContent.trim()):[],buttons:r?[...r.querySelectorAll('button')].map(b=>({id:b.id,title:b.getAttribute('title'),aria:b.getAttribute('aria-label'),text:b.innerText})):[]};});
 await click('#rotation-rule-0-add-condition'); try{await page.waitForSelector('#rotation-rule-0-condition-0-subject',{timeout:9000});}catch(e){out.errors.push('condition '+e.message);} await page.waitForTimeout(1100);
 out.states.rotationCondition=await page.evaluate(()=>{const c=document.querySelector('#rotation-rule-0-condition-0');const sub=c?.querySelector('select[id$="-subject"]');const op=c?.querySelector('select[id$="-op"]');const val=c?.querySelector('input');const rem=c?.querySelector('button[title]');return {text:c?.innerText,html:c?.outerHTML,subjectLabel:sub?.getAttribute('aria-label'),subjectOptions:sub?[...sub.options].map(o=>o.textContent.trim()):[],opLabel:op?.getAttribute('aria-label'),valueLabel:val?.getAttribute('aria-label')||null,removeTitle:rem?.getAttribute('title')||null,removeAria:rem?.getAttribute('aria-label')||null};});
 try{await page.locator('#rotation-rule-0-condition-0-subject').selectOption('target_time');for(let i=0;i<16;i++){await page.waitForTimeout(300);if(await page.locator('#rotation-rule-0-condition-0-ability').count())break;}await page.waitForTimeout(800);out.states.rotationEffect=await page.evaluate(()=>{const e=document.querySelector('#rotation-rule-0-condition-0-ability');return {exists:!!e,label:e?.getAttribute('aria-label')||null,options:e?[...e.options].map(o=>o.textContent.trim()):[]};});}catch(e){out.errors.push('effect '+e.message);}
 await fresh();
 let mobs=await page.locator('button[id^="mob-"]').count();
 for(let k=0;k<4&&!mobs;k++){await page.waitForTimeout(2500);mobs=await page.locator('button[id^="mob-"]').count();if(!mobs){const exits=await page.locator('#scene-exits button').count();if(exits){await page.locator('#scene-exits button').first().evaluate(el=>el.click());await page.waitForTimeout(2500);mobs=await page.locator('button[id^="mob-"]').count();}}}
 out.states.combatStart=await page.evaluate(()=>({mobs:document.querySelectorAll('button[id^="mob-"]').length,text:document.body.innerText.slice(-900)}));
 if(!mobs){out.errors.push('no mobs for combat after moves');}else{
  await page.locator('button[id^="mob-"]').first().evaluate(el=>el.click());
  try{await page.waitForFunction(()=>{const t=(document.querySelector('#current-target')?.innerText||'').trim();return t&&!/^(No Target|无目标)/i.test(t);},null,{timeout:18000});}catch(e){out.errors.push('target wait '+e.message);}
  await page.waitForTimeout(800);
  try{await click('#examine-button');await page.waitForTimeout(1700);}catch(e){out.errors.push('examine '+e.message);}
  out.states.examineLogs=await page.evaluate(()=>{const es=[...document.querySelectorAll('#console p,[id^="log-"]')];const seen=[];for(const e of es){const t=(e.innerText||e.textContent||'').trim();if(/（\d+ 级）|装备|绝佳|势均力敌|轻松/.test(t)&&!seen.includes(t))seen.push(t);}return {lines:seen.slice(-20),target:document.querySelector('#current-target')?.innerText||null};});
  try{await page.waitForFunction(()=>{const b=document.querySelector('#attack-button');return b&&!b.disabled;},null,{timeout:12000});}catch(e){}
  await page.waitForTimeout(700); try{await click('#attack-button');}catch(e){out.errors.push('attack '+e.message);}
  for(let i=0;i<75;i++){await page.waitForTimeout(180);const st=await page.evaluate(()=>({stop:document.querySelector('#stop-attack-button')?.disabled===false,logs:document.querySelector('#log-panel')?.innerText.slice(-500)||document.body.innerText.slice(-500)}));if(i===12||i===25||i===40){await click('#attack-button').catch(()=>{});}if(st.stop&&(/伤害|攻击/.test(st.logs)&&i>8)){break;}}
  await page.waitForTimeout(1800);
  out.states.combatLogs=await page.evaluate(()=>[...document.querySelectorAll('#console p,[id^="log-"]')].map(e=>(e.innerText||e.textContent||'').trim()).filter(Boolean).slice(-24));
  try{let stop=page.locator('#stop-attack-button');if(await stop.isEnabled().catch(()=>false))await stop.evaluate(el=>el.click());}catch(e){out.errors.push('stop '+e.message);}
  await page.waitForTimeout(1100); await click('#meter-button'); await page.waitForSelector('#meter-kind-damage',{timeout:9000}); await page.waitForTimeout(1700);
  out.states.meterDamage=await meter();
  await click('#meter-kind-taken'); await page.waitForTimeout(1900); out.states.meterTaken=await meter();
  await click('#meter-kind-healing'); await page.waitForTimeout(1900); out.states.meterHealing=await meter();
  await click('#meter-kind-damage'); await page.waitForTimeout(1700); await click('#meter-segment-overall').catch(e=>out.errors.push('overall '+e.message)); await page.waitForTimeout(1900); out.states.meterOverall=await meter();
  await click('#meter-reset').catch(e=>out.errors.push('reset '+e.message)); await page.waitForTimeout(1900); out.states.meterReset=await meter();
  await page.screenshot({path:'work/dynamic-capture/v1010-release-overlay-meter.png'});
 }
}catch(e){out.errors.push('fatal '+e.stack);}
out.stateNames=Object.keys(out.states);
fs.writeFileSync('work/dynamic-capture/v1010-release-overlay.json',JSON.stringify(out,null,2));
console.log(JSON.stringify({states:out.stateNames,errors:out.errors,api:out.states.base?.api}));
await browser.close();
