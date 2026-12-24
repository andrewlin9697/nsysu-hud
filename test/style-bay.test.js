'use strict';
// 西子灣: which picture belongs to which moment, the picture files, the line on the seawall, the widget.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const T = require('../src/lib/time');
const { ROOT, demoAdapter } = require('../src/dev/scenario');
const { widgetTexts, tapTargets, drawStats } = require('../src/dev/fake-scriptable');
const { draw, contextAt, MOMENTS } = require('../scripts/preview-html');
const { art, sceneAt, pictureAt, timetable, facts, sunLine, codeNow, SCENES, fileOf } = require('../src/widget/styles/bay');
const { estimate } = require('../src/widget/draw');

const at = (s) => T.parseTime(s);
const DAY = '2026-12-24';
const RISE = at(`${DAY}T06:36`);
const SET = at(`${DAY}T17:21`);
const scene = (time, code = 1, rise = RISE, set = SET) => sceneAt(at(`${DAY}T${time}`), rise, set, code);

test('clear days: the scene follows sunrise and sunset', () => {
  const day = [['00:10', 'night'], ['05:15', 'night'], ['05:20', 'predawn'], ['06:00', 'dawn'], ['06:36', 'sunrise'], ['08:00', 'morning'], ['12:00', 'noon'], ['14:30', 'afternoon'], ['16:00', 'golden'],
    ['16:50', 'lowsun'], ['17:10', 'sunset'], ['17:21', 'lastlight'], ['17:40', 'dusk'], ['18:00', 'blue'], ['19:50', 'evening'], ['21:20', 'evening'], ['21:30', 'night'], ['23:59', 'night']];
  for (const [time, name] of day) assert.equal(scene(time), name, time);
  assert.equal(pictureAt(at(`${DAY}T12:00`), RISE, SET, 0), 'bay-noon-1.jpg');
  // In June the sun rises at 05:12 and sets at 18:45.
  const [rise, set] = [at('2026-06-21T05:12'), at('2026-06-21T18:45')];
  assert.equal(sceneAt(at('2026-06-21T05:20'), rise, set, 0), 'sunrise');
  assert.equal(sceneAt(at('2026-06-21T17:21'), rise, set, 0), 'golden');
  assert.equal(sceneAt(at('2026-06-21T18:43'), rise, set, 0), 'lastlight');
});

test('the scenes come in order all year round, each at its own time', () => {
  for (const [rise, set] of [[312, 1125], [396, 1041], [350, 1080], [402, 1055]]) {
    const list = timetable(rise, set);
    for (let i = 1; i < list.length; i++) assert.ok(list[i][0] - list[i - 1][0] >= 12, `${rise}/${set} ${list[i][1]}`);
    assert.ok(list[0][0] > 0 && list[list.length - 1][0] < 1440);
  }
});

test('grey and rainy skies, by day and by night', () => {
  for (const code of [3, 45, 48, 73, 86]) assert.equal(scene('12:00', code), 'cloudy', String(code));
  for (const code of [51, 57, 61, 63, 65, 67, 80, 81, 82, 95, 99]) assert.equal(scene('12:00', code), 'rain', String(code));
  for (const code of [0, 1, 2, -1, null, undefined, NaN]) assert.equal(scene('12:00', code), 'noon', String(code));
  assert.deepEqual(['06:05', '06:15', '17:30', '17:40', '02:00'].map((t) => scene(t, 3)), ['cloudynight', 'cloudy', 'cloudy', 'cloudynight', 'cloudynight']);
  assert.deepEqual(['06:15', '20:00'].map((t) => scene(t, 63)), ['rain', 'rainnight']);
});

test('missing or impossible sun times: 06:30 and 17:30', () => {
  for (const [rise, set] of [[null, null], [undefined, SET], [RISE, null], [SET, RISE], [new Date(NaN), new Date(NaN)], ['x', {}]]) {
    assert.equal(scene('06:30', 1, rise, set), 'sunrise');
    assert.equal(scene('17:29', 1, rise, set), 'lastlight');
    assert.equal(scene('12:00', 1, rise, set), 'noon');
  }
});

test('every scene has its picture, every picture is used, and they are small enough', () => {
  const used = new Set();
  for (let m = 0; m < 1440; m += 5) for (const code of [0, 3, 63]) used.add(pictureAt(T.at(DAY, m), RISE, SET, code));
  const files = fs.readdirSync(path.join(ROOT, 'art')).filter((f) => f.startsWith('bay-'));
  assert.deepEqual([...used].sort(), files.sort());
  assert.deepEqual(Object.keys(SCENES).map(fileOf).sort(), files);
  const sizes = files.map((f) => fs.statSync(path.join(ROOT, 'art', f)).size);
  assert.ok(Math.max(...sizes) <= 130 * 1000, `${Math.max(...sizes)} bytes`);
  assert.ok(sizes.reduce((a, b) => a + b, 0) <= 1.4e6, `${sizes.reduce((a, b) => a + b, 0)} bytes together`);
  assert.match(fs.readFileSync(path.join(ROOT, 'scripts/art/bay.py'), 'utf8'), new RegExp(`^VERSION = ${/-(\d+)\.jpg$/.exec(files[0])[1]}$`, 'm'));
});

test('the sun line: the next sunrise or sunset, or the date when the times are unknown', async () => {
  const day = await contextAt('2026-12-24T14:00', {});
  assert.equal(sunLine(day), '太陽 17:24 下山');
  assert.equal(sunLine(await contextAt('2026-12-24T03:00', {})), '日出 05:58');
  assert.equal(sunLine(await contextAt('2026-12-24T19:50', {})), '日出 05:58'); // tomorrow's
  assert.equal(sunLine({ ...day, weather: { wx: null }, sun: null }), '12/24（四）');
  // The code of this hour: a fresh observation first, then the forecast, then nothing.
  const h = (time, code) => ({ time: at(time), code });
  const hours = [h('2026-12-24T13:00', 2), h('2026-12-24T14:00', 61)];
  const code = (current) => codeNow({ now: at('2026-12-24T14:20'), weather: { wx: { hours, days: [], current } } });
  assert.equal(code({ time: at('2026-12-24T14:15'), code: 3 }), 3);
  assert.equal(code({ time: at('2026-12-24T09:15'), code: 3 }), 61);
  assert.equal(code(null), 61);
  assert.equal(codeNow({ now: at('2026-12-24T14:20'), weather: { wx: null } }), null);
});

test('the line on the seawall holds what fits, and is never empty', () => {
  const item = (title, days, o = {}) => ({ id: title, kind: 'event', title, short: title, days, when: '', color: 'secondary', tab: 'agenda', url: null, ...o });
  const weather = { icon: 'sun.max.fill', day: '今天', range: '21–26°', need: false };
  const f = { weather, items: [item('寒假開始', 5), item('微積分 期末考閱卷', 6), item('還書', 1), item('繳費', 0, { overdue: true })], date: '12/24（四）', tag: '期末考週', noticeCount: 2, notice: null };
  const line = (x) => x.map((q) => [q.name, q.value].filter(Boolean).join(' '));
  assert.deepEqual(line(facts(f, 293, [])), ['21–26°', '寒假 5 天', '微積分 閱卷 6 天']);
  assert.deepEqual(line(facts({ ...f, weather: { ...weather, need: true } }, 200, [])), ['21–26° 要帶傘', '寒假 5 天']);
  assert.deepEqual(line(facts({ ...f, items: f.items.slice(3), weather: null }, 293, [])), ['繳費 已過期', '新公告 2 則']);
  assert.deepEqual(line(facts({ ...f, items: [], weather: null, noticeCount: 0 }, 293, [])), ['12/24（四） 期末考週']);
  const long = facts({ ...f, items: [item('電機工程學系專題競賽暨展示說明會與海報設計工作坊', 3)] }, 293, []);
  assert.match(long[1].name, /…$/);
  const width = (x) => (x.icon ? 17 : 0) + estimate(x.name || '', 12) + 4 + estimate(x.value, 12, 'semibold');
  assert.ok(long.reduce((a, x) => a + width(x) + 13, 0) <= 310);
});

test('every moment, with and without pictures, on new and old Scriptable and other iPhones', async () => {
  const bad = /undefined|NaN|\bnull\b|\[object/;
  const has = (n, kind) => n._kind === kind || (n._children || []).some((q) => has(q, kind));
  for (const [when] of [...MOMENTS, ['2026-12-24T17:15'], ['2026-12-24T03:30'], ['2027-02-22T09:00']]) {
    for (const o of [{}, { noArt: true }, { legacy: true, day: 3 }, { width: 329, height: 345, day: 7 }]) {
      const before = drawStats.ops;
      const { widget, ctx } = await draw({ at: when, style: 'bay', ...o, adapter: demoAdapter });
      const texts = widgetTexts(widget);
      const all = texts.join('|');
      const h = ctx.focus.hero;
      assert.ok(texts.includes(h.big), `${when}: ${all}`);
      assert.ok(all.includes(h.title) || all.includes(h.name), `${when}: ${all}`);
      assert.ok(!bad.test(all), `${when}: ${all}`);
      assert.equal(has(widget, 'date'), !!h.target, `${when}: live timer`);
      assert.ok(tapTargets(widget).every((t) => t.visible), when);
      assert.ok(drawStats.ops - before < 50, when); // stacks only
      assert.equal(!!widget.backgroundImage, !o.noArt, when);
      assert.ok(o.noArt ? widget.backgroundGradient : true, when);
      assert.equal(art(ctx.focus, { ctx }).length, 1);
    }
  }
});

test('pages wear the colours of the moment', async () => {
  const colours = async (when) => (await draw({ at: when, style: 'bay', tab: 'agenda' })).widget.backgroundGradient.colors.map((x) => x.hex).join();
  assert.notEqual(await colours('2026-12-24T12:00'), await colours('2026-12-24T19:50'));
});
