import { chromium } from 'playwright-core';
import fs from 'node:fs';
const account=JSON.parse(fs.readFileSync('private/account.json','utf8'));
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--no-sandbox','--disable-gpu']});
const page=await browser.newPage({viewport:{width:1440,height:1000}});
await page.goto('https://weirholt.com/users/register',{waitUntil:'domcontentloaded',timeout:45000});await page.waitForSelector('[data-phx-main].phx-connected',{timeout:20000});await page.waitForTimeout(500);
await page.fill('#user_username',account.username);await page.fill('#user_password','ValidPass123');await page.fill('#user_password_confirmation','ValidPass123');await page.waitForTimeout(500);await page.click('#register-button');await page.waitForTimeout(2500);
console.log(JSON.stringify({url:page.url(),text:(await page.locator('body').innerText()).slice(-1400)},null,2));await browser.close();