#!/usr/bin/env node
import fs from 'node:fs';
import { load } from 'cheerio';
const norm=s=>(s||'').replace(/\u00a0/g,' ').replace(/\s+/g,' ').trim();
for(const d of ['work/translation-tasks','work/translations','work/reviews']) fs.mkdirSync(d,{recursive:true});
const items=JSON.parse(fs.readFileSync('extract/data/items.json','utf8'));
const quests=JSON.parse(fs.readFileSync('extract/data/quests.json','utf8'));
const logs=JSON.parse(fs.readFileSync('extract/data/changelog.json','utf8'));
const common={goal:'Simplified Chinese (zh-CN) localization for Weirholt, a browser MMORPG.',style:'Natural, literary yet concise game Chinese. Faithful to meaning; no omissions, no summaries. Consistent terminology per docs/glossary.md and existing locales/zh-CN.json.',output:'Write only valid UTF-8 JSON to the assigned output file. Do not edit any shared project files.'};
function write(name,data){fs.writeFileSync('work/translation-tasks/'+name+'.input.json',JSON.stringify(data,null,2)+'\n');console.log(name,data.items?.length??data.quests?.length??data.entries?.length??0);}
const itemChunks=[['items-a',0,241],['items-b',241,482],['items-c',482,723]];
for(const [name,start,end] of itemChunks){
  const slice=items.slice(start,end).map(x=>({slug:x.slug,name:x.name,subtitle:x.subtitle,description:x.description||'',stats:x.stats||{},sources:(x.sources||[]).map(s=>s.text)}));
  write(name,{task:name,...common,instructions:['For every input item, translate name, subtitle and description into Simplified Chinese.','Keep numbers, percentages, signs and stat values exact; preserve game terms from docs/glossary.md.','subtitle format example: "Sword · weapon · level 3 · two-handed" -> "剑 · 武器 · 3 级 · 双手". Keep middle-dot separators.','If description is empty, output empty string.','Do not translate the slug.','Output JSON shape: {"items":{"<slug>":{"name":"...","subtitle":"...","description":"..."}}}','Return only the JSON file content written to your assigned path; reply with a short summary and any uncertain terms.'],items:slice});
}
const questChunks=[['quests-a',0,75],['quests-b',75,149]];
for(const [name,start,end] of questChunks){
  const slice=quests.slice(start,end).map(x=>({slug:x.slug,name:x.name,giver:x.giver,place:x.place,level:x.level,description:x.description,asks:x.asks,rewards:x.rewards}));
  write(name,{task:name,...common,instructions:['Translate each quest name and description into natural Simplified Chinese.','Translate giver names and place strings into Chinese consistently; use standard transliterations for personal names and semantic names already listed in docs/glossary.md for places/factions. For place use format like "幽溪镇：玛塔杂货铺" (keep the colon).','Translate each asks item into Chinese, e.g. "Bring Raw Meat ×6" -> "带来生肉 ×6"; keep × and numbers. Use common verbs Bring=带来, Slay=击杀, Talk to=与…交谈, Collect=收集.','Translate each rewards item: numeric XP -> "60 经验" (or "60 点经验"), gold -> "15 金币"; item names -> Chinese item names. Keep numbers exact.','Keep every array length and entry order unchanged.','Output JSON shape: {"quests":{"<slug>":{"name":"...","description":"...","giver":"...","place":"...","asks":["..."],"rewards":["..."]}},"names":{"<English proper name>":"<Chinese>"}}','Put every personal/place name you translated into the top-level names map (only unique new names) so the integrator can enforce consistency.','Do not translate the slug. Return only the JSON file content written to your assigned path; reply with a short summary and any uncertain proper names.'],quests:slice});
}
const logChunks=[['changelog-a',0,46],['changelog-b',46,92],['changelog-c',92,138]];
for(const [name,start,end] of logChunks){
  const slice=logs.slice(start,end).map(x=>{
    const $=load('<div id="r">'+(x.html||'')+'</div>'); const blocks=[];
    $('#r').children().each((i,e)=>{ const $e=$(e); if(e.tagName==='ul') blocks.push({type:'ul',items:$e.children('li').map((j,li)=>norm($(li).text())).get()}); else blocks.push({type:'p',text:norm($e.text())}); });
    return {index:x.index,date:x.date,category:x.category,title:x.title,blocks};
  });
  write(name,{task:name,...common,instructions:['Translate every changelog entry title and every block into fluent Simplified Chinese, preserving the full meaning and exact numbers, levels, item/skill names and commands.','Keep the blocks array length, order and types unchanged. For type "p" return {"type":"p","text":"<Chinese>"}; for type "ul" return {"type":"ul","items":["...",...]} with the same number and order of list items.','Use docs/glossary.md terms for classes, stats, locations and UI features. Keep literal commands such as /help, /look, /n, /cast fireball, /g unchanged inside the Chinese sentence.','Do not translate dates or index.','Output JSON shape: {"entries":{"<index>":{"title":"...","blocks":[{"type":"p","text":"..."},{"type":"ul","items":["..."]}]}}}','Do not omit, merge or summarize any entries/blocks/list items.','Return only the JSON file content written to your assigned path; reply with a short summary and any uncertain terms.'],entries:slice});
}
