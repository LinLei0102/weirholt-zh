#!/usr/bin/env node
import { chromium } from 'playwright-core';
import fs from 'node:fs';
const BASE='https://weirholt.com'; const US='userscript/weirholt-zh.user.js';
const edge='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const char=JSON.parse(fs.readFileSync('private/character.json','utf8')); const cid=(char.url.match(/id=(\d+)/)||[])[1];
const browser=await chromium.launch({executablePath:edge,headless:true,args:['--no-sandbox','--disable-gpu']});
const ctx=await browser.newContext({storageState:'private/session.json',viewport:{width:1440,height:1000}});
await ctx.addInitScript({path:US});
const page=await ctx.newPage(); const errors=[]; page.on('pageerror',e=>errors.push(e.message));
async function fresh(path='/play/'+cid){ await page.goto(BASE+path,{waitUntil:'domcontentloaded',timeout:60000}); await page.waitForSelector('[data-phx-main].phx-connected',{timeout:30000}).catch(()=>{}); await page.waitForTimeout(2200); }
async function click(sel){ const loc=page.locator(sel).first(); if(!(await loc.count())) throw new Error('missing '+sel); await loc.evaluate(el=>el.click()); await page.waitForTimeout(1000); }
async function tab(text,needle){ for(let i=0;i<3;i++){ const loc=page.locator('button[phx-click="stats_tab"]').filter({hasText:text}).first(); if(!(await loc.count())) throw new Error('missing tab '+text); await loc.evaluate(el=>el.click()); try{ await page.waitForFunction((n)=>document.body.innerText.includes(n),needle,{timeout:3000}); return; }catch(e){ await page.waitForTimeout(700); } } throw new Error('tab panel did not open: '+text); }
const cases=[
 ['ranks','#leaderboard-button',['资历最深的冒险者','排行榜','等级','财富','采集','制作','卡牌','公会']],
 ['meter','#meter-button',['伤害统计','战斗','总体','还没有人造成伤害。']],
 ['teleport','#teleport-button',['传送至','幽溪镇','苍柳渡','后解锁','或输入：teleport <城镇名>']],
 ['inventory','#inventory-button',['背包 · Wayfareradte','装备','工具','材料','已装备','主手','副手','头部','胸部','手部','腿部','脚部','戒指','已装备','使用']],
 ['character','#level-up-button',['角色面板','属性','熟练度','采集熟练度','制作熟练度','技能与法术','重击','英勇打击','战吼','肾上腺素激增','顺劈斩','狂怒再生','洗点','加成明细','洗点会免费返还所有已投入点数。']],
 ['quests','#quests-button',['任务 · ','进行中','全部任务','击杀会在完成时计入']],
 ['rotation','#rotation-button',['技能循环','添加规则','尚未设置规则','对目标施放的效果会刷新','取消','保存']],
 ['keys','#keybindings-button',['按键绑定','移动','主按键','备用按键','选择目标','战斗','动作栏','界面','全部重置']],
 ['display','#display-button',['显示','聊天','在独立窗口中显示聊天','在日志中显示','房间描述','出口','服务器消息']],
 ['cards','#cards-button',['卡牌图鉴','区域','全部区域','霜落谷','落叶松原','自动采集','狩猎']],
 ['storage','#storage-button',['仓库','账号','全部存入','搜索仓库','排序方式']],
 ['hunt','#hunt-button',['狩猎','开始狩猎','选择你已击杀足够数量的生物']],
 ['autogather','#autogather-button',['自动采集','开始自动采集','选择你已拥有卡牌的采集点']]
];
const report={generatedAt:new Date().toISOString(),cases:[],errors:[]};
for(const [name,sel,expected] of cases){
 try{
  await fresh(); let data=null;
  for(let attempt=0;attempt<5;attempt++){
   await click(sel);
   try{await page.waitForFunction((n)=>document.body.innerText.includes(n),expected[0],{timeout:7000});}catch(e){}
   data=await page.evaluate(()=>({text:document.body.innerText,stats:window.__WEIRHOLT_ZH__?.getStats(),lang:document.documentElement.lang}));
   if(data.text.includes(expected[0]))break;
   await page.waitForTimeout(1200);
  }
  const missing=expected.filter(x=>!data.text.includes(x));
  report.cases.push({name,ok:missing.length===0&&data.lang==='zh-CN',missing,stats:data.stats,lang:data.lang,textTail:data.text.slice(-500)});
 }
 catch(e){report.cases.push({name,ok:false,error:e.message});}
}
// Side panel tabs
try{await fresh();await tab('公会','你还没有加入公会');let text=await page.locator('body').innerText();const missing=['你还没有加入公会','最伟大的公会','1,000 金币'].filter(x=>!text.includes(x));report.cases.push({name:'stats-guild',ok:missing.length===0,missing,textTail:text.slice(300,800)});}catch(e){report.cases.push({name:'stats-guild',ok:false,error:e.message});}
try{await fresh();await tab('效果','当前没有生效中的效果。');let text=await page.locator('body').innerText();report.cases.push({name:'stats-effects',ok:text.includes('当前没有生效中的效果。'),textTail:text.slice(200,500)});}catch(e){report.cases.push({name:'stats-effects',ok:false,error:e.message});}
// Ability info title attribute
try{await fresh();const title=await page.locator('#ability-info-bash').getAttribute('title');report.cases.push({name:'bash-tooltip',ok:title==='关于重击',title});}catch(e){report.cases.push({name:'bash-tooltip',ok:false,error:e.message});}
// New character wizard class descriptions
try{await fresh('/characters?new');const text=await page.locator('body').innerText();const missing=['手持双手剑的近战狂人','驱使火焰与冰霜的奥术学者','守护腐朽与新生缓慢轮回的人','召唤灵体代己作战的灵媒','立誓守护在盾后的保护者','新建角色','下一步'].filter(x=>!text.includes(x));report.cases.push({name:'characters-new',ok:missing.length===0,missing,textStart:text.slice(0,800)});}catch(e){report.cases.push({name:'characters-new',ok:false,error:e.message});}
report.errors=errors; const failed=report.cases.filter(c=>!c.ok); report.ok=failed.length===0&&errors.length===0; report.summary={cases:report.cases.length,failed:failed.length,errors:errors.length};
fs.writeFileSync('extract/game-panel-test-report.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({ok:report.ok,summary:report.summary,failed,errors},null,2));
await browser.close(); if(!report.ok)process.exitCode=2;
