'use strict';
// What the 天氣 page shows, worked out from the context: the next useful twelve hours, whether and when
// to take an umbrella, air quality and the sun. Pure; drawing is in weather.js.

const T = require('../../lib/time');
const W = require('../weather');

const EVENING = 18; // from here on tomorrow matters more than tonight, as in focus.js
const MORNING = 6;
const HOURS = 12;
const DAY_FROM = 8; // a day out of the house: 08:00–20:00
const POP_SHOWN = 30; // % from which the number is written out
const LIVE_MIN = 180; // a countdown runs in the last three hours before sunrise or sunset

const popOf = (h) => (h.pop == null ? 0 : Math.min(100, Math.max(0, h.pop)));

// Twelve hours of forecast: the next full hours by day, tomorrow 08–20 from the evening on, today
// 08–20 in the small hours. → { kind: 'next' | 'tomorrow' | 'today', hours }, or null without data.
function pickHours(wx, now) {
  if (!wx) return null;
  const p = T.parts(now);
  const from = (date) => wx.hours.filter((h) => h.time >= date && h.temp != null).slice(0, HOURS);
  const next = from(new Date(Math.floor(now.getTime() / 3600000 + 1) * 3600000));
  const kind = p.hh >= EVENING ? 'tomorrow' : p.hh < MORNING ? 'today' : 'next';
  if (kind !== 'next') {
    const hours = from(T.at(kind === 'today' ? p.dateKey : T.addDays(p.dateKey, 1), DAY_FROM * 60));
    if (hours.length === HOURS) return { kind, hours };
  }
  return next.length >= 4 ? { kind: 'next', hours: next } : null;
}

// The hours in pairs, one column each: temperature and icon at the first hour, the higher rain chance
// of the two. An hour that is likely wet decides the icon. → [{ hour, temp, icon, pop, wet }]
function hourColumns(hours) {
  const out = [];
  for (let i = 0; i < hours.length; i += 2) {
    const pair = hours.slice(i, i + 2);
    const rain = pair.reduce((a, b) => (popOf(b) > popOf(a) ? b : a));
    const look = W.isWet(rain) ? rain : pair[0];
    const pop = popOf(rain);
    out.push({ hour: pair[0].hour, temp: Math.round(pair[0].temp), icon: W.describeCode(look.code, look.isDay).symbol, pop: pop >= POP_SHOWN ? Math.round(pop) : null, wet: W.isWet(rain) });
  }
  return out;
}

// { need, title, sub }: whether to take an umbrella and when it is expected to rain; null without data.
function umbrellaAdvice(ctx) {
  const w = ctx.weather;
  if (!w.ok) return null;
  const { now, today } = ctx;
  const hour = T.parts(now).hh;
  const chance = (u) => (u.peak && u.peak.pop != null ? ` ${Math.round(u.peak.pop)}%` : '');
  const when = (u) => `${u.range.start <= now ? `現在到 ${T.hm(u.range.end)}` : W.rangeText(u.range)}${chance(u)}`;
  const dry = (u) => `降雨機率最高 ${Math.round(u.maxPop)}%`;
  const day = hour < MORNING ? W.umbrellaForDay(w.wx, today) : w.umbrellaToday;
  const night = w.eveningRain;
  const next = w.umbrellaTomorrow;
  if (hour < EVENING) {
    if (day && day.need) return { need: true, title: '要帶傘', sub: when(day) };
    if (night && night.need) return { need: true, title: '晚上要帶傘', sub: when(night) };
    const u = day || night;
    return u ? { need: false, title: '不用帶傘', sub: dry(u) } : null;
  }
  const wet = [night && night.need, next && next.need];
  if (wet[0] && wet[1]) return { need: true, title: '今晚、明天要帶傘', sub: when(night) };
  if (wet[0]) return { need: true, title: '今晚要帶傘', sub: when(night) };
  if (wet[1]) return { need: true, title: '明天要帶傘', sub: when(next) };
  const u = next || night;
  return u ? { need: false, title: next ? '明天不用帶傘' : '今晚不用帶傘', sub: dry(u) } : null;
}

// The line under sunrise / sunset: { live } a countdown, or { text }.
function sunLine(ctx) {
  const s = ctx.sun;
  // 夕陽預報: tonight's score, from the evening on tomorrow's.
  const q = ctx.sunset && T.diffDays(ctx.today, ctx.sunset.key) <= 1 ? ctx.sunset : null;
  const tonight = q && q.key === ctx.today;
  if (s.minutes > 0 && s.minutes <= LIVE_MIN) return { live: s.nextAt, text: s.next === 'sunset' ? `後日落${tonight ? `・${q.score} 分` : ''}` : '後日出' };
  const uv = ctx.weather.sun;
  if (uv && s.next === 'sunset') return { text: `UV ${uv.uv} ${uv.kind === 'strong' ? '很強' : '曬太陽'} ${T.minutesToHm(uv.start)}–${T.minutesToHm(uv.end)}` };
  if (q && (tonight ? s.next === 'sunset' : ctx.now > s.sunset)) return { text: `${tonight ? '今天' : '明天'}夕陽 ${q.score} 分，${q.label}` };
  if (s.next === 'sunset') return { text: s.cloud == null ? `日出 ${T.hm(s.sunrise)}` : `日落時雲量 ${s.cloud}%` };
  return { text: `${ctx.now < s.sunrise ? '日落' : '今天日落'} ${T.hm(s.sunset)}` };
}

// Where the sun is on its circle: day 0–1 from sunrise to sunset, night 0–1 from sunset to sunrise.
function sunPosition(s, now) {
  if (s.isUp) return { up: true, at: s.dayProgress };
  const night = now < s.sunrise ? [new Date(s.sunset.getTime() - T.DAY_MS), s.sunrise] : [s.sunset, s.nextAt];
  return { up: false, at: Math.min(1, Math.max(0, (now - night[0]) / (night[1] - night[0]))) };
}

// The measured "now", or the forecast for this hour when the last reading is hours old.
function nowOf(wx, now) {
  if (!wx) return null;
  const c = wx.current;
  const fresh = c && c.temp != null && c.time && now - c.time < 2 * 3600000;
  const x = fresh ? c : W.hoursBetween(wx, now, now)[0];
  if (!x || x.temp == null) return null;
  const d = W.describeCode(x.code, x.isDay);
  return { temp: `${Math.round(x.temp)}°`, icon: d.symbol, text: d.text === '—' ? '' : d.text, feels: x.apparent == null ? null : `體感 ${Math.round(x.apparent)}°` };
}

/** → { place, status, now, umbrella, strip, air, sun }; every part is null when its data is missing. */
function weatherModel(ctx) {
  const w = ctx.weather;
  const picked = pickHours(w.wx, ctx.now);
  const d = w.today;
  const tomorrow = w.tomorrow;
  const range = (x) => (x && x.min != null && x.max != null ? `${Math.round(x.min)}–${Math.round(x.max)}°` : '');
  const place = ctx.place ? ctx.place.name || '目前位置' : '西子灣';
  const old = w.ok && w.stale && w.fetchedAt;
  const title = picked && { next: `接下來 ${picked.hours.length} 小時`, today: `今天 ${T.mdw(ctx.today)}`, tomorrow: `明天 ${T.mdw(ctx.tomorrow)}` }[picked.kind];
  return {
    place,
    status: old ? `${place}・${T.dateKey(w.fetchedAt) === ctx.today ? '' : `${T.md(T.dateKey(w.fetchedAt))} `}${T.hm(w.fetchedAt)} 的預報` : place,
    now: nowOf(w.wx, ctx.now),
    hiLo: d && d.min != null && d.max != null ? { hi: Math.round(d.max), lo: Math.round(d.min) } : null,
    umbrella: umbrellaAdvice(ctx),
    strip: picked && { kind: picked.kind, title, range: picked.kind === 'tomorrow' ? range(tomorrow) : '', hours: picked.hours, columns: hourColumns(picked.hours), maxPop: Math.max(...picked.hours.map(popOf)) },
    air: ctx.airNow || null,
    sun: ctx.sun ? { ...ctx.sun, line: sunLine(ctx), position: sunPosition(ctx.sun, ctx.now) } : null,
  };
}

module.exports = { pickHours, hourColumns, nowOf, umbrellaAdvice, sunLine, sunPosition, weatherModel, popOf, POP_SHOWN };
