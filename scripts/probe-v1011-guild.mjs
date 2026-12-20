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
try{
 await fresh();let opened=false;for(let i=0;i<4;i++){await clickEl('#leaderboard-button');await page.waitForTimeout(1500);if(await page.locator('button[phx-click="stats_tab"]').count()){opened=true;break;}}out.states.ranksOpen={opened};
 for(const [name,expect] of [['guild',/not in a guild|aren't in a guild|guild registrar|strongroom|found a guild|Found a guild/i],['group',/not in a group|aren't in a group|invite/i]]){
  try{
   const sel='button[phx-click="stats_tab"][phx-value-tab="'+name+'"]';
   let ok=false;
   for(let attempt=0;attempt<5&&!ok;attempt++){
    if(attempt){await fresh();let ro=false;for(let q=0;q<4;q++){await clickEl('#leaderboard-button');await page.waitForTimeout(1800);if(await page.locator(sel).count()){ro=true;break;}}if(!ro)continue;}
    if(!(await page.locator(sel).count()))continue;
    await page.locator(sel).first().evaluate(el=>el.click());
    for(let w=0;w<24;w++){await page.waitForTimeout(400);const t=await page.locator('body').innerText();if(expect.test(t)){ok=true;break;}}
   }
   if(!ok)out.errors.push('no expected wording '+name);
   out.states[name]=await page.evaluate(()=>{const visible=[...document.querySelectorAll('button')].filter(b=>b.offsetParent!==null);const target=visible.find(b=>b.innerText.trim()==='Close'||b.id==='leaderboard-close');let root=target?target.parentElement:document.body;for(let i=0;i<7&&root.parentElement;i++){if(root.innerText&&root.innerText.includes('Leaderboards'))break;root=root.parentElement;}const attrs=[];for(const el of root.querySelectorAll('[title],[aria-label]')){if(el.offsetParent===null)continue;attrs.push({tag:el.tagName,id:el.id,title:el.getAttribute('title'),aria:el.getAttribute('aria-label'),text:(el.innerText||'').trim().slice(0,180)});}return {text:document.body.innerText.slice(-5000),html:root.outerHTML,rootId:root.id,rootClass:root.className,attrs:attrs.filter(x=>/(guild|group|leaderboard|stats)/i.test(JSON.stringify(x))).slice(0,60)};});
  }catch(e){out.errors.push(name+' '+e.message);}
 }
}catch(e){out.errors.push('fatal '+e.stack);}
out.stateNames=Object.keys(out.states);
fs.writeFileSync('work/dynamic-capture/v1011-guild.json',JSON.stringify(out,null,2));
console.log(JSON.stringify({states:out.stateNames,errors:out.errors,guildText:out.states.guild?.text?.slice(-3000),groupText:out.states.group?.text?.slice(-1600)}));
await browser.close();