'use strict';
// Air quality from Open-Meteo (called from the phone, like the forecast).
// The number is a modelled US AQI, not a reading from an official station. Only the category
// name is shown: no health or medical advice anywhere.

const T = require('../lib/time');

const HOUR_MS = 3600000;

// Taiwan's six official AQI categories. `short` fits tight spots (5 characters at most) and the
// colours stay readable on a near-black background.
const LEVELS = [
  { key: 'good', label: '良好', short: '良好', color: '#30D158' },
  { key: 'moderate', label: '普通', short: '普通', color: '#FFD60A' },
  { key: 'sensitive', label: '對敏感族群不健康', short: '敏感族群', color: '#FF9F0A' },
  { key: 'unhealthy', label: '對所有族群不健康', short: '不健康', color: '#FF453A' },
  { key: 'veryUnhealthy', label: '非常不健康', short: '很不健康', color: '#BF5AF2' },
  { key: 'hazardous', label: '危害', short: '危害', color: '#D0476B' },
];
const LEVEL_MAX = [50, 100, 150, 200, 300]; // highest AQI of the first five; above that is 危害

function num(v) {
  return typeof v === 'number' && isFinite(v) ? v : null;
}

// Position in LEVELS (0–5), or null when there is no usable number.
function levelIndex(aqi) {
  const v = num(aqi);
  if (v == null || v < 0) return null;
  const i = LEVEL_MAX.findIndex((max) => Math.round(v) <= max);
  return i < 0 ? LEVEL_MAX.length : i;
}

function levelOf(aqi) {
  const i = levelIndex(aqi);
  return i == null ? null : LEVELS[i];
}

// { time, aqi, pm25 }, or null when the timestamp or the AQI itself is unusable.
function reading(t, aqi, pm25) {
  const time = T.parseTime(t);
  if (!time || levelIndex(aqi) == null) return null;
  return { time, aqi: Math.round(aqi), pm25: num(pm25) };
}

// { current, hours } or null. Every hour kept has a numeric aqi; only pm25 may be null.
function parseAir(json) {
  const h = (json && json.hourly) || {};
  const hours = (Array.isArray(h.time) ? h.time : [])
    .map((t, i) => reading(t, h.us_aqi && h.us_aqi[i], h.pm2_5 && h.pm2_5[i]))
    .filter(Boolean)
    .map(({ time, aqi, pm25 }) => {
      const p = T.parts(time);
      return { time, key: p.dateKey, hour: p.hh, aqi, pm25 };
    });
  const c = (json && json.current) || {};
  const current = reading(c.time, c.us_aqi, c.pm2_5);
  return current || hours.length ? { current, hours } : null;
}

// Is `now` within `ms` after the reading's timestamp?
function covers(r, now, ms) {
  const age = now - r.time;
  return age >= 0 && age < ms;
}

// The hour containing `now`; without it, the "current" reading while it is under 3 hours old.
function airNow(air, now) {
  if (!air) return null;
  const r = air.hours.find((h) => covers(h, now, HOUR_MS)) ||
    (air.current && covers(air.current, now, 3 * HOUR_MS) ? air.current : null);
  return r ? { aqi: r.aqi, pm25: r.pm25, level: levelOf(r.aqi), index: levelIndex(r.aqi) } : null;
}

// The worst hour left today, the current one included (the earliest one on a tie).
function airPeak(air, now) {
  if (!air) return null;
  const today = T.dateKey(now);
  const left = air.hours.filter((h) => h.key === today && now - h.time < HOUR_MS);
  if (!left.length) return null;
  const top = left.reduce((a, b) => (b.aqi > a.aqi ? b : a));
  return { aqi: top.aqi, hour: top.hour, level: levelOf(top.aqi) };
}

module.exports = { parseAir, levelOf, airNow, airPeak };
