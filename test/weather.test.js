'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const W = require('../src/widget/weather');
const T = require('../src/lib/time');
const { makeForecast } = require('../src/dev/weather-gen');
const { readJson, tp, configs } = require('./helpers');

const wx = (key, opts) => W.parseForecast(makeForecast(key, opts));

test('parses the Open-Meteo response shape (fixture)', () => {
  const p = W.parseForecast(readJson('test/fixtures/open-meteo-2026-10-22.json'));
  assert.equal(p.hours.length, 48);
  assert.equal(p.hours[0].key, '2026-10-22');
  assert.equal(p.hours[0].hour, 0);
  assert.equal(p.days.length, 2);
  assert.ok(p.current.temp > 0);
  assert.equal(W.parseForecast({ error: true, reason: 'Too many requests' }), null);
  assert.equal(W.parseForecast(null), null);
});

test('umbrella: any hour until 20:00 with ≥ 50% or ≥ 0.5 mm', () => {
  const rainy = wx('2026-10-22', { rain: { '2026-10-22': { from: 15, to: 17, pop: 70, mm: 1.2 } } });
  const u = W.umbrellaToday(rainy, tp('2026-10-22 07:30'));
  assert.equal(u.need, true);
  assert.equal(W.rangeText(u.range), '15:00–18:00');
  assert.equal(u.peak.pop, 70);

  const drizzle = wx('2026-10-22', { rain: { '2026-10-22': { from: 12, to: 12, pop: 30, mm: 0.6 } } });
  assert.equal(W.umbrellaToday(drizzle, tp('2026-10-22 07:30')).need, true); // mm alone is enough

  const late = wx('2026-10-22', { rain: { '2026-10-22': { from: 21, to: 22, pop: 90, mm: 3 } } });
  assert.equal(W.umbrellaToday(late, tp('2026-10-22 07:30')).need, false); // after 20:00 doesn't count

  const passed = W.umbrellaToday(rainy, tp('2026-10-22 18:30'));
  assert.equal(passed.need, false); // the rain is over
});

test('Open-Meteo unavailable → no umbrella answer and no notification change', () => {
  assert.equal(W.umbrellaToday(null, tp('2026-10-22 07:30')), null);
  assert.equal(W.notificationPlan(null, tp('2026-10-22 07:30')), null);
  assert.equal(W.sunWindow(null, '2026-10-22', [], tp('2026-10-22 07:30')), null);
});

test('reminder for the next 07:30: schedule when rain, cancel when dry', () => {
  const rainTomorrow = wx('2026-10-22', { rain: { '2026-10-23': { from: 8, to: 9, pop: 80, mm: 2 } } });
  const plan = W.notificationPlan(rainTomorrow, tp('2026-10-22 21:00'));
  assert.equal(plan.action, 'schedule');
  assert.equal(plan.id, 'nsysu-hud-umbrella');
  assert.equal(plan.at.toISOString(), tp('2026-10-23 07:30').toISOString());
  assert.match(plan.body, /08:00–10:00/);
  // Before 07:30 the next reminder is today's.
  const rainToday = wx('2026-10-22', { rain: { '2026-10-22': { from: 16, to: 16, pop: 60, mm: 0.2 } } });
  assert.equal(W.notificationPlan(rainToday, tp('2026-10-22 01:00')).at.toISOString(), tp('2026-10-22 07:30').toISOString());
  const dry = wx('2026-10-22', { rain: {} });
  assert.deepEqual(W.notificationPlan(dry, tp('2026-10-22 21:00')), { action: 'cancel', id: 'nsysu-hud-umbrella', dayWord: '明天' });
  // The line under the forecast says when it really rings.
  assert.equal(W.umbrellaNote(plan), '明天 07:30 會提醒你帶傘');
  assert.equal(W.umbrellaNote(W.notificationPlan(rainTomorrow, tp('2026-10-22 21:00'), () => '09:30')), '明天 09:30 會提醒你帶傘');
  assert.equal(W.umbrellaNote(W.notificationPlan(dry, tp('2026-10-22 21:00'))), '明天不用帶傘，不會提醒');
  assert.equal(W.umbrellaNote(W.notificationPlan(rainTomorrow, tp('2026-10-22 21:00'), () => null)), '明天沒有行程，下雨也不吵你');
  assert.equal(W.umbrellaNote(null), null);
});

test('sunshine window prefers free time with UV 3–7', () => {
  // Mild day, UV peak 7: Monday has classes 09:10–12:00 and 13:10–16:00 → lunch gap 12:00–13:10
  const mild = wx('2026-10-26', { uvPeak: 7, rain: {} });
  const blocks = [{ startMin: 550, endMin: 720 }, { startMin: 790, endMin: 960 }];
  const s = W.sunWindow(mild, '2026-10-26', blocks, tp('2026-10-26 07:00'));
  assert.equal(s.kind, 'good');
  assert.equal(s.text, '曬太陽好時段 12:10–12:40（UV 7）');
  // Holiday: whole morning free → the strongest hour still within 3–7
  const h = W.sunWindow(mild, '2026-10-26', [], tp('2026-10-26 07:00'));
  assert.equal(h.kind, 'good');
  assert.ok(h.uv <= 7 && h.uv >= 3);
});

test('sunshine window: UV ≥ 8 in the free time → "10 分鐘就夠"', () => {
  const strong = wx('2026-10-26', { uvPeak: 11, rain: {} });
  const blocks = [{ startMin: 550, endMin: 720 }, { startMin: 790, endMin: 960 }];
  const s = W.sunWindow(strong, '2026-10-26', blocks, tp('2026-10-26 07:00'));
  assert.equal(s.kind, 'strong');
  assert.match(s.text, /^UV 很強（\d+），10 分鐘就夠 12:10–12:20$/);
  // windows already over are not suggested; one in progress starts now
  const now = W.sunWindow(strong, '2026-10-26', blocks, tp('2026-10-26 12:25'));
  assert.equal(T.minutesToHm(now.start), '12:25');
  assert.equal(W.sunWindow(strong, '2026-10-26', blocks, tp('2026-10-26 16:00')), null);
});

test('describeCode maps WMO codes to Chinese and SF Symbols', () => {
  assert.deepEqual(W.describeCode(0, true), { text: '晴', symbol: 'sun.max.fill' });
  assert.equal(W.describeCode(63).text, '下雨');
  assert.equal(W.describeCode(95).symbol, 'cloud.bolt.rain.fill');
});

// --- sunrise / sunset (makeForecast: sunrise 05:58, sunset 17:24 on both days) ---

const HM = (d) => `${T.dateKey(d)} ${T.hm(d)}`;

test('sunTimes: before sunrise, during the day, after sunset', () => {
  const f = wx('2026-10-22');
  const early = W.sunTimes(f, tp('2026-10-22 03:00'));
  assert.deepEqual([early.isUp, early.next, HM(early.nextAt), early.minutes, early.dayProgress], [false, 'sunrise', '2026-10-22 05:58', 178, 0]);
  const noon = W.sunTimes(f, tp('2026-10-22 11:41')); // exactly half way
  assert.deepEqual([noon.isUp, noon.next, HM(noon.nextAt), noon.minutes, noon.dayProgress], [true, 'sunset', '2026-10-22 17:24', 343, 0.5]);
  const evening = W.sunTimes(f, tp('2026-10-22 20:00'));
  assert.deepEqual([evening.isUp, evening.next, HM(evening.nextAt), evening.minutes, evening.dayProgress], [false, 'sunrise', '2026-10-23 05:58', 598, 1]);
  // sunrise / sunset are always today's
  for (const s of [early, noon, evening]) assert.deepEqual([HM(s.sunrise), HM(s.sunset)], ['2026-10-22 05:58', '2026-10-22 17:24']);
});

test('sunTimes: the exact moments, rounding and midnight', () => {
  const f = wx('2026-10-22');
  const rise = W.sunTimes(f, tp('2026-10-22 05:58'));
  assert.deepEqual([rise.isUp, rise.next, rise.dayProgress], [true, 'sunset', 0]);
  const last = W.sunTimes(f, new Date(tp('2026-10-22 17:24') - 1000));
  assert.deepEqual([last.isUp, last.minutes], [true, 1]); // rounds up like the other countdowns, never "0 分鐘"
  const set = W.sunTimes(f, tp('2026-10-22 17:24'));
  assert.deepEqual([set.isUp, set.next, HM(set.nextAt), set.dayProgress], [false, 'sunrise', '2026-10-23 05:58', 1]);
  assert.equal(HM(W.sunTimes(f, tp('2026-10-22 23:59')).nextAt), '2026-10-23 05:58');
  const midnight = W.sunTimes(f, tp('2026-10-23 00:00')); // the new day's own times
  assert.deepEqual([HM(midnight.nextAt), HM(midnight.sunset), midnight.minutes, midnight.dayProgress], ['2026-10-23 05:58', '2026-10-23 17:24', 358, 0]);
  const newYear = W.sunTimes(wx('2026-12-31'), tp('2026-12-31 18:00'));
  assert.equal(HM(newYear.nextAt), '2027-01-01 05:58');
});

test('sunTimes: cloud cover is the average of the hours either side of sunset', () => {
  const cloudy = (perHour, sunset) => {
    const json = makeForecast('2026-10-22');
    json.hourly.cloud_cover = json.hourly.time.map((t) => { const v = perHour[t.slice(11, 13)]; return v === undefined ? 0 : v; });
    if (sunset) json.daily.sunset[0] = `2026-10-22T${sunset}`;
    return W.sunTimes(W.parseForecast(json), tp('2026-10-22 12:00')).cloud;
  };
  assert.equal(cloudy({ 16: 100, 17: 40, 18: 71, 19: 100 }), 56); // sunset 17:24 → 17:00 and 18:00
  assert.equal(cloudy({ 17: 100, 18: 20, 19: 100 }, '18:00'), 20); // on the hour → that hour only
  assert.equal(cloudy({ 17: null, 18: 80 }), 80);
  assert.equal(cloudy({ 17: null, 18: null }), null);
  assert.equal(cloudy({}), 0); // a clear sky is 0, not "unknown"
});

test('cloud cover is requested, and forecasts cached before that still work', () => {
  assert.match(configs().location.weather.forecastUrl, /[?&]hourly=[^&]*\bis_day,cloud_cover,cloud_cover_low,cloud_cover_mid,cloud_cover_high&/);
  const old = W.parseForecast(readJson('test/fixtures/open-meteo-2026-10-22.json'));
  assert.ok(old.hours.every((h) => h.cloud === null));
  const s = W.sunTimes(old, tp('2026-10-22 12:00'));
  assert.equal(s.cloud, null);
  assert.equal(s.next, 'sunset');
});

test('sunTimes: null when a needed time is missing', () => {
  const now = tp('2026-10-22 12:00');
  assert.equal(W.sunTimes(null, now), null);
  const f = wx('2026-10-22', { days: 2 });
  assert.equal(W.sunTimes(f, tp('2026-10-24 12:00')), null); // forecast two days old
  assert.equal(W.sunTimes(f, tp('2026-10-23 12:00')).next, 'sunset'); // one day old: fine until sunset
  assert.equal(W.sunTimes(f, tp('2026-10-23 18:00')), null); // tomorrow's sunrise isn't in it
  const daily = (patch) => { const json = makeForecast('2026-10-22'); return W.sunTimes(W.parseForecast({ ...json, daily: patch && { ...json.daily, ...patch } }), now); };
  assert.equal(daily(null), null);
  assert.equal(daily({ sunrise: undefined }), null);
  assert.equal(daily({ sunset: ['x', null] }), null);
  assert.equal(daily({ sunset: ['2026-10-22T05:58', '2026-10-23T17:24'] }), null); // no daylight at all: broken data
  assert.equal(daily({ time: 'x' }), null);
});

test('an old cached reading gives way to the forecast for this hour', () => {
  const { makeForecast } = require('../src/dev/weather-gen');
  const wx = W.parseForecast(makeForecast('2026-10-23', { currentHour: 8 }));
  const at = (t) => W.currentConditions(wx, tp(`2026-10-23 ${t}`)).temp;
  const hour = (h) => wx.hours.find((x) => x.key === '2026-10-23' && x.hour === h).temp;
  assert.equal(at('08:20'), wx.current.temp);
  assert.equal(at('14:10'), hour(14));
});
