'use strict';
// 課表: the day as a timeline (today, or the next day with classes), the whole week as a grid, and how
// far the term is. In the winter break: days until the next term and the course selection dates.

const T = require('../../lib/time');
const S = require('../schedule');
const { dayInfo } = require('../semester');
const { createCanvas, estimate } = require('../draw');
const { describe, baseName } = require('../focus');
const { hueOf } = require('./look');
const { SIZE, header, message, countdown } = require('./parts');

const AXIS = { from: 8, to: 18, w: 270 }; // fits the narrowest iPhone; the bar itself runs on to the edge
const BAR_H = 36;
const GRID_H = 82; // both rows of the week together
const NAMES = ['一', '二', '三', '四', '五'];

// ---------------------------------------------------------------- model

const withTimes = (b, key) => ({ ...b, dateKey: key, startAt: T.at(key, b.startMin), endAt: T.at(key, b.endMin) });

// "工EC 3009" → "EC 3009"
const roomShort = (room) => String(room || '').replace(/^[\u4E00-\u9FFF](?=[A-Z])/, '').trim();
const nameOf = (c, max = 7) => (baseName(c.name).length <= max ? baseName(c.name) : c.short || baseName(c.name));
const shortOf = (c) => c.short || baseName(c.name);

// The exam that takes place in this class slot, if the calendar has one: { type, place, end }.
function examIn(ctx, b) {
  for (const e of ctx.countdown.items) {
    if (e.kind !== 'exam' || e.uncertain || e.startKey > b.dateKey || e.lastKey < b.dateKey) continue;
    const d = describe(e, ctx.courses);
    if (e.allDay ? d.course && d.course.id === b.course.id : e.start < b.endAt && e.end > b.startAt) return { type: (d.type || '考試').replace(/（.*）$/, ''), place: d.place, start: e.allDay ? b.startAt : e.start, end: e.allDay ? b.endAt : e.end };
  }
  return null;
}

/** The day on the timeline: today until the last class is over, then the next day with classes. */
function timelineDay(ctx) {
  const { today, status, now } = ctx;
  const left = status.blocks.some((b) => b.endAt > now);
  const key = left ? today : status.next && status.next.dateKey;
  if (!key) return null;
  const blocks = (key === today ? status.blocks : S.blocksForDate(key, ctx.courses, ctx.cfg.semester || {}).map((b) => withTimes(b, key)))
    .map((b) => ({ ...b, exam: examIn(ctx, b) }));
  const rel = T.relDayLabel(today, key);
  const wd = T.weekdayName(key);
  const title = key === today ? `今天的課・週${wd}` : /週/.test(rel) ? `${rel}的課・${T.md(key)}` : /^\d/.test(rel) ? `${rel}的課` : `${rel}的課・週${wd}`;
  const done = status.blocks.length > 0 && !left;
  return { key, today: key === today, blocks, title, note: key === today ? '' : done ? '今天上完了' : ctx.todayInfo.holiday ? '今天放假' : '' };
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

// The hours shown: 08–18, more if a class starts earlier or ends later.
function axisOf(blocks) {
  const from = Math.min(AXIS.from, ...blocks.map((b) => Math.floor(b.startMin / 60)));
  const to = Math.max(AXIS.to, ...blocks.map((b) => Math.ceil(b.endMin / 60)));
  const perMin = AXIS.w / ((to - from) * 60);
  return { from, to, w: AXIS.w, x: (min) => Math.round((min - from * 60) * perMin * 2) / 2 };
}

/** One lane as pieces from left to right: { w } for a gap, { w, block } for a class. */
function piecesOf(lane, axis) {
  const out = [];
  let x = 0;
  for (const b of lane) {
    const a = axis.x(b.startMin);
    const z = axis.x(b.endMin);
    if (a > x) out.push({ x, w: a - x });
    out.push({ x: a, w: z - a, block: b });
    x = z;
  }
  return out;
}

/** What to say under the timeline: { name, place, at, verb, time, exam } for the class now or next. */
function nextLine(ctx, day) {
  const b = day.blocks.find((x) => x.endAt > ctx.now);
  if (!b) return null;
  const on = b.startAt <= ctx.now;
  const e = b.exam;
  const at = on ? (e ? e.end : b.endAt) : e ? e.start : b.startAt;
  return {
    name: e ? `${nameOf(b.course)} ${e.type}` : nameOf(b.course, 9), place: (e && e.place) || b.course.room || '', changed: !!b.course.roomChanged, exam: !!e, course: b.course,
    at: at - ctx.now < 36 * 3600000 && at > ctx.now ? at : null, verb: on ? (e ? '後考完' : '後下課') : e ? '後開始' : '後上課', time: T.hm(at), on,
  };
}

/** Monday to Friday of the week around `key`: { days, rows, monday } with each day's blocks per row. */
function weekModel(ctx, key) {
  const sem = ctx.cfg.semester || {};
  const monday = T.weekStart(key);
  const table = [1, 2, 3, 4, 5].map((wd) => S.blocksForWeekday(ctx.courses, wd));
  const partOf = (b) => (b.startMin < 12 * 60 ? 0 : b.startMin < 18 * 60 ? 1 : 2);
  const used = [0, 1, 2].filter((r) => table.some((bs) => bs.some((b) => partOf(b) === r)));
  const rows = used.map((r) => {
    const all = table.flat().filter((b) => partOf(b) === r);
    const starts = [...new Set(all.map((b) => b.start))];
    return { part: r, label: starts.length === 1 ? starts[0] : ['上午', '下午', '晚上'][r], most: Math.max(...table.map((bs) => bs.filter((b) => partOf(b) === r).length)) };
  });
  const days = table.map((bs, i) => {
    const k = T.addDays(monday, i);
    const info = dayInfo(k, sem);
    const off = info.classDay ? null : info.holiday ? { label: '放假', name: info.holiday.replace(/(?:補假|放假)$/, '') } : info.winterBreak ? { label: '寒假', name: '' } : info.beforeStart ? { label: '開學前', name: '' } : { label: '', name: '' };
    return { key: k, name: NAMES[i], md: T.md(k), today: k === ctx.today, past: k < ctx.today, exam: !!info.exam, off, cells: rows.map((r) => (off ? [] : bs.filter((b) => partOf(b) === r.part).map((b) => ({ ...withTimes(b, k), exam: examIn(ctx, withTimes(b, k)) })))) };
  });
  return { monday, days, rows };
}

// A row with more classes in one half-day gets more of the height.
function rowHeights(rows, total, gap) {
  const free = total - gap * (rows.length - 1);
  const weight = rows.map((r) => 2 + Math.min(3, r.most));
  const sum = weight.reduce((a, b) => a + b, 0);
  return rows.map((r, i) => Math.floor((free * weight[i]) / sum));
}

const termSegments = (term) => Array.from({ length: term.total }, (_, i) => ({ week: i + 1, state: i + 1 < term.week ? 'done' : i + 1 === term.week ? 'now' : 'next', exam: term.exams.includes(i + 1) }));

// ---------------------------------------------------------------- timeline

function marker(ui, parent, color) {
  const cv = createCanvas(ui, 9, 6, { scale: 3 });
  cv.fill([['M', 0, 0], ['L', 9, 0], ['L', 4.5, 6], ['Z']], color);
  const img = parent.addImage(cv.done());
  img.imageSize = new ui.sc.Size(9, 6);
}

function drawBlock(ui, L, parent, piece, h, now) {
  const b = piece.block;
  const hue = b.exam ? 'red' : b.hue;
  const past = b.endAt <= now;
  const on = b.startAt <= now && !past;
  const p = L.tile(hue, past ? 0.2 : on ? 0.62 : 0.5);
  const s = ui.col(parent, { w: piece.w, h, r: 7, bg: p.bg, pad: [0, 0, 0, piece.w < 34 ? 5 : 8] });
  if (on) {
    // The part that is over is darker, with a line at "now".
    const v = Math.min(0.985, Math.max(0.01, (now - b.startAt) / (b.endAt - b.startAt)));
    const edge = Math.min(1, v + 1.6 / piece.w);
    const old = L.tile(hue, 0.34).bg;
    s.backgroundGradient = ui.gradient([[0, old], [v, old], [v, p.text], [edge, p.text], [edge, p.bg], [1, p.bg]], 'h');
  }
  const color = past ? p.sec : p.text;
  const room = b.exam && b.exam.place ? b.exam.place : b.course.room;
  const inner = piece.w - (piece.w < 34 ? 6 : 12);
  const name = shortOf(b.course);
  const text = estimate(name, 12) * 0.72 <= inner ? name : [...name].slice(0, Math.max(1, Math.floor(inner / 12))).join('');
  const two = h >= 30 && piece.w >= 48;
  ui.space(s, two ? (h - 27) / 2 : (h - 15) / 2);
  ui.text(s, text, 12, color, { weight: 'semibold', scale: 0.7 });
  if (two) ui.text(s, b.exam ? b.exam.type : room || '', 10, b.exam ? p.text : p.sec, { weight: 'medium', scale: 0.7 });
}

function drawTimeline(ui, env, L, w, day) {
  const { ctx, now } = env;
  const p = L.card;
  const c = L.box(w, p, { pad: [8, 11, 8, 11] });
  ui.tap(c, { url: env.link('class') }, '課表');
  const a = ui.row(c, { h: 14 });
  ui.text(a, day.title, 11.5, p.sec, { weight: 'semibold' });
  ui.fill(a);
  if (day.note) ui.text(a, day.note, 11.5, p.ter);

  const axis = axisOf(day.blocks);
  const min = T.parts(now).minutes;
  const showNow = day.today && min >= axis.from * 60 && min <= axis.to * 60;
  const m = ui.row(c, { h: 9, align: 'bottom' });
  if (showNow) {
    ui.space(m, Math.max(0, axis.x(min) - 4.5));
    marker(ui, m, p.tone('red', 3));
  }
  ui.fill(m);
  ui.space(c, 1);
  const lanes = lanesOf(day.blocks).slice(0, 3);
  const h = lanes.length > 1 ? (BAR_H - 2 * (lanes.length - 1)) / lanes.length : BAR_H;
  const bar = ui.col(c, { r: 9, bg: p.well, h: BAR_H, gap: lanes.length > 1 ? 2 : 0 });
  for (const lane of lanes) {
    const r = ui.row(bar, { h });
    for (const q of piecesOf(lane, axis)) {
      if (q.block) drawBlock(ui, L, r, { ...q, block: { ...q.block, hue: hueOf(q.block.course, ctx.courses) } }, h, now);
      else {
        const x = showNow ? axis.x(min) - q.x - 0.75 : -1;
        if (x > 0 && x < q.w - 1.5) { ui.space(r, x); ui.row(r, { w: 1.5, h, bg: p.tone('red', 3) }); ui.space(r, q.w - x - 1.5); } else ui.space(r, q.w);
      }
    }
    ui.fill(r);
  }
  ui.space(c, 2);
  const k = ui.row(c, { h: 12 });
  const step = axis.to - axis.from > 12 ? 3 : 2;
  for (let x = axis.from; x <= axis.to; x += step) {
    const last = x + step > axis.to;
    const q = ui.row(k, last ? {} : { w: axis.x((x + step) * 60) - axis.x(x * 60) });
    ui.text(q, T.pad2(x), 9.5, p.ter, { weight: 'medium', design: 'Rounded' });
    if (!last) ui.fill(q);
  }
  ui.fill(k);
  ui.space(c, 3);
  drawNext(ui, env, L, c, nextLine(ctx, day), day);
}

function drawNext(ui, env, L, c, n, day) {
  const p = L.card;
  const r = ui.row(c, { h: 20 });
  if (!n) return ui.fill(r);
  const hue = n.exam ? 'red' : hueOf(n.course, env.ctx.courses);
  ui.row(r, { w: 4, h: 15, r: 2, bg: p.tone(hue, 2) });
  ui.space(r, 7);
  ui.text(r, n.name, 15, p.text, { weight: 'semibold', scale: 0.7 });
  ui.space(r, 6);
  ui.text(r, n.place, 12, p.sec, { scale: 0.7 });
  if (n.changed) { ui.space(r, 5); L.say(r, '教室有改', 11, p, 'orange', { weight: 'semibold' }); }
  ui.space(r, 5);
  ui.fill(r);
  if (n.at) {
    countdown(ui, env, r, n.at, 15, p.tone(n.exam ? 'red' : L.accent), { weight: 'semibold' });
    ui.space(r, 2);
    ui.text(r, n.verb, 12, p.sec);
  } else ui.text(r, `${day.today ? '' : `${T.relDayLabel(env.ctx.today, day.key)} `}${n.time}`, 14, p.tone(L.accent), { weight: 'semibold', design: 'Rounded' });
  return r;
}

// ---------------------------------------------------------------- week grid

function drawCell(ui, L, parent, list, h, day, ctx) {
  if (!list.length) return ui.fill(ui.row(parent, { h, r: 9, bg: L.dim(L.page).bg }));
  const gap = 2;
  const show = list.length > 3 ? list.slice(0, 2) : list;
  const parts = show.length + (list.length > 3 ? 1 : 0);
  const each = (h - gap * (parts - 1)) / parts;
  const box = parts > 1 ? ui.col(parent, { h, gap }) : parent;
  for (const b of show) {
    const on = b.startAt <= ctx.now && ctx.now < b.endAt;
    const p = L.tile(b.exam ? 'red' : hueOf(b.course, ctx.courses), on ? 0.6 : day.today ? 0.38 : day.past ? 0.13 : 0.22, L.page);
    const text = day.past && !day.today ? p.sec : p.text;
    const q = ui.col(box, { h: each, r: parts > 1 ? 6 : 9, bg: p.bg, pad: [0, 5, 0, 6] });
    const second = b.exam ? b.exam.type : roomShort(b.course.room);
    const two = each >= 30;
    ui.space(q, two ? (each - 28) / 2 : Math.max(0, (each - (each < 15 ? 11 : 13)) / 2));
    ui.text(q, shortOf(b.course), two ? 12 : each < 15 ? 9 : 10.5, text, { weight: 'semibold', scale: 0.7 });
    if (two) { ui.space(q, 1); ui.text(q, second, 10, b.exam ? text : p.sec, { weight: 'medium', scale: 0.7 }); }
    ui.fill(ui.row(q)); // stretches the cell to the column
  }
  if (parts > show.length) {
    const p = L.dim(L.page);
    const q = ui.row(box, { h: each, r: 6, bg: p.bg, pad: [0, 5, 0, 6] });
    ui.text(q, `還有 ${list.length - show.length} 堂`, 9, p.sec, { scale: 0.7 });
    ui.fill(q);
  }
  return box;
}

function drawWeek(ui, env, L, w, week, o = {}) {
  const { ctx } = env;
  const p = L.page;
  const heights = rowHeights(week.rows, GRID_H, 4);
  const r = ui.row(w, { gap: 4, align: 'top' });
  ui.tap(r, { url: env.link('class') }, '課表');
  const lab = ui.col(r, { w: 30, gap: 4 });
  ui.space(lab, 16);
  week.rows.forEach((row, i) => {
    const q = ui.col(lab, { h: heights[i] });
    ui.text(q, row.label, 9.5, p.ter, { weight: 'medium', design: 'Rounded', scale: 0.8 });
  });
  for (const d of week.days) {
    const c = ui.col(r, { gap: 4 });
    const on = d.today && !o.plain;
    const t = on ? L.tile(L.accent, 1, L.page) : p;
    const hd = ui.row(c, { h: 16, r: 8, ...(on ? { bg: t.bg } : {}) });
    ui.fill(hd);
    ui.text(hd, d.name, 11.5, t.text, { weight: on ? 'bold' : 'semibold' });
    ui.space(hd, 3);
    ui.text(hd, d.md, 9.5, on ? t.text : p.sec, { design: 'Rounded', weight: 'medium' });
    if (d.exam && !d.off) { ui.space(hd, 3); ui.row(hd, { w: 4, h: 4, r: 2, bg: on ? t.text : p.tone('orange', 3) }); }
    ui.fill(hd);
    if (d.off) {
      const q = L.dim(L.page);
      const s = ui.col(c, { h: heights.reduce((a, b) => a + b, 0) + 4 * (heights.length - 1), r: 9, bg: q.bg, pad: [0, 3, 0, 3] });
      ui.fill(s);
      ui.centered(s, (x) => ui.text(x, d.off.label, 12, q.sec, { weight: 'semibold' }));
      if (d.off.name) { ui.space(s, 2); ui.centered(s, (x) => ui.text(x, d.off.name, 9.5, q.ter, { scale: 0.6 })); }
      ui.fill(s);
    } else d.cells.forEach((list, i) => drawCell(ui, L, c, list, heights[i], d, ctx));
  }
}

// ---------------------------------------------------------------- term

function segments(ui, L, parent, list, p, h = 8) {
  const r = ui.row(parent, { gap: 3, h });
  for (const s of list) {
    const color = s.state === 'now' ? p.text : s.exam && s.state === 'next' ? p.tone('orange', 3) : s.state === 'done' ? p.tone(L.accent, 3) : p.well;
    ui.fill(ui.row(r, { h, r: 3, bg: color }));
  }
}

function drawTerm(ui, env, L, w, term) {
  const p = L.card;
  const c = L.box(w, p, { pad: [7, 11, 8, 11] });
  ui.tap(c, { url: env.link('class') }, '學期進度');
  const a = ui.row(c, { h: 17 });
  ui.text(a, `第 ${term.week} 週`, 13.5, p.text, { weight: 'semibold', design: 'Rounded' });
  ui.text(a, `／共 ${term.total} 週`, 12, p.sec);
  ui.fill(a);
  ui.text(a, term.text, 12, p.sec, { weight: 'medium' });
  ui.space(c, 5);
  segments(ui, L, c, termSegments(term), p);
}

// ---------------------------------------------------------------- winter break and after

// Weeks of the break as segments, like the term's.
function breakModel(ctx) {
  const sem = ctx.cfg.semester || {};
  if (!sem.nextSemesterStart) return null;
  const from = sem.winterBreakStart || ctx.today;
  const total = Math.max(1, Math.ceil(T.diffDays(from, sem.nextSemesterStart) / 7));
  const week = Math.floor(T.diffDays(from, ctx.today) / 7) + 1;
  return { days: T.diffDays(ctx.today, sem.nextSemesterStart), day: T.diffDays(from, ctx.today) + 1, when: T.mdw(sem.nextSemesterStart), term: { week, total, exams: [] } };
}

function drawBreak(ui, env, L, w, b) {
  const p = L.card;
  const c = L.box(w, p, { pad: [10, 14, 12, 14] });
  ui.tap(c, { url: env.link('agenda') }, '開學倒數');
  const a = ui.row(c);
  ui.text(a, String(b.days), 50, p.text, { weight: 'bold', design: 'Rounded' });
  ui.space(a, 8);
  const t = ui.col(a, { gap: 2 });
  ui.text(t, '天後開學', 17, p.text, { weight: 'semibold' });
  ui.text(t, b.when, 13, p.sec);
  ui.fill(a);
  const r = ui.col(a, { gap: 2 });
  ui.text(r, `寒假第 ${b.day} 天`, 13, p.tone(L.accent), { weight: 'semibold' });
  ui.text(r, `第 ${b.term.week} 週／共 ${b.term.total} 週`, 11.5, p.sec);
  ui.space(c, 9);
  segments(ui, L, c, termSegments(b.term), p, 9);
}

function drawDates(ui, env, L, w) {
  const agenda = require('./agenda');
  const f = env.ctx.focus;
  const own = agenda.heroItem(f.hero, env.ctx);
  const list = [...(own && own.kind === 'date' ? [own] : []), ...f.items.filter((i) => i.kind === 'date' && i.id !== 'date:term')].slice(0, 5);
  const p = L.card;
  if (!list.length) return false;
  const c = L.box(w, p, { pad: [8, 11, 8, 11] });
  const a = ui.row(c, { h: 16 });
  ui.text(a, '這個寒假別忘了', 12, p.sec, { weight: 'semibold' });
  ui.fill(a);
  ui.text(a, '按圓圈就算完成', 11, p.ter);
  ui.space(c, 2);
  for (const i of list) agenda.drawRow(ui, env, L, c, i, 'dates', 27);
  ui.fill(c);
  return true;
}

function drawHint(ui, env, L, w) {
  const p = L.card;
  const c = L.box(w, p, { v: false, h: 32, pad: [0, 11, 0, 11] });
  ui.tap(c, { url: env.link('class') }, '新學期課表');
  ui.icon(c, 'pencil.circle.fill', 16, p.tone(L.accent, 3));
  ui.space(c, 7);
  ui.text(c, '選完課把課號給 Claude，這裡就會換成新課表', 12.5, p.sec, { scale: 0.7 });
  ui.fill(c);
}

function render(ui, env, L, w) {
  const { ctx } = env;
  const info = ctx.todayInfo;
  const head = (title, sub) => { header(ui, env, L, w, { icon: 'book.fill', title, sub }); ui.space(w, SIZE.gap); };
  if (info.afterTerm) {
    head('課表', ctx.focus.date);
    message(ui, L, w, { icon: 'pencil.circle.fill', title: '新學期課表還沒設定', text: '選完課把課號給 Claude，這裡就會換成新課表', url: env.link('class') });
    ui.space(w, SIZE.gap);
    return;
  }
  const b = info.winterBreak ? breakModel(ctx) : null;
  if (b) {
    head('課表', `${ctx.focus.date}・寒假`);
    drawBreak(ui, env, L, w, b);
    ui.space(w, SIZE.gap);
    if (drawDates(ui, env, L, w)) ui.space(w, SIZE.gap);
    else { drawWeek(ui, env, L, w, weekModel(ctx, T.addDays(ctx.cfg.semester.winterBreakStart || ctx.today, -14)), { plain: true }); ui.fill(w); }
    drawHint(ui, env, L, w);
    ui.space(w, SIZE.gap);
    return;
  }
  const day = timelineDay(ctx);
  const key = day ? day.key : ctx.today;
  const week = weekModel(ctx, key);
  const weeks = Math.round(T.diffDays(T.weekStart(ctx.today), week.monday) / 7);
  const range = `${T.md(week.monday)}–${T.md(T.addDays(week.monday, 4))}`;
  const exam = week.days.map((d) => dayInfo(d.key, ctx.cfg.semester || {}).exam).find(Boolean);
  head(weeks === 1 ? '下週課表' : weeks > 1 ? '課表' : '本週課表', `${range}${exam ? `・${exam.label}` : ''}`);
  if (day) drawTimeline(ui, env, L, w, day);
  else message(ui, L, w, { icon: 'checkmark.circle.fill', title: '這學期的課上完了', text: ctx.cfg.semester && ctx.cfg.semester.winterBreakStart ? `寒假 ${T.mdw(ctx.cfg.semester.winterBreakStart)}開始` : '' });
  ui.fill(w);
  drawWeek(ui, env, L, w, week);
  ui.fill(w);
  if (ctx.term) {
    drawTerm(ui, env, L, w, ctx.term);
    ui.fill(w);
  }
}

module.exports = { render, timelineDay, lanesOf, axisOf, piecesOf, nextLine, weekModel, rowHeights, termSegments, breakModel, examIn, roomShort };
