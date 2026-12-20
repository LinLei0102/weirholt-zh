import { chromium } from 'playwright-core';
const edge='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser=await chromium.launch({executablePath:edge,headless:true,args:['--no-sandbox','--disable-gpu']});
const page=await browser.newPage({viewport:{width:1440,height:1000}});
await page.goto('https://weirholt.com/users/register',{waitUntil:'domcontentloaded',timeout:45000});
await page.waitForSelector('[data-phx-main].phx-connected',{timeout:20000});
await page.waitForTimeout(500);
async function snap(label){await page.waitForTimeout(900);const data=await page.evaluate(()=>({text:document.body.innerText.split('Sign up').pop().slice(0,1200),errors:[...document.querySelectorAll('.text-error,.text-red-500,.text-red-600,.text-red-400,[role=alert],.label-text-alt')].map(x=>({tag:x.tagName,cls:x.className,text:x.innerText.trim()})).filter(x=>x.text)}));console.log(JSON.stringify({label,...data},null,2));}
async function fillSeq(vals){for(const [sel,val] of vals){await page.fill(sel,'');if(val)await page.fill(sel,val);await page.locator(sel).blur();await page.waitForTimeout(700);}}
await fillSeq([['#user_username','876990765@qq.com']]); await snap('username-invalid');
await fillSeq([['#user_username','ab']]); await snap('username-short');
await fillSeq([['#user_username','a'.repeat(40)] ]); await snap('username-long');
await fillSeq([['#user_username','validname123'],['#user_password','1234']]); await snap('password-short');
await fillSeq([['#user_password','12345678'],['#user_password_confirmation','12345679']]); await snap('password-mismatch');
await fillSeq([['#user_password_confirmation','']]); await snap('confirmation-blank');
await fillSeq([['#user_username','']]); await snap('username-blank');
await browser.close();
