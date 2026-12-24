'use strict';
// 邏輯波形, the data half: one day as digital signals, like a logic analyser would record it.
// Everything is in minutes after that day's midnight. Pure, so every kind of day can be tested.

const T = require('../../lib/time');
const W = require('../weather');
const K = require('../stocks');
const { describe, baseName } = require('../focus');

const HOUR = 60;
const FROM = 6 * HOUR;
const TO = 22 * HOUR;
const EVENING = 18 * HOUR;
const MAX_ROWS = 6; // with CLK
const MIN_ROWS = 5;
const POINTS = new Set(['opening', 'deadline', 'date', 'todo', 'macro', 'market']); // things with a moment, not a length

const minutesOn = (key, date) => Math.round((date - T.at(key)) / 60000);
const doneId = (e) => `cal:${e.title}|${e.startKey}`;
const holds = (e, key) => e.startKey <= key && e.lastKey >= key;

// [{ a, b }] sorted and with overlaps joined.
function union(list) {
  const out = [];
  for (const p of [...list].sort((x, y) => x.a - y.a)) {
    const last = out[out.length - 1];
    if (last && p.a <= last.b) last.b = Math.max(last.b, p.b);
    else out.push({ a: p.a, b: p.b });
  }
  return out;
}

// Sunrise and sunset without a forecast (sunrise equation, good to a couple of minutes), so the
// diagram is never empty. Kaohsiung unless told otherwise.
function sunTimes(key, lat = 22.62, lng = 120.27) {
  const rad = Math.PI / 180;
  const n = T.diffDays('2000-01-01', key) + 0.0008 - lng / 360;
  const m = (357.5291 + 0.98560028 * n) % 360;
  const c = 1.9148 * Math.sin(m * rad) + 0.02 * Math.sin(2 * m * rad) + 0.0003 * Math.sin(3 * m * rad);
  const l = (m + c + 180 + 102.9372) % 360;
  const noon = n + 0.0053 * Math.sin(m * rad) - 0.0069 * Math.sin(2 * l * rad); // days since J2000 (12:00 UTC)
  const dec = Math.asin(Math.sin(l * rad) * Math.sin(23.4397 * rad));
  const cos = (Math.sin(-0.833 * rad) - Math.sin(lat * rad) * Math.sin(dec)) / (Math.cos(lat * rad) * Math.cos(dec));
  const half = Math.acos(Math.min(1, Math.max(-1, cos))) / rad / 360;
  const min = (d) => Math.round(((d + 0.5 + 8 / 24) - T.diffDays('2000-01-01', key)) * 24 * HOUR);
  return { a: min(noon - half), b: min(noon + half) };
}

function sunOn(ctx, key) {
  const d = ctx.weather.wx && ctx.weather.wx.days.find((x) => x.key === key);
  if (d && d.sunrise && d.sunset && d.sunset > d.sunrise) return { a: minutesOn(key, d.sunrise), b: minutesOn(key, d.sunset) };
  const loc = (ctx.weather.place || (ctx.cfg && ctx.cfg.location)) || {};
  const lat = Number(loc.lat == null ? loc.latitude : loc.lat);
  const lng = Number(loc.lng == null ? loc.longitude : loc.lng);
  return Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) < 60 ? sunTimes(key, lat, lng) : sunTimes(key);
}

// Last day of a closure from ctx.market.events: its note says "2/4–2/10", or just one date.
function closureEnd(e) {
  const m = /[–-]\s*(\d{1,2})\/(\d{1,2})\s*$/.exec(String(e.note || ''));
  if (!m) return e.key;
  const [y, month] = e.key.split('-').map(Number);
  return `${Number(m[1]) < month ? y + 1 : y}-${T.pad2(m[1])}-${T.pad2(m[2])}`;
}

/**
 * null when the Taiwan stock market trades that day, else { why, id: of the list item saying so }:
 * weekends, holidays, announced closures and — once today's quotes should be moving — a day the
 * exchange itself skipped (typhoon).
 */
function marketClosed(ctx, key, info) {
  const wd = T.weekdayOf(key);
  if (wd === 0 || wd === 6) return { why: '週末休市', id: null };
  const list = (ctx.market && Array.isArray(ctx.market.events) && ctx.market.events) || [];
  const hit = list.find((e) => e && e.kind === 'holiday' && e.key <= key && closureEnd(e) >= key);
  if (hit) return { why: String(hit.title || '').replace(/^台股/, '') || '休市', id: `market:${hit.key}:${hit.title}` };
  if (info.holiday) return { why: '休市', id: null };
  const s = ctx.stocks || {};
  const asked = s.fetchedAt && T.parts(s.fetchedAt);
  const skipped = key === ctx.today && s.ok && s.status && !s.status.todayTraded && asked && asked.dateKey === key && asked.minutes > 9 * HOUR + 10;
  return skipped ? { why: '今天休市', id: null } : null;
}

// "開盤", or how the index did once there are quotes from that day: "+1.28%". No ▲▼ as elsewhere, as
// triangles mark edges in this picture.
function marketLabel(ctx, key) {
  const s = ctx.stocks || {};
  const pct = key === ctx.today && !s.stale && s.status && s.status.todayTraded && s.index ? s.index.changePct : null;
  return Number.isFinite(pct) ? K.formatPct(pct).replace('▲', '+').replace('▼', '−') : '開盤';
}

// ---------------------------------------------------------------- one function per signal

function examPulses(ctx, key) {
  return ctx.countdown.items.filter((e) => e.kind === 'exam' && !e.uncertain && holds(e, key) && !ctx.done[doneId(e)]).map((e) => {
    const d = describe(e, ctx.courses);
    const name = d.course ? d.course.short || baseName(d.course.name) : d.name;
    return { a: minutesOn(key, e.start), b: minutesOn(key, e.end), label: e.allDay ? `${name}（全天）` : name, allDay: e.allDay, id: doneId(e), course: d.course ? d.course.id : null };
  });
}

function classPulses(blocks, exams, key) {
  const same = (b, e) => !e.allDay && e.a < b.endMin && e.b > b.startMin && (e.course === b.course.id || (Math.abs(e.a - b.startMin) <= 15 && !e.course));
  return blocks.filter((b) => !exams.some((e) => same(b, e))) // the exam takes the class's place
    .map((b) => ({ a: b.startMin, b: b.endMin, label: b.course.short || baseName(b.course.name), course: b.course.id, id: `class:${key}:${b.course.id}` }));
}

function eventPulses(ctx, key, list, session) {
  const out = list.filter((e) => !['exam', 'deadline'].includes(e.kind) && !e.uncertain && !ctx.done[doneId(e)]).map((e) => ({
    a: minutesOn(key, e.start), b: Math.max(minutesOn(key, e.end), minutesOn(key, e.start)), label: e.display, allDay: e.allDay || (e.start <= T.at(key) && e.end >= T.at(T.addDays(key, 1))), id: doneId(e),
  }));
  if (session && session.dateKey === key && !ctx.done[`act:${session.id}`]) {
    const a = T.toMinutes(session.start);
    const b = /^\d{1,2}:\d{2}$/.test(String(session.end || '')) ? T.toMinutes(session.end) : a + 50;
    out.push({ a, b: b > a ? b : a + 50, label: session.name, id: `act:${session.id}` });
  }
  return out;
}

// Booking openings, deadlines, timed to-dos, big market dates: a moment each.
function pointPulses(ctx, key) {
  const h = ctx.focus.hero;
  const out = ctx.focus.items.filter((i) => POINTS.has(i.kind) && i.time && i.key === key && !i.overdue)
    .map((i) => ({ a: T.toMinutes(i.time), label: i.short || i.title, id: i.id, weak: i.kind === 'macro' || i.kind === 'market' }));
  if (POINTS.has(h.kind) && h.target && T.dateKey(h.target) === key) out.push({ a: minutesOn(key, h.target), label: h.kind === 'opening' ? `${h.name} 預約` : h.name, id: h.id, hero: true });
  return out.map((p) => ({ ...p, b: p.a, point: true }));
}

function rainOn(ctx, key) {
  const hours = ctx.weather.wx ? ctx.weather.wx.hours.filter((h) => h.key === key) : [];
  if (!hours.length) return null;
  const max = (list) => Math.max(...list.map((h) => h.pop || 0));
  const pulses = union(hours.filter(W.isWet).map((h) => ({ a: h.hour * HOUR, b: (h.hour + 1) * HOUR }))).map((p) => {
    const pop = max(hours.filter((h) => h.hour * HOUR >= p.a && h.hour * HOUR < p.b));
    return { ...p, label: pop > 0 ? `${pop}%` : '有雨' };
  });
  const day = hours.filter((h) => h.hour >= FROM / HOUR && h.hour < TO / HOUR);
  return { pulses, dry: max(day.length ? day : hours) };
}

function uvOn(ctx, key) {
  const hours = ctx.weather.wx ? ctx.weather.wx.hours.filter((h) => h.key === key && h.uv != null) : [];
  const strong = hours.filter((h) => Math.round(h.uv) >= 6);
  if (!strong.length) return null;
  const top = Math.max(...strong.map((h) => Math.round(h.uv)));
  return union(strong.map((h) => ({ a: h.hour * HOUR, b: (h.hour + 1) * HOUR }))).map((p) => ({ ...p, label: `最高 ${top}` }));
}

// Free stretches of an hour or more between 08:00 and 22:00: the NOR of everything planned.
function freeOn(busy, from) {
  const out = [];
  let at = Math.max(8 * HOUR, from);
  for (const p of [...union(busy.map((b) => ({ a: b.a, b: Math.max(b.b, b.a + 1) }))), { a: TO, b: TO }]) {
    if (Math.min(p.a, TO) - at >= HOUR) out.push({ a: at, b: Math.min(p.a, TO) });
    at = Math.max(at, p.b);
  }
  if (!out.length) return [];
  const long = out.reduce((x, y) => (y.b - y.a > x.b - x.a ? y : x));
  const hours = Math.floor((long.b - long.a) / HOUR);
  return out.map((p) => ({ ...p, goesOn: p.b === TO, label: p !== long ? '' : !busy.length && from <= 8 * HOUR ? '整天有空' : `${hours} 小時` }));
}

// ---------------------------------------------------------------- the diagram

// Overlapping pulses can't share a line: what clashes goes to a second one.
function lanes(pulses) {
  const first = [];
  const second = [];
  let end = -Infinity; // things that began yesterday start before 0
  for (const p of [...pulses].sort((x, y) => x.a - y.a || (y.b - y.a) - (x.b - x.a))) {
    if (p.a >= end) { first.push(p); end = Math.max(p.b, p.a); } else second.push(p);
  }
  // More than two at once is rare: join them and say how many.
  const joined = [];
  for (const p of second) {
    const last = joined[joined.length - 1];
    if (last && p.a < last.b) Object.assign(last, { b: Math.max(last.b, p.b), more: (last.more || 0) + 1, hero: last.hero || p.hero });
    else joined.push({ ...p });
  }
  return [first, joined.map((p) => (p.more ? { ...p, label: `${p.label} ＋${p.more}` } : p))];
}

/** Which day to draw: today, or tomorrow in the evening and once nothing is left today. */
function pickDay(ctx, left) {
  const target = ctx.focus.hero.target;
  const key = target ? T.dateKey(target) : null;
  if (key === ctx.today) return ctx.today;
  if (ctx.p.minutes >= EVENING) return ctx.tomorrow;
  return key === ctx.tomorrow && !left ? ctx.tomorrow : ctx.today;
}

function rowsFor(ctx, key) {
  const today = key === ctx.today;
  const info = today ? ctx.todayInfo : ctx.tomorrowInfo;
  const now = today ? ctx.p.minutes : -1;
  const hero = ctx.focus.hero;
  const agenda = today ? ctx.agenda.today : ctx.agenda.tomorrow;
  const exams = examPulses(ctx, key);
  const classes = classPulses(today ? ctx.status.blocks : ctx.tomorrowBlocks, exams, key);
  const events = eventPulses(ctx, key, agenda, today ? ctx.activities.today : ctx.activities.tomorrow);
  const timed = events.filter((e) => !e.allDay);
  const allDay = events.filter((e) => e.allDay);
  const points = pointPulses(ctx, key);
  const rain = rainOn(ctx, key);
  const day = today ? ctx.weather.today : ctx.weather.tomorrow;
  const closed = marketClosed(ctx, key, info);
  const rows = [];
  const add = (id, name, tab, rank, pulses, o = {}) => rows.push({ id, name, tab, rank, pulses, note: null, aside: null, ...o });

  if (exams.length) add('exam', '考試', 'agenda', 100, exams);
  if (classes.length) add('class', '上課', 'class', 90, classes);
  // The new term has begun but its timetable isn't in the config: the signal exists, its value doesn't.
  if (info.afterTerm && !info.weekend && !info.holiday) add('class', '上課', 'class', 62, [{ a: 0, b: 24 * HOUR, label: '課表還沒設定', allDay: true, unknown: true }]);
  const [first, second] = lanes([...timed, ...points]);
  if (first.length) add('event', '行程', 'agenda', first.every((p) => p.weak) ? 48 : 80, first);
  if (second.some((p) => !p.point)) add('clash', '撞期', 'agenda', 78, second);
  else if (second.length) add('point', '提醒', 'agenda', second.every((p) => p.weak) ? 47 : 76, second);
  if (!classes.length && !exams.length && !info.classDay) {
    const why = info.holiday || (info.winterBreak ? `寒假第 ${T.diffDays(ctx.cfg.semester.winterBreakStart, key) + 1} 天` : info.weekend ? '週末' : info.beforeStart ? '還沒開學' : null);
    if (why) add('off', '放假', 'agenda', 60, [{ a: 0, b: 24 * HOUR, label: why, allDay: true }]);
  }
  if (allDay.length) add('allday', '全天', 'agenda', 58, [{ a: 0, b: 24 * HOUR, label: allDay.map((e) => e.label).join('、'), allDay: true, ids: allDay.map((e) => e.id) }]);
  if (!closed) add('stock', '台股', 'stocks', 45, [{ a: 9 * HOUR, b: 13 * HOUR + 30, label: marketLabel(ctx, key) }]);
  else if (!info.weekend) add('stock', '台股', 'stocks', 28, [], { note: closed.why, ids: [closed.id] });
  const sun = sunOn(ctx, key);
  add('sun', '太陽', 'weather', 50, [{ ...sun, label: day && day.max != null ? `日照 ${Math.round(day.max)}°` : '日照', ends: [T.minutesToHm(sun.a), T.minutesToHm(sun.b)] }]);
  const umbrella = today ? ctx.weather.umbrellaToday : ctx.weather.umbrellaTomorrow;
  if (rain && rain.pulses.length) add('rain', '下雨', 'weather', 70, rain.pulses, { aside: umbrella && umbrella.need ? '要帶傘' : null });
  else if (rain) add('rain', '下雨', 'weather', 30, [], { note: `降雨機率最高 ${rain.dry}%${umbrella && !umbrella.need ? '，不用帶傘' : ''}` });
  const busy = [...exams, ...classes, ...timed];
  if (!exams.some((e) => e.allDay)) { const free = freeOn(busy, Math.max(0, now)); if (free.length) add('free', '空檔', 'agenda', 25, free); }
  const uv = uvOn(ctx, key);
  if (uv) add('uv', 'UV', 'weather', 20, uv);

  // The hero's own pulse is drawn brighter.
  for (const r of rows) for (const p of r.pulses) if (hero.id && p.id === hero.id) p.hero = true;
  const c = hero.course && (hero.kind === 'class' || hero.kind === 'now') ? classes.find((p) => p.course === hero.course.id && hero.target && [p.a, p.b].includes(minutesOn(key, hero.target))) : null;
  if (c) c.hero = true;
  return rows;
}

const ORDER = ['exam', 'class', 'event', 'clash', 'point', 'off', 'allday', 'stock', 'sun', 'rain', 'free', 'uv'];
const PLANS = ['exam', 'class', 'event', 'clash', 'point'];

/**
 * → { key, tomorrow, from, to, cursor: { min, now, row }, edge, rows }
 * rows: [{ id, name, tab, pulses: [{ a, b, label, hero, point, allDay, unknown, ends }], note, aside }],
 * CLK not included; note: words on a line that stays low, aside: words next to the first pulse still
 * to come.
 * cursor: where the dashed line goes (now, or the hero's edge on tomorrow's diagram); edge: the hero's
 * moment on today's diagram, for the Δt between the two.
 */
function signals(ctx) {
  const hero = ctx.focus.hero;
  let rows = rowsFor(ctx, ctx.today);
  const left = rows.some((r) => [...PLANS, 'stock', 'rain'].includes(r.id) && r.pulses.some((p) => !p.unknown && Math.max(p.a, p.b) > ctx.p.minutes));
  const key = pickDay(ctx, left);
  const tomorrow = key === ctx.tomorrow;
  if (tomorrow) rows = rowsFor(ctx, key);

  const target = hero.target && T.dateKey(hero.target) === key ? minutesOn(key, hero.target) : null;
  // The axis runs 06–22 and stretches for anything important outside it.
  let from = FROM;
  let to = TO;
  const main = rows.filter((r) => PLANS.includes(r.id)).flatMap((r) => r.pulses).filter((p) => !p.allDay && !p.weak);
  for (const p of main) {
    if (p.a >= 0 && p.a < from) from = Math.floor(p.a / HOUR) * HOUR;
    if (p.b > to || (p.point && p.a >= to)) to = 24 * HOUR;
  }
  if (target != null && target < from) from = Math.max(0, Math.floor(target / HOUR) * HOUR);
  const rise = rows.find((r) => r.id === 'sun').pulses[0].a;
  if (rise < from - 10) from = Math.min(from, 5 * HOUR); // a summer sunrise still gets its edge
  if (target != null && target >= to) to = 24 * HOUR;
  if (!tomorrow) {
    from = Math.min(from, Math.floor(ctx.p.minutes / HOUR) * HOUR);
    if (ctx.p.minutes > to - 30) to = 24 * HOUR;
  }

  const clip = (p) => {
    const a = Math.max(from, Math.min(to, p.a));
    const b = Math.max(from, Math.min(to, p.b));
    return { ...p, a, b, openStart: p.a < from - 10, openEnd: p.b > to || (p.b === to && (!!p.goesOn || to === 24 * HOUR)) };
  };
  rows = rows.map((r) => ({ ...r, pulses: r.pulses.filter((p) => (p.point || p.a === p.b ? p.a >= from && p.a <= to : p.b > from && p.a < to)).map(clip) }))
    .filter((r) => r.pulses.length || r.note);
  // Keep the most telling rows, always in the same order.
  const byRank = [...rows].sort((x, y) => y.rank - x.rank);
  const must = byRank.filter((r) => r.rank > 28).slice(0, MAX_ROWS - 1);
  for (const r of byRank) if (must.length < MIN_ROWS - 1 && !must.includes(r)) must.push(r);
  rows = must.sort((x, y) => ORDER.indexOf(x.id) - ORDER.indexOf(y.id));

  let cursor;
  if (!tomorrow) cursor = { min: Math.max(from, Math.min(to, ctx.p.minutes)), now: true, row: null };
  else {
    const at = (r) => r.pulses.find((p) => !p.allDay && !p.openStart);
    const heroRow = target == null ? null : rows.find((r) => r.pulses.some((p) => p.hero)) || rows.find((r) => r.pulses.some((p) => p.a === target || p.b === target));
    const next = ['exam', 'class', 'event', 'stock', 'sun'].map((id) => rows.find((r) => r.id === id && at(r))).find(Boolean);
    cursor = target != null ? { min: Math.max(from, Math.min(to, target)), now: false, row: heroRow ? heroRow.id : null }
      : next ? { min: at(next).a, now: false, row: next.id } : { min: from, now: false, row: null };
  }
  const edge = !tomorrow && target != null && target > cursor.min && target <= to ? target : null;
  return { key, tomorrow, from, to, cursor, edge, rows };
}

// 1, 0 or X (unknown) at a minute, the way an analyser lists each signal's value at the cursor.
function valueAt(row, min) {
  const p = row.pulses.find((q) => (q.point ? Math.abs(q.a - min) < 1 : q.a <= min && min < q.b));
  return !p ? '0' : p.unknown ? 'X' : '1';
}

// Ids of the list items the diagram names, so the line below it can tell something else.
const drawnIds = (s) => new Set(s.rows.flatMap((r) => [...(r.ids || []), ...r.pulses.flatMap((p) => p.ids || [p.id])]).filter(Boolean));

module.exports = { signals, valueAt, drawnIds, lanes, union, sunTimes, freeOn, marketClosed, closureEnd, HOUR, FROM, TO, MAX_ROWS, MIN_ROWS };
