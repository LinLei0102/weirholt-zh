#!/usr/bin/env node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const scriptPath = path.join(root, 'userscript', 'weirholt-zh.user.js');
const contentPath = path.join(root, 'tools', 'scriptcat-content.md');
const API = 'https://scriptcat.org/api/v2';
const ID = process.env.SCRIPT_CAT_ID || '__SCRIPT_CAT_ID__';

function readKeyFromSkill() {
  const candidates = [
    path.join(os.homedir(), '.workbuddy', 'skills', 'game-localization', 'references', 'scriptcat-publish.md'),
    'C:/Users/Administrator/.workbuddy/skills/game-localization/references/scriptcat-publish.md',
  ];
  for (const candidate of candidates) {
    try {
      const raw = fs.readFileSync(candidate, 'utf8');
      const marker = '上传用 Key（API Key / PAT）：';
      const at = raw.indexOf(marker);
      const m = at >= 0 ? /^(sc_pat_[A-Za-z0-9_-]+)/.exec(raw.slice(at + marker.length).trimStart()) : null;
      if (m) return m[1];
    } catch (e) {}
  }
  return '';
}

const key = process.env.SCRIPT_CAT_KEY || readKeyFromSkill();
if (!key) { console.error('[scriptcat-sync] missing SCRIPT_CAT_KEY (environment or game-localization skill)'); process.exit(1); }
if (/^__/.test(ID)) { console.error('[scriptcat-sync] missing SCRIPT_CAT_ID'); process.exit(1); }
const code = fs.readFileSync(scriptPath, 'utf8');
const version = (/^\/\/ @version\s+(\d+\.\d+\.\d+)/m.exec(code) || [])[1];
if (!version) { console.error('[scriptcat-sync] missing @version'); process.exit(1); }
if (!code.includes('"version":"' + version + '"')) {
  console.error('[scriptcat-sync] @version and embedded locale version do not match (run node scripts/build-userscript.mjs)');
  process.exit(1);
}

async function sync() {
  const headers = { Authorization: 'Bearer ' + key, accept: 'application/json' };
  const endpoint = API + '/scripts/' + ID;
  const remoteRes = await fetch(endpoint, { headers });
  if (!remoteRes.ok) { console.error('[scriptcat-sync] cannot read remote script: HTTP ' + remoteRes.status); process.exitCode = 1; return; }
  const remote = await remoteRes.json();
  const remoteVersion = remote && remote.data && remote.data.script && remote.data.script.version;
  if (remoteVersion === version) { console.log('[scriptcat-sync] ScriptCat already at v' + version + ' (id ' + ID + ')'); return; }
  const content = fs.readFileSync(contentPath, 'utf8');
  const fd = new FormData();
  fd.set('code', code);
  fd.set('version', version);
  fd.set('content', content);
  fd.set('changelog', process.env.SCRIPT_CAT_CHANGELOG || ('v' + version + '：自动同步自 GitHub main'));
  const res = await fetch(endpoint + '/code', { method: 'PUT', headers: { Authorization: 'Bearer ' + key }, body: fd });
  const text = await res.text();
  let data = null;
  try { data = JSON.parse(text); } catch (e) {}
  if (!res.ok || !data || data.code !== 0) {
    console.error('[scriptcat-sync] publish failed: HTTP ' + res.status + ' ' + (data ? JSON.stringify({ code: data.code, msg: data.msg }) : text.slice(0, 200)).replace(/sc_pat_[A-Za-z0-9_-]+/g, '[redacted]'));
    process.exitCode = 1;
    return;
  }
  console.log('[scriptcat-sync] published v' + version + ' (was v' + remoteVersion + ') to ScriptCat script ' + ID);
}

sync().catch(function (e) { console.error('[scriptcat-sync] ' + (e && e.message ? e.message : e).replace(/sc_pat_[A-Za-z0-9_-]+/g, '[redacted]')); process.exitCode = 1; });
