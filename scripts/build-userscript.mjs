#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const localePath = path.resolve('locales/zh-CN.json');
const corePath = path.resolve('userscript/weirholt-zh.core.js');
const changelogPath = path.resolve('locales/changelog-zh.json');
const outPath = path.resolve('userscript/weirholt-zh.user.js');
const locale = JSON.parse(fs.readFileSync(localePath, 'utf8'));
if (!locale.locale || !locale.version || !locale.translations || typeof locale.translations !== 'object') throw new Error('Invalid locale file');
for (const [k, v] of Object.entries(locale.translations)) if (!k || typeof v !== 'string' || !v) throw new Error('Invalid translation entry: ' + JSON.stringify(k));
const seen = new Set();
for (const p of locale.patterns || []) {
  if (!p.id || !p.regex || typeof p.replace !== 'string') throw new Error('Invalid pattern entry');
  if (seen.has(p.id)) throw new Error('Duplicate pattern id: ' + p.id);
  seen.add(p.id);
  try { new RegExp(p.regex, 'iu'); } catch (e) { throw new Error('Invalid regex ' + p.id + ': ' + e.message); }
}
const meta = [
  '// ==UserScript==',
  '// @name         Weirholt 中文化（简体）',
  '// @namespace    https://weirholt.com/zh-localization',
  '// @version      ' + locale.version,
  '// @description  为 Weirholt 在线游戏提供简体中文化，支持 LiveView 动态更新、开关与重新扫描。',
  '// @author       Weirholt 汉化项目',
  '// @homepageURL  https://github.com/LinLei0102/weirholt-zh',
  '// @supportURL   https://github.com/LinLei0102/weirholt-zh/issues',
  '// @updateURL    https://raw.githubusercontent.com/LinLei0102/weirholt-zh/main/userscript/weirholt-zh.user.js',
  '// @downloadURL  https://raw.githubusercontent.com/LinLei0102/weirholt-zh/main/userscript/weirholt-zh.user.js',
  '// @icon         https://weirholt.com/images/apple-touch-icon-4463b03dfe2fe19ea71e7d36574d726c.png?vsn=d',
  '// @license      MIT',
  '// @match        https://weirholt.com/*',
  '// @match        https://www.weirholt.com/*',
  '// @run-at       document-start',
  '// @noframes',
  '// @grant        GM_getValue',
  '// @grant        GM_setValue',
  '// @grant        GM_registerMenuCommand',
  '// @grant        unsafeWindow',
  '// ==/UserScript==',
  ''
].join('\n');
let changelog = null;
if (fs.existsSync(changelogPath)) { changelog = JSON.parse(fs.readFileSync(changelogPath, 'utf8')); if (!Array.isArray(changelog)) throw new Error('changelog-zh.json must be an array'); }
const compiledLocale = changelog ? { ...locale, changelog } : locale;
const core = fs.readFileSync(corePath, 'utf8').replace('__LOCALE_JSON__', JSON.stringify(compiledLocale));
const compiled = meta + core + '\n';
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, compiled);
const summary = { generatedAt: new Date().toISOString(), locale: locale.locale, version: locale.version, dictionaryEntries: Object.keys(locale.translations).length, patternRules: locale.patterns.length, changelogEntries: changelog ? changelog.length : 0, output: 'userscript/weirholt-zh.user.js', bytes: Buffer.byteLength(compiled), sha256: crypto.createHash('sha256').update(compiled).digest('hex') };
fs.writeFileSync('userscript/build-info.json', JSON.stringify(summary, null, 2) + '\n');
console.log(JSON.stringify(summary, null, 2));
