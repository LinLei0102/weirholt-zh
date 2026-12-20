import { chromium } from 'playwright-core';
import fs from 'node:fs';
const edge='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const statePath=process.argv[2]||'work/dynamic-capture/v1016-reach-frontier.json';
const max=Number(process.argv[3]||190);
const maxMs=Number(process.argv[4]||260000);
const seed0=Number(process.argv[5]||1016);
const out={startedAt:new Date().toISOString(),seed:seed0,steps:0,nodes:{},edges:{},scenes:{},trace:[],errors:[]};
const browser=await chromium.launch({executablePath:edge,headless:true,args:['--no-sandbox','--disable-gpu']});
const ctx=await browser.newContext({storageState:'private/session.json',viewport:{width:1280,height:900}});
const page=await ctx.newPage();
page.on('pageerror',e=>out.errors.push(e.message));
let seed=seed0;
const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
async function sample(){
  return await page.evaluate(()=>{
    const clean=s=>(s||'').replace(/\u00a0/g,' ').replace(/\s+/g,' ').trim();
    const ex=document.querySelector('#scene-exits');
    let exits=[];
    if(ex){for(const b of ex.querySelectorAll('button')){const title=b.getAttribute('title')||'';if(title.startsWith('Move '))exits.push({title,text:clean(b.innerText)});}}
    const body=document.body.innerText;
    return {scene:clean(document.querySelector('#scene-name')?.innerText),desc:clean(document.querySelector('#scene-description')?.innerText),zone:clean(document.querySelector('#zone-name')?.innerText),coords:clean(document.querySelector('#coordinates')?.innerText),exits,dead:/You are dead|You have been slain|Returning in \d+|Darkness takes you/.test(body)};
  });
}
const same=(a,b)=>a.scene===b.scene&&a.coords===b.coords&&a.zone===b.zone;
const coordKey=m=>m.zone.trim()+'|'+m.coords;
const delta={north:[0,-1],south:[0,1],east:[1,0],west:[-1,0]};
const prio={south:0,west:1,north:2,east:3};
const opposite={north:'south',south:'north',east:'west',west:'east'};
function rec(m){
  const z=m.zone.trim();
  if(!m.scene||!m.desc||m.dead)return null;
  const k=z+'|'+m.coords+'|'+m.scene;
  if(!out.nodes[k])out.nodes[k]={scene:m.scene,desc:m.desc,zone:z,coords:m.coords,seen:0};
  out.nodes[k].seen++;
  const sc=out.scenes[m.scene]||{descs:{},zones:[]};
  sc.descs[m.desc]=(sc.descs[m.desc]||0)+1;
  if(!sc.zones.includes(z))sc.zones.push(z);
  out.scenes[m.scene]=sc;
  return k;
}
let m=null,k=null,t0=Date.now();
try{
  await page.goto('https://weirholt.com/play/634',{waitUntil:'domcontentloaded',timeout:60000});
  await page.waitForSelector('[data-phx-main].phx-connected',{timeout:30000}).catch(()=>{});
  await page.waitForTimeout(2600);
  m=await sample();k=rec(m);
  const visitCount={};
  const bump=()=>{const c=coordKey(m);visitCount[c]=(visitCount[c]||0)+1;};
  bump();let lastDir='';let stuck=[];
  console.log('START',JSON.stringify({k,scene:m.scene,zone:m.zone,coords:m.coords,exits:m.exits.map(x=>x.title),dead:m.dead}));
  for(let i=0;i<max&&Date.now()-t0<maxMs;i++){
    if(m.dead||!m.exits.length)break;
    let exits=m.exits;
    if(m.scene==='Edge of the Reach')exits=exits.filter(e=>e.title!=='Move east');
    if(m.zone==='Tamarack Reach'&&m.coords==='16, 15')exits=exits.filter(e=>e.title!=='Move south');
    if(!exits.length)break;
    const [cx,cy]=m.coords.split(',').map(s=>Number(s.trim()));
    const cand=exits.map(e=>{const d=e.title.slice(5);const [dx,dy]=delta[d]||[0,0];const key=m.zone.trim()+'|'+(cx+dx)+', '+(cy+dy);return {d,key,unseen:!visitCount[key],n:visitCount[key]||0};}).filter(c=>c.d in delta);
    let pool;
    const fresh=cand.filter(c=>c.unseen&&!stuck.includes(c.d));
    if(fresh.length){fresh.sort((a,b)=>prio[a.d]-prio[b.d]);pool=[fresh[0]];}
    else{let back=stuck.length?'':opposite[lastDir];let rp=cand.filter(c=>c.d!==back);if(!rp.length)rp=cand;rp.sort((a,b)=>a.n-b.n);pool=[rp[Math.floor(rand()*rp.length)]];}
    const pick=pool[0];stuck=[];let ok=false;
    for(let tries=0;tries<4&&!ok;tries++){
      const idx=exits.findIndex(e=>e.title==='Move '+pick.d);if(idx<0)break;
      try{await page.locator('#scene-exits button').nth(idx).evaluate(el=>el.click());}catch(e){out.errors.push('click '+e.message.slice(0,100));break;}
      for(let p=0;p<22;p++){await page.waitForTimeout(120);const n=await sample();if(!same(n,m)){m=n;ok=true;break;}}
      if(!ok)await page.waitForTimeout(280);
    }
    if(!ok){stuck.push(pick.d);out.errors.push('nomove '+m.scene+' '+m.coords+' '+pick.d);console.log('NOMOVE',m.scene,m.coords,pick.d);continue;}
    lastDir=pick.d;out.steps++;const before=k;k=rec(m);bump();
    if(k){if(k!==before){out.edges[before]=out.edges[before]||{};out.edges[before][pick.d]=k;}console.log('STEP',out.steps,pick.d,'at',JSON.stringify({scene:m.scene,zone:m.zone,coords:m.coords,dead:m.dead}));}
    out.trace.push({step:out.steps,via:pick.d,key:k,dead:m.dead});
    fs.writeFileSync(statePath,JSON.stringify(out,null,2));
    if(m.dead){console.log('DEAD at',m.scene,m.zone,m.coords);break;}
  }
}catch(e){out.errors.push('fatal '+e.message);console.log('FATAL',e.stack||e.message);}
finally{out.endedAt=new Date().toISOString();out.elapsedMs=Date.now()-t0;fs.writeFileSync(statePath,JSON.stringify(out,null,2));console.log('SUMMARY',JSON.stringify({steps:out.steps,uniqueScenes:Object.keys(out.scenes).length,scenes:Object.keys(out.scenes),errors:out.errors.slice(-6),dead:(out.trace.length?out.trace.slice(-1)[0].dead:false),end:m?m.scene:null,endCoords:m?m.coords:null}));await browser.close();}
