#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const scriptRel = 'userscript/weirholt-zh.user.js';
const input = fs.readFileSync(0, 'utf8').trim().split(/\r?\n/).filter(Boolean);
const git = args => spawnSync('git', args, { cwd: root, encoding: 'utf8' });
let shouldSync = false;
for (const line of input) {
  const [localRef, localSha, remoteRef, remoteSha] = line.split(' ');
  if (localRef !== 'refs/heads/main') continue;
  let changed = true;
  if (remoteSha && !/^0+$/.test(remoteSha)) changed = git(['diff', '--quiet', remoteSha, localSha, '--', scriptRel]).status === 1;
  if (changed) shouldSync = true;
}
if (!shouldSync) {
  console.log('[pre-push] release script unchanged in this push; ScriptCat sync skipped');
  process.exit(0);
}
console.log('[pre-push] release script changed; syncing main to ScriptCat...');
const child = spawnSync(process.execPath, [path.join(root, 'tools', 'scriptcat-sync.mjs')], { cwd: root, env: process.env, stdio: 'inherit' });
process.exit(child.status == null ? 1 : child.status);
