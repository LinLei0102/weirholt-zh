import { chromium } from 'playwright-core';
import fs from 'node:fs';
const char=JSON.parse(fs.readFileSync('private/character.json','utf8'));
const id=(char.url.match(/id=(\d+)/)||[])[1];
const edge='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const url='https://weirholt.com/play/'+id;
const norm=s=>(s||'').replace(/\s+/g,' ').trim();
const browser=await chromium.launch({executablePath:edge,headless:true,args:['--no-sandbox','--disable-gpu']});
const errors=[],checks=[];
function check(name,ok,detail){checks.push({name,ok:!!ok,detail:detail??null});}
try{
  const ctx=await browser.newContext({storageState:'private/session.json',viewport:{width:1440,height:1000}});
  await ctx.addInitScript({path:'userscript/weirholt-zh.user.js'});
  const page=await ctx.newPage();
  page.on('pageerror',e=>errors.push('overlay: '+e.message));
  await page.goto(url,{waitUntil:'domcontentloaded',timeout:60000});
  await page.waitForSelector('[data-phx-main].phx-connected',{timeout:30000});
  check('overlay API version is 1.0.24',await page.evaluate(()=>window.__WEIRHOLT_ZH__?.version)==='1.0.24');
  // Open the real Character Sheet and confirm the existing ability detail still translates
  await page.locator('#level-up-button').click({force:true});
  await page.waitForTimeout(1200);
  const realSheet=await page.evaluate(()=>{
    const norm=s=>(s||"").replace(/\s+/g," ").trim();
    const g=s=>document.querySelector(s);
    return {name:norm(g('#ability-details-name')?.textContent),cost:norm(g('#ability-details-cost')?.textContent),rankInfo:norm(g('#rank-info-bash')?.textContent)};
  });
  check('real character sheet ability detail localized',realSheet.name==='重击'&&realSheet.cost==='10 怒气 · 瞬发 · 10 秒冷却',realSheet);
  // Inject the exact screenshot structure (Staff Strike / Meditate / no mana · Instant · 6s cooldown)
  const injectedHtml=[
    "<div id='wh-v124-wrap' class='rounded border border-base-content/10 p-3'>",
    "<div class='flex flex-wrap items-center gap-x-2 gap-y-1'><h4 id='wh-v124-name' class='text-base font-semibold'>Staff Strike</h4><span id='wh-v124-rank' class='rounded px-1 font-mono text-[10px] bg-info/20 text-info'>Rank 2/5</span></div>",
    "<p id='wh-v124-cost' class='font-mono text-xs text-base-content/60'>no mana · Instant · 6s cooldown</p>",
    "<p id='wh-v124-desc' class='text-sm text-base-content/80'>A quick blow with your staff for 120% weapon damage.</p>",
    "<p id='wh-v124-rank-info' class='text-xs text-info/80'>Each rank: +10% power</p>",
    "<p id='wh-v124-status' class='text-xs font-medium text-base-content/60'>Learned</p>",
    "<div id='wh-v124-other' class='text-sm'>Meditate</div>",
    "</div>"
  ].join('');
  await page.evaluate((html)=>{const wrap=document.createElement('div');wrap.id='wh-v124-outer';wrap.innerHTML=html;document.body.appendChild(wrap);},injectedHtml);
  await page.waitForFunction(()=>document.querySelector('#wh-v124-name')?.textContent.includes('法杖打击'),{timeout:5000}).catch(()=>{});
  const snap=()=>page.evaluate(()=>{const norm=s=>(s||"").replace(/\s+/g," ").trim();const g=id=>document.querySelector('#'+id);return {
    name:norm(g('wh-v124-name')?.textContent),nameClass:g('wh-v124-name')?.className||null,
    cost:norm(g('wh-v124-cost')?.textContent),costClass:g('wh-v124-cost')?.className||null,
    desc:norm(g('wh-v124-desc')?.textContent),rankInfo:norm(g('wh-v124-rank-info')?.textContent),
    status:norm(g('wh-v124-status')?.textContent),other:norm(g('wh-v124-other')?.textContent)
  };});
  const zh=await snap();
  check('injected staff-strike ability detail localized with classes preserved',zh.name==='法杖打击'&&zh.nameClass==='text-base font-semibold'&&zh.cost==='无法力 · 瞬发 · 6 秒冷却'&&zh.costClass==='font-mono text-xs text-base-content/60'&&zh.desc==='用法杖快速一击，造成 120% 武器伤害。'&&zh.other==='冥想',zh);
  await page.screenshot({path:'work/dynamic-capture/v1024-overlay-zh.png',fullPage:false});
  await page.evaluate(()=>window.__WEIRHOLT_ZH__.setEnabled(false));await page.waitForTimeout(700);
  const restored=await snap();
  check('toggle off restores English ability detail',restored.name==='Staff Strike'&&restored.cost==='no mana · Instant · 6s cooldown'&&restored.desc==='A quick blow with your staff for 120% weapon damage.'&&restored.other==='Meditate',restored);
  await page.evaluate(()=>window.__WEIRHOLT_ZH__.setEnabled(true));await page.waitForTimeout(700);
  const relocalized=await snap();
  check('toggle on re-applies Chinese ability detail',relocalized.name==='法杖打击'&&relocalized.cost==='无法力 · 瞬发 · 6 秒冷却'&&relocalized.desc==='用法杖快速一击，造成 120% 武器伤害。'&&relocalized.other==='冥想',relocalized);
  await ctx.close();
}finally{await browser.close();}
const report={generatedAt:new Date().toISOString(),ok:checks.every(c=>c.ok)&&errors.length===0,checks,errors};
fs.writeFileSync('work/dynamic-capture/v1024-release-overlay.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report,null,2));
if(!report.ok)process.exitCode=2;
