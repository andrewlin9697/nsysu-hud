'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const A = require('../src/widget/air');
const { makeForecast } = require('../src/dev/weather-gen');
const { readJson, tp, configs } = require('./helpers');

const air = A.parseAir(readJson('fixtures/open-meteo-air.json'));

// Small responses in the API's shape, for cases the real sample doesn't contain.
const response = (rows, current) => ({
  hourly: { time: rows.map((r) => r[0]), us_aqi: rows.map((r) => r[1]), pm2_5: rows.map((r) => r[2]) },
  ...(current ? { current: { time: current[0], us_aqi: current[1], pm2_5: current[2] } } : {}),
});

test('parses the real Open-Meteo air quality response', () => {
  assert.equal(air.hours.length, 48);
  assert.deepEqual(air.hours[0], { time: tp('2026-12-23 00:00'), key: '2026-12-23', hour: 0, aqi: 89, pm25: 50.8 });
  assert.deepEqual(air.hours[47], { time: tp('2026-12-24 23:00'), key: '2026-12-24', hour: 23, aqi: 98, pm25: 62.9 });
  assert.deepEqual(air.current, { time: tp('2026-12-23 20:00'), aqi: 89, pm25: 42.7 });
});

test('the configured URL asks for exactly what the parser reads, in Taipei time', () => {
  const { url, provider } = configs().location.air;
  assert.equal(provider, 'open-meteo');
  assert.match(url, /^https:\/\/air-quality-api\.open-meteo\.com\/v1\/air-quality\?/);
  assert.match(url, /[?&]hourly=us_aqi,pm2_5(&|$)/);
  assert.match(url, /[?&]current=us_aqi,pm2_5(&|$)/);
  assert.match(url, /[?&]timezone=Asia%2FTaipei(&|$)/);
});

test('six official categories, with both sides of every boundary', () => {
  const labels = [
    [0, '良好', '良好'], [50, '良好', '良好'],
    [51, '普通', '普通'], [100, '普通', '普通'],
    [101, '對敏感族群不健康', '敏感族群'], [150, '對敏感族群不健康', '敏感族群'],
    [151, '對所有族群不健康', '不健康'], [200, '對所有族群不健康', '不健康'],
    [201, '非常不健康', '很不健康'], [300, '非常不健康', '很不健康'],
    [301, '危害', '危害'], [500, '危害', '危害'], [999, '危害', '危害'],
  ];
  for (const [aqi, label, short] of labels) {
    const level = A.levelOf(aqi);
    assert.equal(level.label, label, `AQI ${aqi}`);
    assert.equal(level.short, short, `AQI ${aqi}`);
    assert.deepEqual(Object.keys(level), ['key', 'label', 'short', 'color']);
  }
  const six = [0, 51, 101, 151, 201, 301].map(A.levelOf);
  assert.deepEqual(six.map((l) => l.color), ['#30D158', '#FFD60A', '#FF9F0A', '#FF453A', '#BF5AF2', '#D0476B']);
  assert.equal(new Set(six.map((l) => l.key)).size, 6);
  assert.ok(six.every((l) => l.short.length <= 5));
});

test('levelOf: fractions round to the integer scale; anything that is not an AQI is null', () => {
  assert.equal(A.levelOf(50.4).label, '良好');
  assert.equal(A.levelOf(50.5).label, '普通');
  for (const bad of [null, undefined, NaN, Infinity, -1, '89', {}]) assert.equal(A.levelOf(bad), null);
});

test('airNow: the hour containing now, from its first to its last second', () => {
  assert.deepEqual(A.airNow(air, tp('2026-12-23 20:00')), { aqi: 89, pm25: 42.7, level: A.levelOf(89), index: 1 });
  assert.equal(A.airNow(air, new Date(tp('2026-12-23 21:00') - 1)).aqi, 89);
  assert.equal(A.airNow(air, tp('2026-12-23 21:00')).aqi, 90);
  // midnight belongs to the new day
  assert.equal(A.airNow(air, tp('2026-12-23 23:59')).pm25, 51.2);
  assert.equal(A.airNow(air, tp('2026-12-24 00:00')).pm25, 46.9);
});

test('airNow: index is the category position, 0 to 5', () => {
  const index = (aqi) => A.airNow(A.parseAir(response([['2026-12-23T08:00', aqi, 10]])), tp('2026-12-23 08:30')).index;
  assert.deepEqual([50, 51, 150, 151, 300, 301].map(index), [0, 1, 2, 3, 4, 5]);
});

test('airNow: without the hour, the current reading counts while it is under 3 hours old', () => {
  const only = A.parseAir(response([], ['2026-12-23T20:00', 120, 44]));
  assert.deepEqual(only.hours, []);
  assert.equal(A.airNow(only, tp('2026-12-23 22:59')).aqi, 120);
  assert.equal(A.airNow(only, tp('2026-12-23 23:00')), null);
  assert.equal(A.airNow(only, tp('2026-12-23 19:59')), null); // a reading from the future is no reading
  // the hour exists but has no AQI → same fallback
  const gap = A.parseAir(response([['2026-12-23T20:00', 88, 40], ['2026-12-23T21:00', null, 41]], ['2026-12-23T20:00', 89, 42]));
  assert.equal(A.airNow(gap, tp('2026-12-23 21:10')).aqi, 89);
  // a response cached two days ago covers neither
  assert.equal(A.airNow(air, tp('2026-12-25 00:00')), null);
});

test('airPeak: worst hour left today, the current hour included', () => {
  assert.deepEqual(A.airPeak(air, tp('2026-12-23 20:30')), { aqi: 92, hour: 23, level: A.levelOf(92) });
  assert.equal(A.airPeak(air, tp('2026-12-23 23:59')).hour, 23);
  assert.equal(A.airPeak(air, tp('2026-12-24 00:00')).aqi, 98); // from midnight on, the new day only
  assert.equal(A.airPeak(air, tp('2026-12-25 00:00')), null);
  const day = A.parseAir(response([['2026-12-23T08:00', 160, 70], ['2026-12-23T09:00', 90, 30], ['2026-12-23T10:00', 120, 45], ['2026-12-23T11:00', 120, 46], ['2026-12-24T00:00', 210, 160]]));
  assert.equal(A.airPeak(day, tp('2026-12-23 08:59')).hour, 8);
  assert.deepEqual(A.airPeak(day, tp('2026-12-23 09:00')), { aqi: 120, hour: 10, level: A.levelOf(120) }); // 08:00 is over; earliest of the tie
});

test('a fractional AQI is stored as the integer that is shown, so number and category agree', () => {
  const p = A.parseAir(response([['2026-12-23T08:00', 50.6, 12.3]]));
  assert.equal(p.hours[0].aqi, 51);
  assert.equal(A.airNow(p, tp('2026-12-23 08:00')).level.label, '普通');
});

test('malformed hours are skipped, a missing PM2.5 is kept as null', () => {
  const p = A.parseAir(response([['not a time', 80, 20], [null, 80, 20], ['2026-12-23T08:00', 'high', 20], ['2026-12-23T09:00', -5, 20], ['2026-12-23T10:00', 80, null]]));
  assert.deepEqual(p, { current: null, hours: [{ time: tp('2026-12-23 10:00'), key: '2026-12-23', hour: 10, aqi: 80, pm25: null }] });
  const noPm = A.parseAir({ hourly: { time: ['2026-12-23T10:00'], us_aqi: [80] } });
  assert.equal(noPm.hours[0].pm25, null);
});

test('unusable responses are null and never throw', () => {
  const bad = [null, undefined, '', 'not json at all', 42, [], {}, { error: true, reason: 'Too many requests' }, { hourly: null, current: null },
    { hourly: { time: 'x' } }, { hourly: { time: [{}, 1] } }, { hourly: { time: ['2026-12-23T10:00'], us_aqi: 5 } }, { hourly: [], current: 'x' },
    makeForecast('2026-12-23')]; // the forecast itself, should the two URLs ever get mixed up
  for (const json of bad) {
    const p = A.parseAir(json);
    assert.equal(p, null, String(JSON.stringify(json)).slice(0, 60));
    assert.equal(A.airNow(p, tp('2026-12-23 10:00')), null);
    assert.equal(A.airPeak(p, tp('2026-12-23 10:00')), null);
  }
});
