import { chromium } from 'playwright-core';
import fs from 'node:fs';
const dir='work/dynamic-capture';const vals=new Set();
function walk(o){if(typeof o==='string')return;if(!o||typeof o!=='object')return;for(const [k,v] of Object.entries(o)){if(['text','title','aria','placeholder','alt'].includes(k)&&typeof v==='string')vals.add(v.replace(/\s+/g,' ').trim());else if(typeof v==='object')walk(v);}}
for(const f of fs.readdirSync(dir)){if(!f.endsWith('.json'))continue;try{walk(JSON.parse(fs.readFileSync(dir+'/'+f,'utf8')));}catch(e){}}
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--no-sandbox','--disable-gpu']});const ctx=await browser.newContext();await ctx.addInitScript({path:'userscript/weirholt-zh.user.js'});const page=await ctx.newPage();await page.goto('https://weirholt.com/users/log-in',{waitUntil:'domcontentloaded',timeout:60000});await page.waitForTimeout(800);
const arr=[...vals].filter(s=>s&&s.length<=200&&/[A-Za-z]/.test(s));const out=await page.evaluate((arr)=>Object.fromEntries(arr.map(s=>[s,window.__WEIRHOLT_ZH__.translateCore(s)])),arr);
const bad=[];for(const [src,dst] of Object.entries(out)){const res=dst===null?src:dst;if(/[A-Za-z]/.test(res))bad.push([src,res]);}bad.sort((a,b)=>a[0].length-b[0].length);
fs.writeFileSync('work/dynamic-capture/captured-residual.json',JSON.stringify({checked:arr.length,leftover:bad},null,2)+'\n');console.log(JSON.stringify({checked:arr.length,leftoverCount:bad.length,leftover:bad.slice(0,220)},null,2));await browser.close();