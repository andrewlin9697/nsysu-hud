'use strict';
// Whole journeys through the real bundle: tapping buttons, reminders, permissions, crashes.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const T = require('../src/lib/time');
const { bundle } = require('../scripts/bundle');
const { runBundle } = require('../src/dev/run-bundle');
const { widgetTexts, tapTargets } = require('../src/dev/fake-scriptable');
const { scenarioAdapter, calendarEvents } = require('../src/dev/scenario');
const { ROOT, tp } = require('./helpers');
const HIDDEN = require('../src/widget/hidden');

const { code } = bundle({ entry: path.join(ROOT, 'src/widget/main.js'), root: ROOT, version: 'test' });

// One phone: files, reminders and pending notifications survive between runs.
function phone(opts = {}) {
  const files = {};
  const pendingNotifications = new Map();
  const events = opts.events || calendarEvents();
  const run = async (when, extra = {}) => {
    const now = extra.now || tp(when);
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
  for (const id of ['tab:agenda', 'tab:class', 'tab:stocks', 'tab:weather', ...(HIDDEN.has('tools') ? [] : ['tab:tools']), 'style:next', 'refresh']) assert.ok(main.includes(id), id);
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
  assert.ok(!p.state().remindersAsked && !p.state().notifyAsked); // nothing asked from the widget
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
  assert.ok(mine(first).every((n) => /^scriptable:|^https:\/\/(?:selcrs\.nsysu\.edu\.tw|irs\.thsrc\.com\.tw|tfstu\.nsysu\.edu\.tw)\//.test(n.url)));
  assert.equal(mine(await p.run('2026-12-21 08:15')).length, 0); // nothing changed
  events[0] = { ...events[0], start: tp('2026-12-23 14:10'), end: tp('2026-12-23 16:00') };
  await p.run('2026-12-21 08:30');
  const titles = [...p.pendingNotifications.values()].map((n) => `${n.title} ${n.at.toISOString()}`);
  assert.equal(titles.filter((t) => t.startsWith('明天考')).length, 1);
  assert.ok(titles.some((t) => t === `明天考：計算機程式 期末考 ${tp('2026-12-22 21:00').toISOString()}`));
});

test('study timer: rings at the end, a stop takes the bell away, the finished one counts', async () => {
  const p = phone();
  await p.tap('2026-10-22 20:00', 'tab:tools');
  await p.tap('2026-10-22 20:00', 'study:25');
  const bell = p.pendingNotifications.get('nsysu-hud-study');
  assert.equal(bell.at.toISOString(), tp('2026-10-22 20:25').toISOString());
  assert.match(bell.title, /時間到/);
  assert.match(texts(await p.run('2026-10-22 20:20')), /工具/); // still open after twenty minutes
  await p.tap('2026-10-22 20:21', 'study:stop');
  assert.equal(p.pendingNotifications.has('nsysu-hud-study'), false);
  assert.deepEqual([p.state().study, p.state().studyLog['2026-10-22'], p.state().game.streak], [null, 21, 1]);
  await p.tap('2026-10-22 20:22', 'food:next');
  assert.ok(p.state().food.pick.length > 0);
});

test('closing card: one notification with the numbers, by the first refresh after the close', async () => {
  const p = phone();
  const cards = (r) => r.record.scheduled.filter((n) => n.id === 'nsysu-hud-close');
  assert.equal(cards(await p.run('2026-10-22 13:20')).length, 0);
  const [card] = cards(await p.run('2026-10-22 13:36'));
  assert.match(card.body, /加權　[\d,]+　[▲▼]/);
  assert.equal(cards(await p.run('2026-10-22 13:51')).length, 0);
});

test('time to go: the widget switches by itself, 換風格 brings the usual look back', { skip: HIDDEN.has('leave') && 'the view is not finished yet' }, async () => {
  const p = phone();
  assert.equal((await p.run('2026-10-23 08:20')).result.style, 'rpg'); // an exam tomorrow
  const go = await p.run('2026-10-23 08:35');
  assert.equal(go.result.style, 'leave');
  await p.tap('2026-10-23 08:36', 'style:next');
  assert.equal((await p.run('2026-10-23 08:37')).result.style, 'rpg');
  assert.equal((await p.run('2026-10-23 08:50')).result.style, 'rpg'); // stays away
});

test('Siri: the dictated sentence lands in the calendar once, and the answer says what was added', async () => {
  const events = [];
  const p = phone({ events });
  const say = (text) => p.run('2026-10-22 12:00', { runsInWidget: false, shortcutParameter: text });
  const a = await say('微積分小考 下週五早上十點');
  assert.equal(a.result.shortcut, '已加進行事曆：10/30（五）10:00 微積分 小考，工EC 2011');
  assert.deepEqual([events.length, events[0].title, events[0].location], [1, '微積分 小考', '工EC 2011']);
  assert.match((await say('微積分小考 下週五早上十點')).result.shortcut, /已經有了/);
  assert.equal(events.length, 1);
  assert.match((await say('微積分小考')).result.shortcut, /哪一天/);
});

test('treasures: this term\'s earlier exams count the first time, later ones when they are over', async () => {
  const events = [{ title: '計概 期中考', start: tp('2026-10-28 09:10'), end: tp('2026-10-28 12:00'), allDay: false }, { title: '計算機程式 期末考', start: tp('2026-12-24 09:10'), end: tp('2026-12-24 12:00'), allDay: false }];
  const p = phone({ events });
  await p.run('2026-12-23 19:50');
  assert.deepEqual(p.state().game.loot.map((x) => x.name), ['計概 期中考']);
  await p.run('2026-12-24 12:10');
  assert.deepEqual(p.state().game.loot.map((x) => x.name), ['計概 期中考', 'C++ 期末考']);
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

// --- found by the second review (2026-12-24)

const FINAL = [{ title: '計算機程式 期末考', start: tp('2026-12-24 09:10'), end: tp('2026-12-24 12:00'), allDay: false }];
const mine = (p) => [...p.pendingNotifications.values()].filter((n) => n.id.startsWith('nsysu-hud-r-'));

test('class and exam reminders make a sound; the umbrella note stays quiet', async () => {
  const p = phone({ events: FINAL });
  await p.run('2026-12-21 08:00');
  assert.ok(mine(p).length > 5);
  assert.ok(mine(p).every((n) => n.sound === 'default'), JSON.stringify(mine(p)[0]));
  assert.ok([...p.pendingNotifications.values()].filter((n) => !n.id.startsWith('nsysu-hud-r-')).every((n) => !n.sound));
});

test('a run seconds before a reminder is due leaves it alone', async () => {
  const p = phone({ events: FINAL });
  await p.run('2026-12-21 08:00');
  const at = (t) => mine(p).filter((n) => n.at.getTime() === tp(t).getTime()).length;
  assert.equal(at('2026-12-23 21:00'), 1);
  for (const s of ['20:59:16', '20:59:40', '20:59:55', '20:59:59']) {
    const r = await p.run('2026-12-23 20:59', { now: new Date(`2026-12-23T${s}+08:00`) });
    assert.equal(at('2026-12-23 21:00'), 1, s);
    assert.ok(!r.record.removed.some((id) => /eve-2026-12-24/.test(id)), s);
  }
});

test('a slow picture download cut off by iOS is not counted as a crash', async () => {
  const p = phone();
  const never = async () => { let cut; const r = p.run('2026-10-22 10:35', { fetch: (u) => (/\/art\//.test(u) ? new Promise(() => {}) : scenarioAdapter(tp('2026-10-22 10:35')).fetch(u)) }); await Promise.race([r, new Promise((ok) => { cut = setTimeout(ok, 300); })]); clearTimeout(cut); };
  await never();
  await never();
  const f = p.files['/Library/nsysu-hud-cache/render-guard.json'];
  assert.ok(!f || JSON.parse(f.content).json.busy === false);
});

test('the redraw after a tap answers from the cache, even when everything has expired', async () => {
  const p = phone();
  await p.run('2026-10-22 08:00');
  await p.tap('2026-10-22 11:00', 'tab:class');
  const r = await p.run('2026-10-22 11:00');
  assert.deepEqual(r.record.requests.filter((u) => !/\/art\//.test(u)), []);
  assert.ok((await p.run('2026-10-22 11:15')).record.requests.length > 3); // the next regular refresh does fetch
});

test('a host that does not answer is left alone for ten minutes', async () => {
  const p = phone();
  await p.run('2026-10-22 08:00');
  const down = { fetch: async (u) => { if (/open-meteo/.test(u)) throw new Error('timeout'); return scenarioAdapter(tp('2026-10-22 09:00')).fetch(u); } };
  const asks = (r) => r.record.requests.filter((u) => /api\.open-meteo/.test(u)).length;
  assert.ok(asks(await p.run('2026-10-22 09:00', down)) > 0);
  assert.equal(asks(await p.run('2026-10-22 09:05', down)), 0);
  assert.ok(asks(await p.run('2026-10-22 09:12', down)) > 0);
});

test('a reminder the iPhone would not complete stays in the list; a repeating one comes back', async () => {
  const reminders = [{ id: 'R1', title: '倒垃圾', due: '2026-10-22T00:00:00+08:00' }];
  const p = phone({ reminders, events: [] });
  await p.open('2026-10-22 16:31');
  reminders[0].locked = true; // saving it fails
  await p.tap('2026-10-22 16:33', 'done:rem:R1');
  assert.ok(!p.state().done['rem:R1']);
  delete reminders[0].locked;
  await p.tap('2026-10-22 16:34', 'done:rem:R1');
  Object.assign(reminders[0], { done: false, due: '2026-10-23T00:00:00+08:00' }); // iOS moves a repeating one on
  await p.tap('2026-10-22 17:00', 'tab:agenda');
  assert.match(texts(await p.run('2026-10-22 17:00')), /倒垃圾/);
});

test('a position that never comes: the widget and the app work anyway', async () => {
  const p = phone({ location: 'never', reminders: [] });
  const app = await p.open('2026-12-28 10:00');
  assert.ok(app.record.presented);
  assert.equal(p.state().locationOn, false);
  const f = '/Library/nsysu-hud-cache/state.json';
  const e = JSON.parse(p.files[f].content);
  p.files[f].content = JSON.stringify({ ...e, json: { ...e.json, locationOn: true } });
  assert.equal((await p.run('2026-12-28 13:30')).record.completed, true);
});

test('the app asks for notifications once and says so when they are off', async () => {
  const p = phone({ events: [], reminders: [] });
  const first = await p.open('2027-01-20 10:00');
  assert.ok(first.record.scheduled.some((n) => n.id === 'nsysu-hud-permission'));
  assert.ok(![...p.pendingNotifications.keys()].includes('nsysu-hud-permission'));
  assert.ok(!(await p.open('2027-01-20 10:05')).record.scheduled.some((n) => n.id === 'nsysu-hud-permission'));
  const q = phone({ events: [], reminders: [] });
  await q.open('2027-01-20 10:00', { notificationsDenied: true });
  assert.ok(tabTitles(await q.open('2027-01-20 10:05', { queryParameters: { tab: 'settings' }, notificationsDenied: true })).includes('通知沒有打開'));
});

test('a version that crashes fetches the newest one for the next run, at most once an hour', async () => {
  const p = phone();
  const file = '/Library/NSYSU-HUD.js';
  const broken = code.replace('function buildContext(now, cfg, data = {}) {', "function buildContext(now, cfg, data = {}) { throw new Error('壞掉的版本');");
  assert.notEqual(broken, code);
  let served = '// NSYSU-HUD fixed';
  let downloads = 0;
  const crash = (when) => p.run(when, { code: broken, runOpts: { path: file }, fetch: async (u) => { if (/dist\/NSYSU-HUD\.js/.test(u)) { downloads += 1; return { status: 200, body: served }; } return scenarioAdapter(tp(when)).fetch(u); } });
  const r = await crash('2026-10-22 10:40');
  assert.equal(r.record.completed, true); // the widget says what is wrong instead of staying blank
  assert.match(texts(r), /壞掉的版本/);
  assert.equal(p.files[file].content, served);
  await crash('2026-10-22 10:55');
  assert.equal(downloads, 1);
  served = '// NSYSU-HUD\nfunction cutOff(inTheMiddle) {'; // not a complete program: the file on the phone stays
  await crash('2026-10-22 11:45');
  assert.equal(downloads, 2);
  assert.equal(p.files[file].content, '// NSYSU-HUD fixed');
});

test('abroad: an all-day event and a reminder without a time stay on their day', async () => {
  const { createScriptableAdapter } = require('../src/widget/adapter-scriptable');
  const { createScriptableEnv } = require('../src/dev/fake-scriptable');
  const before = process.env.TZ;
  try {
    for (const tz of ['Asia/Tokyo', 'Asia/Bangkok', 'America/Los_Angeles', 'Asia/Taipei']) {
      process.env.TZ = tz;
      const local = new Date(2027, 0, 29); // midnight on the phone
      const sc = createScriptableEnv({ events: [{ title: '整天', start: local, end: new Date(2027, 0, 29, 23, 59, 59), allDay: true }], reminders: [{ id: 'a', title: '繳費', due: local.toISOString(), hasTime: false }] }).globals;
      process.env.TZ = tz;
      const a = createScriptableAdapter(sc);
      const [e] = await a.calendarEvents(new Date(2027, 0, 1), new Date(2027, 1, 28));
      assert.equal(e.start.getTime(), tp('2027-01-29 00:00').getTime(), tz);
      assert.equal(T.dateKey(e.end), '2027-01-29', tz);
      const [r] = await a.reminders(new Date(2027, 0, 1), new Date(2027, 1, 28));
      assert.equal(T.dateKey(r.due), '2027-01-29', tz);
    }
  } finally {
    process.env.TZ = before;
  }
});

test('a server error is asked once more before the old numbers are used', async () => {
  const p = phone();
  let n = 0;
  const flaky = { fetch: async (u) => { if (/mis\.twse/.test(u)) { n += 1; if (n === 1) return { status: 502, body: '<html>因為安全性考量，您所執行的頁面無法呈現。</html>' }; } return scenarioAdapter(tp('2026-10-22 10:35')).fetch(u); } };
  await p.run('2026-10-22 10:35', flaky);
  assert.equal(n, 2);
  assert.ok(JSON.parse(p.files['/Library/nsysu-hud-cache/twse.json'].content).json.msgArray.length > 0);
});
