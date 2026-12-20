#!/usr/bin/env node
import fs from 'node:fs';
const raw=JSON.parse(fs.readFileSync('extract/data/game-strings-raw.json','utf8'));
const lines=['LIVE-GAME UI STRINGS BY STATE','Generated: '+new Date().toISOString(),''];
for(const [state,info] of Object.entries(raw.states)){
  lines.push('=== '+state+' | '+info.label+' ===');
  const arr=(info.strings||[]).filter(s=>s.length>=2&&/[A-Za-z]/.test(s)&&!/^\d+$/.test(s));
  for(const s of arr) lines.push('  '+s);
  const attrs=(info.attrs||[]).filter(a=>a.attr==='placeholder'||a.attr==='aria-label'||a.attr==='title');
  if(attrs.length){lines.push('  -- attributes --');for(const a of attrs) lines.push('  ['+a.attr+'] '+a.value);}
  lines.push('');
}
fs.writeFileSync('extract/data/game-strings-review.txt',lines.join('\n')+'\n');
// compact cross-state union excluding repeated base state fields
const base=new Set(raw.states['play-initial']?.strings||[]);
const union=new Map();
for(const [state,info] of Object.entries(raw.states)) for(const s of info.strings||[]) if(!base.has(s)&&s.length>=2&&/[A-Za-z]/.test(s)){if(!union.has(s))union.set(s,[]);union.get(s).push(state);}
const out=['UNIQUE STRINGS ADDED BY PANELS ('+union.size+')',''];
for(const [s,states] of [...union].sort((a,b)=>a[0].localeCompare(b[0]))) out.push(s+'    <'+states.join(', ')+'>');
fs.writeFileSync('extract/data/game-strings-panel-diff.txt',out.join('\n')+'\n');
console.log(JSON.stringify({states:Object.keys(raw.states).length,base:base.size,panelUnique:union.size,lines:lines.length}));
