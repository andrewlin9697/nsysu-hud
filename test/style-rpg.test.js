'use strict';
// 打王: every preview moment in several variants, with and without pictures, old and new Scriptable.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { draw, contextAt, MOMENTS } = require('../scripts/preview-html');
const { widgetTexts, tapTargets, drawStats } = require('../src/dev/fake-scriptable');
const { STYLES } = require('../src/widget/large');
const { ROOT, readJson } = require('./helpers');

const rpg = STYLES.rpg;
const kinds = (n, out = []) => { out.push(n._kind); for (const c of n._children || []) kinds(c, out); return out; };
const hero = (o) => ({ kind: 'exam', label: '明天的考試', name: 'X', type: '', title: 'X', big: '1', unit: '', when: '', days: 1, progress: 0, course: null, ...o });

test('all moments: hero, live countdown, readable texts, tappable parts, small drawings', async () => {
  for (const [at] of MOMENTS) for (const day of [0, 1, 2, 7]) for (const noArt of [false, true]) for (const legacy of [false, true]) {
    const where = `${at} day ${day}${noArt ? ' no art' : ''}${legacy ? ' legacy' : ''}`;
    const before = { ...drawStats };
    const { widget, ctx } = await draw({ at, style: 'rpg', day, noArt, legacy });
    const h = ctx.focus.hero;
    const texts = widgetTexts(widget);
    const all = texts.join('|');
    assert.ok(all.includes(h.big), `${where}: ${h.big} missing in ${all}`);
    assert.ok(all.includes(h.name) || all.includes(h.title), `${where}: ${h.name} missing in ${all}`);
    assert.ok(!/undefined|NaN|\bnull\b|\[object/.test(all), `${where}: ${all}`);
    assert.equal(kinds(widget).includes('date'), !!h.target, where);
    const taps = tapTargets(widget);
    assert.ok(taps.length >= 9 && taps.every((t) => t.visible && (t.id || t.url)), where);
    assert.ok(drawStats.ops - before.ops < 200, `${where}: ${drawStats.ops - before.ops} operations`);
    assert.ok(drawStats.contexts - before.contexts <= 14, `${where}: ${drawStats.contexts - before.contexts} canvases`);
    assert.equal(!!widget.backgroundImage, !noArt, where);
    assert.ok(widget.backgroundImage || widget.backgroundGradient, where);
  }
});

test('pictures: whatever a day can ask for exists, at most two at a time, whole pixels, small files', () => {
  const need = new Set();
  const courses = readJson('config/courses.json').courses;
  for (let day = 0; day < 6; day++) {
    for (const kind of ['exam', 'now', 'class']) for (const course of [...courses, null]) need.add(rpg.files(rpg.stage(hero({ kind, course, title: course ? course.name : '機車駕照' }), day)));
    for (const kind of ['opening', 'event', 'deadline', 'date', 'todo', 'review', 'term', 'free']) need.add(rpg.files(rpg.stage(hero({ kind }), day)));
  }
  const names = new Set();
  for (const list of need) { assert.ok(list.length <= 2); for (const n of list) names.add(n); }
  let total = 0;
  for (const n of names) {
    assert.match(n, /^rpg-[a-z0-9-]+\.png$/);
    const png = fs.readFileSync(path.join(ROOT, 'art', n));
    const [w, h] = [png.readUInt32BE(16), png.readUInt32BE(20)];
    if (n.startsWith('rpg-bg-')) assert.deepEqual([w, h], [1056, 1053], n);
    else {
      const [pw, ph] = rpg.SIZE[n.startsWith('rpg-boss-') ? 'boss' : n.startsWith('rpg-mob-') ? 'mob' : 'thing'];
      assert.deepEqual([w, h], [pw * 3, ph * 3], `${n} is not shown 1:1 on a 3x phone`);
    }
    assert.ok(png.length <= 130 * 1024, `${n}: ${png.length}`);
    total += png.length;
  }
  assert.ok(total <= 700 * 1024, `${total}`);
  const unused = fs.readdirSync(path.join(ROOT, 'art')).filter((n) => n.startsWith('rpg-') && !names.has(n));
  assert.deepEqual(unused, []);
});

test('every course has its own boss and monster; next term\'s courses and other exams find one too', () => {
  const courses = readJson('config/courses.json').courses;
  const who = (o) => rpg.stage(hero(o), 0).who;
  assert.equal(new Set(courses.map((course) => who({ course, title: course.name }))).size, 8);
  assert.equal(new Set(courses.map((course) => who({ kind: 'class', course, title: course.name }))).size, 8);
  const next = (name) => who({ course: { id: 'NEW1', name }, title: `${name} 期中考` });
  assert.deepEqual(['微積分（二）', '普通物理（二）', '計算機程式（二）', '電路學', '英文（二）'].map(next), ['boss-calculus', 'boss-physics', 'boss-cpp', 'boss-digital', 'boss-book']);
  assert.equal(who({ title: 'BESTEP 說寫場' }), 'boss-book');
  assert.equal(who({ title: '機車駕照（苓雅監理站）' }), 'boss-exam');
  const pe = { kind: 'class', course: { id: 'PE1', name: '體育' }, title: '體育' };
  assert.match(who(pe), /^mob-/);
  assert.equal(who(pe), who(pe));
  assert.equal(who({ kind: 'date', title: '高鐵春節車票開賣' }), 'gate');
});

test('three places in turn for battles and for the winter break', () => {
  for (const kind of ['exam', 'class', 'now', 'term']) assert.equal(new Set([0, 1, 2].map((day) => rpg.stage(hero({ kind }), day).bg)).size, 3, kind);
});

test('HP is the time that is left; on holiday it fills up', () => {
  assert.equal(Math.round(rpg.hp(hero({ progress: 0.72 })) * 100), 28);
  assert.equal(rpg.hp(hero({ kind: 'now', progress: 1 })), 0);
  assert.equal(rpg.hp(hero({ kind: 'term', progress: 0.5 })), 0.5);
  assert.ok(rpg.hp(hero({ kind: 'term', progress: 0 })) > 0);
  assert.equal(rpg.hp(hero({ kind: 'free' })), 1);
});

test('a class says how many periods it takes, and which one is on', async () => {
  const at = async (when) => { const ctx = await contextAt(when, {}); return rpg.periodsOf(ctx.focus.hero, { ctx, now: ctx.now }); };
  assert.equal(await at('2026-10-23T08:20'), '連續 3 節');
  assert.equal(await at('2026-10-23T09:12'), '第 1／3 節');
  assert.equal(await at('2026-10-23T10:35'), '第 2／3 節');
  assert.equal(await at('2026-10-23T11:55'), '第 3／3 節');
  assert.equal(await at('2026-12-23T19:50'), ''); // an exam, not a class
});
