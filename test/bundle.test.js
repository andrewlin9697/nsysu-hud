'use strict';
// Runs the real single-file bundle in an isolated sandbox with strict fake Scriptable APIs.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const fs = require('fs');
const { bundle } = require('../scripts/bundle');
const { runBundle } = require('../src/dev/run-bundle');
const { widgetTexts } = require('../src/dev/fake-scriptable');
const { NAMES } = require('../src/widget/rotation');
const { scenarioAdapter, calendarEvents } = require('../src/dev/scenario');
const { ROOT, tp } = require('./helpers');

const { code } = bundle({ entry: path.join(ROOT, 'src/widget/main.js'), root: ROOT, version: 'test' });

// The scenario's services, plus the pictures in art/, which the phone gets from GitHub.
function net(now, opts) {
  const a = scenarioAdapter(now, opts);
  return (url) => {
    const m = /\/art\/([a-z0-9-]+\.(?:jpg|png))$/.exec(url);
    const file = m && path.join(ROOT, 'art', m[1]);
    return file && fs.existsSync(file) ? { status: 200, bytes: fs.readFileSync(file) } : a.fetch(url);
  };
}

test('dist/NSYSU-HUD.js is up to date with src/ (run `npm run build`)', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  const fresh = bundle({ entry: path.join(ROOT, 'src/widget/main.js'), root: ROOT, version: pkg.version }).code;
  assert.equal(fs.readFileSync(path.join(ROOT, 'dist/NSYSU-HUD.js'), 'utf8'), fresh);
});

test('the bundle only depends on Scriptable APIs (no Node modules)', () => {
  assert.ok(!/require\((['"])(fs|path|vm|http|https|url|crypto)\1\)/.test(code));
  assert.ok(code.includes('NSYSU-HUD'));
});

test('the large widget wears a style of the rotation and shows the hero of the moment', async () => {
  const now = tp('2026-10-23 12:20');
  const r = await runBundle({ code, now, runsInWidget: true, family: 'large', events: calendarEvents(), fetch: net(now) });
  assert.equal(r.result.family, 'large');
  assert.ok(NAMES[r.result.style] && r.result.style !== 'classic', r.result.style);
  assert.equal(r.record.completed, true);
  assert.ok(widgetTexts(r.record.widget).join('|').includes('13:10'));
  assert.ok(r.record.widget.refreshAfterDate);
  assert.deepEqual(r.logs, []);
});

for (const family of ['medium', 'small']) {
  test(`widget renders (${family})`, async () => {
    const now = tp('2026-10-23 12:20');
    const r = await runBundle({ code, now, runsInWidget: true, family, events: calendarEvents(), fetch: net(now) });
    assert.equal(r.result.mode, 'classday');
    assert.equal(r.record.completed, true);
    const t = widgetTexts(r.record.widget);
    for (const x of ['下一堂', '13:10', '普通物理', '工EC 3013']) assert.ok(t.includes(x), `${x}: ${t}`);
    assert.equal(t.some((x) => x.includes('BESTEP')), family === 'medium'); // tomorrow's exam, in the list beside it
    assert.ok(r.record.widget.refreshAfterDate);
  });
}

test('lock-screen widgets render (rectangular, circular, inline); unknown sizes fall back to small', async () => {
  const now = tp('2026-10-19 10:30'); // in class
  const texts = {};
  for (const family of ['accessoryRectangular', 'accessoryCircular', 'accessoryInline']) {
    const r = await runBundle({ code, now, runsInWidget: true, family, events: calendarEvents(), fetch: net(now) });
    assert.equal(r.result.family, family);
    assert.equal(r.record.completed, true);
    texts[family] = widgetTexts(r.record.widget);
  }
  assert.deepEqual(texts.accessoryCircular, ['下課']); // next to a timer that ticks by itself
  assert.deepEqual(texts.accessoryRectangular.slice(0, 2), ['數位系統設計', '到 12:00 · 工EC 3009']);
  assert.deepEqual(texts.accessoryInline, ['12:00 下課 · 數位系統設計']);
  const r = await runBundle({ code, now, runsInWidget: true, family: 'somethingNew', events: calendarEvents(), fetch: net(now) });
  assert.equal(r.result.family, 'small');
});

test('schedules the 07:30 umbrella reminder with a fixed identifier, or cancels it', async () => {
  const now = tp('2026-10-22 21:00');
  const rain = { weather: { rain: { '2026-10-23': { from: 8, to: 9, pop: 80, mm: 2 } } } };
  const r = await runBundle({ code, now, runsInWidget: true, family: 'large', events: [], fetch: net(now, rain) });
  const umbrella = r.record.scheduled.filter((n) => n.id === 'nsysu-hud-umbrella');
  assert.equal(umbrella.length, 1);
  assert.equal(umbrella[0].at.toISOString(), tp('2026-10-23 07:30').toISOString());
  const dry = await runBundle({ code, now, runsInWidget: true, family: 'large', events: [], fetch: net(now, { weather: { rain: {} } }) });
  assert.deepEqual(dry.record.removed, ['nsysu-hud-umbrella']);
  const off = await runBundle({ code, now, runsInWidget: true, family: 'large', events: [], fetch: net(now, { weather: false }) });
  assert.ok(![...off.record.scheduled.map((n) => n.id), ...off.record.removed].includes('nsysu-hud-umbrella')); // no forecast → leave it alone
});

test('completely offline with no cache still renders a widget', async () => {
  const now = tp('2026-10-22 07:30');
  const r = await runBundle({ code, now, runsInWidget: true, family: 'large', events: calendarEvents(), fetch: async () => { throw new Error('offline'); } });
  assert.equal(r.result.mode, 'morning');
  const t = widgetTexts(r.record.widget).join('|');
  assert.ok(t.includes('09:10') && /C\+\+|計算機程式/.test(t), t); // built-in config copy
  const m = await runBundle({ code, now, runsInWidget: true, family: 'medium', events: calendarEvents(), fetch: async () => { throw new Error('offline'); } });
  const n = widgetTexts(m.record.widget).join('|');
  assert.ok(n.includes('09:10') && !n.includes('°'), n); // the class is there, no made-up weather
});

test('in the app: dashboard tabs, notices open in Safari, live YouBike', async () => {
  const now = tp('2026-10-22 10:35');
  const r = await runBundle({ code, now, runsInWidget: false, events: calendarEvents(), fetch: net(now) });
  assert.equal(r.result.family, 'app');
  assert.equal(r.record.presented.fullscreen, true);
  const table = r.record.table;
  const tabsRow = table.rows[1];
  const labels = tabsRow.cells.map((c) => c.title);
  assert.deepEqual(labels, ['行程', '課表', '台股', '單車', '公告', '活動', '天氣', '設定']);
  const cellTitles = () => table.rows.flatMap((row) => row.cells.map((c) => c.title || ''));
  for (const [i, expect] of [[1, /09:10–12:00/], [2, /台積電/], [5, /EEARS 活動/], [6, /逐時預報/], [0, /BESTEP 說寫場/]]) {
    table.rows[1].cells[i].onTap();
    assert.ok(cellTitles().some((t) => expect.test(t)), labels[i]);
  }
  table.rows[1].cells[4].onTap();
  const notice = table.rows.find((row) => row.onSelect && row.cells[0].title.includes('誠徵'));
  notice.onSelect();
  assert.deepEqual(r.record.opened, ['https://web.ee.nsysu.edu.tw/p/406-1203-383728,r2042.php']);
  table.rows[1].cells[3].onTap();
  await new Promise((res) => setImmediate(res));
  await new Promise((res) => setImmediate(res));
  assert.ok(r.record.requests.some((u) => u.includes('station-yb2.json')));
});

test('a crash inside the widget shows an error widget instead of nothing', async () => {
  const now = tp('2026-10-22 07:30');
  const r = await runBundle({ code, now, runsInWidget: true, family: 'large', events: [], fetch: net(now), runOpts: { adapter: { now: () => { throw new Error('boom'); } } } });
  assert.ok(r.result.error);
  assert.ok(widgetTexts(r.record.widget).includes('NSYSU HUD 暫時出錯'));
});
