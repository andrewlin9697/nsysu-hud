'use strict';
// 捷運路線圖: the order of the stations, room for every name, the red line, the sign and the widget.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const T = require('../src/lib/time');
const { ROOT, demoAdapter, scenarioAdapter, loadConfigs } = require('../src/dev/scenario');
const { widgetTexts, tapTargets, drawStats } = require('../src/dev/fake-scriptable');
const { draw, contextAt, MOMENTS } = require('../scripts/preview-html');
const { plan, stops, exitWords, along, distanceTo, box, disc, strips, hit, MAPS, THIN, AREA } = require('../src/widget/styles/metro-lines');
const { art, signWords, LOOKS } = require('../src/widget/styles/metro');

const NOW = T.parseTime('2026-12-23T19:50');
const courses = loadConfigs().courses.courses;
const LONG = '電機工程學系一一五學年度第一學期專題競賽暨展示說明會與海報設計工作坊（第二場次，請攜帶學生證）';
const TITLES = ['C++', '還書', '寒假開始', '交 C++ 作業 5', '微積分 期末考閱卷', '高鐵春節車票開賣', '還圖書館的書', '跟同學吃飯', '選課 加退選二', '報名 116 學測（英文）', '計算機概論/計算機程式 期中考', '普物助教課 複習+小考4', 'English Table', LONG];
const NEWS = [['macro', '美國 CPI（12 月）'], ['macro', '聯準會利率決議（含經濟預測）'], ['macro', '輝達財報（FY27 Q3）'], ['market', '台股休市（行憲紀念日）'], ['market', '12 月營收公布期限']];
const item = (title, hours, o = {}) => {
  const at = new Date(NOW.getTime() + hours * 3600000);
  const days = T.diffDays(T.dateKey(NOW), T.dateKey(at));
  return { id: `${title}|${hours}`, kind: 'event', title, short: title, at, days, time: T.hm(at), when: '', color: 'secondary', tab: 'agenda', url: null, rank: hours / 24, overdue: false, tentative: false, until: null, ...o };
};
const hero = (o = {}) => ({ kind: 'exam', label: '明天的考試', name: '計算機程式', type: '期末考', title: '計算機程式 期末考', place: '工EC 3014', placeNote: null, big: '09:10', unit: '', day: '明天', when: '明天 09:10', target: T.parseTime('2026-12-24T09:10'), verb: '後開始', color: 'red', progress: 0.7, days: 1, tab: 'agenda', url: null, ...o });

// Nothing may touch: names, stations, lines, the time, the yellow sign, the weather, the train.
function clear(p, where) {
  const names = [...p.stations.map((s) => s.label), ...(p.now ? [p.now] : [])];
  names.forEach((a, i) => {
    assert.ok(a.x0 >= AREA.x0 && a.x0 + a.w <= AREA.x1 && a.y0 >= AREA.y0 && a.y0 + a.h <= AREA.y1, `${where}: ${a.name} outside`);
    assert.ok(!p.fixed.some((b) => hit(a.shape, b, 1)), `${where}: ${a.name} on a line`);
    names.slice(i + 1).forEach((b) => assert.ok(!hit(a.shape, b.shape, 2), `${where}: ${a.name} on ${b.name}`));
  });
  const dots = [...p.stations.map((s) => disc(s.x, s.y, s.r)), disc(...p.hero, 25)];
  dots.forEach((a, i) => dots.slice(i + 1).forEach((b) => assert.ok(!hit(a, b, 2), `${where}: stations touch`)));
  const time = box(p.time.x, p.time.y + 13, p.time.x + p.time.w, p.time.y + 53);
  for (const arm of p.red) for (const s of strips(arm, THIN)) assert.ok(!hit(s, time) && !(p.exit && hit(s, box(p.exit.x, p.exit.y, p.exit.x + p.exit.w, p.exit.y + p.exit.h))), `${where}: the red line runs through the time`);
  p.stations.forEach((s, i) => assert.ok(!i || s.x > p.stations[i - 1].x, `${where}: order`));
  for (const s of p.stations) { const [x, y] = along(p.road, distanceTo(p.road, [s.x, s.y])); assert.ok(Math.hypot(x - s.x, y - s.y) < 1, `${where}: ${s.item.title} is not on the line`); }
}

test('any list of things finds its place on all four maps', () => {
  let seed = 7;
  const rnd = (n) => { seed = (seed * 16807) % 2147483647; return seed % n; };
  let [asked, placed, cut] = [0, 0, 0];
  for (let k = 0; k < 480; k++) {
    const items = [];
    for (let n = rnd(7); n > 0; n--) items.push(item(TITLES[rnd(TITLES.length)], 1 + rnd(4) * 9 + rnd(3) * rnd(400), rnd(9) ? {} : { tentative: true }));
    if (!rnd(6)) items.push(item('繳宿舍費', 0, { overdue: true }));
    if (rnd(5)) { const [kind, title] = NEWS[rnd(NEWS.length)]; items.push(item(title, 2 + rnd(3) * rnd(330), { kind, rank: 9 })); }
    items.sort((a, b) => a.rank - b.rank);
    const h = hero([{}, { place: '左營', big: '17:30' }, { place: null }, { place: LONG }, { big: '56', unit: '天', target: null, days: 56, when: '2/22（一）', place: null }, { kind: 'now', verb: '後下課', big: '12:00' }, { big: '明天', target: null }][rnd(7)]);
    h.progress = rnd(11) / 10;
    const f = { hero: h, items };
    const p = plan(f, k, { courses, wx: [0, 95, 135][rnd(3)], target: h.target ? '12/24（四）' : '' });
    clear(p, `case ${k} (map ${k % 4}${p.far ? ' mirrored' : ''}): ${items.map((i) => i.title).join('、')}`);
    const s = stops(f);
    asked += s.before.length + s.after.length;
    placed += p.stations.length;
    cut += p.stations.filter((q) => /…$/.test(q.label.name) && q.item.title !== LONG).length;
    const news = p.stations.filter((q) => q.market);
    assert.ok(news.length <= 1);
    assert.equal(p.red.length > 0, news.length === 1, `case ${k}: red line`);
    if (news.length) {
      for (const arm of p.red) assert.deepEqual(arm[0], [news[0].x, news[0].y]);
      const long = p.red.reduce((sum, arm) => sum + arm.slice(1).reduce((a, q, i) => a + Math.hypot(q[0] - arm[i][0], q[1] - arm[i][1]), 0), 0);
      assert.ok(long > 40, `case ${k}: hardly any red line`);
    }
  }
  assert.ok(placed >= asked * 0.97, `${placed} of ${asked} stations`);
  assert.ok(cut <= placed * 0.03, `${cut} of ${placed} names cut`);
});

test('stations come in order of time, also before the next big one', () => {
  const titles = (l) => l.map((i) => i.title);
  const night = item('交作業', 4, { rank: 0.2 });
  const later = [item('寒假開始', 100), item('閱卷', 138), item('開賣', 300)];
  const cpi = item('美國 CPI', 500, { kind: 'macro', rank: 27 });
  const a = stops({ hero: hero(), items: [night, ...later, cpi] });
  assert.deepEqual([titles(a.before), titles(a.after), a.far], [['交作業'], ['寒假開始', '閱卷', '開賣', '美國 CPI'], false]);
  const b = stops({ hero: hero(), items: [night, item('社團', 1, { rank: 0.3 }), ...later, cpi] });
  assert.deepEqual([titles(b.before), titles(b.after), b.far], [['社團', '交作業'], ['寒假開始', '美國 CPI'], true]);
  // News before the hero needs the long side of the map, too.
  assert.equal(stops({ hero: hero(), items: [item('美國 CPI', 2, { kind: 'macro' })] }).far, true);
  // Overdue things: at most one, and none while a class is on.
  const late = [item('甲', 0, { overdue: true }), item('乙', 0, { overdue: true })];
  assert.deepEqual(titles(stops({ hero: hero(), items: late }).before), ['甲']);
  assert.deepEqual(stops({ hero: hero({ kind: 'now' }), items: late }), { before: [], after: [], far: false });
});

test('the train gets closer as time runs out', () => {
  for (let day = 0; day < MAPS.length; day++) {
    const at = [0, 0.5, 1].map((progress) => plan({ hero: hero({ progress }), items: [] }, day, { courses }).train);
    assert.ok(at[0] < at[1] && at[1] < at[2], at.join());
  }
});

test('the yellow sign: the room, else the date', () => {
  const words = (place, o = {}) => exitWords({ place, big: '09:10', when: '', ...o }, '12/24（四）');
  assert.deepEqual(words('工EC 3014'), ['工EC', '3014']);
  assert.deepEqual(words('左營'), ['左營']);
  assert.deepEqual(words('7 車 12A'), ['7 車', '12A']);
  assert.deepEqual(words('SC3001（英語班 EMI）'), ['SC3001']);
  assert.deepEqual(words('11/2（一）16:00 場次'), ['11/2（一）', '16:00 場次']);
  assert.deepEqual(words('工EC 2011', { placeNote: '教室有改' }), ['工EC 2011', '教室有改']);
  assert.deepEqual(words(null), ['12/24', '週四']);
  assert.deepEqual(exitWords({ place: null, big: '過期', when: '12/23 到期' }, ''), ['12/23', '到期']);
  assert.deepEqual(exitWords({ place: null, big: '12/28', when: '12/28（一）' }, ''), []);
  assert.ok(words(LONG).every((s) => s.length <= 7));
});

test('the words on the LED sign', () => {
  const p = { stations: [], exit: null };
  const s = signWords(hero(), p);
  assert.deepEqual([s.label, s.day, s.right, s.lines], ['下一站', '明天', '後開始', ['計算機程式 期末考']]);
  assert.equal(signWords(hero(), { stations: [{ side: 'before' }], exit: null }).label, '下一大站');
  assert.equal(signWords(hero({ kind: 'now', verb: '後下課' }), p).label, '本站');
  assert.equal(signWords(hero({ kind: 'term', target: null }), p).label, '終點站');
  assert.equal(signWords(hero({ big: '過期', target: null }), p).label, '過站了');
  const two = signWords(hero({ title: '計算機概論/計算機程式 期中考（暫定）' }), p);
  assert.deepEqual(two.lines, ['計算機概論/計算機程式', '期中考（暫定）']);
  assert.equal(signWords(hero({ title: LONG }), p).lines.length, 2);
});

test('every moment and map, with and without the mask, new and old Scriptable, other iPhones', async () => {
  const bad = /undefined|NaN|\bnull\b|\[object/;
  const has = (n, kind) => n._kind === kind || (n._children || []).some((q) => has(q, kind));
  const busy = (now) => scenarioAdapter(now, { calendar: [['交報告截止', 3], ['社團', 5], [`${LONG} 期末考`, 20], ['看牙醫', 30], ['跟同學吃飯', 60]].map(([title, h]) => ({ title, start: new Date(now.getTime() + h * 3600000), end: new Date(now.getTime() + (h + 1) * 3600000), allDay: false, location: null, notes: null, calendar: '個人' })) });
  for (const adapter of [demoAdapter, busy]) for (const [when] of [...MOMENTS, ['2026-12-24T17:15'], ['2027-02-22T09:00'], ['2026-11-09T20:00']]) {
    for (const o of [{}, { noArt: true, day: 1 }, { legacy: true, day: 2 }, { width: 329, height: 345, day: 3 }, { width: 364, height: 382, day: 5 }]) {
      const before = drawStats.ops;
      const { widget, ctx } = await draw({ at: when, style: 'metro', ...o, adapter });
      const texts = widgetTexts(widget);
      const all = texts.join('|');
      const h = ctx.focus.hero;
      assert.ok(texts.includes(h.big), `${when}: ${all}`);
      assert.ok(texts.join('').includes(h.title.slice(0, 9).trim()) || all.includes(h.title.slice(0, 5)) || [...h.title].every((ch) => texts.includes(ch)), `${when}: ${all}`);
      assert.ok(!bad.test(all), `${when}: ${all}`);
      assert.equal(has(widget, 'date'), !!h.target, `${when}: live timer`);
      assert.ok(tapTargets(widget).every((t) => t.visible && (t.id || t.url)), when);
      assert.ok(drawStats.ops - before < 330, `${when}: ${drawStats.ops - before} operations`);
    }
  }
});

test('the mask is a small file; every look has readable words', async () => {
  assert.deepEqual(art(), ['metro-led-1.png']);
  assert.ok(fs.statSync(path.join(ROOT, 'art', art()[0])).size < 20000);
  const light = (hex) => [1, 3, 5].map((i) => { const v = parseInt(hex.slice(i, i + 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
  const contrast = (a, b) => { const [x, y] = [light(a), light(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  for (const k of LOOKS) for (const tone of ['text', 'sub', 'soon', 'late', 'market']) assert.ok(contrast(k[tone], k.bg) >= 4.5, `${tone} on ${k.bg}: ${contrast(k[tone], k.bg).toFixed(1)}`);
  const ctx = await contextAt('2026-12-23T19:50', {});
  const t0 = process.hrtime.bigint();
  for (let i = 0; i < 40; i++) plan(ctx.focus, i, { courses, wx: 95 });
  assert.ok(Number(process.hrtime.bigint() - t0) / 40e6 < 60, 'working out a map takes too long');
});
