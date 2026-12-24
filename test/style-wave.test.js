'use strict';
// 邏輯波形: the day as signals (wave-signals.js), where the words go, and the widget itself.
const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../src/lib/time');
const S = require('../src/dev/scenario');
const { makeForecast } = require('../src/dev/weather-gen');
const { buildContext } = require('../src/widget/context');
const { signals, valueAt, drawnIds, lanes, sunTimes, freeOn, marketClosed, closureEnd, MAX_ROWS } = require('../src/widget/styles/wave-signals');
const { layout, placeLabels, factLine, edgeWord, LOOKS, PLOT, GAP } = require('../src/widget/styles/wave');
const { brief, itemName, whenShort, variantOf } = require('../src/widget/styles/shorten');
const { estimate } = require('../src/widget/draw');
const { widgetTexts, tapTargets, drawStats } = require('../src/dev/fake-scriptable');
const { draw, contextAt, MOMENTS } = require('../scripts/preview-html');

const cfg = S.loadConfigs();
const at = (s) => T.parseTime(s.replace(' ', 'T'));
const ev = (title, start, end, o = {}) => ({ title, start: at(start), end: at(end), allDay: start.length === 10, calendar: '個人', ...o });
const min = T.toMinutes;
const hm = T.minutesToHm;

// A context with nothing but what the test puts in. o: { events, rain, weather: false, market, stocks, done, reminders, cfg }
function ctxAt(when, o = {}) {
  const now = at(when);
  const today = T.dateKey(now);
  const data = { calendar: { events: o.events || [] }, reminders: o.reminders || [], state: { done: o.done || {} } };
  if (o.weather !== false) data.weather = { json: makeForecast(today, { rain: o.rain || {}, uvPeak: o.uvPeak }), fetchedAt: now.toISOString() };
  if (o.stocks) data.stocks = { json: S.twseResponse(now, cfg.watchlist, o.stocks), fetchedAt: now.toISOString() };
  if (o.holidays) data.market = { holidays: [{ data: o.holidays }] };
  if (o.activities) data.activities = { json: S.activitiesFeed(now, cfg) };
  return buildContext(now, { ...cfg, ...o.cfg }, data);
}
const row = (s, id) => s.rows.find((r) => r.id === id);
const names = (s) => s.rows.map((r) => r.name);
const pulses = (s, id) => (row(s, id) ? row(s, id).pulses.map((p) => `${hm(p.a)}–${hm(p.b)} ${p.label}`) : null);
const EXAM = ev('計算機程式 期末考', '2026-12-24 09:10', '2026-12-24 12:00');

// ---------------------------------------------------------------- which day, which rows

test('the evening before an exam: tomorrow, the exam in place of the class, cursor on its edge', () => {
  const s = signals(ctxAt('2026-12-23 19:50', { events: [EXAM] }));
  assert.equal(s.key, '2026-12-24');
  assert.deepEqual(names(s), ['考試', '台股', '太陽', '下雨']);
  assert.deepEqual(pulses(s, 'exam'), ['09:10–12:00 C++']);
  assert.equal(row(s, 'exam').pulses[0].hero, true);
  assert.deepEqual([s.from, s.to], [min('06:00'), min('22:00')]);
  assert.deepEqual(s.cursor, { min: min('09:10'), now: false, row: 'exam' });
  assert.equal(s.edge, null);
  assert.equal(valueAt(row(s, 'exam'), s.cursor.min), '1'); // the edge itself already reads high
  assert.equal(valueAt(row(s, 'rain'), s.cursor.min), '0');
});

test('a class day: both classes, now as the cursor, the hero edge for the Δt', () => {
  const rain = { '2026-10-23': { from: 15, to: 17, pop: 70, mm: 1 } };
  const before = signals(ctxAt('2026-10-23 08:20', { rain }));
  assert.equal(before.tomorrow, false);
  assert.deepEqual(pulses(before, 'class'), ['09:10–12:00 微積分', '13:10–16:00 普物']);
  assert.deepEqual(row(before, 'class').pulses.map((p) => !!p.hero), [true, false]);
  assert.deepEqual([before.cursor.min, before.cursor.now, before.edge], [min('08:20'), true, min('09:10')]);
  assert.deepEqual(pulses(before, 'rain'), ['15:00–18:00 70%']);
  assert.equal(row(before, 'rain').aside, '要帶傘');
  const during = signals(ctxAt('2026-10-23 10:35'));
  assert.equal(during.edge, min('12:00')); // the falling edge
  assert.equal(valueAt(row(during, 'class'), during.cursor.min), '1');
  const gap = signals(ctxAt('2026-10-23 12:20'));
  assert.deepEqual([gap.edge, valueAt(row(gap, 'class'), gap.cursor.min)], [min('13:10'), '0']);
});

test('after the last class: today as long as something is left, then tomorrow', () => {
  assert.equal(signals(ctxAt('2026-10-21 12:30')).key, '2026-10-21'); // the market is still open
  assert.equal(signals(ctxAt('2026-10-21 14:00')).key, '2026-10-22');
  assert.equal(signals(ctxAt('2026-10-21 14:00', { rain: { '2026-10-21': { from: 16, to: 17, pop: 80, mm: 2 } } })).key, '2026-10-21');
  const dentist = [ev('看牙醫', '2026-10-21 17:30', '2026-10-21 18:10')];
  assert.equal(signals(ctxAt('2026-10-21 16:30', { events: dentist })).key, '2026-10-21');
  assert.equal(signals(ctxAt('2026-10-21 18:30', { events: dentist })).key, '2026-10-22'); // evening
  const late = signals(ctxAt('2026-10-23 18:20', { events: [ev('社團', '2026-10-23 19:00', '2026-10-23 21:00')] }));
  assert.equal(late.key, '2026-10-23'); // evening, but the next thing is tonight
});

test('days without class: why they are free, and never a diagram with only a clock in it', () => {
  const saturday = signals(ctxAt('2026-10-24 10:00'));
  assert.deepEqual(names(saturday), ['放假', '太陽', '下雨', '空檔']);
  assert.deepEqual(pulses(saturday, 'off'), ['06:00–22:00 週末']);
  assert.deepEqual(pulses(saturday, 'free'), ['10:00–22:00 12 小時']);
  assert.deepEqual(pulses(signals(ctxAt('2026-12-25 07:00')), 'off'), ['06:00–22:00 行憲紀念日放假']);
  assert.deepEqual(pulses(signals(ctxAt('2026-10-24 07:00')), 'free'), ['08:00–22:00 整天有空']);
  const winter = signals(ctxAt('2026-12-28 10:00', { events: [ev('跟同學吃飯', '2026-12-28 14:00', '2026-12-28 16:00')] }));
  assert.deepEqual(names(winter), ['行程', '放假', '台股', '太陽', '下雨']);
  assert.deepEqual(pulses(winter, 'off'), ['06:00–22:00 寒假第 1 天']);
  const eve = signals(ctxAt('2027-01-04 23:20')); // nothing at all tomorrow
  assert.deepEqual(names(eve), ['放假', '台股', '太陽', '下雨']);
  assert.deepEqual([eve.cursor.min, eve.cursor.row], [min('09:00'), 'stock']);
});

test('without network the sun is calculated, so there is still something to see', () => {
  const s = signals(ctxAt('2026-10-24 10:00', { weather: false }));
  assert.deepEqual(names(s), ['放假', '太陽', '空檔']);
  const [sun] = row(s, 'sun').pulses;
  assert.equal(sun.label, '日照');
  assert.ok(Math.abs(sun.a - min('05:59')) <= 3 && Math.abs(sun.b - min('17:29')) <= 3, sun.ends.join());
});

test('the new term without a timetable: the signal is there, its value unknown', () => {
  const s = signals(ctxAt('2027-02-23 09:30'));
  const r = row(s, 'class');
  assert.deepEqual([r.pulses[0].label, r.pulses[0].unknown, valueAt(r, s.cursor.min)], ['課表還沒設定', true, 'X']);
  assert.equal(row(signals(ctxAt('2027-02-27 09:30')), 'class'), undefined); // Saturday
});

// ---------------------------------------------------------------- awkward events

test('all-day events: an exam says so, other things share one row', () => {
  const s = signals(ctxAt('2026-10-24 09:00', { events: [ev('考試：BESTEP 說寫場', '2026-10-24', '2026-10-25'), ev('校慶', '2026-10-24', '2026-10-25'), ev('書展', '2026-10-23', '2026-10-27')] }));
  assert.deepEqual(pulses(s, 'exam'), ['06:00–22:00 BESTEP 說寫場（全天）']);
  assert.equal(row(s, 'free'), undefined); // no idea when the exam is, so no "free all day"
  assert.equal(row(s, 'off'), undefined);
  const all = row(s, 'allday');
  assert.equal(all.pulses.length, 1);
  assert.ok(all.pulses[0].label.includes('校慶') && all.pulses[0].label.includes('書展'));
  // "留意公告" placeholders are guesses, not exams of that day.
  const maybe = signals(ctxAt('2026-10-24 21:00', { events: [ev('留意公告:計算機程式 期中考(第8週)', '2026-10-25', '2026-10-26')] }));
  assert.equal(row(maybe, 'exam'), undefined);
});

test('overlapping events get a second row; more than two are counted', () => {
  const events = [ev('家教', '2026-10-24 15:00', '2026-10-24 17:00'), ev('看電影', '2026-10-24 16:30', '2026-10-24 19:00'), ev('聚餐', '2026-10-24 18:00', '2026-10-24 20:00'), ev('夜唱', '2026-10-24 18:30', '2026-10-24 21:00')];
  const s = signals(ctxAt('2026-10-24 13:00', { events }));
  assert.deepEqual(pulses(s, 'event'), ['15:00–17:00 家教', '18:00–20:00 聚餐']);
  assert.deepEqual(pulses(s, 'clash'), ['16:30–21:00 看電影 ＋1']);
  assert.equal(row(s, 'clash').name, '撞期');
  // A reminder that falls into an event is no clash.
  const due = signals(ctxAt('2026-10-24 13:00', { events: [events[0]], reminders: [{ id: 'r', title: '交作業', due: at('2026-10-24 16:00'), hasTime: true }] }));
  assert.equal(row(due, 'clash'), undefined);
  assert.deepEqual([row(due, 'point').name, ...pulses(due, 'point')], ['提醒', '16:00–16:00 交作業']);
});

test('overnight events run out of the picture on the first day and are gone from the next', () => {
  const events = [ev('夜唱', '2026-12-26 23:00', '2026-12-27 05:00')];
  const first = signals(ctxAt('2026-12-26 20:00', { events }));
  assert.equal(first.to, min('24:00'));
  assert.deepEqual(row(first, 'event').pulses.map((p) => [p.a, p.b, p.openEnd]), [[min('23:00'), min('24:00'), true]]);
  const second = signals(ctxAt('2026-12-27 09:00', { events }));
  assert.equal(row(second, 'event'), undefined);
  const long = signals(ctxAt('2026-12-27 08:00', { events: [ev('搭夜車', '2026-12-26 23:00', '2026-12-27 08:30')] }));
  assert.deepEqual(row(long, 'event').pulses.map((p) => [p.a, p.b, p.openStart, p.openEnd]), [[min('06:00'), min('08:30'), true, false]]);
  assert.equal(row(long, 'clash'), undefined);
});

test('the axis stretches for early flights and midnight sales, not for a rate decision at 03:00', () => {
  const early = signals(ctxAt('2026-12-26 20:00', { events: [ev('趕飛機', '2026-12-27 04:30', '2026-12-27 07:00')] }));
  assert.deepEqual([early.from, early.cursor.min, early.cursor.row], [min('04:00'), min('04:30'), 'event']);
  const semester = { ...cfg.semester, keyDates: [{ name: '高鐵春節車票開賣', start: '2027-01-05', time: '00:00' }] };
  const sale = signals(ctxAt('2027-01-04 22:40', { cfg: { semester } }));
  assert.deepEqual([sale.key, sale.from, sale.cursor.min], ['2027-01-05', 0, 0]);
  assert.deepEqual(row(sale, 'event').pulses.map((p) => [p.label, p.point, p.hero]), [['高鐵春節車票開賣', true, true]]);
  const macro = { events: [{ at: '2026-10-29T02:00:00+08:00', title: '聯準會利率決議' }, { at: '2026-10-29T21:30:00+08:00', title: '美國 CPI' }] };
  const fed = signals(ctxAt('2026-10-28 20:00', { cfg: { macro } }));
  assert.equal(fed.from, min('06:00'));
  assert.deepEqual(pulses(fed, 'event'), ['21:30–21:30 美國 CPI']);
});

test('done and cancelled things leave the picture', () => {
  const lunch = ev('跟同學吃飯', '2026-12-28 14:00', '2026-12-28 16:00');
  assert.ok(row(signals(ctxAt('2026-12-28 10:00', { events: [lunch] })), 'event'));
  assert.equal(row(signals(ctxAt('2026-12-28 10:00', { events: [lunch], done: { 'cal:跟同學吃飯|2026-12-28': '2026-12-28T01:00:00Z' } })), 'event'), undefined);
});

test('events with odd times: none longer than the day, none of negative length', () => {
  const s = signals(ctxAt('2026-10-24 09:00', { events: [ev('零分鐘', '2026-10-24 19:00', '2026-10-24 19:00'), { ...ev('結束比開始早', '2026-10-24 20:00', '2026-10-24 18:00') }, { ...ev('沒有結束', '2026-10-24 12:00', '2026-10-24 12:00'), end: null }] }));
  for (const r of s.rows) for (const p of r.pulses) assert.ok(p.a >= s.from && p.b <= s.to && p.b >= p.a, `${r.name} ${hm(p.a)}–${hm(p.b)}`);
});

// ---------------------------------------------------------------- 台股, 太陽, 空檔

test('台股: open on weekdays, closed on holidays and during 春節, and on a typhoon day', () => {
  const info = { holiday: null };
  const list = [['2027-02-04', '市場無交易，僅辦理結算交割作業', ''], ['2027-02-05', '春節', ''], ['2027-02-08', '春節', ''], ['2027-02-09', '春節', ''], ['2027-02-10', '春節', '']];
  const c = ctxAt('2027-02-05 10:00', { holidays: list });
  assert.ok(c.market.events.some((e) => e.kind === 'holiday'), JSON.stringify(c.market.events));
  assert.match(marketClosed(c, '2027-02-05', info).why, /休市（春節）/);
  assert.match(marketClosed(c, '2027-02-08', info).why, /休市（春節）/); // the closure is listed under today
  assert.equal(marketClosed(c, '2027-02-11', info), null);
  assert.equal(marketClosed(c, '2027-02-13', info).why, '週末休市');
  assert.equal(marketClosed(ctxAt('2026-12-24 10:00'), '2026-12-25', { holiday: '行憲紀念日放假' }).why, '休市');
  const s = signals(c);
  assert.deepEqual([row(s, 'stock').pulses, row(s, 'stock').note], [[], '休市（春節）']);
  assert.ok(drawnIds(s).has(`market:2027-02-05:${c.market.events[0].title}`));
  // Quotes fetched at 10:00 that are still yesterday's: the exchange didn't open.
  assert.equal(marketClosed(ctxAt('2026-10-22 10:00', { stocks: { keepDate: true } }), '2026-10-22', info).why, '今天休市');
  assert.equal(marketClosed(ctxAt('2026-10-22 10:00', { stocks: {} }), '2026-10-22', info), null);
  assert.equal(closureEnd({ key: '2026-12-31', note: '12/31–1/2' }), '2027-01-02');
  assert.equal(closureEnd({ key: '2026-12-25', note: '12/25（五）' }), '2026-12-25');
});

test('台股 shows how the index did once today has quotes', () => {
  const label = (when, stocks) => row(signals(ctxAt(when, { stocks })), 'stock').pulses[0].label;
  assert.match(label('2026-10-22 10:35', {}), /^[+−]?\d+\.\d\d%$/);
  assert.equal(label('2026-10-22 08:30', {}), '開盤');
  assert.equal(label('2026-10-21 20:00', {}), '開盤'); // tomorrow
});

test('sunrise and sunset by calculation agree with the forecast to a few minutes', () => {
  const near = (key, a, b) => { const s = sunTimes(key); assert.ok(Math.abs(s.a - min(a)) <= 3 && Math.abs(s.b - min(b)) <= 3, `${key} ${hm(s.a)}–${hm(s.b)}`); };
  near('2026-12-23', '06:36', '17:21'); // what the phone showed that day
  const summer = sunTimes('2026-06-21');
  assert.ok(summer.a < min('05:25') && summer.b > min('18:35') && summer.b - summer.a < 14 * 60);
  // A summer sunrise still has an edge: the axis starts an hour earlier.
  const json = makeForecast('2026-09-12', {});
  json.daily.sunrise = json.daily.sunrise.map((t) => t.replace('05:58', '05:42'));
  const c = buildContext(at('2026-09-12 09:00'), cfg, { weather: { json, fetchedAt: '2026-09-12T01:00:00Z' } });
  assert.deepEqual([signals(c).from, row(signals(c), 'sun').pulses[0].openStart], [min('05:00'), false]);
});

test('空檔 is what is left between 08:00 and 22:00, an hour or more', () => {
  const free = (list, from = 0) => freeOn(list.map(([a, b]) => ({ a: min(a), b: min(b) })), min(from || '00:00')).map((p) => `${hm(p.a)}–${hm(p.b)}`);
  assert.deepEqual(free([['09:10', '12:00'], ['13:10', '16:00'], ['15:00', '17:00']]), ['08:00–09:10', '12:00–13:10', '17:00–22:00']);
  assert.deepEqual(free([['08:30', '21:30']]), []);
  assert.deepEqual(free([], '20:30'), ['20:30–22:00']);
});

test('lanes never put two overlapping things on one line', () => {
  const list = [[540, 600], [570, 630], [600, 660], [610, 615], [900, 900], [900, 960]].map(([a, b], i) => ({ a, b, label: `${i}`, point: a === b }));
  for (const lane of lanes(list)) for (let i = 1; i < lane.length; i++) assert.ok(lane[i].a >= lane[i - 1].b);
  assert.equal(lanes([]).flat().length, 0);
});

// ---------------------------------------------------------------- words

test('names go inside their pulse, else next to it, else shorter — and never into each other', () => {
  const x = (m) => 76 + ((m - 360) / 960) * 258;
  const place = (list) => placeLabels(list.map(([a, b, label]) => ({ a: min(a), b: min(b), label, point: a === b })), x, 76, 334, cfg.courses.courses);
  for (const c of cfg.courses.courses) assert.deepEqual([place([['09:10', '12:00', c.short]])[0].side, place([['09:10', '12:00', c.short]])[0].text], ['in', c.short]); // every course fits its class
  assert.equal(place([['17:30', '18:10', '看牙醫']])[0].side, 'right');
  assert.equal(place([['20:30', '21:30', '宿舍大會']])[0].side, 'left'); // no room to the right
  const tight = place([['12:00', '12:00', 'Job Talk 預約'], ['12:10', '13:00', '系學會開會'], ['13:10', '14:00', '第三件事']]);
  const boxes = tight.filter(Boolean).filter((t) => t.side !== 'in').sort((a, b) => a.x - b.x);
  for (let i = 1; i < boxes.length; i++) assert.ok(boxes[i].x >= boxes[i - 1].x + boxes[i - 1].w, JSON.stringify(boxes));
});

// Every label of a diagram inside the plot, apart from its neighbours and not on top of another pulse's edge.
function checkLayout(ctx, where) {
  const s = signals(ctx);
  assert.ok(s.rows.length >= 3 && s.rows.length < MAX_ROWS, `${where}: ${names(s)}`);
  assert.equal(new Set(s.rows.map((r) => r.id)).size, s.rows.length, where);
  assert.ok(s.to > s.from && s.cursor.min >= s.from && s.cursor.min <= s.to, where);
  assert.ok(s.rows.every((r) => r.pulses.length || r.note), where);
  assert.ok(s.rows.some((r) => r.pulses.length), where);
  const { labels, xOf, hiOf, tall } = layout(s, ctx.courses.courses);
  assert.ok(hiOf(1) >= PLOT.top && hiOf(s.rows.length) + tall <= PLOT.bottom, where);
  for (const l of labels) {
    assert.ok(l.text && !/undefined|NaN|null/.test(l.text), where);
    assert.ok(l.x >= PLOT.x0 - 1 && l.x + l.w <= PLOT.x1 + 2, `${where}: ${l.text} ${l.x}+${l.w}`);
  }
  for (let r = 1; r <= s.rows.length; r++) {
    const line = labels.filter((l) => l.row === r).sort((a, b) => a.x - b.x);
    for (let i = 1; i < line.length; i++) assert.ok(line[i].x >= line[i - 1].x + line[i - 1].w - 0.01, `${where}: ${line[i - 1].text}｜${line[i].text}`);
    for (const l of line) for (const p of s.rows[r - 1].pulses) if (!p.unknown && !p.openStart && l.side && l.side !== 'in') assert.ok(xOf(p.a) <= l.x || xOf(p.a) >= l.x + l.w, `${where}: ${l.text} crosses an edge`);
  }
  return s;
}

test('every day of the school year, around the clock, with events: a full diagram and tidy labels', () => {
  const plans = [
    () => [],
    (k) => [ev('普物助教課 複習+小考4', `${k} 19:00`, `${k} 20:00`), ev('系學會開會', `${k} 12:10`, `${k} 13:00`)],
    (k) => [ev('學測報名 11/10 截止（還沒報的話快報）', `${k} 20:00`, `${k} 20:15`), ev('C++ 小考', `${k} 09:10`, `${k} 10:00`), ev('校慶', k, T.addDays(k, 1))],
    (k) => Array.from({ length: 9 }, (_, i) => ev(`第 ${i + 1} 件很長很長的事情`, `${k} ${T.pad2(7 + i)}:20`, `${k} ${T.pad2(8 + i)}:40`)),
    (k) => [ev('跨夜的活動', `${k} 22:30`, `${T.addDays(k, 1)} 03:00`), ev('清晨的飛機', `${T.addDays(k, 1)} 05:10`, `${T.addDays(k, 1)} 08:00`)],
  ];
  const times = ['00:20', '06:00', '08:20', '10:35', '12:20', '14:05', '17:45', '18:00', '20:30', '23:59'];
  let n = 0;
  for (let key = '2026-09-07'; key <= '2027-03-07'; key = T.addDays(key, 1)) {
    for (const time of [times[n % 10], times[(n + 3) % 10], times[(n + 7) % 10]]) {
      const plan = plans[n % plans.length];
      const rain = n % 3 ? {} : { [key]: { from: 9 + (n % 9), to: 12 + (n % 9), pop: 55 + (n % 40), mm: 1 } };
      checkLayout(ctxAt(`${key} ${time}`, { events: [...plan(key), ...plan(T.addDays(key, 1))], rain, weather: n % 11 !== 0, activities: n % 2 === 0 }), `${key} ${time} plan ${n % plans.length}`);
    }
    n += 1;
  }
  assert.ok(n > 170);
});

test('the line of facts: whole words, at most three, always inside its room, nothing twice', async () => {
  for (const [when] of MOMENTS) {
    const ctx = await contextAt(when, {});
    const s = signals(ctx);
    for (const room of [293, 316, 200]) {
      const facts = factLine(ctx.focus, { room, courses: ctx.courses.courses, rain: false, drawn: drawnIds(s) });
      const width = facts.reduce((a, x) => a + estimate(x.name, 10.5) + (x.name ? 4 : 0) + estimate(x.when, 10.5, 'medium'), 0) + GAP * Math.max(0, facts.length - 1);
      assert.ok(width <= room + 0.5, `${when}: ${width} > ${room}: ${facts.map((x) => x.name + x.when).join('｜')}`);
      assert.ok(facts.filter((x) => x.name).length <= 3);
      assert.ok(facts.every((x) => !/…/.test(x.name + x.when)));
      assert.equal(new Set(facts.map((x) => x.name)).size, facts.length);
      assert.equal(facts[facts.length - 1].when, ctx.focus.weather.umbrella); // no rain row: said here
    }
  }
  const empty = { items: [], weather: null, noticeCount: 0, notice: null };
  assert.deepEqual(factLine(empty, { room: 293, courses: [] }), []);
  const [notice] = factLine({ ...empty, noticeCount: 2, notice: { url: 'https://example.com' } }, { room: 293, courses: [] });
  assert.deepEqual([notice.name, notice.when, notice.url], ['新公告', '2則', 'https://example.com']);
  const item = (title, days) => ({ id: title, kind: 'macro', title, short: title, days, time: null });
  const cpi = factLine({ ...empty, items: [item('美國 CPI（1 月）', 6), item('美國 CPI（2 月）', 33), item('開學', 17)] }, { room: 293, courses: [] });
  assert.deepEqual(cpi.map((x) => x.name + x.when), ['美國 CPI6天', '開學17天']);
  // What the diagram names already isn't repeated below it.
  const ctx = await contextAt('2026-10-25T20:30', {});
  const s = signals(ctx);
  assert.ok(pulses(s, 'event').some((p) => p.includes('社團')));
  assert.ok(!factLine(ctx.focus, { room: 400, courses: ctx.courses.courses, rain: true, drawn: drawnIds(s) }).some((x) => /社團|Job Talk/.test(x.name)));
});

test('short names keep what matters', () => {
  const courses = cfg.courses.courses;
  assert.equal(brief('美國 CPI（12 月）', 7, courses), '美國 CPI');
  assert.equal(brief('學測報名 11/10 截止（還沒報的話快報）', 7, courses), '學測報名');
  assert.equal(brief('微積分 期末考閱卷', 5.5, courses), '微積分閱卷');
  assert.equal(brief('普物 期中考', 4.3, courses), '普物期中'); // still says it is an exam
  assert.equal(brief('English Table 開放預約', 4, courses).startsWith('English Table'), true);
  assert.equal(brief(null, 5), '');
  assert.equal(itemName({ kind: 'exam', short: '計算機概論/計算機程式', title: '計算機概論/計算機程式 期中考' }, 7, courses), '計概/C++期中');
  assert.deepEqual([{ days: 0, time: '14:00' }, { days: 1 }, { days: 5 }, { days: 5, tentative: true }, { days: 0, tentative: true }].map(whenShort), ['今天 14:00', '明天', '5 天', '約 5 天', '可能今天']);
});

test('the words above the time fit the moment', () => {
  assert.deepEqual(edgeWord({ kind: 'exam', verb: '後開始', big: '09:10' }), ['下一個上升緣', 'rise']);
  assert.deepEqual(edgeWord({ kind: 'exam', verb: '後結束', big: '12:00' }), ['下一個下降緣', 'fall']);
  assert.deepEqual(edgeWord({ kind: 'now', verb: '後下課', big: '12:00' }), ['下一個下降緣', 'fall']);
  assert.deepEqual(edgeWord({ kind: 'free', big: '10/24' }), ['整天低電位', null]);
  assert.deepEqual(edgeWord({ kind: 'todo', big: '過期' }), ['已經逾時', null]);
  assert.deepEqual(edgeWord({ kind: 'todo', id: 'setup:term', big: '2/23' }), ['沒有訊號', null]);
});

// ---------------------------------------------------------------- the widget

const nodes = (n, out = []) => { out.push(n); for (const c of n._children || []) nodes(c, out); return out; };

test('drawn at every moment, in every look: hero, live countdown, taps, nothing broken', async () => {
  for (const [when] of MOMENTS) {
    for (const day of [0, 1, 2, 3, 4, 7]) for (const legacy of [false, true]) for (const noArt of [false, true]) {
      const before = drawStats.ops;
      const { widget, ctx } = await draw({ at: when, style: 'wave', day, legacy, noArt });
      const where = `${when} day ${day}${legacy ? ' legacy' : ''}`;
      const h = ctx.focus.hero;
      const texts = widgetTexts(widget);
      assert.ok(texts.includes(h.big), `${where}: ${h.big}`);
      assert.ok(texts.includes(h.title) || texts.includes(h.name), where);
      assert.ok(!/undefined|NaN|\bnull\b/.test(texts.join('|')), where);
      assert.equal(nodes(widget).filter((n) => n._kind === 'date').length, h.target ? 1 : 0, where);
      const taps = tapTargets(widget);
      assert.ok(taps.every((t) => t.visible && (t.id || t.url)), where);
      const s = signals(ctx);
      for (const r of s.rows) assert.ok(taps.filter((t) => (t.url || '').endsWith(`tab=${r.tab}`)).length >= s.rows.filter((q) => q.tab === r.tab).length, `${where}: ${r.name} can't be tapped`);
      assert.ok(nodes(widget).every((n) => n._kind !== 'stack' || n._children.length), `${where}: empty stack`);
      assert.ok(drawStats.ops - before < 400, `${where}: ${drawStats.ops - before} operations`);
    }
  }
  assert.ok(drawStats.maxPixels <= 916 * 914);
});

test('five looks, one per visit; the first is the one that was picked', () => {
  assert.equal(LOOKS.length, 5);
  assert.deepEqual([0, 1, 2, 3, 4, 5, 11].map((day) => variantOf({ day }, LOOKS.length)), [0, 1, 2, 3, 4, 0, 1]);
  const ids = Object.keys(LOOKS[0]).filter((k) => typeof LOOKS[0][k] === 'string');
  for (const look of LOOKS) for (const k of ids) assert.match(look[k], /^#[0-9A-F]{6}$/, k);
  for (const look of LOOKS) for (const id of ['exam', 'class', 'event', 'clash', 'off', 'allday', 'stock', 'sun', 'rain', 'free', 'uv']) assert.ok(look[id], id);
});
