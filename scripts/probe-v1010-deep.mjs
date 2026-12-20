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
async function fresh(){for(let i=0;i<2;i++){try{await page.goto(BASE+'/play/'+cid,{waitUntil:'domcontentloaded',timeout:60000});break;}catch(e){if(i)throw e;}}await page.waitForSelector('[data-phx-main].phx-connected',{timeout:30000}).catch(()=>{});await page.waitForTimeout(2200);}
async function click(sel){const loc=page.locator(sel).first();if(!(await loc.count()))throw new Error('missing '+sel);await loc.evaluate(el=>el.click());}
async function waitText(t,ms=5000){try{await page.waitForFunction(x=>document.body.innerText.includes(x),t,{timeout:ms});return true;}catch(e){return false;}}
async function snap(label){out.states[label]=await page.evaluate(()=>({url:location.href,text:document.body.innerText,html:document.body.innerHTML}));}
try{
 // inventory item details + wear/remove raw logs
 await fresh(); await click('#inventory-button'); await waitText('EQUIPPED'); await page.waitForTimeout(600);
 for(const [key,title,name] of [['longsword','Pitted with rust, but the edge still bites.','Rusty Longsword'],['chainmail','Heavy, noisy and very reassuring.','Chainmail Shirt'],['wornboots',"They've walked a long way already.",'Worn Boots'],['leathercap','Better than nothing.','Leather Cap']]){
  const sel='button[phx-click="inventory_select"][title="'+title.replace(/"/g,'\\"')+'"]';
  try{await click(sel);await page.waitForFunction(n=>(document.querySelector('#item-detail-name')?.innerText||'').trim()===n,name,{timeout:4000});await page.waitForTimeout(500);out.states['raw-detail-'+key]=await page.evaluate(()=>({name:document.querySelector('#item-detail-name')?.innerText,detail:document.querySelector('#item-detail')?.outerHTML,text:document.querySelector('#item-detail')?.innerText}));}catch(e){out.errors.push('detail '+key+' '+e.message);}
 }
 const wear=page.locator('button[phx-click="wear"][phx-value-id="16637"]').first();
 if(await wear.count()){
  out.states['raw-before-wear']=await page.evaluate(()=>({detail:document.querySelector('#item-detail')?.outerHTML,footer:document.querySelector('#inventory [id^=slot-head]')?.outerHTML||null}));
  await wear.evaluate(el=>el.click()); await waitText('You wear',6000); await page.waitForTimeout(800); await snap('raw-after-wear');
  out.states['raw-after-wear-focus']=await page.evaluate(()=>{const t=document.body.innerText;const lines=t.split('\n').filter(x=>/wear|Leather Cap|equip|proficien|head/i.test(x));const log=[...document.querySelectorAll('[id^="log-"],[id^="log "],#log-panel,#log,li,p,div')].filter(e=>/You wear the Leather Cap\./.test(e.innerText||'')&&e.children.length<4).map(e=>({tag:e.tagName,id:e.id||null,cls:e.className||'',text:e.innerText.slice(0,500),html:e.outerHTML.slice(0,4000)})).slice(-6);return {lines,log,slotHead:document.querySelector('[id^="slot-head"]')?.outerHTML||null};});
  const rem=page.locator('button[title="Remove the Leather Cap"]').first();if(await rem.count()){await rem.evaluate(el=>el.click());await waitText('You remove',6000).catch(()=>{});await page.waitForTimeout(1200);out.states['raw-after-remove-focus']=await page.evaluate(()=>{const lines=document.body.innerText.split('\n').filter(x=>/wear|remove|Leather Cap/i.test(x));return {lines,slotHead:document.querySelector('[id^="slot-head"]')?.outerHTML||null};});}else out.errors.push('no remove leathercap button');
 }else out.errors.push('no wear-16637');
 // rotation condition effect-dependent controls
 await fresh(); await click('#rotation-button'); for(let i=0;i<3;i++){try{await page.waitForSelector('#rotation-add-rule',{timeout:4000});break;}catch(e){if(i===2)throw e;await click('#rotation-button');}} await click('#rotation-add-rule'); await waitText('Choose a skill or spell'); await page.waitForTimeout(700); await click('#rotation-rule-0-add-condition'); await page.waitForTimeout(900);
 for(const subject of ['target_time','target_stacks','self_time','group_time','attackers']){
  try{await page.locator('#rotation-rule-0-condition-0-subject').selectOption(subject);await page.waitForTimeout(1400);out.states['raw-cond-subject-'+subject]=await page.evaluate(()=>({rule:document.querySelector('#rotation-rule-0')?.outerHTML,text:document.querySelector('#rotation-rule-0')?.innerText}));}catch(e){out.errors.push('subject '+subject+' '+e.message);}
 }
 // combat / logs / meter with data
 await fresh();
 let mobs=await page.locator('button[id^="mob-"]').count();
 for(let k=0;k<4&&!mobs;k++){await page.waitForTimeout(2500);mobs=await page.locator('button[id^="mob-"]').count();if(!mobs){const exits=await page.locator('#scene-exits button').count();if(exits){await page.locator('#scene-exits button').first().evaluate(el=>el.click());await page.waitForTimeout(2500);mobs=await page.locator('button[id^="mob-"]').count();}}}
 out.states['raw-combat-start']=await page.evaluate(()=>({mobs:document.querySelectorAll('button[id^="mob-"]').length,text:document.body.innerText.slice(-1500)}));
 if(!mobs){out.errors.push('no mobs for combat after moves');}else{
  await page.locator('button[id^="mob-"]').first().evaluate(el=>el.click());
  try{await page.waitForFunction(()=>{const t=(document.querySelector('#current-target')?.innerText||'').trim();return t&&!/^No Target/i.test(t);},null,{timeout:18000});}catch(e){out.errors.push('target wait '+e.message);}
  await page.waitForTimeout(700); await snap('raw-targeted');
  try{await click('#examine-button');await page.waitForTimeout(1800);out.states['raw-examined']=await page.evaluate(()=>({text:document.body.innerText,html:document.body.innerHTML}));}catch(e){out.errors.push('examine '+e.message);}
  try{await page.waitForFunction(()=>{const b=document.querySelector('#attack-button');return b&&!b.disabled;},null,{timeout:12000});}catch(e){}
  await page.waitForTimeout(700); try{await click('#attack-button');}catch(e){out.errors.push('attack '+e.message);}
  for(let i=0;i<70;i++){await page.waitForTimeout(180);const st=await page.evaluate(()=>({stop:document.querySelector('#stop-attack-button')?.disabled===false,round:document.querySelector('#combat-round')?.innerText||'',target:document.querySelector('#current-target')?.innerText||'',logs:document.querySelector('#log-panel')?.innerText.slice(-400)||document.body.innerText.slice(-500)}));if(i===12||i===25||i===40){await click('#attack-button').catch(()=>{});} if(st.stop&&(/damage|hit|attack|伤害|攻击/i.test(st.logs)&&i>8)){break;}}
  await page.waitForTimeout(2200); await snap('raw-fighting');
  out.states['raw-log-hits']=await page.evaluate(()=>{const rx=/A (Snowshoe Hare|Spruce Grouse|Red Fox).*level|You hit|damage|You wear|You remove|proficiency/i;return [...document.querySelectorAll('li,p,div')].filter(e=>rx.test(e.innerText||'')&&e.children.length<=5&&(e.innerText||'').length<900).slice(-25).map(e=>({tag:e.tagName,id:e.id||null,text:e.innerText.slice(0,600),html:e.outerHTML.slice(0,2600)}));});
  try{let stop=page.locator('#stop-attack-button');if(await stop.isEnabled().catch(()=>false))await stop.evaluate(el=>el.click());}catch(e){out.errors.push('stop '+e.message);}
  await page.waitForTimeout(1000); await click('#meter-button'); await waitText('Damage'); await page.waitForTimeout(1600); await snap('raw-meter-after-fight-damage');
  await click('#meter-kind-taken'); await page.waitForTimeout(1800); await snap('raw-meter-after-fight-taken');
  await click('#meter-kind-healing'); await page.waitForTimeout(1800); await snap('raw-meter-after-fight-healing');
  await click('#meter-kind-damage'); await page.waitForTimeout(1600); await click('#meter-segment-overall').catch(e=>out.errors.push('overall '+e.message)); await page.waitForTimeout(1800); await snap('raw-meter-after-fight-overall');
  await click('#meter-reset').catch(e=>out.errors.push('reset '+e.message)); await page.waitForTimeout(1800); await snap('raw-meter-after-fight-overall-reset');
 }
}catch(e){out.errors.push('fatal '+e.stack);}
out.stateNames=Object.keys(out.states);
fs.writeFileSync('work/dynamic-capture/v1010-deep.json',JSON.stringify(out,null,2));
console.log(JSON.stringify({states:out.stateNames,errors:out.errors}));
await browser.close();
