#!/usr/bin/env node
// Captures the raw and localized target HUD (No Target / Target: <mob> (fighting)) on the local research character.
import { chromium } from 'playwright-core';
import fs from 'node:fs';
const char = JSON.parse(fs.readFileSync('private/character.json', 'utf8'));
const id = process.env.WH_CHARACTER_ID || (char.url.match(/id=(\d+)/) || [])[1];
const outFile = process.env.WH_CAPTURE_OUT || 'work/dynamic-capture/target-hud.json';
const maxMs = Number(process.env.WH_TARGET_SECONDS || 130) * 1000;
const saved = JSON.parse(fs.readFileSync('work/dynamic-capture/reach-rooms.json', 'utf8'));
const rooms = Object.fromEntries(saved.rooms.map((r) => [r.key, r]));
const cmdMap = { north: '/n', south: '/s', east: '/e', west: '/w', up: '/u', down: '/d' };
const opp = { north: 'south', south: 'north', east: 'west', west: 'east', up: 'down', down: 'up' };
const out = { capturedAt: new Date().toISOString(), raw: null, overlay: null, errors: [] };
function save() { fs.mkdirSync('work/dynamic-capture', { recursive: true }); fs.writeFileSync(outFile, JSON.stringify(out, null, 2) + '\n'); }
const browser = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true, args: ['--no-sandbox', '--disable-gpu'] });
async function run(mode) {
  const ctx = await browser.newContext({ storageState: 'private/session.json', viewport: { width: 1440, height: 1000 } });
  if (mode === 'overlay') await ctx.addInitScript({ path: 'userscript/weirholt-zh.user.js' });
  const page = await ctx.newPage();
  await page.goto('https://weirholt.com/play/' + id, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForSelector('[data-phx-main].phx-connected', { timeout: 30000 });
  await page.waitForTimeout(mode === 'overlay' ? 2600 : 2000);
  const report = { mode, states: [], timeline: [] };
  const readPage = () => page.evaluate(() => {
    const t = (s) => (s || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
    const body = document.body.innerText || '';
    const logs = [...document.querySelectorAll('#console p')].map((p) => ({ n: Number((p.id.match(/\d+$/) || [0])[0]), text: t(p.innerText) })).filter((x) => x.text);
    const vit = body.match(/VITALS:[^\n]*\n(\d+) \/ (\d+)\n(\d+) \/ (\d+)/);
    return { scene: t(document.querySelector('#scene-name')?.innerText), zone: t(document.querySelector('#zone-name')?.innerText), coords: t(document.querySelector('#coordinates')?.innerText), exits: [...document.querySelectorAll('#scene-exits button')].map((b) => t(b.innerText)).filter(Boolean), logs, hp: vit ? Number(vit[1]) : null, rage: vit ? Number(vit[3]) : null, fighting: /\(fighting\)|（战斗中）/.test(body), mobs: [...document.querySelectorAll('button[id^="mob-"]')].map((b) => ({ id: b.id, text: t(b.innerText), disabled: b.disabled })), attackDisabled: document.querySelector('#attack-button')?.disabled ?? null, stopEnabled: document.querySelector('#stop-attack-button')?.disabled === false };
  });
  const info = async () => {
    let lastErr;
    for (let attempt = 0; attempt < 8; attempt++) {
      try {
        const s = await readPage();
        if (s && s.scene !== undefined) return s;
      } catch (e) {
        lastErr = e;
        const msg = String(e && e.message || e);
        if (!/Execution context was destroyed|navigat|Cannot find context|Target page, context or browser has been closed/i.test(msg)) throw e;
        await page.waitForLoadState('domcontentloaded', { timeout: 15000 }).catch(() => {});
        await page.waitForSelector('[data-phx-main].phx-connected', { timeout: 30000 }).catch(() => {});
        await page.waitForTimeout(800);
      }
    }
    throw lastErr || new Error('info failed');
  };
  let state = await info(); let maxN = Math.max(0, ...state.logs.map((l) => l.n)); let lastDir = null;
  const drain = async (phase) => { state = await info(); const fresh = state.logs.filter((l) => l.n > maxN).sort((a,b)=>a.n-b.n); if (fresh.length) { maxN = Math.max(...fresh.map((l) => l.n)); for (const l of fresh) report.timeline.push({ t: new Date().toISOString(), phase, ...l }); } };
  const snap = async (label) => {
    const shot = await page.evaluate((label) => {
      const t = (s) => (s || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
      const body = document.body.innerText || ''; const lines = body.split(/\n/).map((x) => x.trim()).filter(Boolean);
      const lineHits = []; lines.forEach((ln, i) => { if (/Target:|\(fighting\)|No Target|目标：|（战斗中）|无目标/i.test(ln)) lineHits.push({ i, line: ln, before: lines[Math.max(0, i - 2)], after: lines[i + 1] || '' }); });
      const all = [...document.querySelectorAll('body *')];
      const hitRe = /Target:|\(fighting\)|No Target|目标：|（战斗中）|无目标/i;
      const minimal = all.filter((el) => { const tx = t(el.innerText); if (!hitRe.test(tx)) return false; return ![...el.children].some((c) => hitRe.test(t(c.innerText))); }).map((el) => {
        const chain = []; let anc = el; for (let i = 0; i < 5 && anc; i++) { chain.push({ tag: anc.tagName, id: anc.id, cls: String(anc.className || '').slice(0, 180), text: t(anc.innerText).slice(0, 260) }); anc = anc.parentElement; }
        return { tag: el.tagName, id: el.id, cls: String(el.className || '').slice(0, 180), text: t(el.innerText), html: el.outerHTML.slice(0, 6000), chain };
      });
      const parentEls = []; const seen = new Set();
      for (const m of minimal) { const sel = m.chain[1]; if (!sel || seen.has(sel.tag + '|' + sel.id + '|' + sel.cls)) continue; seen.add(sel.tag + '|' + sel.id + '|' + sel.cls); const anc = minimal.length ? all.find((e) => e.tagName === sel.tag && (e.id || '') === sel.id && String(e.className || '').slice(0, 180) === sel.cls && t(e.innerText).slice(0, 260) === sel.text) : null; if (anc) parentEls.push({ tag: anc.tagName, id: anc.id, cls: String(anc.className || '').slice(0, 180), text: t(anc.innerText).slice(0, 260), html: anc.outerHTML.slice(0, 9000) }); }
      const targetIds = all.filter((el) => el.id && /target/i.test(el.id)).slice(0, 20).map((el) => ({ tag: el.tagName, id: el.id, cls: String(el.className || '').slice(0, 160), text: t(el.innerText).slice(0, 240), html: el.outerHTML.slice(0, 9000) }));
      const attrs = all.filter((el) => hitRe.test(t(el.innerText)) && el.children.length <= 3 && [...el.attributes].some((a) => /target|fighting/i.test(a.name + ' ' + a.value))).slice(-10).map((el) => ({ tag: el.tagName, id: el.id, attrs: [...el.attributes].map((a) => ({ name: a.name, value: a.value.slice(0, 200) })), html: el.outerHTML.slice(0, 3000) }));
      return { label, at: new Date().toISOString(), bodyLen: body.length, lineHits, minimal, parentEls, targetIds, attrs };
    }, label);
    report.states.push(shot); save(); console.log('SNAP', mode, label, JSON.stringify(shot.lineHits));
  };
  const send = async (cmd, waitMs = 450) => { try { for (let i = 0; i < 50; i++) { const ro = await page.evaluate(() => document.querySelector('#command-input')?.readOnly || false); if (!ro) break; await page.waitForTimeout(150); } await page.fill('#command-input', cmd); await page.locator('#command-input').press('Enter'); } catch { return false; } await page.waitForTimeout(waitMs); await drain('move'); return true; };
  function pathDirs(f, target) { if (f === target) return []; if (!rooms[f]) return null; const q = [[f, []]], seen = new Set([f]); while (q.length) { const [k, p] = q.shift(); for (const [d, nk] of Object.entries(rooms[k]?.linked || {})) { if (seen.has(nk) || nk === 'BLOCKED' || !rooms[nk]) continue; const np = [...p, d]; if (nk === target) return np; seen.add(nk); q.push([nk, np]); } } return null; }
  const keyOf = (s) => s.zone + '|' + s.coords + '|' + s.scene;
  const started = Date.now(); let capturedFight = false;
  await snap('idle');
  console.log('START', mode, JSON.stringify({ scene: state.scene, zone: state.zone, coords: state.coords, hp: state.hp, fighting: state.fighting, mobs: state.mobs }));
  if (state.fighting) { await snap('already-fighting'); capturedFight = true; }
  const roomFor = (s) => rooms[keyOf(s)] || Object.values(rooms).find((r) => r.key.split('|')[1] === s.coords);
  const goalKey = Object.keys(rooms).find((k) => k.split('|')[1] === '21, 7') || 'Tamarack Reach|21, 7|Spruce Wood';
  let idleAtGoal = 0;
  while (!capturedFight && Date.now() - started < maxMs) {
    await drain('loop'); state = await info();
    if (state.hp === 0) { report.timeline.push({ t: new Date().toISOString(), phase: 'dead', text: 'hp=0' }); break; }
    if (state.fighting) { await snap('fighting-detected'); capturedFight = true; break; }
    if (state.mobs.length) {
      const mob = state.mobs[0]; console.log('ENGAGE', mode, mob.id, mob.text);
      try { await page.locator('#' + mob.id).evaluate((el) => el.click()); } catch {}
      try { await page.waitForFunction(() => { const el = document.querySelector('#current-target'); const tx = (el?.innerText || '').trim(); return el && tx && !/^(No Target|无目标)$/i.test(tx); }, null, { timeout: 20000 }); } catch {}
      await page.waitForTimeout(180); await drain('target-click'); await snap('targeted');
      try { await page.waitForFunction(() => { const b = document.querySelector('#attack-button'); return !!b && !b.disabled; }, null, { timeout: 15000 }); } catch {}
      await page.waitForTimeout(1500);
      const clickAttack = () => page.evaluate(() => { const b = document.querySelector('#attack-button'); if (!b) return { found: false }; const disabled = b.disabled; const main = document.querySelector('[data-phx-main]'); const locked = !!main?.hasAttribute('data-phx-ref-lock'); const loading = b.className.includes('phx-click-loading'); b.click(); return { found: true, disabled, locked, loading }; });
      const attackClick = await clickAttack();
      report.timeline.push({ t: new Date().toISOString(), phase: 'attack-click', text: JSON.stringify(attackClick) }); console.log('ATTACK', mode, JSON.stringify(attackClick));
      for (let i = 0; i < 75; i++) { await page.waitForTimeout(160); await drain('attack'); if (state.fighting) { await snap('fighting'); capturedFight = true; break; } if (state.hp === 0) break; if (i === 18 || i === 38) { let retry = { skipped: true }; try { retry = await clickAttack(); } catch (e) { retry = { error: String(e && e.message || e).slice(0, 160) }; } report.timeline.push({ t: new Date().toISOString(), phase: 'attack-retry', text: JSON.stringify(retry) }); console.log('RETRY', mode, JSON.stringify(retry)); } }
      if (!capturedFight) await snap('after-attack-no-fight');
      try { const stop = page.locator('#stop-attack-button'); if (await stop.isEnabled().catch(() => false)) await stop.evaluate((el) => el.click()); } catch {}
      await page.waitForTimeout(500); await drain('stop'); await snap('after-stop'); break;
    }
    const room = roomFor(state); if (!room) { report.timeline.push({ t: new Date().toISOString(), phase: 'no-room', text: keyOf(state) }); break; }
    const linked = room.linked || {}; const dirs = Object.keys(linked).filter((d) => cmdMap[d] && linked[d] && linked[d] !== 'BLOCKED' && rooms[linked[d]]);
    const path = pathDirs(room.key, goalKey);
    let pick = path && path.length ? path[0] : null;
    if (!pick) { if (idleAtGoal < 4) { idleAtGoal++; await page.waitForTimeout(850); await drain('wait-for-mob'); continue; } pick = dirs.includes('south') ? 'south' : dirs.find((d) => d !== opp[lastDir]); idleAtGoal = 0; }
    const prevCoords = state.coords; console.log('WALK', mode, room.key, pick); lastDir = pick; await send(cmdMap[pick], 0); for (let i = 0; i < 28; i++) { await page.waitForTimeout(150); await drain('travel'); if (state.coords !== prevCoords) break; } await page.waitForTimeout(450); await drain('arrive');
  }
  if (mode === 'overlay') {
    try { report.runtime = await page.evaluate(() => { const api = window.__WEIRHOLT_ZH__; if (!api) return { api: false }; const samples = ['Target: Snowshoe Hare (fighting)', 'Target: Snowshoe Hare', 'Target: Red Fox (fighting)', 'No Target', 'Snowshoe Hare', '(fighting)']; const results = {}; for (const s of samples) results[s] = api.translateCore ? api.translateCore(s) : null; return { api: true, version: api.version || api.getStats?.().version || null, keys: Object.keys(api), samples: results }; }); } catch (e) { report.runtime = { error: String(e && e.message || e).slice(0, 300) }; }
  }
  report.final = { zone: state.zone, coords: state.coords, scene: state.scene, hp: state.hp, rage: state.rage, fighting: state.fighting, mobs: state.mobs, capturedFight };
  await ctx.close(); return report;
}
try { out.raw = await run('raw'); save(); out.overlay = await run('overlay'); save(); } catch (e) { out.errors.push(String(e && e.stack || e).slice(0, 1200)); save(); console.error('ERROR', e); }
console.log('DONE', JSON.stringify({ rawStates: out.raw ? out.raw.states.map((s) => s.label) : [], rawFight: out.raw?.final?.capturedFight, rawLines: out.raw?.states.map((s) => s.lineHits.map((l) => l.line)).flat(), overlayStates: out.overlay ? out.overlay.states.map((s) => s.label) : [], overlayLines: out.overlay?.states.map((s) => s.lineHits.map((l) => l.line)).flat(), runtime: out.overlay?.runtime, errors: out.errors }));
await browser.close();
