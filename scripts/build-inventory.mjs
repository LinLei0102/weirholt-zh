#!/usr/bin/env node
import fs from 'node:fs';
import { load } from 'cheerio';
const norm=s=>(s||'').replace(/\u00a0/g,' ').replace(/\s+/g,' ').trim();
const pub=JSON.parse(fs.readFileSync('extract/data/ui-strings-public.json','utf8'));
const raw=JSON.parse(fs.readFileSync('extract/data/game-strings-raw.json','utf8'));
const map=new Map(); const attrs=new Map();
function add(en,source,attr=null){en=norm(en);if(!en||en.length<2||!/[A-Za-z]/.test(en))return;const bucket=attr?attrs:map;if(!bucket.has(en))bucket.set(en,{en,count:0,sources:[]});const r=bucket.get(en);r.count++;if(!r.sources.includes(source))r.sources.push(source);}
for(const s of pub.strings||[]) { if((s.sources||[]).every(x=>x.startsWith('item-detail:'))) continue; for(const src of s.sources||['public']) add(s.en,src); }
if(fs.existsSync('site/raw/details')) for(const file of fs.readdirSync('site/raw/details').filter(x=>x.endsWith('.html'))) { const $=load(fs.readFileSync('site/raw/details/'+file,'utf8')); $('script,style,noscript,template').remove(); const root=$('#item-detail'); if(!root.length) continue; root.find('*').addBack().contents().each((i,e)=>{ if(e.type==='text') add(e.data,'item-detail'); }); root.find('[placeholder],[aria-label],[title],[alt]').each((i,e)=>{const a=$(e);for(const k of ['placeholder','aria-label','title','alt']) if(a.attr(k)) add(a.attr(k),'item-detail',k);}); }
for(const a of pub.attributes||[]) for(const src of a.sources||['public']) add(a.en,src,a._attr||null);
for(const [state,info] of Object.entries(raw.states||{})){for(const s of info.strings||[]) add(s,state);for(const a of info.attrs||[])add(a.value,state,a.attr);}
const strings=[...map.values()].sort((a,b)=>a.en.localeCompare(b.en));
const attributes=[...attrs.values()].sort((a,b)=>a.en.localeCompare(b.en));
let existing={}; try{existing=JSON.parse(fs.readFileSync('locales/zh-CN.json','utf8'));}catch{}
const trans=existing.translations||{};
const covered=strings.filter(s=>Object.hasOwn(trans,s.en));
const result={generatedAt:new Date().toISOString(),note:'Merged normalized leaf DOM strings and translatable attributes from public pages, 723 item detail fragments, and 25 authenticated live-game states.',stats:{public:pub.strings?.length||0,gameStates:Object.keys(raw.states||{}).length,uniqueStrings:strings.length,uniqueAttributes:attributes.length,translatedExisting:covered.length,pending:strings.length-covered.length},strings,attributes};
fs.writeFileSync('extract/data/ui-strings-all.json',JSON.stringify(result,null,2)+'\n');
const review=['Generated: '+result.generatedAt,'Strings: '+strings.length+' | Attributes: '+attributes.length+' | Translated: '+covered.length+' | Pending: '+strings.length-covered.length,'', '=== STRINGS NOT YET TRANSLATED ==='];for(const s of strings) if(!Object.hasOwn(trans,s.en)) review.push(s.en+'\t['+s.sources.join(', ')+']');
review.push('','=== ATTRIBUTES ===');for(const a of attributes) review.push(a.en+'\t['+a.sources.join(', ')+']');
fs.writeFileSync('extract/data/ui-strings-review.txt',review.join('\n')+'\n');
console.log(JSON.stringify({stats:result.stats,attributeCount:attributes.length,shortSample:strings.filter(s=>s.en.length<=24).slice(0,40).map(s=>({en:s.en,src:s.sources.slice(0,3)}))},null,2));
