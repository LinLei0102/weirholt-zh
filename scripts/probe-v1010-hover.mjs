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
async function hits(label){out.states[label]=await page.evaluate(()=>{
 const clean=s=>(s||'').replace(/\u00a0/g,' ').replace(/\s+/g,' ').trim();
 const vis=e=>{const r=e.getBoundingClientRect(),cs=getComputedStyle(e);return r.width>0&&r.height>0&&cs.display!=='none'&&cs.visibility!=='hidden'&&cs.opacity!=='0';};
 const rx=/worn in|Swing time|two-handed|Warriors and Priests|per second in brackets|Since the last reset|Slam your weapon|Click to use|Swing speed/i;
 const cand=[...document.querySelectorAll('body *')].filter(e=>vis(e)&&rx.test(e.innerText||'')).map(e=>({tag:e.tagName,id:e.id||null,cls:String(e.className||'').slice(0,180),role:e.getAttribute('role'),text:clean(e.innerText).slice(0,1200),html:e.outerHTML.slice(0,5000),len:clean(e.innerText).length})).filter(x=>x.text&&x.len<1600);
 const fixed=[...document.querySelectorAll('body *')].filter(e=>vis(e)&&getComputedStyle(e).position==='fixed'&&clean(e.innerText).length>0&&clean(e.innerText).length<2000).map(e=>({tag:e.tagName,id:e.id||null,cls:String(e.className||'').slice(0,160),text:clean(e.innerText).slice(0,1200),html:e.outerHTML.slice(0,5000)}));
 const attrs=[...document.querySelectorAll('[title],[aria-label],[aria-describedby],[data-tooltip]')].map(e=>({tag:e.tagName,id:e.id||null,cls:String(e.className||'').slice(0,120),title:e.getAttribute('title'),aria:e.getAttribute('aria-label'),out:e.outerHTML.slice(0,3200)})).filter(x=>rx.test((x.title||'')+' '+(x.aria||'')+' '+x.out));
 const pseudo=[];for(const e of document.querySelectorAll('button,li,div,span')){if(!vis(e))continue;const a=getComputedStyle(e,'::after');if(a&&a.content&&a.content!=='none'&&a.content!=='normal'&&a.content.length>8)pseudo.push({tag:e.tagName,id:e.id||null,after:a.content.slice(0,500)});}
 return {cand,fixed,attrs,attrsCount:document.querySelectorAll('[title]').length,pseudo:pseudo.slice(0,10)};
});}
async function hover(sel,label,wait=900){const loc=page.locator(sel).first();if(!(await loc.count())){out.errors.push('missing hover '+sel);return;}await page.mouse.move(800,40);await page.waitForTimeout(300);try{await loc.hover({timeout:6000});await page.waitForTimeout(wait);await hits(label);}catch(e){out.errors.push('hover '+label+' '+e.message);} }
try{
 // hotbar ability tooltip + channel switch
 await fresh(); await hover('#ability-bash','raw-hover-bash',1100);
 let bcast=page.locator('button[phx-click="set_channel"][phx-value-channel="broadcast"]').first(); if(await bcast.count()){await bcast.evaluate(el=>el.click());await page.waitForTimeout(800);out.states['raw-channel-broadcast']=await page.evaluate(()=>({label:document.querySelector('label[for="command-input"]')?.outerHTML,placeholder:(document.querySelector('#command-input')||{}).placeholder,buttons:[...document.querySelectorAll('button[phx-click="set_channel"]')].map(b=>({text:b.innerText.trim(),title:b.getAttribute('title'),cls:b.className}))}));}
 // inventory tooltips
 await fresh(); await click('#inventory-button'); await waitText('EQUIPPED'); await page.waitForTimeout(700); await snap('raw-inventory-gear');
 for(const [key,title] of [['longsword','Pitted with rust, but the edge still bites.'],['chainmail','Heavy, noisy and very reassuring.'],['leathercap','Better than nothing.'],['wornboots','They\'ve walked a long way already.']]){await hover('button[phx-click="inventory_select"][title="'+title+'"]','raw-hover-'+key,1200);}
 await click('#inventory-tab-tools'); await waitText('Tool slots'); await page.waitForTimeout(900); await snap('raw-tools');
 await click('#inventory-tab-materials'); await waitText('Materials'); await page.waitForTimeout(900); await snap('raw-materials'); out.states['raw-materials-loot']=await page.evaluate(()=>document.querySelector('#materials-loot')?.outerHTML||null);
 // rotation rule and conditions
 await fresh(); await click('#rotation-button'); for(let i=0;i<3;i++){try{await page.waitForSelector('#rotation-add-rule',{timeout:4000});break;}catch(e){if(i===2)throw e;await click('#rotation-button');}} await click('#rotation-add-rule'); await waitText('Choose a skill or spell'); await page.waitForTimeout(900); await snap('raw-rotation-added');
 if(await page.locator('#rotation-rule-0-add-condition').count()){try{await click('#rotation-rule-0-add-condition');await page.waitForTimeout(1200);await snap('raw-rotation-condition1');}catch(e){out.errors.push('cond '+e.message);}}
 if(await page.locator('#rotation-rule-0-add-condition').count()){try{await click('#rotation-rule-0-add-condition');await page.waitForTimeout(1200);await snap('raw-rotation-condition2');}catch(e){out.errors.push('cond2 '+e.message);}}
 // meter tabs default + reset
 await fresh(); await click('#meter-button'); await waitText('Damage'); await page.waitForTimeout(800); await snap('raw-meter-damage'); await hover('#meter-reset','raw-hover-meter-reset',900); await hover('#meter-kind-healing','raw-hover-meter-heal',900);
 await click('#meter-kind-healing'); await page.waitForTimeout(900); await snap('raw-meter-healing'); await click('#meter-kind-taken'); await page.waitForTimeout(900); await snap('raw-meter-taken'); await click('#meter-reset'); await page.waitForTimeout(900); await snap('raw-meter-after-reset');
 // combat to populate meter + examine log
 await fresh();
 let mobs=await page.locator('button[id^="mob-"]').count(); if(!mobs){out.errors.push('no mobs for combat');}else{
  await page.locator('button[id^="mob-"]').first().evaluate(el=>el.click());
  try{await page.waitForFunction(()=>{const t=(document.querySelector('#current-target')?.innerText||'').trim();return t&&!/^No Target/i.test(t);},null,{timeout:18000});}catch(e){out.errors.push('target wait '+e.message);}
  await page.waitForTimeout(500); await snap('raw-targeted');
  try{await click('#examine-button');await page.waitForTimeout(1300);await snap('raw-examined');}catch(e){out.errors.push('examine '+e.message);}
  try{await page.waitForFunction(()=>{const b=document.querySelector('#attack-button');return b&&!b.disabled;},null,{timeout:12000});}catch(e){}
  await page.waitForTimeout(700); try{await click('#attack-button');}catch(e){out.errors.push('attack '+e.message);}
  for(let i=0;i<50;i++){await page.waitForTimeout(180);const st=await page.evaluate(()=>({stop:document.querySelector('#stop-attack-button')?.disabled===false,round:document.querySelector('#combat-round')?.innerText||'',target:document.querySelector('#current-target')?.innerText||'',logs:document.querySelector('#log-panel')?.innerText.slice(-300)||''}));if(i===12||i===25){await click('#attack-button').catch(()=>{});} if(st.stop&&/damage|hit|attack/i.test(st.logs)&&i>8){break;}}
  await page.waitForTimeout(1800); await snap('raw-fighting');
  try{let stop=page.locator('#stop-attack-button');if(await stop.isEnabled().catch(()=>false))await stop.evaluate(el=>el.click());}catch(e){out.errors.push('stop '+e.message);}
  await page.waitForTimeout(900); await click('#meter-button'); await waitText('Damage'); await page.waitForTimeout(900); await snap('raw-meter-after-fight-damage');
  await click('#meter-kind-taken'); await page.waitForTimeout(900); await snap('raw-meter-after-fight-taken');
  await click('#meter-kind-healing'); await page.waitForTimeout(900); await snap('raw-meter-after-fight-healing');
 }
}catch(e){out.errors.push('fatal '+e.stack);}
fs.writeFileSync('work/dynamic-capture/v1010-hover.json',JSON.stringify(out,null,2));
console.log(JSON.stringify({states:Object.keys(out.states),errors:out.errors}));
await browser.close();