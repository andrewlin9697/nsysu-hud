'use strict';
// 高鐵車票: what is printed on the ticket, what happens when it leaves, and the widget in every situation.
const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../src/lib/time');
const { demoAdapter, scenarioAdapter } = require('../src/dev/scenario');
const { widgetTexts, tapTargets, drawStats } = require('../src/dev/fake-scriptable');
const { draw, contextAt, MOMENTS } = require('../scripts/preview-html');
const { printed, nextThings, LOOKS, STATIONS } = require('../src/widget/styles/ticket');

const rides = (now) => demoAdapter(now, { rides: true });
const only = (title, start, end) => (now) => scenarioAdapter(now, { calendar: [{ title, start: T.parseTime(start), end: T.parseTime(end || start), allDay: false, location: null, notes: null, calendar: '個人' }] });
const dates = (n, out = []) => { if (n._kind === 'date') out.push(n.date); for (const c of n._children || []) dates(c, out); return out; };
const BAD = /undefined|NaN|\bnull\b|\[object|THSR|HSR/i;

async function look(at, adapter, o = {}) {
  const before = drawStats.ops;
  const { widget, ctx } = await draw({ at, style: 'ticket', adapter, ...o });
  const texts = widgetTexts(widget);
  const all = texts.join('|');
  assert.ok(!BAD.test(all), `${at}: ${all}`);
  assert.ok(tapTargets(widget).every((t) => t.visible && (t.id || t.url)), at);
  assert.ok(drawStats.ops - before < 200, `${at}: ${drawStats.ops - before} operations`);
  return { widget, ctx, texts, all, timers: dates(widget) };
}

test('the calendar line becomes a ticket that counts down to its departure', async () => {
  const r = await look('2026-12-27T20:00', rides);
  for (const s of ['0653', '12/28（一）', '14:55', '左營', '7 車', '12A', '還有', '後開車']) assert.ok(r.texts.includes(s), `${s}: ${r.all}`);
  assert.deepEqual(r.timers, [T.parseTime('2026-12-28T14:55')]);
  assert.ok(!r.all.includes('高鐵 0653'), r.all); // not again among the next things
  const two = await look('2027-01-08T12:00', rides);
  for (const s of ['1322', '左營', '台中', '18:10', '3 車', '5E']) assert.ok(two.texts.includes(s), `${s}: ${two.all}`);
  for (const s of STATIONS) assert.ok(two.texts.includes(s), s);
});

test('after departure: 已開車, and the next thing takes over the countdown', async () => {
  const r = await look('2026-12-28T14:57', rides);
  assert.ok(r.texts.includes('已開車') && !r.texts.includes('後開車'), r.all);
  assert.ok(!r.timers.some((d) => d.getTime() === T.parseTime('2026-12-28T14:55').getTime()));
  // An hour before something else: its timer has to be somewhere.
  const both = (now) => scenarioAdapter(now, { calendar: [['高鐵 0653 左營 14:55 7車12A', '2026-12-28T14:55', '2026-12-28T16:30'], ['看牙醫', '2026-12-28T15:30', '2026-12-28T16:00']].map(([title, a, b]) => ({ title, start: T.parseTime(a), end: T.parseTime(b), allDay: false, location: null, notes: null, calendar: '個人' })) });
  const next = await look('2026-12-28T14:58', both);
  assert.equal(next.ctx.focus.hero.title, '看牙醫');
  assert.ok(next.texts.includes('看牙醫') && next.texts.includes('15:30'), next.all);
  assert.deepEqual(next.timers, [T.parseTime('2026-12-28T15:30')]);
});

test('missing pieces are left out, known ones are printed', async () => {
  const p = async (title, at = '2026-12-28T10:00') => { const ctx = await contextAt(at, {}, only(title, '2026-12-28T14:55')); return printed(ctx.focus, ctx); };
  assert.deepEqual(await p('高鐵 左營 14:55').then((t) => [t.head, t.route, t.chips, t.arrive]), ['高鐵', ['左營'], [], '']);
  assert.deepEqual(await p('高鐵 0653 14:55').then((t) => [t.head, t.route, t.line]), ['0653', [], '']);
  assert.deepEqual(await p('高鐵 0653 左營 14:55 台北 16:30 7車12A').then((t) => [t.route, t.arrive, t.chips]), [['左營', '台北'], '16:30 到', ['7 車', '12A']]);
  for (const title of ['高鐵 左營 14:55', '高鐵 0653 14:55', '高鐵 0803 台南→南港 14:55 16:58 10車1E']) for (const day of [0, 1, 2]) await look('2026-12-28T10:00', only(title, '2026-12-28T14:55'), { day });
});

test('the ticket keeps its colour over midnight', async () => {
  const stub = async (at, day) => (await look(at, rides, { day })).widget.backgroundColor.hex;
  assert.equal(await stub('2026-12-27T20:00', 4), await stub('2026-12-28T10:00', 5));
  assert.equal(LOOKS[0].stub, '#F2690F'); // the orange of the approved picture
});

test('without a ride the hero is on the ticket, at every moment and size', async () => {
  for (const [at] of [...MOMENTS, ['2026-12-24T17:15'], ['2027-02-22T09:00'], ['2026-11-09T20:00']]) {
    for (const o of [{}, { day: 1, legacy: true }, { day: 2, width: 329, height: 345 }]) {
      const r = await look(at, demoAdapter, o);
      const h = r.ctx.focus.hero;
      assert.ok(r.texts.includes(h.big) && r.texts.includes(h.title), `${at}: ${r.all}`);
      assert.equal(r.timers.length, h.target ? 1 : 0, at);
      assert.ok(nextThings(r.ctx.focus, r.ctx).length <= 3);
    }
  }
});
