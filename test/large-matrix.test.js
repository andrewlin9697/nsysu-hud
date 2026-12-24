'use strict';
// Every style and every page of the large widget, at many moments, with data missing or malformed.
// The classic layout has its own soak test (soak.test.js); this one covers the daily styles.
const test = require('node:test');
const assert = require('node:assert/strict');
require('../src/widget/hidden').clear(); // the rules are tested with everything visible
const T = require('../src/lib/time');
const S = require('../src/dev/scenario');
const { createFakeAdapter } = require('../src/dev/fake-adapter');
const { createScriptableEnv, widgetTexts, tapTargets, drawStats } = require('../src/dev/fake-scriptable');
const { STYLES, renderLarge, neededArt } = require('../src/widget/large');
const { cleanState, TABS } = require('../src/widget/state');
const { contextAt, artImage, MOMENTS } = require('../scripts/preview-html');

const NAMES = Object.keys(STYLES);
const link = (tab) => `scriptable:///run/NSYSU%20HUD?tab=${tab}`;
const phones = { new: createScriptableEnv({ runsInWidget: true }).globals, legacy: createScriptableEnv({ runsInWidget: true, legacy: true }).globals };

const kinds = (n, out = []) => { out.push(n._kind); for (const c of n._children || []) kinds(c, out); return out; };
const BAD = /undefined|NaN|\bnull\b|\[object|Infinity|Invalid Date/;

function loadedArt(ctx, style, tab, state) {
  const art = {};
  for (const n of neededArt(ctx, style, tab, state)) { const img = artImage(n); if (img) art[n] = img; }
  return art;
}

// Draws one widget and checks what must hold for every style and page.
function check(ctx, name, tab, o, where) {
  const sc = phones[o.legacy ? 'legacy' : 'new'];
  const style = { name, day: o.day || 0 };
  const before = drawStats.ops;
  let w;
  try {
    const state = { ...cleanState({}, ctx.now), tab, ...(o.state || {}) };
    w = renderLarge(sc, ctx, { state, style, art: o.noArt ? {} : loadedArt(ctx, style, tab, state), link });
  } catch (e) {
    e.message = `${where}: ${e.message}`;
    throw e;
  }
  const texts = widgetTexts(w);
  const all = texts.join('|');
  assert.ok(!BAD.test(all), `${where}: ${all}`);
  assert.ok(texts.every((t) => typeof t === 'string'), where);
  const taps = tapTargets(w);
  for (const t of taps) {
    assert.ok(t.visible, `${where}: ${JSON.stringify(t)}`);
    assert.ok(t.id || t.url, `${where}: ${JSON.stringify(t)}`);
    if (t.url) assert.match(t.url, /^(https?|scriptable):/, where);
  }
  if (!o.legacy) for (const id of tab === 'main' ? ['tab:agenda', 'tab:class', 'tab:stocks', 'tab:weather', 'tab:tools', 'style:next', 'refresh'] : ['tab:main']) assert.ok(taps.some((t) => t.id === id), `${where}: ${id} missing`);
  // Small enough for the widget's memory and time limits.
  assert.ok(drawStats.ops - before < 1500, `${where}: ${drawStats.ops - before} draw operations`);
  if (tab === 'main' && !(o.state && o.state.play)) {
    const h = ctx.focus.hero;
    if (h.target && h.target > ctx.now) assert.ok(kinds(w).includes('date'), `${where}: no live timer`);
  }
  return w;
}

const PAGES = TABS.filter((t) => t !== 'main');

test('all moments × all styles × all pages, new and old Scriptable, with and without pictures', async () => {
  for (const [at] of MOMENTS) {
    const ctx = await contextAt(at, {});
    for (const legacy of [false, true]) for (const noArt of [false, true]) for (const name of NAMES) {
      for (const day of [0, 1, 2, 5]) check(ctx, name, 'main', { legacy, noArt, day }, `${at} ${name} day ${day}`);
      if (!noArt) for (const tab of PAGES) check(ctx, name, tab, { legacy, day: 1 }, `${at} ${name} ${tab}`);
    }
  }
  assert.ok(drawStats.maxPixels <= 1100 * 1100, `${drawStats.maxPixels} px`);
});

test('正在播放: every step of ⏭ through the queue draws, also past its end', async () => {
  for (const at of ['2026-12-23T19:50', '2026-10-23T10:35', '2026-12-28T10:00']) {
    const ctx = await contextAt(at, {});
    for (let n = 0; n < 16; n++) check(ctx, 'play', 'main', { day: n, state: { play: { date: ctx.today, n, at: ctx.now.toISOString() } } }, `${at} play ${n}`);
  }
});

// --- things go wrong ---

const ev = (title, start, end, extra = {}) => ({ title, start: T.parseTime(start), end: end ? T.parseTime(end) : null, allDay: false, location: null, notes: null, calendar: '個人', ...extra });
const LONG = '電機工程學系一一五學年度第一學期專題競賽暨展示說明會與海報設計工作坊（第二場次，請攜帶學生證）';

function weirdEvents(day) {
  const next = T.addDays(day, 1);
  return [
    ev('', `${day}T15:00`, `${day}T16:00`),
    ev(null, `${day}T15:30`, `${day}T16:00`),
    ev('   ', `${next}T08:00`, `${next}T09:00`),
    ev(LONG, `${day}T18:00`, `${day}T21:00`, { location: '高雄市鼓山區蓮海路七十號國立中山大學工學院電機資訊大樓七樓國際會議廳' }),
    ev('零分鐘', `${day}T19:00`, `${day}T19:00`),
    ev('沒有結束時間', `${day}T19:30`, null),
    ev('結束比開始早', `${day}T20:00`, `${day}T18:00`),
    ev('整天', `${day}T00:00`, `${next}T00:00`, { allDay: true }),
    ev('跨很多天', `${T.addDays(day, -3)}T00:00`, `${T.addDays(day, 9)}T00:00`, { allDay: true }),
    ev('半夜的事', `${day}T23:30`, `${next}T02:00`),
    ev('😀🎉 生日', `${next}T00:00`, `${T.addDays(day, 2)}T00:00`, { allDay: true }),
    ev(`${LONG} 期末考`, `${next}T13:10`, `${next}T16:00`),
  ];
}
const crowd = (day) => Array.from({ length: 30 }, (_, i) => ev(`第 ${i + 1} 件事`, `${T.addDays(day, Math.floor(i / 12))}T${T.pad2(7 + (i % 12))}:${i % 2 ? '30' : '00'}`, `${T.addDays(day, Math.floor(i / 12))}T${T.pad2(8 + (i % 12))}:00`));

const cfgRoutes = (cfg) => Object.entries({ courses: 'courses', semester: 'semester', location: 'location', watchlist: 'watchlist', 'macro-events': 'macro', youbike: 'youbike', styles: 'styles' })
  .map(([file, key]) => ({ match: `/config/${file}.json`, json: cfg[key] }));
// Every feed answers 200 with something of the wrong shape.
const junk = (now, body, calendar) => createFakeAdapter({ now, calendar, routes: [...cfgRoutes(S.loadConfigs()), { match: () => true, json: body }] });

const BROKEN = {
  offline: (now) => createFakeAdapter({ now, routes: [], calendar: 'deny' }),
  'calendar denied': (now) => S.scenarioAdapter(now, { calendar: 'deny' }),
  'no live data': (now) => S.scenarioAdapter(now, { weather: false, stocks: false, notices: false, activities: false, air: false }),
  'nothing planned': (now) => S.scenarioAdapter(now, { calendar: [] }),
  'odd events': (now) => S.scenarioAdapter(now, { calendar: weirdEvents(T.dateKey(now)) }),
  'crowded day': (now) => S.scenarioAdapter(now, { calendar: crowd(T.dateKey(now)) }),
  'no trades': (now) => S.scenarioAdapter(now, { stockOpts: { noTradeCode: '2330' } }),
  'empty objects': (now) => junk(now, {}, []),
  'empty lists': (now) => junk(now, [], []),
  'wrong shapes': (now) => junk(now, { hourly: { time: ['x', null, '2026-12-23T10:00'], temperature_2m: [null, 'a'] }, daily: { time: [null] }, current: {}, msgArray: [{}, { c: '2330' }, null], items: [null, {}, { id: 1, title: null }], sessions: [null, {}], data: [null, []] }, []),
  'empty timetable': (now) => { const cfg = S.loadConfigs(); return createFakeAdapter({ now, calendar: S.calendarEvents(), routes: [...cfgRoutes({ ...cfg, courses: { ...cfg.courses, courses: [] } })] }); },
};

for (const [label, make] of Object.entries(BROKEN)) {
  test(`${label}: every style and page still draws`, async () => {
    for (const at of ['2026-10-23T08:20', '2026-10-23T10:35', '2026-12-23T19:50', '2026-12-28T10:00', '2027-02-23T09:30', '2026-10-24T02:15']) {
      const ctx = await contextAt(at, {}, make);
      for (const name of NAMES) {
        check(ctx, name, 'main', { day: 3 }, `${label} ${at} ${name}`);
        check(ctx, name, 'main', { day: 4, noArt: true, legacy: true }, `${label} ${at} ${name} legacy`);
      }
      for (const tab of PAGES) for (const name of ['bento', 'poster']) check(ctx, name, tab, { legacy: name === 'poster' }, `${label} ${at} ${tab}`);
    }
  });
}

test('from September to March: each day in the style it will wear, around the clock', async () => {
  const { styleFor } = require('../src/widget/rotation');
  const times = ['00:30', '06:10', '08:55', '10:35', '12:10', '15:30', '18:20', '21:05', '23:40'];
  let n = 0;
  for (let key = '2026-09-07'; key <= '2027-03-05'; key = T.addDays(key, 1)) {
    const time = times[n % times.length];
    const ctx = await contextAt(`${key}T${time}`, {});
    const s = styleFor(key, ctx.cfg.styles, {});
    check(ctx, ctx.focus.night ? 'night' : s.name, 'main', { day: s.day }, `${key} ${time} ${s.name}`);
    check(ctx, s.name, PAGES[n % 4], { day: s.day }, `${key} ${time} ${s.name} ${PAGES[n % 4]}`);
    n += 1;
  }
  assert.ok(n > 170);
});
