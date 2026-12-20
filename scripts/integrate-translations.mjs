#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
const norm=s=>(s||'').replace(/\u00a0/g,' ').replace(/\s+/g,' ').trim();
const readJson=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const exists=p=>fs.existsSync(p);
const PARTIAL=process.argv.includes('--partial');
const errors=[]; const conflicts=[]; const stats={};
const hasCJK=s=>/[\u3400-\u9fff]/.test(s||'');
function need(cond,msg){if(!cond)errors.push(msg);}
const locale=readJson('locales/zh-CN.json');
const items=readJson('extract/data/items.json');
const quests=readJson('extract/data/quests.json');
const logs=readJson('extract/data/changelog.json');
const translations={...locale.translations};
function addTranslation(key,value,domain,slug){
  key=norm(key); value=String(value??'').trim();
  if(!key||!value)return;
  if(Object.hasOwn(translations,key)&&translations[key]!==value){conflicts.push({key,existing:translations[key],incoming:value,domain,slug});return;}
  translations[key]=value;
}

// 1) Items
const itemOut={}; let itemFileCount=0;
for(const name of ['items-a','items-b','items-c']){
  const outPath='work/translations/'+name+'.json'; if(!exists(outPath)){if(!PARTIAL)errors.push('missing '+outPath);continue;} itemFileCount++;
  const data=readJson(outPath); const map=data.items||{};
  for(const [slug,v] of Object.entries(map)) itemOut[slug]=v;
}
let itemsTranslated=0;
for(const it of items){
  const t=itemOut[it.slug];
  if(!t){if(!PARTIAL)errors.push('item missing translation: '+it.slug);continue;}
  need(typeof t.name==='string'&&t.name.trim()&&hasCJK(t.name),'item name invalid/not Chinese: '+it.slug+' -> '+JSON.stringify(t.name));
  need(typeof t.subtitle==='string'&&t.subtitle.trim()&&hasCJK(t.subtitle),'item subtitle invalid/not Chinese: '+it.slug+' -> '+JSON.stringify(t.subtitle));
  if(it.description){need(typeof t.description==='string'&&t.description.trim()&&hasCJK(t.description),'item description invalid/not Chinese: '+it.slug);}
  addTranslation(it.name,t.name,'item.name',it.slug);
  addTranslation(it.subtitle,t.subtitle,'item.subtitle',it.slug);
  if(it.description)addTranslation(it.description,t.description,'item.description',it.slug);
  itemsTranslated++;
}
if(!PARTIAL)need(Object.keys(itemOut).length===items.length,'item output key count '+Object.keys(itemOut).length+' != '+items.length);
stats.items={files:itemFileCount,translated:itemsTranslated,total:items.length};

// 2) Quests
const questOut={}; const names={}; let questFileCount=0;
for(const name of ['quests-a1','quests-a2','quests-a3','quests-af1','quests-af2','quests-af3','quests-a','quests-afinal','quests-b']){
  const outPath='work/translations/'+name+'.json'; if(!exists(outPath)){if(!PARTIAL&&name==='quests-b')errors.push('missing '+outPath);continue;} questFileCount++;
  const data=readJson(outPath); for(const [slug,qv] of Object.entries(data.quests||{})){if(!Object.hasOwn(questOut,slug))questOut[slug]=qv;}
  for(const [en0,zh0] of Object.entries(data.names||{})){const en=norm(en0);const zh=String(zh0||'').trim();if(!en||!zh)continue;if(Object.hasOwn(names,en)&&names[en]!==zh)conflicts.push({key:en,existing:names[en],incoming:zh,domain:'quest.names',slug:''});else names[en]=zh;}
}
let questsTranslated=0, asksTranslated=0, rewardsTranslated=0;
for(const q of quests){
  const t=questOut[q.slug]; if(!t){if(!PARTIAL)errors.push('quest missing translation: '+q.slug);continue;}
  for(const field of ['name','description','giver','place']){need(typeof t[field]==='string'&&t[field].trim()&&hasCJK(t[field]),'quest '+field+' invalid/not Chinese: '+q.slug+' -> '+JSON.stringify(t[field]));}
  for(const field of ['asks','rewards']){
    need(Array.isArray(t[field])&&t[field].length===q[field].length,'quest '+field+' length mismatch: '+q.slug+' '+t[field]?.length+' != '+q[field].length);
    if(Array.isArray(t[field]))for(const v of t[field])need(typeof v==='string'&&v.trim()&&hasCJK(v),'quest '+field+' entry invalid/not Chinese: '+q.slug+' -> '+JSON.stringify(v));
  }
  addTranslation(q.name,t.name,'quest.name',q.slug); addTranslation(q.description,t.description,'quest.description',q.slug);
  addTranslation(q.giver,t.giver,'quest.giver',q.slug); addTranslation(q.place,t.place,'quest.place',q.slug); addTranslation('· '+q.place,'· '+t.place,'quest.place',q.slug);
  for(let i=0;i<q.asks.length;i++)if(t.asks?.[i]){addTranslation(q.asks[i],t.asks[i],'quest.asks',q.slug);asksTranslated++;}
  for(let i=0;i<q.rewards.length;i++)if(t.rewards?.[i]){addTranslation(q.rewards[i],t.rewards[i],'quest.rewards',q.slug);rewardsTranslated++;}
  questsTranslated++;
}
for(const [en,zh] of Object.entries(names))addTranslation(en,zh,'quest.names','');
ns: {
  const missingNames=[]; const allRaw=JSON.stringify(quests);
  for(const en of Object.keys(names)) if(!allRaw.includes(en)) missingNames.push(en);
  stats.quests={files:questFileCount,translated:questsTranslated,total:quests.length,asks:asksTranslated,rewards:rewardsTranslated,names:Object.keys(names).length,namesNotInQuestData:missingNames};
}
if(!PARTIAL)need(Object.keys(questOut).length===quests.length,'quest output key count '+Object.keys(questOut).length+' != '+quests.length);

// 3) Changelog pack
const logOut={}; let logFiles=0;
for(const name of ['changelog-a','changelog-b','changelog-c']){
  const outPath='work/translations/'+name+'.json'; if(!exists(outPath)){if(!PARTIAL)errors.push('missing '+outPath);continue;} logFiles++;
  const data=readJson(outPath);
  for(const [idx,v] of Object.entries(data.entries||{})){const n=Number(idx);if(logOut[n])conflicts.push({key:'changelog index '+idx,existing:'duplicate',incoming:name,domain:'changelog',slug:''});logOut[n]=v;}
}
const changelogPack=[]; let logTranslated=0;
for(const l of logs){
  const t=logOut[l.index]; if(!t){if(!PARTIAL)errors.push('changelog missing translation: '+l.index);continue;}
  need(typeof t.title==='string'&&t.title.trim()&&hasCJK(t.title),'changelog title invalid/not Chinese: '+l.index);
  const $=// source blocks reconstructed without cheerio here via stored input task
    null;
  const taskName=l.index<46?'changelog-a':l.index<92?'changelog-b':'changelog-c';
  const task=readJson('work/translation-tasks/'+taskName+'.input.json'); const src=task.entries.find(e=>e.index===l.index); const srcBlocks=src?.blocks||[];
  need(Array.isArray(t.blocks)&&t.blocks.length===srcBlocks.length,'changelog blocks length mismatch: '+l.index);
  if(Array.isArray(t.blocks))for(let i=0;i<srcBlocks.length;i++){
    const sb=srcBlocks[i], tb=t.blocks[i]; need(tb&&tb.type===sb.type,'changelog block type mismatch: '+l.index+' block '+i);
    if(sb.type==='ul'){need(Array.isArray(tb?.items)&&tb.items.length===sb.items.length,'changelog list length mismatch: '+l.index+' block '+i);if(Array.isArray(tb?.items))for(const s of tb.items)need(typeof s==='string'&&s.trim()&&hasCJK(s),'changelog li invalid/not Chinese: '+l.index+' block '+i);}
    else need(typeof tb?.text==='string'&&tb.text.trim()&&hasCJK(tb.text),'changelog paragraph invalid/not Chinese: '+l.index+' block '+i);
  }
  changelogPack.push({index:l.index,date:l.date,titleOriginal:l.title,title:t.title.trim(),blocks:t.blocks||[]}); logTranslated++;
}
stats.changelog={files:logFiles,translated:logTranslated,total:logs.length};

// 4) Card collection names, lore and bonus labels
let cardsTranslated=0, cardsKept=0;
if(!exists('work/translations/cards.json')){if(!PARTIAL)errors.push('missing work/translations/cards.json');}
else {
  const cd=readJson('work/translations/cards.json'); const ct=cd.translations||{}; const ck=cd.kept||[];
  const cin=readJson('work/translation-tasks/cards.input.json');
  for(const en of cin.strings||[]) need(Object.hasOwn(ct,en)||ck.includes(en),'card string not translated or kept: '+en);
  for(const [en,zh] of Object.entries(ct)){need(typeof zh==='string'&&zh.trim()&&hasCJK(zh),'card translation invalid/not Chinese: '+en+' -> '+JSON.stringify(zh));addTranslation(en,zh,'cards','');cardsTranslated++;}
  cardsKept=ck.length;
}
stats.cards={translated:cardsTranslated,kept:cardsKept};

if(errors.length&&!PARTIAL){
  fs.writeFileSync('work/reviews/integration-errors.json',JSON.stringify({generatedAt:new Date().toISOString(),errors,conflictCount:conflicts.length},null,2)+'\n');
  console.error(JSON.stringify({ok:false,errorCount:errors.length,errors:errors.slice(0,30),stats},null,2));
  process.exitCode=2;
}else{
  locale.translations=translations; locale.updatedAt='2026-12-18'; locale.status='content-merged';
  const oldLocaleRevision=undefined;
  fs.writeFileSync('locales/zh-CN.json',JSON.stringify(locale,null,2)+'\n');
  fs.writeFileSync('locales/changelog-zh.json',JSON.stringify(changelogPack,null,2)+'\n');
  fs.writeFileSync('locales/names-zh.json',JSON.stringify(names,null,2)+'\n');
  const report={generatedAt:new Date().toISOString(),ok:errors.length===0,stats,conflictCount:conflicts.length,conflicts,updatedLocaleEntries:Object.keys(translations).length};
  fs.writeFileSync('work/reviews/integration-report.json',JSON.stringify(report,null,2)+'\n');
  console.log(JSON.stringify({ok:true,stats,conflictCount:conflicts.length,conflictSample:conflicts.slice(0,20),updatedLocaleEntries:Object.keys(translations).length},null,2));
}
