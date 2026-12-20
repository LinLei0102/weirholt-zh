#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import { load } from 'cheerio';

const BASE='https://weirholt.com';
const UA='Weirholt-ZH-Localization/0.1 (+local archival and translation research)';
const OUT=path.resolve('site/raw'), DATA=path.resolve('extract/data'), TEXT=path.resolve('extract/text');
for(const d of [OUT,path.join(OUT,'items'),path.join(OUT,'details'),path.join(OUT,'pages'),DATA,TEXT]) fs.mkdirSync(d,{recursive:true});
const startedAt=new Date().toISOString();
const failures=[]; const knownMissing=[];
const norm=s=>(s??'').replace(/\u00a0/g,' ').replace(/\s+/g,' ').trim();
const sha256=b=>crypto.createHash('sha256').update(b).digest('hex');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const read=rel=>fs.readFileSync(path.resolve(rel));
const write=(rel,data)=>{const abs=path.resolve(rel);fs.mkdirSync(path.dirname(abs),{recursive:true});fs.writeFileSync(abs,data);return {path:rel.replaceAll('\\\\','/'),bytes:Buffer.isBuffer(data)?data.length:Buffer.byteLength(data),sha256:sha256(Buffer.isBuffer(data)?data:Buffer.from(data))};};
async function fetchBuf(url,{timeout=45000,retries=5}={}){
  let last;
  for(let a=1;a<=retries;a++){try{const r=await fetch(url,{headers:{'user-agent':UA,'accept':'text/html,application/xhtml+xml,*/*;q=0.8'},redirect:'follow',signal:AbortSignal.timeout(timeout)});if(!r.ok)throw new Error('HTTP '+r.status);return {buf:Buffer.from(await r.arrayBuffer()),status:r.status,contentType:r.headers.get('content-type')||''};}catch(e){last=e;if(a<retries)await sleep(300*a);}}
  throw last;
}
async function mapLimit(items,limit,fn){let i=0;const out=new Array(items.length);await Promise.all(Array.from({length:Math.min(limit,items.length)},async()=>{while(true){const idx=i++;if(idx>=items.length)return;out[idx]=await fn(items[idx],idx);}}));return out;}

const pageDisk={
  '/':['index.html','index'], '/users/log-in':['users-log-in.html','users-login'], '/users/register':['users-register.html','users-register'],
  '/wiki':['wiki-index.html','wiki-index'], '/wiki/items':['wiki-items.html','wiki-items'], '/wiki/recipes':['wiki-recipes.html','wiki-recipes'], '/wiki/quests':['wiki-quests.html','wiki-quests'],
  '/changelog':['changelog.html','changelog'], '/changelog?category=feature':['changelog-feature.html','changelog-feature'], '/changelog?category=balance':['changelog-balance.html','changelog-balance'],
  '/changelog?category=fix':['changelog-fix.html','changelog-fix'], '/changelog?category=ui':['changelog-ui.html','changelog-ui'], '/robots.txt':['robots.txt',null]
};
const pageTexts={};
for(const [p,[file,textName]] of Object.entries(pageDisk)){if(textName&&!fs.existsSync(path.resolve(TEXT,textName+'.txt'))){const $=load(read('site/raw/pages/'+file).toString());const b=$('body').clone();b.find('script,style,noscript,svg,template').remove();b.find('p,div,li,h1,h2,h3,h4,h5,h6,tr,section,article,header,footer,nav,label,option,button,a,dd,dt').each((i,e)=>{$(e).append('\n');});write('extract/text/'+textName+'.txt',b.text().replace(/\r/g,'').split('\n').map(x=>x.replace(/[ \t]+/g,' ').trim()).filter(Boolean).join('\n')+'\n');}}
const pages={}; for(const [p,[file]] of Object.entries(pageDisk)) pages[p]=read('site/raw/pages/'+file).toString('utf8');
console.log('[1/5] parsed local page archive');

// Ensure every static asset referenced by captured HTML is local.
const assetsDir=path.resolve('site/raw'); const assetMap=new Map();
function assetLocal(u){const x=new URL(u,BASE);return decodeURIComponent(x.pathname).replace(/^\//,'');}
const refs=new Set(['/favicon.ico']);
for(const html of Object.values(pages)){for(const m of html.matchAll(/(?:src|href)="([^"]+)"/g)){const v=m[1].replace(/&amp;/g,'&');if(/^\/(?:assets|images)\//.test(v)||/^\/favicon[^/]*\.(?:ico|svg|png)/.test(v))refs.add(v);}}
for(const ref of refs){const abs=new URL(ref,BASE).href;let rel=path.join('site/raw',assetLocal(abs));if(!fs.existsSync(path.resolve(rel))){try{const r=await fetchBuf(abs);write(rel,r.buf);console.log('  fetched missing asset',ref);}catch(e){if(/HTTP 404/.test(String(e.message||e))) knownMissing.push({url:abs,status:404,note:'Referenced by origin HTML but missing on origin'}); else failures.push({url:abs,scope:'asset',error:String(e.message||e)});continue;}}const buf=read(rel);assetMap.set(abs,{url:abs,localPath:rel.replaceAll('\\\\','/'),bytes:buf.length,sha256:sha256(buf)});}
console.log('[2/5] assets local: '+assetMap.size);

function bodyText($){const b=$('body').clone();b.find('script,style,noscript,svg,template').remove();b.find('br').replaceWith('\n');b.find('p,div,li,h1,h2,h3,h4,h5,h6,tr,section,article,header,footer,nav,label,option,button,a,dd,dt').each((i,e)=>$(e).append('\n'));return b.text().replace(/\r/g,'').split('\n').map(x=>x.replace(/[ \t]+/g,' ').trim()).filter(Boolean).join('\n');}
for(const [p,[file,textName]] of Object.entries(pageDisk)){if(textName){const $=load(pages[p]);write('extract/text/'+textName+'.txt',bodyText($)+'\n');}}

const $items=load(pages['/wiki/items']); const summaries=[];
$items('li[id^="item-"]').each((i,el)=>{const $li=$items(el);const href=$li.find('a[href^="/wiki/items/"]').first().attr('href')||'';summaries.push({slug:href.split('/').pop()||$li.attr('id').replace(/^item-/,''),url:href?new URL(href,BASE).href:null,name:norm($li.find('p.font-semibold').first().text()),meta:norm($li.find('p.mt-0.5').first().text()),summaryText:norm($li.text()),summaryHtmlPath:null});});

const $recipes=load(pages['/wiki/recipes']); const recipes=[];
$recipes('section[id^="station-"]').each((si,sec)=>{const $s=$recipes(sec);const stationId=$s.attr('id')?.replace(/^station-/,'')||'';const station=norm($s.find('h2').first().text());$s.find('tr[id^="recipe-"]').each((ri,tr)=>{const $r=$recipes(tr);const tds=$r.find('td');recipes.push({id:$r.attr('id'),stationId,station,name:norm(tds.eq(0).text()),needsRaw:norm(tds.eq(1).text()),takesRaw:norm(tds.eq(2).text()),makesRaw:norm(tds.eq(3).text())});});});

const $quests=load(pages['/wiki/quests']); const quests=[];
$quests('#quests > li[id^="quest-"]').each((i,el)=>{const $li=$quests(el);const head=$li.find('h2').first();const giver=norm(head.parent().find('p span.font-medium').first().text());const place=norm(head.parent().find('p > span').not('.font-medium').first().text()).replace(/^·\s*/,'');const badges=head.parent().parent().find('span.rounded-full').map((j,e)=>norm($quests(e).text())).get();const grid=$li.children('div.mt-3').first();const askDiv=grid.children('div').eq(0);const payDiv=grid.children('div').eq(1);const asks=askDiv.find('li').map((j,e)=>norm($quests(e).text())).get();const rewards=payDiv.find('p').children().map((j,e)=>norm($quests(e).text())).get().filter(Boolean);quests.push({id:$li.attr('id'),slug:$li.attr('id').replace(/^quest-/,''),name:norm(head.text()),giver,place,level:norm(badges.find(x=>/^Level\s/i.test(x))||badges[0]||''),description:norm($li.find('p.mt-2').first().text()),asks,rewards,rawText:norm($li.text()),extraText:norm($li.children().slice(2).text())});});

const $log=load(pages['/changelog']); const changelog=[];
$log('article').each((i,el)=>{const $a=$log(el);const title=norm($a.find('h2').first().text());const cat=norm($a.find('span.rounded-full').first().text());const time=$a.find('time').first();const body=$a.find('div.space-y-2').first();changelog.push({index:i,category:cat,date:time.attr('datetime')||'',displayDate:norm(time.text()),title,text:norm(body.text()),html:body.html()||''});});
console.log('[3/5] parsed '+summaries.length+' items, '+recipes.length+' recipes, '+quests.length+' quests, '+changelog.length+' changelog entries');

function detailFragment(html){
  const m=/<div[^>]*\bid=["']item-detail["'][^>]*>/.exec(html); if(!m) return '';
  const start=m.index; const endCandidates=['<div phx-r id="flash-group"','<div id="flash-group"','</main>'].map(s=>html.indexOf(s,start+m[0].length)).filter(x=>x>start); const end=endCandidates.length?Math.min(...endCandidates):html.length; return html.slice(start,end).trim();
}
function parseDetailFragment(fragment,s){
  const $d=load(fragment); const root=$d('#item-detail'); const detailPresent=root.length>0;
  const name=norm(root.find('#item-detail-name').first().text())||s.name;
  const subtitle=norm(root.find('h2').first().next('p').text());
  const description=norm(root.find('#item-detail-description').first().text())||null;
  const stats={}; root.find('#item-detail-stats > div').each((j,e)=>{const $x=$d(e);const k=norm($x.find('dt').text());if(k)stats[k]=norm($x.find('dd').text());});
  const sources=[]; root.find('#item-detail-sources li').each((j,e)=>{const $x=$d(e);sources.push({type:[...($x.attr('class')||'').split(/\s+/)].find(c=>c.startsWith('source-'))?.replace('source-','')||'unknown',text:norm($x.text()),name:norm($x.find('strong').first().text())||null,detail:norm($x.find('.text-base-content\/50').first().text())||null,amount:norm($x.children('span').last().text())||null});});
  return { name, detailPresent, subtitle, description, stats, sources, detailText:norm(root.text()) };
}

let done=0, fetched=0; let lastLog=Date.now();
console.log('[4/5] resuming item detail pages (existing raw fragments are reused)');
const items=await mapLimit(summaries,6,async s=>{
  const detailPath='site/raw/details/'+s.slug+'.html'; const rawRel='site/raw/items/'+s.slug+'.html.gz'; const rawUrl=s.url||new URL('/wiki/items/'+s.slug,BASE).href;
  try{
    let fragment=''; let rawGzipBytes=0; let rawSha256='';
    if(fs.existsSync(path.resolve(detailPath))&&fs.existsSync(path.resolve(rawRel))){fragment=read(detailPath).toString('utf8');const gz=read(rawRel);rawGzipBytes=gz.length;rawSha256=sha256(gz);}
    else{
      const r=await fetchBuf(rawUrl,{timeout:45000,retries:5}); fetched++;
      const gz=zlib.gzipSync(r.buf,{level:1}); write(rawRel,gz); rawGzipBytes=gz.length;
      const html=r.buf.toString('utf8'); fragment=detailFragment(html); if(!fragment) throw new Error('item-detail fragment not found'); write(detailPath,fragment+'\n'); rawSha256=sha256(gz);
    }
    const parsed=parseDetailFragment(fragment,s);
    return {...s,...parsed,detailHtmlPath:detailPath,rawPath:rawRel,rawGzipBytes,rawSha256};
  }catch(e){failures.push({url:rawUrl,scope:'item-detail',slug:s.slug,error:String(e.message||e)});return {...s,detailPresent:false,error:String(e.message||e)};}
  finally{done++;if(done%100===0||done===summaries.length||Date.now()-lastLog>30000){lastLog=Date.now();console.log('  items '+done+'/'+summaries.length+' (network this run: '+fetched+', failures: '+failures.length+')');}}
});
const good=items.filter(x=>x.detailPresent);
console.log('[5/5] writing structured datasets and manifests');
function collectStrings(mainPages,extras){const map=new Map(),attrs=new Map();const add=(value,source,attr=null)=>{const v=norm(value);if(!v||v.length<2||!/[A-Za-z]/.test(v))return;const bucket=attr?attrs:map;if(!bucket.has(v))bucket.set(v,{en:v,count:0,sources:[]});const rec=bucket.get(v);rec.count++;if(!rec.sources.includes(source))rec.sources.push(source);};for(const {name,html} of mainPages){if(!html)continue;const $=load(html);$('script,style,noscript,template').remove();$('body').find('*').addBack().contents().each((i,e)=>{if(e.type==='text')add(e.data,name);});$('body').find('[placeholder],[aria-label],[title],[alt]').each((i,e)=>{const a=$(e);for(const k of ['placeholder','aria-label','title','alt'])if(a.attr(k))add(a.attr(k),name,k);});}for(const ex of extras||[])add(ex.value,ex.source,ex.attr||null);return {strings:[...map.values()].sort((a,b)=>a.en.localeCompare(b.en)),attributes:[...attrs.values()].sort((a,b)=>a.en.localeCompare(b.en))};}
const mainStringPages=[['index',pages['/']],['users-login',pages['/users/log-in']],['users-register',pages['/users/register']],['wiki-index',pages['/wiki']],['wiki-items',pages['/wiki/items']],['wiki-recipes',pages['/wiki/recipes']],['wiki-quests',pages['/wiki/quests']],['changelog',pages['/changelog']]].map(([name,html])=>({name,html}));
const extras=[];for(const it of good)extras.push({value:it.detailText,source:'item-detail:'+it.slug});const strings=collectStrings(mainStringPages,extras);
const pagesManifest=[];for(const [p,[file]] of Object.entries(pageDisk)){const buf=read('site/raw/pages/'+file);pagesManifest.push({url:new URL(p,BASE).href,localPath:'site/raw/pages/'+file,status:200,contentType:file==='robots.txt'?'text/plain':'text/html; charset=utf-8',bytes:buf.length,sha256:sha256(buf)});}
const manifest={source:BASE,startedAt,finishedAt:new Date().toISOString(),counts:{pages:pagesManifest.length,assets:assetMap.size,itemSummaries:summaries.length,itemDetailPages:good.length,recipes:recipes.length,recipeStations:new Set(recipes.map(r=>r.station)).size,quests:quests.length,changelogEntries:changelog.length,uniqueDomStrings:strings.strings.length,uniqueDomAttributes:strings.attributes.length},assets:[...assetMap.values()],pages:pagesManifest,itemArchive:{rawDirectory:'site/raw/items',detailDirectory:'site/raw/details',count:good.length},knownMissingOnOrigin:knownMissing,failures};
write(path.join('extract/data','items.json'),JSON.stringify(items,null,2)+'\n');
write(path.join('extract/data','recipes.json'),JSON.stringify(recipes,null,2)+'\n');
write(path.join('extract/data','quests.json'),JSON.stringify(quests,null,2)+'\n');
write(path.join('extract/data','changelog.json'),JSON.stringify(changelog,null,2)+'\n');
write(path.join('extract/data','wiki-item-summaries.json'),JSON.stringify(summaries,null,2)+'\n');
write(path.join('extract/data','ui-strings-public.json'),JSON.stringify({generatedAt:new Date().toISOString(),note:'Unique normalized DOM strings and translatable attributes collected from public pages and selected item detail panels.',...strings},null,2)+'\n');
write('extract/manifest.json',JSON.stringify(manifest,null,2)+'\n');
const sample=items.find(x=>x.slug==='bronze-sword');
console.log(JSON.stringify({ok:failures.length===0,counts:manifest.counts,failures:failures.slice(0,10),assets:[...assetMap.values()].map(a=>({url:a.url,bytes:a.bytes})),sampleItem:sample&&{name:sample.name,subtitle:sample.subtitle,description:sample.description,stats:sample.stats,sources:sample.sources},firstRecipe:recipes[0],firstQuest:quests[0],firstChangelog:changelog[0]&&{category:changelog[0].category,date:changelog[0].date,title:changelog[0].title}},null,2));
if(failures.length) process.exitCode=2;
