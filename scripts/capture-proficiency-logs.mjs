#!/usr/bin/env node
// Captures live proficiency-rise log lines (and their exact DOM) from the local research character.
import { chromium } from 'playwright-core';
import fs from 'node:fs';
const char = JSON.parse(fs.readFileSync('private/character.json', 'utf8'));
const id = process.env.WH_CHARACTER_ID || (char.url.match(/id=(\d+)/) || [])[1];
const durationSec = Number(process.env.WH_CAPTURE_SECONDS || 300);
const outFile = process.env.WH_CAPTURE_OUT || 'work/dynamic-capture/proficiency-logs.json';
const saved = JSON.parse(fs.readFileSync('work/dynamic-capture/reach-rooms.json', 'utf8'));
const roomGraph = Object.fromEntries(saved.rooms.map((r) => [r.key, r]));
const browser = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true, args: ['--no-sandbox', '--disable-gpu'] });
const ctx = await browser.newContext({ storageState: 'private/session.json', viewport: { width: 1440, height: 1000 } });
const page = await ctx.newPage();
await page.goto('https://weirholt.com/play/' + id, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForSelector('[data-phx-main].phx-connected', { timeout: 30000 });
await page.waitForTimeout(2000);
const cmdMap = { north: '/n', south: '/s', east: '/e', west: '/w', up: '/u', down: '/d' };
const opp = { north: 'south', south: 'north', east: 'west', west: 'east', up: 'down', down: 'up' };
async function info() {
  return page.evaluate(() => {
    const t = (s) => (s || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
    const logs = [...document.querySelectorAll('#console p')].map((p) => ({ n: Number((p.id.match(/\d+$/) || [0])[0]), id: p.id, text: t(p.innerText), html: p.outerHTML, cls: String(p.className || '') })).filter((x) => x.text).sort((a, b) => a.n - b.n);
    const body = document.body.innerText || ''; const vit = body.match(/VITALS:[^\n]*\n(\d+) \/ (\d+)\n(\d+) \/ (\d+)/);
    return { scene: t(document.querySelector('#scene-name')?.innerText), desc: t(document.querySelector('#scene-description')?.innerText), zone: t(document.querySelector('#zone-name')?.innerText), coords: t(document.querySelector('#coordinates')?.innerText), exits: [...document.querySelectorAll('#scene-exits button')].map((b) => t(b.innerText)).filter(Boolean), logs, hp: vit ? Number(vit[1]) : null, hpMax: vit ? Number(vit[2]) : null, rage: vit ? Number(vit[3]) : null, rageMax: vit ? Number(vit[4]) : null, fighting: /\(fighting\)/.test(body), mobs: [...document.querySelectorAll('button[id^="mob-"]')].map((b) => ({ id: b.id, text: t(b.innerText), disabled: b.disabled })) };
  });
}
const keyOf = (s) => s.zone + '|' + s.coords + '|' + s.scene;
const isProf = (text) => /proficien(cy|cies)/i.test(text) && !/ exp in all$/i.test(text);
let state = await info(); let maxN = Math.max(0, ...state.logs.map((l) => l.n));
const initial = { zone: state.zone, coords: state.coords, scene: state.scene, hp: state.hp, hpMax: state.hpMax, rage: state.rage, mobs: state.mobs };
const initialLogs = state.logs.map((l) => l.text);
const timeline = []; const captures = []; const started = Date.now();
let phase = 'init'; let gotProfAt = 0; let lastMove = null; let lastBash = 0; let nextAttackAttempt = 0; let lastSaved = 0;
const visits = new Map();
function output(status) { return { capturedAt: new Date().toISOString(), durationSec: Math.round((Date.now() - started) / 1000), initial: { ...initial, initialLogs }, timeline, proficiencyCaptures: captures, final: { zone: state.zone, coords: state.coords, scene: state.scene, hp: state.hp, rage: state.rage, fighting: state.fighting, mobs: state.mobs }, status }; }
function save(status = 'running') { fs.mkdirSync('work/dynamic-capture', { recursive: true }); fs.writeFileSync(outFile, JSON.stringify(output(status), null, 2) + '\n'); lastSaved = Date.now(); }
async function captureDom(label) {
  const dom = await page.evaluate(() => {
    const t = (s) => (s || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
    const matched = [...document.querySelectorAll('#console p')].filter((p) => /proficien(cy|cies)/i.test(t(p.innerText)));
    const consoleEl = document.querySelector('#console');
    return { capturedAt: new Date().toISOString(), matched: matched.map((p) => ({ id: p.id, text: t(p.innerText), html: p.outerHTML, className: String(p.className || '') })), bodyProficiencyMatches: [...document.querySelectorAll('body span, body div, body p')].filter((el) => /proficien(cy|cies)/i.test(t([...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join(' ')))).slice(-12).map((el) => ({ tag: el.tagName, id: el.id, cls: String(el.className || '').slice(0, 120), text: t(el.innerText).slice(0, 240), html: el.outerHTML.slice(0, 1400) })), consoleTailHtml: consoleEl ? consoleEl.innerHTML.slice(-14000) : '' };
  });
  captures.push({ label, ...dom }); save('running');
}
async function drain() {
  state = await info();
  const fresh = state.logs.filter((l) => l.n > maxN).sort((a, b) => a.n - b.n);
  if (fresh.length) {
    maxN = Math.max(...fresh.map((l) => l.n));
    for (const l of fresh) timeline.push({ t: new Date().toISOString(), phase, ...l });
    if (fresh.some((l) => isProf(l.text)) && !gotProfAt) { gotProfAt = Date.now(); phase = 'profession-captured'; await page.waitForTimeout(250); await captureDom('profession-rise'); }
  }
  return state;
}
async function send(cmd, waitMs = 500) {
  try { for (let i = 0; i < 60; i++) { const ro = await page.evaluate(() => document.querySelector('#command-input')?.readOnly || false); if (!ro) break; await page.waitForTimeout(120); } await page.fill('#command-input', cmd); await page.locator('#command-input').press('Enter'); } catch { return false; }
  await page.waitForTimeout(waitMs); await drain(); return true;
}
async function walk() {
  const before = state; const exits = before.exits.filter((d) => cmdMap[d]); if (!exits.length) return false;
  const curKey = keyOf(before); const linked = roomGraph[curKey]?.linked || {};
  let candidates = exits.map((dir) => ({ dir, key: linked[dir] || null }));
  if (lastMove) { const noBack = candidates.filter((c) => c.dir !== opp[lastMove]); if (noBack.length) candidates = noBack; }
  candidates.sort((a, b) => (visits.get(a.key) || 0) - (visits.get(b.key) || 0)); const choice = candidates[0];
  phase = 'travel:' + choice.dir; const prevMax = maxN; await send(cmdMap[choice.dir], 0);
  for (let i = 0; i < 35; i++) { await page.waitForTimeout(140); await drain(); if (keyOf(state) !== curKey || maxN > prevMax) break; }
  await page.waitForTimeout(650); await drain(); const moved = keyOf(state) !== curKey;
  if (moved) { visits.set(keyOf(state), (visits.get(keyOf(state)) || 0) + 1); lastMove = choice.dir; }
  save('running'); return moved;
}
visits.set(keyOf(state), 1); save('running');
console.log('START', JSON.stringify({ scene: state.scene, zone: state.zone, coords: state.coords, hp: state.hp, mobs: state.mobs, exits: state.exits }));
let status = 'timeout';
while (Date.now() - started < durationSec * 1000) {
  state = await drain();
  if (gotProfAt && Date.now() - gotProfAt > 2500) { status = 'captured'; break; }
  if (state.hp === 0) { status = 'died'; break; }
  if (state.fighting) {
    if (state.rage != null && state.rage >= 10 && Date.now() - lastBash > 3500) { lastBash = Date.now(); phase = 'bash'; try { await page.locator('#ability-bash').evaluate((el) => el.click()); } catch {} await page.waitForTimeout(200); }
    await page.waitForTimeout(220); continue;
  }
  if (state.hp != null && state.hp < 18) { phase = 'low-health-rest'; save('running'); await page.waitForTimeout(1800); continue; }
  const mob = state.mobs.find((m) => /^mob-/.test(m.id));
  if (mob) {
    if (Date.now() < nextAttackAttempt) { await page.waitForTimeout(180); continue; }
    phase = 'engage:' + mob.text; nextAttackAttempt = Date.now() + 1800;
    try { await page.locator('#' + mob.id).evaluate((el) => el.click()); await page.waitForTimeout(260); const enabled = await page.evaluate(() => { const b = document.querySelector('#attack-button'); return !!b && !b.disabled; }); if (enabled) await page.locator('#attack-button').evaluate((el) => el.click()); } catch {}
    await page.waitForTimeout(300); await drain(); continue;
  }
  await page.waitForTimeout(900); await drain(); if (!state.fighting && !state.mobs.length) await walk();
  if (Date.now() - lastSaved > 15000) save('running');
}
state = await drain();
if (gotProfAt) { await page.waitForTimeout(1500); await captureDom('profession-rise-settled'); status = 'captured'; }
try { const stop = page.locator('#stop-attack-button'); if (await stop.isEnabled().catch(() => false)) await stop.evaluate((el) => el.click()); } catch {}
save(status);
console.log('DONE', JSON.stringify({ status, elapsedSec: Math.round((Date.now() - started) / 1000), hp: state.hp, scene: state.scene, coords: state.coords, matches: timeline.filter((l) => isProf(l.text)).map((l) => ({ n: l.n, text: l.text, html: l.html })), captures: captures.length }));
await browser.close();
