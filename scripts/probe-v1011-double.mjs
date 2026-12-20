import { chromium } from 'playwright-core';
import fs from 'node:fs';
const BASE='https://weirholt.com';
const edge='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const char=JSON.parse(fs.readFileSync('private/character.json','utf8'));
const cid=(char.url.match(/id=(\d+)/)||[])[1];
const browser=await chromium.launch({executablePath:edge,headless:true,args:['--no-sandbox','--disable-gpu']});
const ctx=await browser.newContext({storageState:'private/session.json',viewport:{width:1440,height:1000}});
const page=await ctx.newPage();
const out={capturedAt:new Date().toISOString(),errors:[],passive:{},candidates:[]};
page.on('pageerror',e=>out.errors.push('pageerror '+e.message));
async function fresh(){await page.goto(BASE+'/play/'+cid,{waitUntil:'domcontentloaded',timeout:60000});await page.waitForSelector('[data-phx-main].phx-connected',{timeout:30000}).catch(()=>{});await page.waitForTimeout(2300);}
async function clickEl(sel){const loc=page.locator(sel).first();if(!(await loc.count()))throw new Error('missing '+sel);await loc.evaluate(el=>el.click());}
try{
 await fresh();
 for(let i=0;i<5;i++){await clickEl('#level-up-button');await page.waitForTimeout(1700);if(await page.locator('#ability-tabs-passive').count())break;}
 await page.locator('#ability-tabs-passive').evaluate(el=>el.click());
 await page.waitForSelector('#catalog-double-attack',{timeout:10000});await page.waitForTimeout(1000);
 for(const id of ['double-attack','riposte','parry','battle-fervor']){
  const sel='#catalog-'+id;const loc=page.locator(sel).first();if(!(await loc.count())){out.errors.push('missing '+sel);continue;}
  await loc.scrollIntoViewIfNeeded().catch(()=>{});await loc.evaluate(el=>el.click());await page.waitForTimeout(1300);
  out.passive[id]=await page.evaluate(()=>({active:(document.querySelector('#ability-details-name')?.parentElement?.innerText||document.querySelector('#ability-details')?.innerText||'').slice(0,220),details:(document.querySelector('#ability-details')?.innerText||'').trim(),html:(document.querySelector('#ability-details')?.outerHTML||'').slice(0,5500)}));
 }
 out.statesLearned=await page.evaluate(()=>document.body.innerText.slice(-1400));
 for(const p of ['/guild','/guilds','/strongroom','/guild-strongroom','/wiki/guilds','/group']){try{const resp=await ctx.request.get(BASE+p,{timeout:20000});const body=await resp.text();out.candidates.push({path:p,status:resp.status(),len:body.length,strongroom:body.includes('strongroom'),title:(body.match(/<title>([^<]+)/)||[])[1]||''});}catch(e){out.candidates.push({path:p,error:e.message});}}
}catch(e){out.errors.push('fatal '+e.stack);}
fs.writeFileSync('work/dynamic-capture/v1011-double.json',JSON.stringify(out,null,2));
for(const [k,v] of Object.entries(out.passive)){console.log('###',k);console.log(v.details);}
console.log('CANDIDATES',JSON.stringify(out.candidates));console.log('ERRORS',JSON.stringify(out.errors));
await browser.close();
