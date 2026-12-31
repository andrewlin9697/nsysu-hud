'use strict';
// 夕陽預報: a score for tonight's sunset at 西子灣 from the cloud forecast. Clouds high up catch the
// colour, low ones over the sea hide the sun. A rule of thumb, to be tuned after a few weeks. Pure.

const T = require('../lib/time');

const NOTIFY_FROM = 70;
const LEAD_MIN = 40;
const CLEAR = 62; // a clean sky: the sun drops into the sea, but without a show

const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const mean = (list) => { const l = list.filter((x) => x != null); return l.length ? l.reduce((a, b) => a + b, 0) / l.length : null; };

// hours: the forecast hours either side of the sunset. → { score, reason } or null without cloud data.
function judge(hours, aqi) {
  const total = mean(hours.map((h) => h.cloud));
  let low = mean(hours.map((h) => h.cloudLow));
  let up = mean(hours.map((h) => (h.cloudMid == null && h.cloudHigh == null ? null : Math.min(100, 0.7 * (h.cloudMid || 0) + 0.8 * (h.cloudHigh || 0)))));
  if (low == null && up == null) {
    if (total == null) return null;
    low = total * 0.45; // only the total is known: assume a mixture
    up = total * 0.6;
  }
  low = low || 0;
  up = up || 0;
  const wet = hours.some((h) => (h.pop != null && h.pop >= 50) || (h.precip != null && h.precip >= 0.5));
  const fog = hours.some((h) => h.code === 45 || h.code === 48);
  const canvas = up <= 90 ? 28 * (1 - ((up - 45) / 45) ** 2) : -(up - 90) * 2.5;
  const block = Math.max(0, low - 15) * 0.75;
  const haze = aqi == null ? 0 : aqi > 100 ? Math.min(15, (aqi - 100) * 0.2) : aqi <= 50 ? -4 : 0;
  const score = Math.round(clamp(CLEAR + canvas - block - haze - (wet ? 35 : 0) - (fog ? 40 : 0), 0, 100));
  const reason = wet ? '傍晚可能下雨' : fog ? '起霧' : block >= 14 ? '海面上有雲擋住' : up > 90 ? '雲太厚' : canvas >= 14 ? '高空有雲，雲量剛好' : haze >= 8 ? '空氣有點濁' : up < 8 ? '天空很乾淨，沒什麼雲' : '雲不多不少';
  return { score, reason };
}

const labelOf = (s) => (s >= 85 ? '很漂亮' : s >= NOTIFY_FROM ? '值得去看' : s >= 50 ? '普通' : s >= 30 ? '不太行' : '看不到');

/** → { score, at: Date, label, reason, days: [{ key, wd, score, at, label, reason }] } from the next sunset on, or null. */
function sunsetInfo(wx, air, now) {
  if (!wx) return null;
  const days = [];
  for (const d of wx.days) {
    if (!d.sunset || d.sunset.getTime() + 10 * 60000 <= now.getTime()) continue;
    const near = wx.hours.filter((h) => Math.abs(h.time - d.sunset) < 3600000);
    const aqi = air && air.hours ? mean(air.hours.filter((h) => Math.abs(h.time - d.sunset) < 3600000).map((h) => h.aqi)) : null;
    const j = near.length ? judge(near, aqi) : null;
    if (j) days.push({ key: d.key, wd: T.weekdayName(d.key), at: d.sunset, label: labelOf(j.score), ...j });
  }
  if (!days.length) return null;
  const first = days[0];
  return { score: first.score, at: first.at, key: first.key, label: first.label, reason: first.reason, days: days.slice(0, 5) };
}

// Forty minutes before a sunset worth going to; today's and tomorrow's. free(at): the first moment from
// `at` on that isn't in class; when that leaves less than a quarter of an hour, it is too late to go.
function sunsetNotes(info, today, free = (at) => at) {
  return ((info && info.days) || []).filter((d) => d.score >= NOTIFY_FROM && T.diffDays(today, d.key) <= 1).map((d) => {
    const at = free(T.addMinutes(d.at, -LEAD_MIN));
    const left = Math.round((d.at - at) / 60000);
    return { left, id: `sunset-${d.key}`, at, title: `${left} 分鐘後日落，今天 ${d.score} 分`, body: `西子灣 ${T.hm(d.at)} 日落，${d.reason}`, tab: 'weather' };
  }).filter((n) => n.left >= 15).map(({ left, ...n }) => n);
}

module.exports = { NOTIFY_FROM, LEAD_MIN, judge, labelOf, sunsetInfo, sunsetNotes };
