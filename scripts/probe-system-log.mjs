import { chromium } from 'playwright-core';
import fs from 'node:fs';
const char=JSON.parse(fs.readFileSync('private/character.json','utf8'));const id=(char.url.match(/id=(\d+)/)||[])[1];
const edge='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser=await chromium.launch({executablePath:edge,headless:true,args:['--no-sandbox','--disable-gpu']});
const ctx=await browser.newContext({storageState:'private/session.json',viewport:{width:1440,height:1000}});const page=await ctx.newPage();
const snapshots={};
async function load(){await page.goto('https://weirholt.com/play/'+id,{waitUntil:'domcontentloaded',timeout:60000});await page.waitForSelector('[data-phx-main].phx-connected',{timeout:30000});await page.waitForTimeout(2200);}
await load();
const before=(await page.locator('body').innerText()).split('\n');snapshots.before=before.slice(-120);
await load();
for(let i=0;i<4;i++){await page.locator('#level-up-button').evaluate(el=>el.click());await page.waitForTimeout(1200);if((await page.locator('body').innerText()).includes('Character Sheet'))break;}
const rankBtn=page.locator('#rank-up-bash');
if(await rankBtn.count()){
  await rankBtn.evaluate(el=>el.click());
  try{await page.waitForFunction(()=>/now rank|Rank up|rise|rises|increases/i.test(document.body.innerText),null,{timeout:4000});}catch{}
  await page.waitForTimeout(800);
}
const afterRank=(await page.locator('body').innerText()).split('\n');snapshots.afterRank=afterRank.slice(-160);
const raiseBtn=page.locator('#raise-strength');
if(await raiseBtn.count()&&!(await raiseBtn.isDisabled())){
  await raiseBtn.evaluate(el=>el.click());
  try{await page.waitForFunction(()=>/Strength (rise|rises|increase|increases)|now rank/i.test(document.body.innerText),null,{timeout:4000});}catch{}
  await page.waitForTimeout(1000);
}
const afterStat=(await page.locator('body').innerText());snapshots.afterStat=afterStat.slice(-3500);
console.log(JSON.stringify(snapshots,null,2));await page.screenshot({path:'screenshots/probe-system-log.png',fullPage:false});await browser.close();