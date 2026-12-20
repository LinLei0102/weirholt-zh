#!/usr/bin/env node
import { chromium } from 'playwright-core';
import fs from 'node:fs';
const accountPath='private/account.json';
if(!fs.existsSync(accountPath)) throw new Error('private/account.json not found; this local research account is required to refresh the authenticated session');
const account=JSON.parse(fs.readFileSync(accountPath,'utf8'));
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--no-sandbox','--disable-gpu']});
const context=await browser.newContext({viewport:{width:1440,height:1000}});
const page=await context.newPage();
try{
  await page.goto('https://weirholt.com/users/log-in',{waitUntil:'domcontentloaded',timeout:45000});
  await page.waitForSelector('[data-phx-main].phx-connected',{timeout:20000});
  await page.fill('#login_form_username',account.username);
  await page.fill('#user_password',account.password);
  await page.waitForTimeout(400); await page.click('#login-button'); await page.waitForTimeout(3000);
  if(page.url().includes('/users/log-in')) throw new Error('login did not complete: '+await page.locator('body').innerText().then(t=>t.slice(-500)));
  await context.storageState({path:'private/session.json'});
  console.log(JSON.stringify({ok:true,username:account.username,url:page.url()}));
}finally{await browser.close();}
