'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
require('../src/widget/hidden').clear(); // the rules are tested with everything visible
const T = require('../src/lib/time');
const { DEFAULT_ROTATION, styleFor, rotationOf } = require('../src/widget/rotation');
const { cleanState, applyAction } = require('../src/widget/state');
const { tp, readJson } = require('./helpers');

const now = tp('2026-12-24 10:00');
const start = () => cleanState(null, now);

test('a different style every day, all of them within one round', () => {
  const cfg = readJson('config/styles.json');
  const days = Array.from({ length: DEFAULT_ROTATION.length }, (_, i) => styleFor(T.addDays('2026-12-24', i), cfg).name);
  assert.deepEqual([...days].sort(), [...DEFAULT_ROTATION].sort());
  assert.equal(styleFor(T.addDays('2026-12-24', DEFAULT_ROTATION.length), cfg).name, styleFor('2026-12-24', cfg).name);
  assert.equal(styleFor('2026-12-25', cfg).name, 'orbit'); // the new styles came in after this day
  assert.equal(styleFor('2026-12-01', cfg).name.length > 0, true); // before the epoch
});

test('config decides the pool; unknown names are ignored and an empty list falls back', () => {
  assert.deepEqual(rotationOf({ rotation: ['rpg', 'nope', 'rpg', 'bay'] }), ['rpg', 'bay']);
  assert.deepEqual(rotationOf({ rotation: [] }), DEFAULT_ROTATION);
  assert.deepEqual(rotationOf(null), DEFAULT_ROTATION);
});

test('換風格 moves on and lasts until midnight', () => {
  const cfg = readJson('config/styles.json');
  const a = styleFor('2026-12-24', cfg, start()).name;
  const s1 = applyAction(start(), { id: 'style:next' }, now).state;
  const b = styleFor('2026-12-24', cfg, s1).name;
  assert.notEqual(a, b);
  const s2 = applyAction(s1, { id: 'style:next' }, now).state;
  assert.equal(new Set([a, b, styleFor('2026-12-24', cfg, s2).name]).size, 3);
  assert.equal(cleanState(s2, tp('2026-12-25 00:05')).style, null);
});

test('a style that crashed is skipped; if all of them did, the original layout is used', () => {
  const cfg = readJson('config/styles.json');
  const name = styleFor('2026-12-24', cfg).name;
  assert.notEqual(styleFor('2026-12-24', cfg, { badStyles: { [name]: '2026-12-31' } }).name, name);
  assert.equal(styleFor('2026-12-24', cfg, { badStyles: Object.fromEntries(DEFAULT_ROTATION.map((k) => [k, '2026-12-31'])) }).name, 'classic');
});

test('tabs open on tap and fall back to the main view after a while', () => {
  const s = applyAction(start(), { id: 'tab:stocks' }, now).state;
  assert.equal(s.tab, 'stocks');
  assert.equal(cleanState(s, tp('2026-12-24 10:05')).tab, 'stocks');
  assert.equal(cleanState(s, tp('2026-12-24 10:20')).tab, 'main');
  assert.equal(applyAction(start(), { id: 'tab:nope' }, now).state.tab, 'main');
});

test('ticking an item remembers it; an iPhone reminder is also completed', () => {
  const r = applyAction(start(), { id: 'done:rem:ABC' }, now);
  assert.equal(r.complete, 'ABC');
  assert.ok(r.state.done['rem:ABC']);
  assert.equal(applyAction(start(), { id: 'done:cal:交作業|2026-12-25' }, now).complete, null);
  assert.deepEqual(cleanState(r.state, tp('2027-03-15 10:00')).done, {}); // forgotten after 60 days
});

test('player buttons step through the queue and never go below the first item', () => {
  let s = applyAction(start(), { id: 'play:next' }, now).state;
  s = applyAction(s, { id: 'play:next' }, now).state;
  assert.equal(s.play.n, 2);
  s = applyAction(applyAction(applyAction(s, { id: 'play:prev' }, now).state, { id: 'play:prev' }, now).state, { id: 'play:prev' }, now).state;
  assert.equal(s.play, null);
});

test('refresh asks for new data; garbage in storage or from a button is harmless', () => {
  assert.equal(applyAction(start(), { id: 'refresh' }, now).refresh, true);
  for (const g of [null, 'x', [], { tab: 5, done: 'no', style: { date: '2026-12-24', n: 'x' }, badStyles: [] }]) assert.equal(cleanState(g, now).tab, 'main');
  for (const a of [null, {}, { id: 7 }, { id: '' }]) assert.equal(applyAction(start(), a, now).state.tab, 'main');
});

test('every variant of a style gets its turn: `day` goes up by one each time it returns', () => {
  const cfg = {};
  const seen = {};
  for (let i = 0; i < 80; i++) {
    const s = styleFor(T.addDays('2026-12-24', i), cfg);
    (seen[s.name] = seen[s.name] || []).push(s.day);
  }
  for (const [name, list] of Object.entries(seen)) {
    assert.deepEqual(list.map((d) => d - list[0]), list.map((_, i) => i), name);
    assert.equal(new Set(list.map((d) => d % 4)).size, 4, name);
  }
});

test('換風格 at night: the first tap leaves the dim view, the next one changes the style', () => {
  const { currentStyle } = require('../src/widget/large');
  const now = tp('2026-12-24 01:10');
  const ctx = { today: '2026-12-24', cfg: { styles: {} }, focus: { night: true } };
  const s0 = cleanState({}, now);
  assert.equal(currentStyle(ctx, s0).name, 'night');
  const s1 = cleanState(applyAction(s0, { id: 'style:next' }, now).state, now);
  const base = styleFor('2026-12-24', {}, s0).name;
  assert.equal(currentStyle(ctx, s1).name, base);
  const s2 = cleanState(applyAction(s1, { id: 'style:next' }, now).state, now);
  assert.notEqual(currentStyle(ctx, s2).name, base);
  assert.notEqual(currentStyle(ctx, s2).name, 'night');
  // The next night is dim again.
  const later = tp('2026-12-25 01:10');
  assert.equal(currentStyle({ ...ctx, today: '2026-12-25' }, cleanState(s2, later)).name, 'night');
  // By day a tap changes the style at once.
  const noon = tp('2026-12-24 12:00');
  assert.equal(applyAction(cleanState({}, noon), { id: 'style:next' }, noon).state.style.n, 1);
});

test('canvas shapes: corners are limited to half a side, or iOS would stop the widget', () => {
  const { createScriptableEnv } = require('../src/dev/fake-scriptable');
  const { createUi } = require('../src/widget/ui');
  const { createCanvas } = require('../src/widget/draw');
  const sc = createScriptableEnv({ runsInWidget: true }).globals;
  const ui = createUi(sc);
  const cv = createCanvas(ui, 100, 50);
  for (const [w, h, r] of [[40, 10, 5], [40, 10, 99], [3, 30, 8], [0.4, 0.4, 2], [10, 5.4, 2.7]]) cv.round(1, 1, w, h, r, ui.c('#FFFFFF'));
  cv.round(1, 1, 0, 10, 4, ui.c('#FFFFFF')); // nothing to draw
  cv.round(1, 1, -5, 10, 4, ui.c('#FFFFFF'));
  assert.equal(cv.done()._src.ops.length, 5);
  assert.throws(() => new sc.Path().addRoundedRect(new sc.Rect(0, 0, 10, 10), 6, 6), /圓角/);
});
