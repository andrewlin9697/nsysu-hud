'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const A = require('../src/actions/activities');
const { tp, readJson, configs } = require('./helpers');

const { courses, semester } = configs();
const cfg = readJson('config/activities.json');
const TYPES = readJson('fixtures/eears-event-types.json');
const EVENTS = readJson('fixtures/eears-events.json');
const rules = Object.fromEntries(TYPES.data.map((t) => [t.code, t.openRule]));

// The evening-before reminder has its own tests below; elsewhere only the 5-minute one is on.
const plan = (prev, now, events = EVENTS, extra = {}) =>
  A.planActivities(prev, TYPES, events, { now, cfg: { ...cfg, remindEveAt: '', ...extra }, courses, semester });
const kinds = (r) => r.pushes.map((p) => p.kind);
const unix = (s) => String(Math.floor(tp(s).getTime() / 1000));
const withEvent = (id, patch) => EVENTS.map((e) => (e.id === id ? { ...e, ...patch } : e));

test('opening rules from /api/event-types (English Club checked against the site: 11/4 → 10/28 12:00)', () => {
  assert.equal(A.openDateKey('2026-11-02', rules.english_table), '2026-11-01');
  assert.equal(A.openDateKey('2026-11-02', rules.job_talk), '2026-10-26');
  assert.equal(A.openDateKey('2026-11-04', rules.english_club), '2026-10-28');
  assert.equal(A.openDateKey('2026-11-05', rules.english_club), '2026-11-04'); // a Thursday session: the day before
  assert.equal(A.openAt('2026-11-04', rules.english_club).toISOString(), tp('2026-10-28 12:00').toISOString());
  assert.equal(A.openDateKey('2026-11-02', { type: 'lottery', hour: 9 }), null);
});

test('class clash: overlap is a conflict, a class ending < 10 minutes before is tight', () => {
  // Monday: 英語化學 13:10–16:00
  assert.deepEqual(A.classClash('2026-11-02', 16 * 60, 17 * 60, courses, semester).tight, { course: '英語化學', start: '13:10', end: '16:00' });
  assert.equal(A.classClash('2026-11-02', 16 * 60 + 10, 17 * 60, courses, semester).tight, null);
  assert.equal(A.classClash('2026-11-02', 14 * 60, 15 * 60, courses, semester).conflict.course, '英語化學');
  assert.deepEqual(A.classClash('2026-10-25', 14 * 60, 15 * 60, courses, semester), { conflict: null, tight: null }); // 光復節
});

test('first run on Mon 10/26 10:00: reminders for the next 70 hours are scheduled at 11:55, no other pushes', () => {
  const r = plan(null, tp('2026-10-26 10:00'));
  assert.deepEqual(kinds(r), ['activities-open', 'activities-open']);
  const [mon, wed] = r.pushes.map((p) => p.payload);

  assert.equal(mon.title, '12:00 開放預約：Job Talk');
  assert.equal(mon.delay, unix('2026-10-26 11:55'));
  assert.equal(mon.sequence_id, 'eears-open-20261026-1200');
  assert.equal(mon.priority, 4);
  assert.equal(mon.click, 'https://emieears-siwan.nsysu.edu.tw/events');
  assert.equal(mon.message, [
    '11/2（一）16:00–17:00 Job Talk・中山貨櫃創業基地 1樓－角落討論室',
    '　⚠︎ 英語化學 16:00 下課，注意別遲到',
    '11/2（一）17:00–18:00 Job Talk・中山貨櫃創業基地 1樓－角落討論室',
    '5 分鐘後開放，點開直接到預約頁',
  ].join('\n'));

  assert.equal(wed.title, '12:00 開放預約：English Club、Job Talk');
  assert.equal(wed.delay, unix('2026-10-28 11:55'));
  assert.match(wed.message, /^11\/4（三）12:00–13:00 English Club・TED教室\(SW1008\)\n　⚠︎ 計概 12:00 下課，注意別遲到\n/);

  assert.equal(r.state.firstRun, true);
  assert.deepEqual(Object.keys(r.state.scheduled), ['eears-open-20261026-1200', 'eears-open-20261028-1200']);
  assert.equal(r.state.events.find((e) => e.id === 460).openAt, tp('2026-10-28 12:00').toISOString());
  assert.equal(r.state.errors.length, 0);
});

test('English Table opens the day before: Sunday 11/1 12:00 for Monday 11/2', () => {
  const r = plan(null, tp('2026-10-30 18:00'));
  const sun = r.pushes.find((p) => p.payload.sequence_id === 'eears-open-20261101-1200').payload;
  assert.equal(sun.title, '12:00 開放預約：English Table');
  assert.equal(sun.delay, unix('2026-11-01 11:55'));
  assert.match(sun.message, /^11\/2（一）12:10–12:55 English Table・圖資大樓 10樓 西灣廣場\n11\/2（一）16:10–16:55 English Table/);
});

test('later runs do not re-send an unchanged reminder, but do after 12 hours or when it changes', () => {
  const first = plan(null, tp('2026-10-26 10:00'));
  assert.equal(plan(first.state, tp('2026-10-26 10:10')).pushes.length, 0);

  const later = plan(first.state, tp('2026-10-26 22:05'));
  assert.deepEqual(later.pushes.map((p) => p.payload.sequence_id), ['eears-open-20261028-1200']); // 10/26 has passed

  const moved = plan(first.state, tp('2026-10-26 10:10'), withEvent(474, { location: '圖資大樓 10樓 西灣廣場' }));
  assert.deepEqual(moved.pushes.map((p) => p.payload.sequence_id), ['eears-open-20261028-1200']);
  assert.match(moved.pushes[0].payload.message, /16:00–17:00 Job Talk・圖資大樓 10樓 西灣廣場/);
});

test('a reminder about to fire is left alone, and kept for a day after it fired', () => {
  const first = plan(null, tp('2026-10-26 10:00'));
  const near = plan(first.state, tp('2026-10-26 11:54'));
  assert.equal(near.pushes.length, 0);
  assert.ok(near.state.scheduled['eears-open-20261026-1200']);
  const after = plan(near.state, tp('2026-10-26 12:30'));
  assert.equal(after.pushes.length, 0);
  assert.ok(after.state.scheduled['eears-open-20261026-1200']);
});

test('sessions removed before their opening → the pending reminder is cancelled', () => {
  const first = plan(null, tp('2026-10-26 10:00'));
  const r = plan(first.state, tp('2026-10-26 10:10'), EVENTS.filter((e) => ![473, 492].includes(e.id)));
  assert.deepEqual(r.pushes, [{ kind: 'activities-cancel', cancel: 'eears-open-20261026-1200' }]);
  assert.equal(r.state.scheduled['eears-open-20261026-1200'], undefined);
});

test('new sessions are pushed after the first run, with when they open', () => {
  const first = plan(null, tp('2026-10-26 10:00'));
  const extra = { ...EVENTS.find((e) => e.id === 473), id: 999, date: '2026-11-16', availableSpots: 10 };
  const r = plan(first.state, tp('2026-10-26 10:10'), [...EVENTS, extra]);
  assert.deepEqual(kinds(r), ['activities-new']);
  assert.equal(r.pushes[0].payload.title, 'EEARS 新增場次：Job Talk');
  assert.equal(r.pushes[0].payload.message, '11/16（一）16:00–17:00 Job Talk　11/9 12:00 開放\n　⚠︎ 英語化學 16:00 下課，注意別遲到');
  assert.equal(plan(r.state, tp('2026-10-26 10:20'), [...EVENTS, extra]).pushes.length, 0);
});

test('a full session that frees up a spot is pushed once', () => {
  const full = withEvent(473, { availableSpots: 0 });
  const a = plan(null, tp('2026-10-26 12:30'), full);
  const b = plan(a.state, tp('2026-10-26 12:40'), withEvent(473, { availableSpots: 1 }));
  assert.deepEqual(kinds(b), ['activities-freed']);
  assert.equal(b.pushes[0].payload.title, '有空位了：Job Talk 11/2 16:00');
  assert.match(b.pushes[0].payload.message, /11\/2（一）16:00–17:00 Job Talk　剩 1 位/);
  const c = plan(b.state, tp('2026-10-26 12:50'), full);
  const d = plan(c.state, tp('2026-10-26 13:00'), withEvent(473, { availableSpots: 2 }));
  assert.equal(d.pushes.length, 0);
});

test('no freed-spot push before booking opens or after the 2-hour cutoff', () => {
  const full = withEvent(375, { availableSpots: 0 }); // English Table 11/3 12:10, opens 11/2 12:00
  const a = plan(null, tp('2026-11-02 11:00'), full);
  assert.equal(plan(a.state, tp('2026-11-02 11:10'), withEvent(375, { availableSpots: 3 })).pushes.filter((p) => p.kind === 'activities-freed').length, 0);
  const b = plan(null, tp('2026-11-03 10:20'), full);
  assert.equal(plan(b.state, tp('2026-11-03 10:30'), withEvent(375, { availableSpots: 3 })).pushes.length, 0);
});

test('sessions clashing with a class are skipped; switching a type off in config skips it too', () => {
  const clash = { ...EVENTS.find((e) => e.id === 473), id: 998, startTime: '14:00', endTime: '15:00' };
  const r = plan(null, tp('2026-10-26 10:00'), [...EVENTS.filter((e) => e.eventType !== 'job_talk' || e.date !== '2026-11-02'), clash]);
  assert.equal(r.pushes.find((p) => p.payload.sequence_id === 'eears-open-20261026-1200'), undefined);
  assert.equal(r.state.events.find((e) => e.id === 998).conflict, '英語化學');
  const noJt = plan(null, tp('2026-10-26 10:00'), EVENTS, { types: ['english_table', 'english_club'] });
  assert.deepEqual(noJt.pushes.map((p) => p.payload.title), ['12:00 開放預約：English Club']);
});

test('an unknown custom rule falls back to the type rule and is reported', () => {
  const r = plan(null, tp('2026-10-26 10:00'), withEvent(460, { customReservationRule: 'first come first served' }));
  assert.equal(r.state.events.find((e) => e.id === 460).openAt, tp('2026-10-28 12:00').toISOString());
  assert.deepEqual(r.state.errors.map((e) => e.source), ['event:460']);
  const custom = plan(null, tp('2026-10-26 10:00'), withEvent(460, { customReservationRule: { type: 'days_before', days: 2, hour: 9, minute: 30 } }));
  assert.equal(custom.state.events.find((e) => e.id === 460).openAt, tp('2026-11-02 09:30').toISOString());
});

test('state keeps only sessions from the last day onwards', () => {
  const r = plan(null, tp('2026-10-26 10:00'));
  assert.ok(r.state.events.every((e) => e.date >= '2026-10-25'));
  assert.equal(r.state.events.length, EVENTS.filter((e) => e.date >= '2026-11-02').length);
});

test('the evening before an opening gets its own reminder at 21:00, next to the 5-minute one', () => {
  const eve = { remindEveAt: '21:00' };
  const r = plan(null, tp('2026-10-26 10:00'), EVENTS, eve);
  assert.deepEqual(r.pushes.map((p) => p.payload.sequence_id), ['eears-open-20261026-1200', 'eears-eve-20261028', 'eears-open-20261028-1200']);
  const e = r.pushes[1].payload;
  assert.equal(e.title, '明天 12:00 開放預約：English Club、Job Talk');
  assert.equal(e.delay, unix('2026-10-27 21:00'));
  assert.equal(e.priority, 3);
  assert.match(e.message, /^11\/4（三）12:00–13:00 English Club・/);
  assert.match(e.message, /開放前 5 分鐘會再提醒一次，不去就長按這則選「這次不去」$/);
  // Unchanged: nothing is sent again. After 21:00 the evening reminder is left alone.
  assert.equal(plan(r.state, tp('2026-10-26 10:10'), EVENTS, eve).pushes.length, 0);
  const late = plan(r.state, tp('2026-10-27 21:30'), EVENTS, eve);
  assert.ok(late.state.scheduled['eears-eve-20261028']);
  assert.ok(!late.pushes.some((p) => p.payload && p.payload.sequence_id === 'eears-eve-20261028'));
});

test('「這次不去」: the reminder stays away until another session joins, and the widget knows', () => {
  const eve = { remindEveAt: '21:00' };
  const seq = 'eears-open-20261028-1200';
  const first = plan(null, tp('2026-10-26 10:00'), EVENTS, eve);
  const buttons = first.pushes.find((p) => p.payload.sequence_id === 'eears-eve-20261028').payload.actions;
  assert.deepEqual(buttons.map((b) => [b.action, b.label, b.method || null]), [['view', '去預約', null], ['http', '這次不去', 'DELETE']]);
  assert.equal(buttons[1].url, `https://ntfy.sh/{topic}/${seq}`); // the topic is filled in only when it is sent
  const pressed = new Map([[seq, tp('2026-10-27 21:02').getTime()]]);
  const run = (prev, when, declined, events = EVENTS) => A.planActivities(prev, TYPES, events, { now: tp(when), cfg: { ...cfg, ...eve }, courses, semester, declined });
  const mine = (r) => r.pushes.filter((p) => (p.payload && p.payload.sequence_id === seq) || p.cancel === seq);
  // Without the button the unchanged reminder would be sent again after twelve hours.
  assert.equal(mine(run(first.state, '2026-10-27 23:00', new Map())).length, 1);
  const after = run(first.state, '2026-10-27 23:00', pressed);
  assert.deepEqual([mine(after).length, after.state.scheduled[seq].declined], [0, true]);
  const ids = after.state.scheduled[seq].sessions;
  assert.ok(ids.length && after.state.events.filter((e) => ids.includes(e.id)).every((e) => e.declined === true));
  assert.equal(mine(run(after.state, '2026-10-28 09:00', new Map())).length, 0); // ntfy forgets after 12 hours, the state doesn't
  assert.equal(mine(run(first.state, '2026-10-27 23:00', null)).length, 0); // unknown: nothing is brought back
  const more = [...EVENTS, { ...EVENTS.find((e) => e.id === ids[0]), id: 99999 }];
  assert.equal(mine(run(after.state, '2026-10-28 09:00', new Map(), more)).length, 1);
});

test('evening reminder: different opening times are listed one by one; cancelled when the sessions vanish', () => {
  const eve = { remindEveAt: '21:00' };
  const custom = withEvent(460, { customReservationRule: { type: 'days_before', days: 7, hour: 9, minute: 30 } });
  const r = plan(null, tp('2026-10-26 10:00'), custom, eve);
  const e = r.pushes.find((p) => p.payload.sequence_id === 'eears-eve-20261028').payload;
  assert.equal(e.title, '明天開放預約：English Club、Job Talk');
  assert.match(e.message, /^09:30 開放　11\/4（三）12:00–13:00 English Club/);
  assert.match(e.message, /\n12:00 開放　/);
  const opens = new Set(plan(null, tp('2026-10-26 10:00'), EVENTS, eve).state.scheduled['eears-eve-20261028'].sessions);
  const first = plan(null, tp('2026-10-26 10:00'), EVENTS, eve);
  const gone = plan(first.state, tp('2026-10-26 10:10'), EVENTS.filter((x) => !opens.has(x.id)), eve);
  assert.deepEqual(gone.pushes.map((p) => p.cancel).sort(), ['eears-eve-20261028', 'eears-open-20261028-1200']);
});
