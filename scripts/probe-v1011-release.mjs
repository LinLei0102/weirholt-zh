import { chromium } from 'playwright-core';
import fs from 'node:fs';
const BASE='https://weirholt.com';const edge='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const char=JSON.parse(fs.readFileSync('private/character.json','utf8'));const cid=(char.url.match(/id=(\d+)/)||[])[1];
const browser=await chromium.launch({executablePath:edge,headless:true,args:['--no-sandbox','--disable-gpu']});
const ctx=await browser.newContext({storageState:'private/session.json',viewport:{width:1440,height:1000}});await ctx.addInitScript({path:'userscript/weirholt-zh.user.js'});
const page=await ctx.newPage();const out={capturedAt:new Date().toISOString(),cid,states:{},errors:[]};
page.on('pageerror',e=>out.errors.push('pageerror '+e.message));page.on('console',m=>{if(m.type()==='error')out.errors.push('console '+m.text().slice(0,240));});
async function fresh(){for(let i=0;i<2;i++){try{await page.goto(BASE+'/play/'+cid,{waitUntil:'domcontentloaded',timeout:60000});break;}catch(e){if(i)throw e;}}await page.waitForSelector('[data-phx-main].phx-connected',{timeout:30000}).catch(()=>{});await page.waitForTimeout(2400);}
async function click(sel){const loc=page.locator(sel).first();if(!(await loc.count()))throw new Error('missing '+sel);await loc.evaluate(el=>el.click());await page.waitForTimeout(700);}
async function body(){return await page.locator('body').innerText();}
async function api(){return await page.evaluate(()=>({version:window.__WEIRHOLT_ZH__?.version,enabled:window.__WEIRHOLT_ZH__?.getEnabled?.()}));}
async function snapPanel(label){return await page.evaluate(()=>({text:document.body.innerText.slice(-4300),details:document.querySelector('#ability-details')?.innerText||null,name:document.querySelector('#ability-details-name')?.innerText||null,active:document.querySelector('#ability-catalog [aria-current="true"]')?.innerText||null,detailsStatus:document.querySelector('#ability-details-status')?.innerText||null,buttons:[...document.querySelectorAll('#ability-details button')].map(b=>({id:b.id,text:(b.innerText||'').trim(),title:b.getAttribute('title')||null})),attrs:[...document.querySelectorAll('#ability-catalog [title],#ability-catalog [aria-label],#ability-details [title],#ability-details [aria-label]')].slice(0,55).map(e=>({id:e.id,title:e.getAttribute('title'),aria:e.getAttribute('aria-label'),text:(e.innerText||'').trim().slice(0,100)}))}));}
try{
 await fresh();out.states.api=await api();
 for(const [name,poll] of [['guild',/你还没有加入公会|还没有加入公会|公会注册员|最伟大的公会|Greatest guilds/i],['group',/你不在队伍中|Target an adventurer|Invite/i]]){
  try{
   let ok=false;
   for(let attempt=0;attempt<5&&!ok;attempt++){await fresh();let ro=false;for(let q=0;q<4;q++){await click('#leaderboard-button');await page.waitForTimeout(1600);if(await page.locator('button[phx-click="stats_tab"]').count()){ro=true;break;}}if(!ro)continue;const sel='button[phx-click="stats_tab"][phx-value-tab="'+name+'"]';if(!(await page.locator(sel).count()))continue;await page.locator(sel).first().evaluate(el=>el.click());for(let w=0;w<22;w++){await page.waitForTimeout(400);const t=await body();if(poll.test(t)){ok=true;break;}}}
   out.states[name]=await page.evaluate(()=>({text:document.body.innerText.slice(-1700),tabs:[...document.querySelectorAll('button[phx-click="stats_tab"]')].map(b=>({value:b.getAttribute('phx-value-tab'),text:(b.innerText||'').trim()})),panel:[...document.querySelectorAll('button[phx-click="stats_tab"]')].map(b=>b.parentElement?.parentElement?.innerText||'').slice(-1)[0]||null}));out.states[name+'Found']=ok;
   await page.screenshot({path:'work/dynamic-capture/v1011-overlay-'+name+'.png'});
  }catch(e){out.errors.push(name+' '+e.message);}
 }
 await fresh();let co=false;for(let q=0;q<5;q++){await click('#level-up-button');await page.waitForTimeout(1700);if(await page.locator('#ability-tabs-passive').count()){co=true;break;}}out.states.charOpen=co;
 if(co){
  await click('#ability-tabs-passive');for(let w=0;w<20;w++){await page.waitForTimeout(350);if(await page.locator('#catalog-sword-mastery').count())break;}await page.waitForTimeout(500);
  out.states.passiveList=await snapPanel('passiveList');
   for(const [id,label] of [['sword-mastery','剑术精通'],['outrage','盛怒'],['parry','招架'],['battle-fervor','战斗狂热'],['double-attack','连击'],['riposte','反击'],['seasoned-fighter','老练战士']]){try{let got=false;for(let a=0;a<7&&!got;a++){const loc=page.locator('#catalog-'+id).first();await loc.scrollIntoViewIfNeeded().catch(()=>{});await loc.evaluate(el=>el.click());for(let w=0;w<12;w++){await page.waitForTimeout(300);const nm=await page.evaluate(()=>document.querySelector('#ability-details-name')?.innerText||'');if(nm.includes(label)){got=true;break;}}}out.states['pick-'+id]=await snapPanel(id);out.states['pick-'+id].clickedOk=got;if(!got)out.errors.push('pick mismatch '+id+' expected '+label);}catch(e){out.errors.push('pick '+id+' '+e.message);}}
  await page.screenshot({path:'work/dynamic-capture/v1011-overlay-passive.png'});
  await click('#ability-tabs-learned');for(let w=0;w<18;w++){await page.waitForTimeout(350);const t=await body();if(/top rank|Nothing selected|最高阶|未选择/i.test(t))break;}await page.waitForTimeout(500);out.states.learned=await snapPanel('learned');
  await click('#ability-tabs-all');for(let w=0;w<18;w++){await page.waitForTimeout(350);const t=await body();if(/Heroic Strike|Seasoned Fighter/i.test(t))break;}await page.waitForTimeout(500);out.states.all=await snapPanel('all');
 }
}catch(e){out.errors.push('fatal '+e.stack);}
out.stateNames=Object.keys(out.states);fs.writeFileSync('work/dynamic-capture/v1011-release-overlay.json',JSON.stringify(out,null,2));
console.log(JSON.stringify({states:out.stateNames,errors:out.errors,api:out.states.api,guildFound:out.states.guildFound,groupFound:out.states.groupFound,charOpen:out.states.charOpen}));
await browser.close();
