'use strict';
// What the 課表 page shows, worked out from the context. Pure; drawing is in timetable.js.
// A block is a class (see schedule.js) with startAt / endAt, and `exam` when an exam takes its place.

const T = require('../../lib/time');
const S = require('../schedule');
const { dayInfo, termProgress } = require('../semester');
const { describe, baseName } = require('../focus');
const { heroItem } = require('./agenda-model');

const HOUR = 3600000;
const AXIS = { from: 8, to: 18, w: 270 }; // hours, and points: fits the narrowest iPhone
const NAMES = ['一', '二', '三', '四', '五'];

const withTimes = (b, key) => ({ ...b, dateKey: key, startAt: T.at(key, b.startMin), endAt: T.at(key, b.endMin) });

// "工EC 3009" → "EC 3009"
const roomShort = (room) => String(room || '').replace(/^[\u4E00-\u9FFF](?=[A-Z])/, '').trim();
const shortOf = (c) => c.short || baseName(c.name);
const nameOf = (c, max) => (baseName(c.name).length <= max ? baseName(c.name) : shortOf(c));

// ---------------------------------------------------------------- exams

// Exams with a fixed date on that day: { type, name, course, place, start, end, allDay }.
function examsOn(ctx, key) {
  return ctx.countdown.items
    .filter((e) => e.kind === 'exam' && !e.uncertain && e.startKey <= key && e.lastKey >= key)
    .map((e) => {
      const d = describe(e, ctx.courses);
      return { type: (d.type || '考試').replace(/（.*）$/, ''), name: d.name, course: d.course, place: d.place, start: e.start, end: e.end, allDay: e.allDay };
    });
}

// The exam held in a class's slot. An exam of another subject keeps its own name; one that is only
// called "期末考" is taken to be this class's.
function examIn(b, exams) {
  for (const x of exams) {
    const own = x.course ? x.course.id === b.course.id : !x.name || x.name === x.type;
    if (x.allDay ? own && !!x.course : x.start < b.endAt && x.end > b.startAt) {
      return { ...x, own, start: x.allDay ? b.startAt : x.start, end: x.allDay ? b.endAt : x.end };
    }
  }
  return null;
}

// ---------------------------------------------------------------- the day

// Classes of a day plus exams outside class hours, by time.
function dayBlocks(ctx, key, classes) {
  const exams = examsOn(ctx, key);
  const blocks = classes.map((b) => ({ ...b, exam: examIn(b, exams) }));
  for (const x of exams) {
    if (x.allDay || T.dateKey(x.start) !== key || blocks.some((b) => x.start < b.endAt && x.end > b.startAt)) continue;
    const startMin = T.parts(x.start).minutes;
    const endMin = Math.min(24 * 60, Math.max(startMin + 30, startMin + Math.round((x.end - x.start) / 60000)));
    blocks.push(withTimes({ course: x.course || { id: '', name: x.name, short: x.name, room: '' }, startMin, endMin, exam: { ...x, own: !!x.course } }, key));
  }
  return blocks.sort((a, b) => a.startMin - b.startMin || a.endMin - b.endMin);
}

/** The day on the timeline: today until everything is over, then the next day with classes. */
function timelineDay(ctx) {
  const { today, status, now } = ctx;
  const own = status.blocks.length ? dayBlocks(ctx, today, status.blocks) : [];
  const isToday = own.some((b) => b.endAt > now);
  const key = isToday ? today : status.next && status.next.dateKey;
  if (!key) return null;
  const blocks = isToday ? own : dayBlocks(ctx, key, S.blocksForDate(key, ctx.courses, ctx.cfg.semester || {}).map((b) => withTimes(b, key)));
  if (!blocks.length) return null;
  const rel = T.relDayLabel(today, key);
  const extra = /週/.test(rel) ? T.md(key) : /^\d/.test(rel) ? '' : `週${T.weekdayName(key)}`;
  const last = blocks.reduce((a, b) => Math.max(a, b.endMin), 0);
  return {
    key, blocks, today: isToday, title: `${rel}的課${extra ? `・${extra}` : ''}`,
    note: isToday ? `到 ${T.minutesToHm(last)}` : status.blocks.length ? '今天上完了' : ctx.todayInfo.holiday ? '今天放假' : `到 ${T.minutesToHm(last)}`,
  };
}

// Overlapping classes go on separate lanes, so both stay visible.
function lanesOf(blocks) {
  const lanes = [];
  for (const b of [...blocks].sort((a, c) => a.startMin - c.startMin || a.endMin - c.endMin)) {
    const lane = lanes.find((l) => l[l.length - 1].endMin <= b.startMin);
    if (lane) lane.push(b);
    else lanes.push([b]);
  }
  return lanes;
}

// The hours shown: 08–18, more if something starts earlier or ends later. x(minutes) → points.
function axisOf(blocks) {
  const from = Math.min(AXIS.from, ...blocks.map((b) => Math.floor(b.startMin / 60)));
  const to = Math.max(AXIS.to, ...blocks.map((b) => Math.ceil(b.endMin / 60)));
  const perMin = AXIS.w / ((to - from) * 60);
  return { from, to, w: AXIS.w, x: (min) => Math.round((min - from * 60) * perMin * 2) / 2 };
}

/** One lane from left to right: { x, w } for a gap, { x, w, block } for a class. */
function piecesOf(lane, axis) {
  const out = [];
  let x = 0;
  for (const block of lane) {
    const a = axis.x(block.startMin);
    const z = axis.x(block.endMin);
    if (a > x) out.push({ x, w: a - x });
    out.push({ x: a, w: z - a, block });
    x = z;
  }
  return out;
}

/** The line under the timeline: what is on or comes next. `at` is set when a countdown makes sense. */
function nextLine(ctx, day) {
  const b = day.blocks.find((x) => x.endAt > ctx.now);
  if (!b) return null;
  const e = b.exam;
  const start = e ? e.start : b.startAt;
  const on = start <= ctx.now;
  const at = on ? (e ? e.end : b.endAt) : start;
  const place = e ? e.place || (e.own ? b.course.room : '') : b.course.room;
  return {
    name: !e ? nameOf(b.course, 9) : e.own ? `${nameOf(b.course, 7)} ${e.type}` : e.name, course: b.course, place: place || '', changed: !!b.course.roomChanged && !e, exam: !!e, on,
    at: at > ctx.now && at - ctx.now < (e ? 24 : 12) * HOUR ? at : null, time: T.hm(at), verb: on ? (e ? '後考完' : '後下課') : e ? '後開始' : '後上課',
  };
}

// ---------------------------------------------------------------- the week

const PARTS = ['上午', '下午', '晚上'];
const partOf = (b) => (b.startMin < 12 * 60 ? 0 : b.startMin < 18 * 60 ? 1 : 2);

// Why there is no class on a weekday: { label, name }.
function offOf(info) {
  if (info.classDay) return null;
  if (info.holiday) return { label: '放假', name: info.holiday.replace(/(?:補假|放假)$/, '') };
  return { label: info.winterBreak ? info.breakName : info.beforeStart ? '還沒開學' : '', name: '' };
}

/**
 * Monday to Friday of the week around `key`: { monday, examWeek, rows, days }. A row is a part of the day with
 * its label (the start time when all its classes share it); day.cells holds the blocks per row.
 */
function weekModel(ctx, key) {
  const sem = ctx.cfg.semester || {};
  const monday = T.weekStart(key);
  const table = [1, 2, 3, 4, 5].map((wd) => S.blocksForWeekday(ctx.courses, wd));
  const rows = [0, 1, 2].map((part) => {
    const perDay = table.map((bs) => bs.filter((b) => partOf(b) === part));
    const starts = [...new Set(perDay.flat().map((b) => b.start))];
    return { part, label: starts.length === 1 ? starts[0] : PARTS[part], most: Math.max(...perDay.map((l) => l.length)) };
  }).filter((r) => r.most > 0);
  const infos = table.map((bs, i) => dayInfo(T.addDays(monday, i), sem));
  const days = table.map((bs, i) => {
    const info = infos[i];
    const k = info.dateKey;
    const off = offOf(info);
    const exams = examsOn(ctx, k);
    const blocks = off ? [] : bs.map((b) => withTimes(b, k)).map((b) => { const x = examIn(b, exams); return { ...b, exam: x && x.own ? x : null }; });
    return {
      key: k, name: NAMES[i], md: T.md(k), today: k === ctx.today, past: k < ctx.today, off, cells: rows.map((r) => blocks.filter((b) => partOf(b) === r.part)),
      mark: exams.length ? 'exam' : info.exam && !off ? 'week' : null, // a real exam that day, or just exam week
    };
  });
  return { monday, days, rows, examWeek: infos.map((x) => x.exam && x.exam.label).find(Boolean) || null };
}

// Rows with more classes in one half-day get more of the height.
function rowHeights(rows, total, gap) {
  const free = total - gap * (rows.length - 1);
  const weight = rows.map((r) => 2 + Math.min(3, r.most));
  const sum = weight.reduce((a, b) => a + b, 0);
  return weight.map((n) => Math.floor((free * n) / sum));
}

// ---------------------------------------------------------------- term and winter break

/** Term progress; before the term starts: { week: 0, total, exams, start, text }. */
function termOf(ctx) {
  const sem = ctx.cfg.semester || {};
  if (ctx.term || !ctx.todayInfo.beforeStart) return ctx.term || null;
  const first = termProgress(sem.classesStart, sem);
  const days = T.diffDays(ctx.today, sem.classesStart);
  return first && { ...first, week: 0, start: `${T.mdw(sem.classesStart)}開學`, text: days === 1 ? '明天' : `還有 ${days} 天` };
}

const termSegments = (t) => Array.from({ length: t.total }, (_, i) => ({ week: i + 1, state: i + 1 < t.week ? 'done' : i + 1 === t.week ? 'now' : 'next', exam: t.exams.includes(i + 1) }));

/** Days until the next term, and the weeks of the break as segments like the term's. */
function breakModel(ctx) {
  const sem = ctx.cfg.semester || {};
  if (!ctx.todayInfo.winterBreak || !sem.nextSemesterStart) return null;
  const passed = T.diffDays(sem.winterBreakStart, ctx.today);
  const total = Math.max(1, Math.ceil(T.diffDays(sem.winterBreakStart, sem.nextSemesterStart) / 7));
  return { days: T.diffDays(ctx.today, sem.nextSemesterStart), day: passed + 1, when: T.mdw(sem.nextSemesterStart), term: { week: Math.floor(passed / 7) + 1, total, exams: [] } };
}

/** Key dates that are still ahead (course selection, train tickets…), soonest first, as list items. */
function comingDates(ctx, max = 5) {
  const own = heroItem(ctx.focus.hero, ctx);
  const items = [...(own ? [own] : []), ...ctx.focus.items].filter((i) => i.kind === 'date' && i.canDone); // things to do, not 除夕 or the first day of term
  return items.sort((a, b) => a.at - b.at).slice(0, max);
}

module.exports = { AXIS, roomShort, shortOf, nameOf, examsOn, examIn, dayBlocks, timelineDay, lanesOf, axisOf, piecesOf, nextLine, weekModel, rowHeights, termOf, termSegments, breakModel, comingDates };
