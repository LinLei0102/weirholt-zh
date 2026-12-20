#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const scriptRel = path.join('userscript', 'weirholt-zh.user.js');
const scriptAbs = path.join(root, scriptRel);
const problems = [];
if (!fs.existsSync(scriptAbs)) {
  problems.push('missing ' + scriptRel);
} else {
  const code = fs.readFileSync(scriptAbs, 'utf8');
  const version = (/^\/\/ @version\s+(\d+\.\d+\.\d+)/m.exec(code) || [])[1];
  const meta = fs.existsSync(path.join(root, 'userscript', 'build-info.json')) ? JSON.parse(fs.readFileSync(path.join(root, 'userscript', 'build-info.json'), 'utf8')) : null;
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  const locale = JSON.parse(fs.readFileSync(path.join(root, 'locales', 'zh-CN.json'), 'utf8'));
  const sha = crypto.createHash('sha256').update(code).digest('hex');
  if (!version) problems.push('missing @version in ' + scriptRel);
  if (meta && (meta.sha256 !== sha || meta.bytes !== Buffer.byteLength(code) || meta.version !== version)) problems.push('build-info.json is stale (run node scripts/build-userscript.mjs)');
  if (pkg.version !== version) problems.push('package.json version ' + pkg.version + ' != @version ' + version);
  if (locale.version !== version) problems.push('locales/zh-CN.json version ' + locale.version + ' != @version ' + version);
  const check = spawnSync(process.execPath, ['--check', scriptAbs], { cwd: root, encoding: 'utf8' });
  if (check.status !== 0) problems.push('syntax check failed: ' + (check.stderr || '').trim().slice(0, 300));
}
if (problems.length) {
  console.error('[pre-commit] blocked:\n- ' + problems.join('\n- '));
  process.exit(1);
}
console.log('[pre-commit] userscript build, version and syntax OK');
