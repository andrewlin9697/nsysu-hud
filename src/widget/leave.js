'use strict';
// 該出門了: when to leave the dorm for the first class or exam of a day. Walking times come from
// config/campus.json (real paths on campus), the dorm and corrections from the app's settings. Pure.

const T = require('../lib/time');
const S = require('./schedule');

const LONG_BREAK_MIN = 180; // after a gap this long the way starts at the dorm again
const SHOW_BEFORE_MIN = 25; // the widget switches this long before it is time to go
const EXAM_EARLY_MIN = 10; // to find the seat and breathe: nobody wants to arrive as the papers go round

// "工EC 3014" → "EC"; null when the place isn't on campus (or unknown).
function buildingOf(place, campus) {
  const s = String(place || '').replace(/\s+/g, '');
  if (!s) return null;
  const all = Object.entries((campus && campus.buildings) || {});
  const hit = all.find(([, b]) => (b.codes || []).some((c) => s.includes(c)));
  if (hit) return hit[0];
  const code = /(?:^|[^A-Z])([A-Z]{2})\d{3,4}/.exec(s); // "EC 3014" without the college in front
  const id = code && all.find(([, b]) => (b.codes || []).some((c) => c.endsWith(code[1])));
  return id ? id[0] : null;
}

function dormOf(campus, settings) {
  const dorms = (campus && campus.dorms) || {};
  const id = settings && dorms[settings.dorm] ? settings.dorm : dorms[campus && campus.defaultDorm] ? campus.defaultDorm : Object.keys(dorms)[0];
  return id ? { id, name: dorms[id], short: String(dorms[id]).slice(0, 2), chosen: !!(settings && dorms[settings.dorm]) } : null;
}

function walkMinutes(building, dorm, campus, settings) {
  const own = settings && settings.walk && settings.walk[building];
  if (Number.isFinite(own)) return own;
  const b = campus && campus.buildings && campus.buildings[building];
  const n = b && b.walk && dorm && b.walk[dorm.id];
  return Number.isFinite(n) ? n : null;
}

// Does an exam ({ e, d: describe(e) }) take the place of a class? When both start together, or when it is
// that course's own midterm or final: 計概 期末考 at 09:45 means no class at 09:10. A quiz in the
// middle of a class doesn't change when that class begins.
function takesOver({ e, d }, b) {
  if (e.kind !== 'exam' || e.allDay || e.uncertain || e.start >= b.endAt || e.end <= b.startAt) return false;
  return e.start <= T.addMinutes(b.startAt, 10) || (/期[中末]|midterm|final/i.test(e.title) && !!d.course && d.course.id === b.course.id);
}

/**
 * Every walk from the dorm in the next `days` days, soonest first:
 * [{ id, kind: 'class' | 'exam', key, title, room, usualRoom, start: '09:10', startAt, at, minutes, to: { id, name }, from: dorm }]
 * exams: [{ e: calendar item, d: describe(e) }] — an exam takes the place of the class in that slot.
 */
function departures(ctx, exams, days = 7) {
  const campus = ctx.cfg.campus;
  const dorm = dormOf(campus, ctx.settings);
  if (!dorm) return [];
  const spare = Number.isFinite(campus.spareMinutes) ? campus.spareMinutes : 3;
  const out = [];
  for (let i = 0; i < days; i++) {
    const key = T.addDays(ctx.today, i);
    const sit = exams.filter(({ e }) => !e.allDay && !e.uncertain && e.startKey === key);
    const list = S.blocksForDate(key, ctx.courses, ctx.cfg.semester || {})
      .map((b) => ({ kind: 'class', title: b.course.short || b.course.name, room: b.course.room, start: b.start, startAt: T.at(key, b.startMin), endAt: T.at(key, b.endMin), course: b.course }))
      .filter((b) => !sit.some((x) => takesOver(x, b)))
      .concat(sit.map(({ e, d }) => ({ kind: 'exam', title: d.title, room: d.place, usualRoom: d.usualRoom, start: T.hm(e.start), startAt: e.start, endAt: e.end, course: d.course })))
      .sort((a, b) => a.startAt - b.startAt);
    let busyUntil = null;
    for (const x of list) {
      const away = busyUntil && x.startAt - busyUntil < LONG_BREAK_MIN * 60000;
      if (!busyUntil || x.endAt > busyUntil) busyUntil = x.endAt;
      if (away) continue;
      const to = buildingOf(x.room, campus);
      const minutes = to && walkMinutes(to, dorm, campus, ctx.settings);
      if (minutes == null) continue;
      out.push({ ...x, id: `leave:${key}:${x.start}`, key, minutes, to: { id: to, name: campus.buildings[to].name }, from: dorm, at: T.addMinutes(x.startAt, -(minutes + spare + (x.kind === 'exam' ? EXAM_EARLY_MIN : 0))) });
    }
  }
  return out;
}

/** The next walk, with `active` while the widget should show it, or null. */
function leaveInfo(ctx, exams) {
  const next = departures(ctx, exams, 2).find((x) => x.startAt > ctx.now);
  if (!next) return null;
  return { ...next, late: ctx.now >= next.at, active: ctx.now >= T.addMinutes(next.at, -SHOW_BEFORE_MIN) };
}

module.exports = { buildingOf, dormOf, walkMinutes, takesOver, departures, leaveInfo, SHOW_BEFORE_MIN };
