'use strict';
// The 工具 page (study timer, what to eat, the score) and the treasures as pixel maps.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const T = require('../src/lib/time');
const { createScriptableEnv, widgetTexts, tapTargets, drawStats } = require('../src/dev/fake-scriptable');
const { STYLES, renderLarge, makeEnv } = require('../src/widget/large');
const { cleanState } = require('../src/widget/state');
const { ITEMS } = require('../src/widget/game');
const { createCanvas, estimate } = require('../src/widget/draw');
const C = require('../src/widget/pages/look');
const M = require('../src/widget/pages/tools-model');
const loot = require('../src/widget/styles/rpg-loot');
const { contextAt, MOMENTS } = require('../scripts/preview-html');
const { ROOT, readJson } = require('./helpers');

const NOW = '2026-12-23T19:50';
const COURSES = readJson('config/courses.json').courses;
const got = (id, item, name, key = '2026-11-06') => ({ id, item, name, key });
const LOOT = [got('a', 'integral', '微積分 期中考'), got('b', 'quill', 'BESTEP 說寫場'), got('c', 'disk', '計算機概論/計算機程式 期中考'), got('d', 'apple', '普通物理（一） 期中考'), got('e', 'gate', '')];
const game = (now, o = {}) => ({ xp: 2350, last: T.dateKey(now), streak: 12, best: 12, loot: LOOT, exams: {}, seeded: true, ...o });
const LONG_FOOD = '巷口阿姨什麼都有賣的麵店二號店';
// What the user may have done; `now` is the moment that is drawn.
const STATES = {
  empty: () => ({}),
  full: (now) => ({ studyLog: { [T.dateKey(now)]: 75, [T.addDays(T.dateKey(now), -3)]: 100 }, food: { date: T.dateKey(now), n: 3, pick: '珍飽便當' }, game: game(now) }),
  running: (now) => ({ study: { startedAt: T.addMinutes(now, -8).toISOString(), minutes: 25 }, studyLog: { [T.dateKey(now)]: 900 }, food: { date: T.dateKey(now), n: 1, pick: '哈瑪星土魠魚羹' }, game: game(now, { last: T.addDays(T.dateKey(now), -1) }) }),
  extreme: (now) => ({ study: { startedAt: now.toISOString(), minutes: 240 }, settings: { foods: [LONG_FOOD, 'A&W'] }, food: { date: T.dateKey(now), n: 128, pick: LONG_FOOD }, game: game(now, { xp: 400000, streak: 1234, loot: LOOT.slice(2, 3) }) }),
};
const stateAt = (when, name) => { const now = T.parseTime(when); return { ...cleanState(STATES[name](now), now), tab: 'tools' }; };
const envs = { new: createScriptableEnv({ runsInWidget: true }).globals, legacy: createScriptableEnv({ runsInWidget: true, legacy: true }).globals };

async function page(when, name, style = 'bento', o = {}) {
  const state = stateAt(when, name);
  const ctx = await contextAt(when, state);
  return { ctx, widget: renderLarge(envs[o.legacy ? 'legacy' : 'new'], ctx, { state, style: { name: style, day: o.day || 0 }, art: {}, link: (t) => `scriptable:///run/x?tab=${t}` }) };
}
const kinds = (n, out = []) => { out.push(n._kind); for (const c of n._children || []) kinds(c, out); return out; };

// The least room a node takes: text may shrink sideways but needs 1.2 × its size in height, flexible
// spacers shrink to nothing. A box with a fixed size must hold what is in it.
const vertical = (n) => (n._props.layout || (n._kind === 'widget' ? 'v' : 'h')) === 'v';
function least(n, k, where) {
  if (n._kind === 'spacer') return 0;
  if (n._kind === 'image') return n.imageSize[k];
  if (n._kind === 'text' || n._kind === 'date') return k === 'height' ? n.font.size * 1.2 * (n.lineLimit > 1 ? n.lineLimit : 1) : 0;
  const along = vertical(n) === (k === 'height');
  const pad = n._props.padding || [0, 0, 0, 0];
  const kids = n._children.map((c) => (c._kind === 'spacer' ? (along ? c.length || 0 : 0) : least(c, k, where)));
  const inner = (along ? kids.reduce((a, b) => a + b, 0) + (n.spacing || 0) * Math.max(0, kids.length - 1) : Math.max(0, ...kids)) + (k === 'height' ? pad[0] + pad[2] : pad[1] + pad[3]);
  const own = n._kind === 'stack' && n.size && n.size[k] > 0 ? n.size[k] : 0;
  if (own) assert.ok(inner <= own + 0.7, `${where}: ${k} ${inner.toFixed(1)} in a box of ${own}: ${widgetTexts(n).join('|')}`);
  return own || inner;
}

// Every text with the weakest contrast on what is behind it.
function readings(n, behind = [[0, 0, 0]], out = []) {
  let back = behind;
  if (n.backgroundGradient) back = n.backgroundGradient.colors.flatMap((c) => behind.map((b) => C.over(C.rgba(c), b)));
  else if (n.backgroundColor) back = behind.map((b) => C.over(C.rgba(n.backgroundColor), b));
  for (const c of n._children) {
    if (c._kind === 'text' || c._kind === 'date') out.push({ text: c.text || 'timer', size: c.font.size, ratio: Math.min(...back.map((b) => C.contrast(C.over(C.rgba(c.textColor), b), b))) });
    else if (c._kind === 'stack') readings(c, back, out);
  }
  return out;
}

test('every state in every skin: complete, readable, tappable, and within the smallest iPhone', async () => {
  for (const state of Object.keys(STATES)) for (const style of Object.keys(STYLES)) for (const day of [0, 1, 2]) for (const legacy of [false, true]) {
    const where = `${state} ${style} day ${day}${legacy ? ' legacy' : ''}`;
    const before = { ...drawStats };
    const { widget } = await page(NOW, state, style, { day, legacy });
    assert.ok(drawStats.contexts - before.contexts <= 9 && drawStats.ops - before.ops < 160, `${where}: ${drawStats.contexts - before.contexts} canvases, ${drawStats.ops - before.ops} operations`);
    const texts = widgetTexts(widget);
    assert.ok(!/undefined|NaN|\bnull\b|\[object|Invalid|Infinity/.test(texts.join('|')), `${where}: ${texts.join('|')}`);
    assert.ok(tapTargets(widget).every((t) => t.visible && (t.id || t.url)), where);
    assert.ok(least(widget, 'height', where) <= 345, `${where}: ${least(widget, 'height', where)} pt high`);
    assert.ok(least(widget, 'width', where) <= 329, `${where}: ${least(widget, 'width', where)} pt wide`);
    // The night view is dim on purpose. The bar is not this page's.
    for (const child of widget._children.slice(0, -1).filter((c) => c._kind === 'stack')) {
      const page0 = widget.backgroundGradient ? widget.backgroundGradient.colors.map(C.rgba) : [C.rgba(widget.backgroundColor)];
      for (const r of readings(child, page0)) assert.ok(r.ratio >= (style === 'night' ? 2.4 : r.size >= 11 ? 4.4 : 2.9), `${where}: contrast ${r.ratio.toFixed(2)} for ${r.text}`);
    }
  }
});

test('at every moment the page draws, also when little is known', async () => {
  for (const [at] of MOMENTS) for (const state of ['empty', 'full', 'running']) {
    const { widget, ctx } = await page(at, state, 'aurora');
    assert.equal(kinds(widget).includes('date'), ctx.study.running, `${at} ${state}`);
    assert.ok(least(widget, 'height', at) <= 345, `${at} ${state}`);
  }
});

test('study: two buttons and the week, or a live ring with the end and a way to stop', async () => {
  const ids = (w) => tapTargets(w).map((t) => t.id).filter(Boolean);
  const idle = (await page(NOW, 'full')).widget;
  assert.ok(['study:25', 'study:50', 'food:next'].every((id) => ids(idle).includes(id)) && !ids(idle).includes('study:stop'));
  const texts = widgetTexts(idle);
  for (const t of ['今天讀了 75 分鐘', '25 分鐘', '50 分鐘', '一週共 2.9 小時', '四', '三', '今晚吃', '珍飽便當', '第 3 次抽', '再抽一次', 'Lv.7', '400/500', '連續 12 天']) assert.ok(texts.includes(t), `${t} in ${texts.join('|')}`);
  const { widget: on, ctx } = await page(NOW, 'running');
  assert.ok(ids(on).includes('study:stop') && !ids(on).includes('study:25'));
  assert.ok(['讀書中', '到 20:07', '結束'].every((t) => widgetTexts(on).includes(t)));
  assert.ok(!widgetTexts(on).some((t) => /次抽$/.test(t))); // only from the second time on
  assert.equal(ctx.study.progress, 8 / 25);
  const none = (await page(NOW, 'empty')).widget;
  assert.ok(['今晚吃什麼', '抽一間', 'Lv.1', '0/200', '打勾點火', '明天打開'].every((t) => widgetTexts(none).includes(t)), widgetTexts(none).join('|'));
  assert.ok(!widgetTexts(none).some((t) => /今天讀了|一週共/.test(t)));
});

test('＋ opens the quick add; old Scriptable versions open the app instead of running an action', async () => {
  const add = tapTargets((await page(NOW, 'empty')).widget).find((t) => t.url && t.url.endsWith('tab=add'));
  assert.ok(add && add.visible);
  const old = tapTargets((await page(NOW, 'full', 'bento', { legacy: true })).widget);
  assert.ok(old.length >= 12 && old.every((t) => !t.id && t.url));
});

test('no list of places at all: the card asks for one instead of drawing from nothing', async () => {
  const ctx = await contextAt(NOW, {});
  const f = M.toolsModel({ ...ctx, food: { ...ctx.food, list: [] } }).food;
  assert.equal(f.none, true);
});

test('names of exams: all in the same short form, and never cut in the middle of a word that matters', () => {
  const say = (name, max) => M.examShort(name, max, COURSES);
  assert.deepEqual(['計算機概論/計算機程式 期中考', '普通物理（一） 期中考', '微積分 期末考', 'C++ 期末考', '計算機程式 期末考'].map((n) => say(n, 6.05)), ['計概期中', '普物期中', '微積分期末', 'C++期末', 'C++期末']);
  assert.deepEqual([say('數位系統設計 期中考', 6.05), say('數位系統設計 期中考', 4.05)], ['數位設計期中', '數位期中']);
  assert.deepEqual([say('BESTEP 說寫場', 6.05), say('BESTEP 說寫場', 4.05)], ['BESTEP', 'BESTEP']);
  assert.deepEqual([say('機車駕照（苓雅監理站）', 4.05), say('國際商務領導英語（高級） 期末考', 4.05), say('學術英語：化學實驗寫作與表達 小考', 4.05)], ['機車駕照', '商務期末', '英語小考']);
  assert.ok(COURSES.every((c) => ['期中考', '期末考'].every((t) => { const s = say(`${c.name} ${t}`, 4.05); return estimate(s, 1, 'semibold') <= 4.4 && s.endsWith(t.slice(0, 2)); })));
  assert.equal(say('', 4), '');
});

test('the shelf: old to new, then the chest of the next exam, then what is still out there', () => {
  const view = (n, chest = { name: '計算機程式 期末考', key: '2026-12-24', days: 1 }) => ({ loot: LOOT.slice(0, n).reverse().map((x) => ({ ...x, label: ITEMS.find((i) => i.id === x.item).name })), chest });
  const line = (g, o) => M.shelf(g, COURSES, o).map((x) => `${x.kind}:${x.item}`);
  const page0 = { n: 4, fill: true, max: 6 };
  assert.deepEqual(line(view(5), page0), ['loot:disk', 'loot:apple', 'loot:gate', 'chest:chest']);
  assert.deepEqual(line(view(1), page0), ['loot:integral', 'chest:chest', 'empty:apple', 'empty:gate']);
  assert.deepEqual(line(view(5, null), page0), ['loot:quill', 'loot:disk', 'loot:apple', 'loot:gate']);
  assert.deepEqual(line(view(0, null), page0), ['empty:integral', 'empty:apple', 'empty:gate', 'empty:mouse']);
  assert.deepEqual(line(view(0, null), { n: 4 }), []); // the style hides the row then
  const all = { loot: ITEMS.map((i, k) => ({ id: String(k), item: i.id, label: i.name, name: '', key: '2026-11-06' })), chest: null };
  assert.equal(M.shelf(all, COURSES, page0).length, 4);
  assert.equal(M.shelf(view(5), COURSES, page0)[2].exam, '11/6'); // no name: the day it was
  assert.deepEqual([0, 1, 2, 5].map((d) => M.opens(d, true)), ['今天打開', '明天打開', '後天打開', '5 天後打開']);
  assert.equal(M.opens(12), '12 天後');
});

test('minutes in words', () => {
  assert.deepEqual([5, 75, 119, 120, 150, 240].map(M.duration), ['5 分鐘', '75 分鐘', '119 分鐘', '2 小時', '2 小時 30 分', '4 小時']);
});

// ---------------------------------------------------------------- the pixel maps

// RGBA PNG (no palette, no interlace) → { w, h, at(x, y) → '#RRGGBB' | null }
function readPng(file) {
  const b = fs.readFileSync(file);
  const [w, h] = [b.readUInt32BE(16), b.readUInt32BE(20)];
  assert.deepEqual([b[24], b[25], b[28]], [8, 6, 0], file);
  const parts = [];
  for (let p = 8; p < b.length; p += 12 + b.readUInt32BE(p)) if (b.toString('latin1', p + 4, p + 8) === 'IDAT') parts.push(b.subarray(p + 8, p + 8 + b.readUInt32BE(p)));
  const raw = zlib.inflateSync(Buffer.concat(parts));
  const px = Buffer.alloc(w * h * 4);
  const paeth = (a, c, d) => { const q = a + c - d; const [x, y, z] = [Math.abs(q - a), Math.abs(q - c), Math.abs(q - d)]; return x <= y && x <= z ? a : y <= z ? c : d; };
  for (let y = 0; y < h; y++) for (let i = 0; i < w * 4; i++) {
    const o = y * w * 4 + i;
    const [a, c, d] = [i >= 4 ? px[o - 4] : 0, y ? px[o - w * 4] : 0, y && i >= 4 ? px[o - w * 4 - 4] : 0];
    const f = raw[y * (w * 4 + 1)];
    px[o] = raw[y * (w * 4 + 1) + 1 + i] + [0, a, c, (a + c) >> 1, paeth(a, c, d)][f];
  }
  return { w, h, size: b.length, at: (x, y) => { const o = (y * w + x) * 4; return px[o + 3] ? `#${px.toString('hex', o, o + 3).toUpperCase()}` : null; } };
}

test('every treasure has a 16×16 map with a dark outline, and its picture shows the same', () => {
  const ids = [...ITEMS.map((i) => i.id), 'chest'];
  assert.deepEqual(Object.keys(loot.maps).sort(), [...ids, 'flame'].sort());
  for (const id of ids) {
    const rows = loot.maps[id];
    assert.ok(rows.length === 16 && rows.every((r) => r.length === 16 && /^[A-Z.]+$/.test(r)), id);
    const used = new Set(rows.join('').replace(/\./g, ''));
    assert.ok([...used].every((k) => /^#[0-9A-F]{6}$/.test(loot.colors[k])) && used.has('K') && used.size >= 5, `${id}: ${[...used]}`);
    // Whatever touches the outside is outline, apart from sparks and ink that stand alone.
    const at = (x, y) => (rows[y] && rows[y][x]) || '.';
    let open = 0;
    rows.forEach((r, y) => [...r].forEach((k, x) => { if (k !== '.' && k !== 'K' && [[0, 1], [1, 0], [0, -1], [-1, 0]].some(([i, j]) => at(x + i, y + j) === '.')) open += 1; }));
    assert.ok(open <= 9, `${id}: ${open} pixels without an outline`);
    const png = readPng(path.join(ROOT, 'art', `rpg-loot-${id}-1.png`));
    assert.deepEqual([png.w, png.h], [96, 96], id);
    assert.ok(png.size < 3000, id);
    for (let y = 0; y < 96; y++) for (let x = 0; x < 96; x++) assert.equal(png.at(x, y), loot.colors[at(Math.floor(x / 6), Math.floor(y / 6))] || null, `${id} at ${x}, ${y}: run scripts/art/rpg_loot.py`);
  }
});

test('painting takes one fill per colour and covers exactly the map', () => {
  const { ui } = makeEnv(envs.new, { now: new Date(0) });
  for (const [id, rows] of Object.entries(loot.maps)) {
    const seen = {};
    for (const [hex, runs] of loot.runsOf(id)) for (const [x, y, n] of runs) for (let i = 0; i < n; i++) { assert.ok(!seen[`${x + i},${y}`]); seen[`${x + i},${y}`] = hex; }
    rows.forEach((r, y) => [...r].forEach((k, x) => assert.equal(seen[`${x},${y}`], loot.colors[k], id)));
    const before = drawStats.ops;
    const cv = createCanvas(ui, 40, 40, { scale: 3 });
    loot.paint(ui, cv, id, 2, 2, 2);
    assert.equal(drawStats.ops - before, loot.runsOf(id).length);
    loot.paint(ui, cv, id, 2, 2, 2, ui.c('#FFFFFF'));
    assert.equal(drawStats.ops - before, loot.runsOf(id).length + 1);
  }
});
