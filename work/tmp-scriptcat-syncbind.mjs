import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
function readKey() {
  const raw = fs.readFileSync(path.join(os.homedir(), '.workbuddy', 'skills', 'game-localization', 'references', 'scriptcat-publish.md'), 'utf8');
  const marker = '上传用 Key（API Key / PAT）：';
  const at = raw.indexOf(marker);
  const m = at >= 0 ? /^(sc_pat_[A-Za-z0-9_-]+)/.exec(raw.slice(at + marker.length).trimStart()) : null;
  return m ? m[1] : '';
}
const key = process.env.SCRIPT_CAT_KEY || readKey();
const ID = '9764';
const auth = { Authorization: 'Bearer ' + key, accept: 'application/json' };
const syncRes = await fetch('https://scriptcat.org/api/v2/scripts/' + ID + '/sync', {
  method: 'PUT',
  headers: { ...auth, 'Content-Type': 'application/json' },
  body: JSON.stringify({
    sync_url: 'https://raw.githubusercontent.com/LinLei0102/weirholt-zh/main/userscript/weirholt-zh.user.js',
    content_url: 'https://raw.githubusercontent.com/LinLei0102/weirholt-zh/main/tools/scriptcat-content.md',
    sync_mode: 1
  })
});
console.log('SYNC HTTP', syncRes.status, (await syncRes.text()).slice(0, 500));
const infoRes = await fetch('https://scriptcat.org/api/v2/scripts/' + ID, { headers: auth });
const info = await infoRes.json();
const d = info.data || {};
console.log(JSON.stringify({ code: info.code, id: d.id, name: d.name, version: d.script?.version, meta: d.script?.meta_json, content_snip: (d.content || '').slice(0, 80) }, null, 2));
