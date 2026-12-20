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
async function fresh(){for(let i=0;i<2;i++){try{await page.goto(BASE+'/play/'+cid,{waitUntil:'domcontentloaded',timeout:60000});break;}catch(e){if(i)throw e;}}await page.waitForSelector('[data-phx-main].phx-connected',{timeout:30000}).catch(()=>{});await page.waitForTimeout(2300);}
async function clickEl(sel){const loc=page.locator(sel).first();if(!(await loc.count()))throw new Error('missing '+sel);await loc.evaluate(el=>el.click());await page.waitForTimeout(1000);}
async function snap(){return await page.evaluate(()=>({text:document.body.innerText,title:document.title,buttons:[...document.querySelectorAll('button')].filter(b=>b.offsetParent!==null).map(b=>({id:b.id,text:(b.innerText||'').trim().slice(0,100),title:b.getAttribute('title'),aria:b.getAttribute('aria-label'),phx:b.getAttribute('phx-click'),value:b.getAttribute('phx-value-tab')||b.getAttribute('phx-value-filter')||b.getAttribute('phx-value-section')||b.getAttribute('phx-value-mode')||null})).filter(b=>b.text||b.title||b.id)}));}
async function openPanel(sel,needle){for(let i=0;i<4;i++){await clickEl(sel);await page.waitForTimeout(1400);const t=await page.locator('body').innerText();if(t.includes(needle))return true;}return false;}
try{
 await fresh();
 const opened=await openPanel('#leaderboard-button','Leaderboard');out.states.ranksOpen={opened};
 out.states.ranks=await snap();
 out.states.ranksHtml=await page.evaluate(()=>document.body.outerHTML);
 for(const [name,re,needle] of [['guild',/^Guild(?:s)?$/i,'guild'],['group',/^Group(?:s)?$/i,'group']]){
  try{
   const loc=page.locator('button[phx-click="stats_tab"]').filter({hasText:re}).first();
   if(!(await loc.count())){out.errors.push('missing stats tab '+name);continue;}
   await loc.evaluate(el=>el.click());await page.waitForTimeout(2200);
   out.states[name]=await snap();
   out.states[name+'Html']=await page.evaluate(()=>document.body.outerHTML);
  }catch(e){out.errors.push(name+' '+e.message);}
 }
 await fresh();
 let charOpen=false;for(let i=0;i<4;i++){await clickEl('#level-up-button');await page.waitForTimeout(1800);const t=await page.locator('body').innerText();if(/Character|Skills|Attributes|Stats/i.test(t)&&await page.locator('button').filter({hasText:/Skills|Passive|All/i}).count()){charOpen=true;break;}}
 out.states.characterOpen={charOpen};out.states.character=await snap();out.states.characterHtml=await page.evaluate(()=>document.body.outerHTML);
 const tabs=out.states.character.buttons.filter(b=>b.phx&&b.phx!=='stats_tab'&&b.phx!=='stats_close'&&/skill|spell|passiv|learn|all|abil/i.test(b.text+' '+b.phx+' '+(b.value||'')));out.states.skillTabs=tabs;
 for(const tab of tabs){
  const label=(tab.text||tab.id||'tab').replace(/[^a-z0-9]+/gi,'-').slice(0,40);
  if(!/passiv|all|learn/i.test(tab.text))continue;
  try{
   const loc=tab.id?page.locator('[id="'+tab.id+'"]').first():page.locator('button').filter({hasText:new RegExp('^'+tab.text.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'$','i')}).first();
   if(!(await loc.count())){out.errors.push('tab missing '+label);continue;}
   await loc.evaluate(el=>el.click());await page.waitForTimeout(1900);
   const name='char-'+label;out.states[name]=await snap();out.states[name+'Html']=await page.evaluate(()=>document.body.outerHTML);
   const entries=page.locator('button').filter({hasText:/Sword Mastery|Outrage|Battle Fervor|Seasoned Fighter/i});const cnt=await entries.count();out.states[name+'EntryCount']=cnt;
   for(let j=0;j<Math.min(cnt,6);j++){const txt=(await entries.nth(j).innerText().catch(()=>'' )).trim().slice(0,60);if(txt){await entries.nth(j).evaluate(el=>el.click()).catch(()=>{});await page.waitForTimeout(900);out.states[name+'-pick-'+(j+1)]={clicked:txt,text:(await page.locator('body').innerText()).slice(-2500)};}}
  }catch(e){out.errors.push('tab '+label+' '+e.message);}
 }
}catch(e){out.errors.push('fatal '+e.stack);}
out.stateNames=Object.keys(out.states).filter(k=>!k.endsWith('Html'));
fs.writeFileSync('work/dynamic-capture/v1011-nav.json',JSON.stringify(out,null,2));
console.log(JSON.stringify({states:out.stateNames,errors:out.errors,ranksButtons:(out.states.ranks?.buttons||[]).filter(b=>/rank|stats|leader|guild|group/i.test(b.id+' '+b.text+' '+(b.phx||''))).slice(0,40),skillTabs:out.states.skillTabs}));
await browser.close();
