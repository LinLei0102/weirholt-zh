import { chromium } from 'playwright-core';
import fs from 'node:fs';import path from 'node:path';
const BASE='https://weirholt.com';const edge='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const char=JSON.parse(fs.readFileSync('private/character.json','utf8'));const cid=(char.url.match(/id=(\d+)/)||[])[1];
const browser=await chromium.launch({executablePath:edge,headless:true,args:['--no-sandbox','--disable-gpu']});
const ctx=await browser.newContext({storageState:'private/session.json',viewport:{width:1440,height:1000}});const page=await ctx.newPage();
await page.goto(BASE+'/play/'+cid,{waitUntil:'domcontentloaded',timeout:60000});await page.waitForSelector('[data-phx-main].phx-connected',{timeout:30000}).catch(()=>{});await page.waitForTimeout(1600);
const refs=await page.evaluate(()=>({scripts:[...document.querySelectorAll('script[src]')].map(s=>s.src),styles:[...document.querySelectorAll('link[rel="stylesheet"]')].map(l=>l.href),resources:performance.getEntriesByType('resource').map(r=>r.name).filter(u=>/\.(js|css)(\?|$)/.test(u))}));
fs.mkdirSync('work/_assets-v1011',{recursive:true});const assets=[];
for(const [i,url] of [...new Set([...refs.scripts,...refs.styles,...refs.resources])].entries()){try{const resp=await ctx.request.get(url,{timeout:30000});if(!resp.ok()){assets.push({url,status:resp.status()});continue;}const body=await resp.body();const ext=/\.css(\?|$)/.test(url)?'css':'js';const name=String(i).padStart(2,'0')+'-'+path.basename(url.split('?')[0]).replace(/[^a-zA-Z0-9._-]/g,'_');if(!name.endsWith('.'+ext))name+='.'+ext;const file='work/_assets-v1011/'+name;fs.writeFileSync(file,body);assets.push({url,status:resp.status(),bytes:body.length,file});}catch(e){assets.push({url,error:e.message});}}
fs.writeFileSync('work/dynamic-capture/v1011-assets.json',JSON.stringify({capturedAt:new Date().toISOString(),refs,assets},null,2));
console.log(JSON.stringify({scripts:refs.scripts.length,styles:refs.styles.length,resources:refs.resources.length,assets},null,2).slice(0,9000));await browser.close();
