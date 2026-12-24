'use strict';
// Whole journeys through the real bundle: tapping buttons, reminders, permissions, crashes.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const { bundle } = require('../scripts/bundle');
const { runBundle } = require('../src/dev/run-bundle');
const { widgetTexts, tapTargets } = require('../src/dev/fake-scriptable');
const { scenarioAdapter, calendarEvents } = require('../src/dev/scenario');
const { ROOT, tp } = require('./helpers');

const { code } = bundle({ entry: path.join(ROOT, 'src/widget/main.js'), root: ROOT, version: 'test' });

// One phone: files, reminders and pending notifications survive between runs.
function phone(opts = {}) {
  const files = {};
  const pendingNotifications = new Map();
  const events = opts.events || calendarEvents();
  const run = async (when, extra = {}) => {
    const now = tp(when);
    const a = scenarioAdapter(now, opts.scenario || {});
    return runBundle({ code, now, runsInWidget: true, family: 'large', files, pendingNotifications, events, reminders: opts.reminders, location: opts.location, legacy: opts.legacy, fetch: (u) => a.fetch(u), ...extra });
  };
  const state = () => { const f = files['/Library/nsysu-hud-cache/state.json']; return f ? JSON.parse(f.content).json : null; };
  return { run, files, pendingNotifications, state, tap: (when, id) => run(when, { widgetAction: { id } }), open: (when, extra) => run(when, { runsInWidget: false, ...extra }) };
}
const texts = (r) => widgetTexts(r.record.widget).join('|');
const tabTitles = (r) => r.record.table.rows.flatMap((row) => row.cells.map((c) => c.title || ''));

test('換風格: the button run only saves, the next redraw wears another style until midnight', async () => {
  const p = phone();
  const before = await p.run('2026-10-22 10:35');
  const tap = await p.tap('2026-10-22 10:36', 'style:next');
  assert.equal(tap.result.action, 'style:next');
  assert.equal(tap.record.widget, undefined); // handling and drawing are separate runs
  assert.equal(tap.record.completed, true);
  const after = await p.run('2026-10-22 10:36');
  assert.notEqual(after.result.style, before.result.style);
  assert.equal((await p.run('2026-10-22 23:00')).result.style, after.result.style);
  const fresh = await phone().run('2026-10-23 08:00');
  assert.equal((await p.run('2026-10-23 08:00')).result.style, fresh.result.style);
});

test('page buttons: opening a page, switching, and falling back to the main view later', async () => {
  const p = phone();
  const main = tapTargets((await p.run('2026-10-22 10:35')).record.widget).map((t) => t.id).filter(Boolean);
  for (const id of ['tab:agenda', 'tab:class', 'tab:stocks', 'tab:weather', 'style:next', 'refresh']) assert.ok(main.includes(id), id);
  await p.tap('2026-10-22 10:36', 'tab:weather');
  assert.equal(p.state().tab, 'weather');
  const page = await p.run('2026-10-22 10:36');
  assert.ok(tapTargets(page.record.widget).some((t) => t.id === 'tab:main'));
  assert.ok(!tapTargets((await p.run('2026-10-22 10:55')).record.widget).some((t) => t.id === 'tab:main'));
});

test('every tap target of the large widget reacts on the phone (has a background) and has a label or link', async () => {
  for (const legacy of [false, true]) {
    const r = await phone({ legacy }).run('2026-10-22 10:35');
    const all = tapTargets(r.record.widget);
    assert.ok(all.length >= 6);
    for (const t of all) {
      assert.ok(t.visible, JSON.stringify(t));
      assert.ok(t.id || /^scriptable:|^https:/.test(t.url), JSON.stringify(t));
      if (legacy) assert.equal(t.id, null);
    }
  }
});

test('refresh fetches again even though everything is cached', async () => {
  const p = phone();
  await p.run('2026-10-22 10:35');
  assert.equal((await p.run('2026-10-22 10:36')).record.requests.filter((u) => u.includes('open-meteo')).length, 0);
  assert.ok((await p.tap('2026-10-22 10:37', 'refresh')).record.requests.some((u) => u.includes('open-meteo')));
});

test('iPhone reminders: allowed once in the app, listed, ticked off on the widget and completed for real', async () => {
  const reminders = [{ id: 'R1', title: '繳宿舍費', due: '2026-10-22T00:00:00+08:00' }];
  const p = phone({ reminders, events: [] });
  await p.run('2026-10-22 16:30');
  assert.equal(p.state(), null); // nothing asked from the widget
  await p.open('2026-10-22 16:31');
  assert.equal(p.state().remindersOn, true);
  await p.tap('2026-10-22 16:32', 'tab:agenda');
  assert.match(texts(await p.run('2026-10-22 16:32')), /繳宿舍費|agenda/);
  const done = await p.tap('2026-10-22 16:33', 'done:rem:R1');
  assert.deepEqual(done.record.completedReminders, ['R1']);
  assert.ok(p.state().done['rem:R1']);
  assert.ok(!texts(await p.run('2026-10-22 16:33')).includes('繳宿舍費'));
});

test('a wrong tap on a circle: 復原 is there for ten minutes and brings the iPhone reminder back too', async () => {
  const reminders = [{ id: 'R1', title: '繳宿舍費', due: '2026-10-22T00:00:00+08:00' }];
  const p = phone({ reminders, events: [] });
  await p.open('2026-10-22 16:31');
  await p.tap('2026-10-22 16:32', 'tab:agenda');
  const ids = async (when) => tapTargets((await p.run(when)).record.widget).map((t) => t.id);
  assert.ok(!(await ids('2026-10-22 16:32')).includes('undo'));
  await p.tap('2026-10-22 16:33', 'done:rem:R1');
  assert.equal(reminders[0].done, true);
  assert.ok((await ids('2026-10-22 16:33')).includes('undo'));
  const back = await p.tap('2026-10-22 16:35', 'undo');
  assert.deepEqual(back.record.reopenedReminders, ['R1']);
  assert.equal(reminders[0].done, false);
  const after = await p.run('2026-10-22 16:35');
  assert.match(texts(after), /繳宿舍費/);
  assert.ok(!tapTargets(after.record.widget).some((t) => t.id === 'undo'));
  // Later the offer is gone, and pressing an old button does no harm.
  await p.tap('2026-10-22 16:36', 'done:rem:R1');
  await p.tap('2026-10-22 16:45', 'tab:agenda');
  assert.ok(!(await ids('2026-10-22 16:47')).includes('undo'));
  await p.tap('2026-10-22 16:48', 'undo');
  assert.equal(reminders[0].done, true);
});

test('permission refused: the widget keeps working and does not ask again', async () => {
  const p = phone({ reminders: 'deny' });
  await p.open('2026-10-22 16:31');
  assert.deepEqual([p.state().remindersAsked, p.state().remindersOn], [true, false]);
  assert.equal((await p.run('2026-10-22 16:32')).record.completed, true);
});

test('class and exam reminders are scheduled once and replaced when the calendar changes', async () => {
  const events = [{ title: '計算機程式 期末考', start: tp('2026-12-24 09:10'), end: tp('2026-12-24 12:00'), allDay: false }];
  const p = phone({ events });
  const first = await p.run('2026-12-21 08:00');
  const mine = (r) => r.record.scheduled.filter((n) => n.id.startsWith('nsysu-hud-r-'));
  assert.ok(mine(first).some((n) => n.title === '明天考：計算機程式 期末考' && n.at.getTime() === tp('2026-12-23 21:00').getTime()));
  assert.ok(mine(first).every((n) => /^scriptable:/.test(n.url)));
  assert.equal(mine(await p.run('2026-12-21 08:15')).length, 0); // nothing changed
  events[0] = { ...events[0], start: tp('2026-12-23 14:10'), end: tp('2026-12-23 16:00') };
  await p.run('2026-12-21 08:30');
  const titles = [...p.pendingNotifications.values()].map((n) => `${n.title} ${n.at.toISOString()}`);
  assert.equal(titles.filter((t) => t.startsWith('明天考')).length, 1);
  assert.ok(titles.some((t) => t === `明天考：計算機程式 期末考 ${tp('2026-12-22 21:00').toISOString()}`));
});

test('calendar unreadable: reminders already scheduled are left alone', async () => {
  const p = phone();
  await p.run('2026-10-22 08:00');
  const n = p.pendingNotifications.size;
  const r = await p.run('2026-10-22 08:20', { calendarDenied: true });
  assert.equal(r.record.scheduled.filter((x) => x.id.startsWith('nsysu-hud-r-')).length, 0);
  assert.equal(p.pendingNotifications.size, n);
});

test('a style that kills the widget twice sits out; the widget is never left blank', async () => {
  const p = phone();
  const style = (await p.run('2026-10-22 10:35')).result.style;
  const g = '/Library/nsysu-hud-cache/render-guard.json';
  assert.equal(JSON.parse(p.files[g].content).json.busy, false);
  // Two runs that never got past drawing:
  p.files[g].content = JSON.stringify({ savedAt: '2026-10-22T02:40:00Z', json: { style, busy: true, n: 2 } });
  const next = await p.run('2026-10-22 10:50');
  assert.notEqual(next.result.style, style);
  assert.equal(p.state().badStyles[style], '2026-10-25');
  assert.equal(next.record.completed, true);
});

test('opening the app from a widget link lands on the right tab', async () => {
  const p = phone();
  const wx = await p.open('2026-10-22 10:35', { queryParameters: { tab: 'weather' } });
  assert.ok(tabTitles(wx).some((t) => /逐時預報/.test(t)));
  const cls = await p.open('2026-10-22 10:35', { queryParameters: { tab: 'class' } });
  assert.ok(tabTitles(cls).some((t) => /本週課表/.test(t)));
  const odd = await p.open('2026-10-22 10:35', { queryParameters: { tab: 'nope' } });
  assert.ok(tabTitles(odd).some((t) => /^今天 10\/22/.test(t)));
});

test('winter break: the weather follows the phone only when allowed and away from campus', async () => {
  const away = phone({ location: { lat: 25.0478, lng: 121.517, name: '台北市' }, reminders: [] });
  await away.open('2026-12-28 10:00');
  assert.equal(away.state().locationOn, true);
  const r = await away.run('2026-12-28 13:30');
  assert.ok(Object.keys(away.files).some((k) => k.includes('weather-25_05_121_52')), Object.keys(away.files).join());
  assert.ok(!r.record.requests.some((u) => /latitude=25\.04[0-9]/.test(u))); // rounded, never the exact spot
  const term = phone({ location: { lat: 25.0478, lng: 121.517, name: '台北市' }, reminders: [] });
  await term.open('2026-11-10 10:00');
  assert.equal(term.state().locationAsked, false); // not needed yet
});

test('settings: how the last widget run went, and a switch back to the original layout', async () => {
  const p = phone();
  const settings = async (when) => tabTitles(await p.open(when, { queryParameters: { tab: 'settings' } }));
  assert.ok((await settings('2026-10-22 10:30')).includes('還沒在主畫面上畫過'));
  await p.run('2026-10-22 10:35');
  assert.ok((await settings('2026-10-22 10:36')).includes('10:35 更新正常'));
  const f = '/Library/nsysu-hud-cache/state.json';
  const e = JSON.parse(p.files[f].content);
  p.files[f].content = JSON.stringify({ ...e, json: { ...e.json, classicLarge: true } });
  const r = await p.run('2026-10-22 10:40');
  assert.equal(r.result.style, 'classic');
  assert.equal(tapTargets(r.record.widget).length, 0); // the whole old widget is one tap target
});

test('a style that throws: the original layout is shown and the reason is kept for the settings tab', async () => {
  const p = phone();
  const r = await p.run('2026-10-22 10:35', { brokenActions: true }); // no style can draw its buttons
  assert.equal(r.record.completed, true);
  assert.equal(r.result.style, 'classic');
  assert.match(texts(r), /剩 \d+ 分|下課/); // still tells what matters now
  const rows = tabTitles(await p.open('2026-10-22 10:36', { queryParameters: { tab: 'settings' } }));
  assert.ok(rows.includes('上次有問題，請把這一頁截圖給 Claude'), rows.join('|'));
  const row = p.files['/Library/nsysu-hud-cache/last-run.json'];
  assert.match(JSON.parse(row.content).json.problem, /畫不出來：.*setAction/);
});
