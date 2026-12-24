#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
const failures=[]; const checks=[];
function check(name,ok,detail){checks.push({name,ok:!!ok,detail:detail??null});if(!ok)failures.push(name);}
function walk(dir){let out=[];for(const e of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory())out=out.concat(walk(p));else out.push(p);}return out;}
function sumBytes(files){return files.reduce((n,p)=>n+fs.statSync(p).size,0);}
const manifest=JSON.parse(fs.readFileSync('extract/manifest.json','utf8'));
const items=JSON.parse(fs.readFileSync('extract/data/items.json','utf8'));
const recipes=JSON.parse(fs.readFileSync('extract/data/recipes.json','utf8'));
const quests=JSON.parse(fs.readFileSync('extract/data/quests.json','utf8'));
const changelog=JSON.parse(fs.readFileSync('extract/data/changelog.json','utf8'));
const inventory=JSON.parse(fs.readFileSync('extract/data/ui-strings-all.json','utf8'));
const locale=JSON.parse(fs.readFileSync('locales/zh-CN.json','utf8'));
const pack=JSON.parse(fs.readFileSync('locales/changelog-zh.json','utf8'));
const build=JSON.parse(fs.readFileSync('userscript/build-info.json','utf8'));
const us=fs.readFileSync('userscript/weirholt-zh.user.js');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
check('manifest has no extraction failures',manifest.failures.length===0,{failures:manifest.failures.length});
check('manifest counts match datasets',manifest.counts.pages===13&&manifest.counts.assets===5&&manifest.counts.itemSummaries===723&&manifest.counts.itemDetailPages===723&&manifest.counts.recipes===81&&manifest.counts.quests===149&&manifest.counts.changelogEntries===138,manifest.counts);
check('structured datasets lengths',items.length===723&&recipes.length===81&&quests.length===149&&changelog.length===138,{items:items.length,recipes:recipes.length,quests:quests.length,changelog:changelog.length});
check('all item details parsed',items.every(x=>x.detailPresent&&!x.error&&x.name&&x.rawPath&&x.detailHtmlPath),{missing:items.filter(x=>!x.detailPresent).map(x=>x.slug).slice(0,5)});
check('all manifest assets exist locally',manifest.assets.length===5&&manifest.assets.every(a=>fs.existsSync(a.localPath)&&fs.statSync(a.localPath).size===a.bytes),manifest.assets.map(a=>({path:a.localPath,bytes:a.bytes})));
check('all manifest pages exist locally',manifest.pages.every(p=>fs.existsSync(p.localPath)&&fs.statSync(p.localPath).size===p.bytes),manifest.pages.length);
for(const file of ['site/raw/details/bronze-sword.html','site/raw/items/bronze-sword.html.gz','site/raw/pages/wiki-items.html','site/raw/assets/js/app-818495310f94009ad8ac8df0756abe88.js','site/raw/assets/css/app-0da2253e99492c69af8f837748c153f7.css','site/raw/images/favicon-8a54dd45355c459e0bdf55f1a217444c.svg','site/raw/images/apple-touch-icon-4463b03dfe2fe19ea71e7d36574d726c.png']){check('file exists: '+file,fs.existsSync(file)&&fs.statSync(file).size>0);}
const detailsCount=fs.readdirSync('site/raw/details').filter(x=>x.endsWith('.html')).length;
const gzCount=fs.readdirSync('site/raw/items').filter(x=>x.endsWith('.html.gz')).length;
check('archive file counts are complete',detailsCount===723&&gzCount===723,{detailsCount,gzCount});
check('recipes cover 10 stations and 81 rows',new Set(recipes.map(r=>r.station)).size===10&&recipes.length===81,{stations:[...new Set(recipes.map(r=>r.station))]});
check('quests have structured asks and rewards',quests.every(q=>q.name&&q.giver&&q.place&&Array.isArray(q.asks)&&Array.isArray(q.rewards)),{missingAsks:quests.filter(q=>!q.asks.length).length});
check('changelog entries have category/date/title/body',changelog.every(x=>x.category&&x.date&&x.title&&x.text),{first:changelog[0]&&{category:changelog[0].category,date:changelog[0].date,title:changelog[0].title}});
check('origin HTML references one missing favicon only',Array.isArray(manifest.knownMissingOnOrigin)&&manifest.knownMissingOnOrigin.length===1&&manifest.knownMissingOnOrigin[0].status===404,manifest.knownMissingOnOrigin);
check('locale has complete dictionary/rules',Object.keys(locale.translations).length>=3900&&locale.patterns.length>=60&&locale.locale==='zh-CN',{entries:Object.keys(locale.translations).length,patterns:locale.patterns.length});
check('locale values are non-empty strings',Object.values(locale.translations).every(v=>typeof v==='string'&&v.trim().length>0));
for(const p of locale.patterns||[]){try{new RegExp(p.regex,'iu');}catch(e){check('valid regex: '+p.id,false,e.message);}}
check('all locale regexes compile',locale.patterns.every(p=>{try{new RegExp(p.regex,'iu');return true;}catch{return false;}}));
check('changelog pack has 138 localized entries',Array.isArray(pack)&&pack.length===138&&pack.every(x=>/[\u3400-\u9fff]/.test(x.title)&&Array.isArray(x.blocks)),{entries:pack.length});
// Recompute semantic coverage and enforce 100%
let coverage=null; try{execFileSync(process.execPath,['scripts/semantic-coverage.mjs'],{stdio:['ignore','ignore','pipe'],timeout:60000});coverage=JSON.parse(fs.readFileSync('extract/coverage-final.json','utf8'));}catch(e){check('semantic coverage script passes',false,String(e.message||e));}
if(coverage){check('semantic coverage is 100% of translatable units',coverage.ok&&coverage.overall.percent===100&&coverage.coverage.uncovered===0&&coverage.coverage.attributes.uncovered===0,coverage.overall);check('all content domains complete',coverage.domains.items.missing.length===0&&coverage.domains.quests.names===149&&coverage.domains.quests.descriptions===149&&coverage.domains.quests.asksCovered===coverage.domains.quests.asksTotal&&coverage.domains.quests.rewardsCovered===coverage.domains.quests.rewardsTotal&&coverage.domains.recipes.missing.length===0&&coverage.domains.changelog.missing.length===0&&coverage.domains.cards.missing.length===0&&coverage.domains.validationMessages.missing.length===0&&coverage.domains.gameLogMessages.missing.length===0,{items:coverage.domains.items,quests:coverage.domains.quests,recipes:coverage.domains.recipes,changelog:coverage.domains.changelog,cards:coverage.domains.cards,validationMessages:coverage.domains.validationMessages,gameLogMessages:coverage.domains.gameLogMessages});}
check('userscript build hash matches build-info',sha(us)===build.sha256&&us.length===build.bytes,{sha256:sha(us),bytes:us.length});
const ust=us.toString('utf8');
check('userscript metadata valid',/\/\/ @match\s+https:\/\/weirholt\.com\/\*/.test(ust)&&/\/\/ @run-at\s+document-start/.test(ust)&&/\/\/ @grant\s+GM_registerMenuCommand/.test(ust)&&/\/\/ @version\s+1\.0\.24/.test(ust)&&/\/\/ @updateURL\s+https:\/\/raw\.githubusercontent\.com\/LinLei0102\/weirholt-zh\/main\/userscript\/weirholt-zh\.user\.js/.test(ust)&&/\/\/ @downloadURL\s+https:\/\/raw\.githubusercontent\.com\/LinLei0102\/weirholt-zh\/main\/userscript\/weirholt-zh\.user\.js/.test(ust)&&/\/\/ @icon\s+https:\/\/weirholt\.com\//.test(ust));
check('locale entries match build',build.dictionaryEntries===Object.keys(locale.translations).length&&build.patternRules===locale.patterns.length&&build.changelogEntries===138,{build:{entries:build.dictionaryEntries,patterns:build.patternRules,changelogEntries:build.changelogEntries},locale:{entries:Object.keys(locale.translations).length,patterns:locale.patterns.length,changelogEntries:pack.length}});
const testReports={};
for(const [k,p] of Object.entries({userscript:'extract/userscript-test-report.json',gamePanels:'extract/game-panel-test-report.json',content:'extract/content-test-report.json',validation:'extract/validation-test-report.json'})){if(fs.existsSync(p)){const r=JSON.parse(fs.readFileSync(p,'utf8'));testReports[k]={ok:r.ok,summary:r.summary};}}
if(testReports.userscript)check('browser userscript test report is green',testReports.userscript.ok===true,testReports.userscript.summary);
if(testReports.gamePanels)check('live game panel test report is green',testReports.gamePanels.ok===true,testReports.gamePanels.summary);
if(testReports.content)check('content pages localization test report is green',testReports.content.ok===true,testReports.content.summary);
if(testReports.validation)check('validation message localization test report is green',testReports.validation.ok===true,testReports.validation.summary);
const rawFiles=walk('site'); const bytes={publicSiteBytes:sumBytes(rawFiles),publicSiteFiles:rawFiles.length};
const summary={source:manifest.source,generatedAt:new Date().toISOString(),counts:manifest.counts,archive:bytes,coverage:coverage?.coverage??null,contentDomains:coverage?.domains??null,overallCoverage:coverage?.overall??null,locale:{locale:locale.locale,version:locale.version,status:locale.status,entries:Object.keys(locale.translations).length,patterns:locale.patterns.length,changelogEntries:pack.length},userscript:{path:'userscript/weirholt-zh.user.js',version:build.version,bytes:build.bytes,sha256:build.sha256},testReports,checks,failures};
fs.writeFileSync('extract/final-summary.json',JSON.stringify(summary,null,2)+'\n');
console.log(JSON.stringify({ok:failures.length===0,summary:summary.archive,overallCoverage:summary.overallCoverage,coverage:{totalStrings:coverage?.coverage.totalStrings,engineCovered:coverage?.coverage.engineCovered,structuredChangelog:coverage?.coverage.structuredChangelog,intentionalKeeps:coverage?.coverage.intentionalKeeps,uncovered:coverage?.coverage.uncovered,attributes:coverage?.coverage.attributes},locale:summary.locale,userscript:summary.userscript,testReports:summary.testReports,checks:checks.length,failed:failures},null,2));
if(failures.length)process.exitCode=2;
