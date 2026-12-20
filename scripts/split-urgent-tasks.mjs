#!/usr/bin/env node
import fs from 'node:fs';
const q=JSON.parse(fs.readFileSync('work/translation-tasks/quests-a.input.json','utf8'));
for(let i=0;i<3;i++){
  const part={...q,task:'quests-a'+(i+1),quests:q.quests.slice(i*25,(i+1)*25)};
  fs.writeFileSync('work/translation-tasks/quests-a'+(i+1)+'.input.json',JSON.stringify(part,null,2)+'\n');
  console.log('quests-a'+(i+1),part.quests.length);
}
const c=JSON.parse(fs.readFileSync('work/translation-tasks/cards.input.json','utf8'));
for(let i=0;i<2;i++){
  const part={...c,task:'cards-'+(i+1),strings:c.strings.slice(i*152,(i+1)*152)};
  fs.writeFileSync('work/translation-tasks/cards-'+(i+1)+'.input.json',JSON.stringify(part,null,2)+'\n');
  console.log('cards-'+(i+1),part.strings.length);
}
