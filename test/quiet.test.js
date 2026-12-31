'use strict';
// Nobody is woken up or rung in class for something that can wait.
const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../src/lib/time');
const { wakeAt, holdOvernight } = require('../src/actions/quiet');
const { busySpans, afterBusy } = require('../src/widget/quiet');
const { buildContext } = require('../src/widget/context');
const { reminderPlan } = require('../src/widget/reminders');
const { run } = require('../src/widget/main');
const { createScriptableAdapter } = require('../src/widget/adapter-scriptable');
const { createScriptableEnv } = require('../src/dev/fake-scriptable');
const { scenarioAdapter, loadConfigs } = require('../src/dev/scenario');
const { makeForecast } = require('../src/dev/weather-gen');

const tp = (s) => T.parseTime(s.replace(' ', 'T'));
const cfg = loadConfigs();
const sem = cfg.semester;
const hm = (d) => (d ? `${T.md(T.dateKey(d))} ${T.hm(d)}` : null);

test('what the cloud finds at night waits until morning: 07:30 on a school day, 09:30 on a day off', () => {
  const at = (s) => hm(wakeAt(tp(s), sem));
  assert.equal(at('2026-10-21 03:50'), '10/21 07:30'); // a Wednesday
  assert.equal(at('2026-10-21 23:10'), '10/22 07:30');
  assert.equal(at('2026-10-23 23:10'), '10/24 09:30'); // Friday night → Saturday
  assert.equal(at('2026-10-24 08:00'), '10/24 09:30');
  assert.equal(at('2026-12-31 03:50'), '12/31 09:30'); // the break
  assert.deepEqual(['2026-10-21 07:30', '2026-10-21 12:00', '2026-10-21 22:59', '2026-10-24 09:30'].map(at), [null, null, null, null]);
});

test('only pushes without a time of their own are held, and the log says until when', () => {
  const pushes = [{ kind: 'notices', payload: { title: '新公告 1 則', message: 'x' } }, { kind: 'open', payload: { title: '開放預約', delay: '1798000000' } }, { cancel: 'abc' }];
  const log = [];
  const held = holdOvernight(pushes, tp('2026-10-21 03:50'), sem, (l) => log.push(l));
  assert.equal(held[0].payload.delay, String(tp('2026-10-21 07:30') / 1000));
  assert.deepEqual([held[1], held[2]], [pushes[1], pushes[2]]);
  assert.equal(pushes[0].payload.delay, undefined); // the input stays as it was
  assert.match(log.join(), /先不吵.*10\/21 07:30/);
  assert.equal(holdOvernight(pushes, tp('2026-10-21 12:00'), sem), pushes);
  assert.equal(holdOvernight(pushes, new Date(+tp('2026-10-21 07:29') + 30000), sem), pushes); // half a minute early isn't worth it
});

const ctxAt = (now, events = [], weather = null) => buildContext(tp(now), cfg, { calendar: { events }, state: { done: {}, settings: {} }, ...(weather ? { weather: { json: weather, fetchedAt: tp(now).toISOString() } } : {}) });
const ev = (title, start, end, location = null) => ({ title, start: tp(start), end: tp(end), allDay: false, location });

test('in class and during an exam the phone waits until it is over', () => {
  const ctx = ctxAt('2026-10-19 13:40', [ev('普物 小考3', '2026-10-19 19:00', '2026-10-19 20:00')]);
  const free = (s) => hm(afterBusy(tp(s), busySpans(ctx)));
  assert.equal(free('2026-10-19 14:00'), '10/19 16:01'); // 英語化學 13:10–16:00
  assert.equal(free('2026-10-19 19:30'), '10/19 20:01');
  assert.equal(free('2026-10-19 12:30'), '10/19 12:30');
  assert.equal(free('2026-10-20 09:10'), '10/20 12:01'); // tomorrow counts too
});

test('the closing card rings after class', async () => {
  const card = async (when) => {
    const now = tp(when);
    const a = scenarioAdapter(now);
    const env = createScriptableEnv({ runsInWidget: true, family: 'large', now: () => now, events: [], fetch: (u) => a.fetch(u) });
    await run({ globals: env.globals, adapter: { ...createScriptableAdapter(env.globals), now: () => now } });
    const n = env.record.scheduled.find((x) => /^收盤/.test(x.title));
    return n ? hm(n.at) : null;
  };
  assert.deepEqual([await card('2026-10-19T14:00'), await card('2026-10-21T14:00')], ['10/19 16:01', '10/21 14:00']);
});

test('the umbrella: 07:30 for class, later on a day off, in the break only when going out', () => {
  const rain = (key) => makeForecast(T.addDays(key, -1), { rain: { [key]: { from: 15, to: 17, pop: 70, mm: 1.2 } } });
  const plan = (now, key, events) => { const n = ctxAt(now, events, rain(key)).weather.notification; return n.action === 'schedule' ? hm(n.at) : n.action; };
  assert.equal(plan('2026-10-20 20:00', '2026-10-21'), '10/21 07:30');
  assert.equal(plan('2026-10-23 20:00', '2026-10-24'), '10/24 09:30');
  assert.equal(plan('2026-10-23 20:00', '2026-10-24', [ev('社團', '2026-10-24 09:00', '2026-10-24 17:00')]), '10/24 08:00');
  assert.equal(plan('2027-01-12 20:00', '2027-01-13'), 'cancel');
  assert.equal(plan('2027-01-12 20:00', '2027-01-13', [ev('看牙醫', '2027-01-13 14:00', '2027-01-13 15:00')]), '1/13 09:30');
});

test('the reminder to leave mentions rain that comes before the last class is over', () => {
  const body = (key, from) => reminderPlan(ctxAt(`${key} 07:00`, [], makeForecast(key, { rain: { [key]: { from, to: from + 1, pop: 80, mm: 1 } } }))).find((n) => /^該出門了/.test(n.title)).body;
  assert.match(body('2026-10-19', 14), /14 點後會下雨，記得帶傘$/); // class until 16:00
  assert.match(body('2026-10-19', 9), /　記得帶傘$/);
  assert.ok(!/傘/.test(body('2026-10-21', 15))); // over at noon
});
