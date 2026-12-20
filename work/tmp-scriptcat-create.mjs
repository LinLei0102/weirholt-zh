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
if (!key) { console.error('missing key'); process.exit(1); }
const code = fs.readFileSync('userscript/weirholt-zh.user.js', 'utf8');
const content = fs.readFileSync('tools/scriptcat-content.md', 'utf8');
const version = (/^\/\/ @version\s+(\d+\.\d+\.\d+)/m.exec(code) || [])[1];
const fd = new FormData();
fd.set('name', 'Weirholt 简体中文汉化');
fd.set('description', 'Weirholt 在线文字 RPG 简体中文化：界面、物品、任务、更新日志与动态日志全覆盖，支持中英切换。');
fd.set('content', content);
fd.set('code', code);
fd.set('version', version);
fd.set('type', '1');
fd.set('public', '1');
fd.set('unwell', '2');
const res = await fetch('https://scriptcat.org/api/v2/scripts', { method: 'POST', headers: { Authorization: 'Bearer ' + key, accept: 'application/json' }, body: fd });
const text = await res.text();
console.log('HTTP', res.status);
console.log(text.replace(/sc_pat_[A-Za-z0-9_-]+/g, '[redacted]').slice(0, 1200));
