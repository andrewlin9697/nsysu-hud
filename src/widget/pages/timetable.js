'use strict';
// 課表: the day as a timeline (today, or the next day with classes), the whole week as a grid, and how
// far the term is. In the winter break: days until the next term and the course selection dates.
// What to show is worked out in timetable-model.js.

const T = require('../../lib/time');
const { createCanvas, estimate, fitSize } = require('../draw');
const { hueOf, contrast, rgba } = require('./look');
const M = require('./timetable-model');
const { DIM } = require('./agenda-model');
const { drawRow } = require('./agenda');
const { SIZE, BODY, header, message, countdown } = require('./parts');

const BAR_H = 34;
const GRID_H = 78; // all rows of the week together
const CELL_W = 45; // room for text in a day's column on the user's phone
const NEW_TERM = '選完課把課號給 Claude，這裡就會換成新課表';

// The longest form of a room that fits: "工EC 3009", "EC 3009" or just "3009". → { text, size }
function fitRoom(room, width, size) {
  const short = M.roomShort(room);
  const forms = [String(room || ''), short, (/\d{3,}/.exec(short) || [short])[0]];
  const text = forms.find((t) => estimate(t, size) <= width * 1.12) || forms[2];
  return { text, size: fitSize(text, width, size, 8) };
}

// ---------------------------------------------------------------- timeline

function marker(ui, parent, color) {
  const cv = createCanvas(ui, 9, 6, { scale: 3 });
  cv.fill([['M', 0, 0], ['L', 9, 0], ['L', 4.5, 6], ['Z']], color);
  const img = parent.addImage(cv.done());
  img.imageSize = new ui.sc.Size(9, 6);
}

function drawBlock(ui, L, parent, piece, h, now) {
  const b = piece.block;
  const hue = b.exam ? 'red' : piece.hue;
  const past = b.endAt <= now;
  const on = b.startAt <= now && !past;
  const p = L.tile(hue, past ? 0.2 : 0.78);
  const s = ui.col(parent, { w: piece.w, h, r: Math.min(7, h / 2, piece.w / 2), bg: p.bg, pad: [0, piece.w < 34 ? 5 : 8, 0, 0] });
  if (on) {
    // The part that is over is darker; the marker above points at the edge.
    const v = Math.min(0.99, Math.max(0.01, (now - b.startAt) / (b.endAt - b.startAt)));
    const old = L.tile(hue, p.light ? 0.6 : 0.5).bg; // dark text needs the darker part to stay fairly bright
    s.backgroundGradient = ui.gradient([[0, old], [v, old], [v, p.bg], [1, p.bg]], 'h');
  }
  const color = past ? p.sec : p.text;
  const inner = piece.w - (piece.w < 34 ? 6 : 12);
  const name = b.exam && !b.exam.own ? b.exam.name : M.shortOf(b.course);
  // A single period is only wide enough for the first character or two.
  const text = estimate(name, 12) * 0.72 <= inner ? name : [...name].slice(0, Math.max(1, Math.floor(inner / 12))).join('');
  const two = h >= 30 && piece.w >= 40;
  const room = b.exam ? { text: b.exam.type, size: fitSize(b.exam.type, inner, 10, 8) } : fitRoom(b.course.room, inner, 10);
  const size = fitSize(text, inner, Math.min(12, Math.floor(h / 1.25)), 8); // three lanes are only 10 pt high each
  ui.space(s, two ? (h - 27) / 2 : Math.max(0, (h - size * 1.2) / 2));
  ui.text(s, text, size, color, { weight: 'semibold', scale: 0.7 });
  if (two) ui.text(s, room.text, room.size, b.exam || on ? p.text : p.sec, { weight: 'medium', scale: 0.7 });
}

function drawTimeline(ui, env, L, w, day) {
  const { ctx, now } = env;
  const p = L.card;
  const c = L.box(w, p, { pad: [7, 11, 7, 11] });
  ui.tap(c, { url: env.link('class') }, '課表');
  const a = ui.row(c, { h: 14 });
  ui.text(a, day.title, 11.5, p.sec, { weight: 'semibold' });
  ui.fill(a);
  if (day.note) ui.text(a, day.note, 11.5, p.ter);

  const axis = M.axisOf(day.blocks);
  const min = T.parts(now).minutes;
  const showNow = day.today && min >= axis.from * 60 && min <= axis.to * 60;
  const m = ui.row(c, { h: 8, align: 'bottom' });
  if (showNow) {
    ui.space(m, Math.max(0, axis.x(min) - 4.5));
    marker(ui, m, p.tone('red', 3));
  }
  ui.fill(m);
  ui.space(c, 1);
  const lanes = M.lanesOf(day.blocks).slice(0, 3);
  const h = lanes.length > 1 ? (BAR_H - 2 * (lanes.length - 1)) / lanes.length : BAR_H;
  const bar = ui.col(c, { r: 9, bg: p.well, h: BAR_H, gap: lanes.length > 1 ? 2 : 0 });
  for (const lane of lanes) {
    const r = ui.row(bar, { h });
    for (const q of M.piecesOf(lane, axis)) {
      if (q.block) drawBlock(ui, L, r, { ...q, hue: hueOf(q.block.course, ctx.courses) }, h, now);
      else {
        const x = showNow ? axis.x(min) - q.x - 0.75 : -1;
        if (x > 0 && x < q.w - 1.5) { ui.space(r, x); ui.block(r, 1.5, h, p.tone('red', 3)); ui.space(r, q.w - x - 1.5); } else ui.space(r, q.w);
      }
    }
    ui.fill(r);
  }
  ui.space(c, 2);
  const k = ui.row(c, { h: 11 });
  const step = axis.to - axis.from > 12 ? 3 : 2;
  for (let x = axis.from; x <= axis.to; x += step) {
    const last = x + step > axis.to;
    const q = ui.row(k, last ? {} : { w: axis.x((x + step) * 60) - axis.x(x * 60) });
    ui.text(q, T.pad2(x), 9.5, p.ter, { weight: 'medium', design: 'Rounded' });
    if (!last) ui.fill(q);
  }
  ui.fill(k);
  ui.space(c, 2);
  drawNext(ui, env, L, c, M.nextLine(ctx, day), day);
}

function drawNext(ui, env, L, c, n, day) {
  const p = L.card;
  const r = ui.row(c, { h: 20 });
  if (!n) { ui.fill(r); return; }
  const hue = n.exam ? 'red' : hueOf(n.course, env.ctx.courses);
  ui.block(r, 4, 15, p.tone(hue, 2), 2);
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
}

// ---------------------------------------------------------------- week grid

function drawCell(ui, L, parent, list, h, day, ctx) {
  if (!list.length) { ui.fill(ui.row(parent, { h, r: 9, bg: L.dim(L.page).bg })); return; }
  const gap = 2;
  const show = list.length > 3 ? list.slice(0, 2) : list;
  const parts = show.length + (list.length > 3 ? 1 : 0);
  const each = (h - gap * (parts - 1)) / parts;
  const box = parts > 1 ? ui.col(parent, { h, gap }) : parent;
  for (const b of show) {
    const on = b.startAt <= ctx.now && ctx.now < b.endAt;
    const p = L.tile(b.exam ? 'red' : hueOf(b.course, ctx.courses), on ? 0.62 : day.past ? 0.13 : b.exam ? 0.45 : day.today ? 0.38 : 0.22, L.page);
    const text = day.past && !day.today ? p.sec : p.text;
    const q = ui.col(box, { h: each, r: parts > 1 ? 6 : 9, bg: p.bg, pad: [0, 5, 0, 4] });
    const second = b.exam ? b.exam.type : fitRoom(M.roomShort(b.course.room), CELL_W, 9.5).text;
    const two = each >= 30;
    ui.space(q, two ? (each - 27) / 2 : Math.max(0, (each - (each < 15 ? 11 : 13)) / 2));
    const name = M.shortOf(b.course);
    ui.text(q, name, fitSize(name, CELL_W, two ? 11 : each < 15 ? 9 : 10.5, 8), text, { weight: 'semibold', scale: 0.7 });
    if (two) { ui.space(q, 1.5); ui.text(q, second, fitSize(second, CELL_W, 9.5, 8), b.exam ? text : b.course.roomChanged ? p.tone('orange') : p.sec, { weight: 'medium', scale: 0.7 }); }
    ui.fill(ui.row(q)); // stretches the cell to the column
  }
  if (parts > show.length) {
    const p = L.dim(L.page);
    const q = ui.row(box, { h: each, r: 6, bg: p.bg, pad: [0, 5, 0, 4] });
    ui.text(q, `還有 ${list.length - show.length} 堂`, 9, p.sec, { scale: 0.7 });
    ui.fill(q);
  }
}

function drawWeek(ui, env, L, w, week) {
  const { ctx } = env;
  const p = L.page;
  const heights = M.rowHeights(week.rows, GRID_H, 4);
  const r = ui.row(w, { gap: 4, align: 'top' });
  ui.tap(r, { url: env.link('class') }, '課表');
  const lab = ui.col(r, { w: 30, gap: 4 });
  ui.space(lab, 16);
  week.rows.forEach((row, i) => {
    const q = ui.col(lab, { h: heights[i] });
    ui.space(q, 6);
    ui.text(q, row.label, 9.5, p.sec, { weight: 'medium', design: 'Rounded', scale: 0.8 });
  });
  for (const d of week.days) {
    const c = ui.col(r, { gap: 4 });
    const on = d.today;
    const t = on ? L.tile(L.accent, 1, L.page) : p;
    const hd = ui.row(c, { h: 16, r: 8, ...(on ? { bg: t.bg } : {}) });
    ui.fill(hd);
    ui.text(hd, d.name, 11.5, t.text, { weight: on ? 'bold' : 'semibold' });
    ui.space(hd, 3);
    ui.text(hd, d.md, 9.5, on ? t.text : p.sec, { design: 'Rounded', weight: 'medium' });
    // A red dot for a day with an exam, orange for the rest of an exam week.
    if (d.mark) { ui.space(hd, 3); ui.block(hd, 4, 4, on ? t.text : p.tone(d.mark === 'exam' ? 'red' : 'orange', 3), 2); }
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
  // Some skins have a white accent: past weeks then step back, so this week still stands out.
  const accent = p.tone(L.accent, 3);
  const past = contrast(rgba(p.text), rgba(accent)) < 1.4 ? p.ter : accent;
  for (const s of list) {
    const color = s.state === 'now' ? p.text : s.exam && s.state === 'next' ? p.tone('orange', 3) : s.state === 'done' ? past : p.well;
    ui.fill(ui.row(r, { h, r: 3, bg: color }));
  }
}

function drawTerm(ui, env, L, w, term) {
  const p = L.card;
  const c = L.box(w, p, { pad: [6, 11, 8, 11] });
  ui.tap(c, { url: env.link('class') }, '學期進度');
  const a = ui.row(c, { h: 16 });
  ui.text(a, term.week ? `第 ${term.week} 週` : term.start, 13.5, p.text, { weight: 'semibold', design: 'Rounded' });
  if (term.week) {
    ui.space(a, 5);
    ui.text(a, `共 ${term.total} 週`, 12, p.sec);
  }
  ui.fill(a);
  ui.text(a, term.text, 12, p.sec, { weight: 'medium' });
  ui.space(c, 4);
  segments(ui, L, c, M.termSegments(term), p);
}

// ---------------------------------------------------------------- winter break and after

function drawBreak(ui, env, L, w, b) {
  const p = L.card;
  const c = L.box(w, p, { pad: [4, 14, 12, 14] }); // BREAK_H high
  ui.tap(c, { url: env.link('agenda') }, '開學倒數');
  const a = ui.row(c, { h: 58 });
  ui.text(a, b.days === 1 ? '明天' : String(b.days), b.days === 1 ? 34 : 48, p.text, { weight: 'bold', design: 'Rounded' });
  ui.space(a, 9);
  const t = ui.col(a, { gap: 2 });
  ui.text(t, b.days === 1 ? '開學' : '天後開學', 17, p.text, { weight: 'semibold' });
  ui.text(t, b.when, 13, p.sec);
  ui.fill(a);
  const r = ui.col(a, { gap: 3 });
  for (const [str, color] of [[`${env.ctx.breakName}第 ${b.day} 天`, p.tone(L.accent)], [`第 ${b.term.week} 週，共 ${b.term.total} 週`, p.sec]]) {
    const q = ui.row(r, { w: 112 });
    ui.fill(q);
    ui.text(q, str, 12.5, color, { weight: 'medium', scale: 0.8 });
  }
  ui.space(c, 6);
  segments(ui, L, c, M.termSegments(b.term), p, 9);
}

const BREAK_H = 89;

// Key dates with the same circles as on 行程. `above` = height of the card on top of this one.
function drawDates(ui, env, L, w, list, title, above) {
  const p = L.card;
  const c = L.box(w, p, { pad: [8, DIM.side, 9, DIM.side] });
  const a = ui.row(c, { h: 16 });
  ui.text(a, title, 12, p.sec, { weight: 'semibold' });
  ui.fill(a);
  if (list.some((i) => i.canDone)) ui.text(a, '按圓圈就算完成', 11, p.ter);
  ui.space(c, 2);
  const hint = list.length < 5; // five dates need its place
  const room = BODY - 3 * SIZE.gap - above - 35 - (hint ? 22 : 0);
  for (const i of list) drawRow(ui, env, L, c, i, 'dates', Math.min(30, Math.floor(room / list.length)));
  ui.fill(c);
  if (!hint) return;
  const r = ui.row(c, { h: 18 });
  ui.icon(r, 'pencil.circle.fill', 15, p.tone(L.accent, 3));
  ui.space(r, 6);
  ui.text(r, NEW_TERM, 12, p.sec, { scale: 0.7 });
  ui.fill(r);
}

function render(ui, env, L, w) {
  const { ctx } = env;
  const info = ctx.todayInfo;
  const head = (title, sub) => { header(ui, env, L, w, { icon: 'book.fill', title, sub }); ui.space(w, SIZE.gap); };
  const missing = (o) => message(ui, L, w, { icon: 'pencil.circle.fill', title: '新學期課表還沒設定', text: NEW_TERM, url: env.link('class'), ...o });
  const b = M.breakModel(ctx);
  if (b || info.afterTerm) {
    const dates = M.comingDates(ctx);
    head('課表', b ? `${ctx.focus.date}・${ctx.breakName}` : ctx.focus.date);
    if (b) { drawBreak(ui, env, L, w, b); ui.space(w, SIZE.gap); }
    if (b && dates.length) drawDates(ui, env, L, w, dates, `這個${ctx.breakName}別忘了`, BREAK_H);
    else missing();
    ui.space(w, SIZE.gap);
    return;
  }
  const day = M.timelineDay(ctx);
  const key = day ? day.key : ctx.today;
  const week = M.weekModel(ctx, key);
  const weeks = Math.round(T.diffDays(T.weekStart(ctx.today), week.monday) / 7);
  const range = `${T.md(week.monday)}–${T.md(T.addDays(week.monday, 4))}`;
  head(weeks === 1 ? '下週課表' : weeks > 1 ? '課表' : '本週課表', `${range}${week.examWeek ? `・${week.examWeek}` : ''}`);
  const term = M.termOf(ctx);
  // Fixed cards share the spare height between them; the message takes all of it itself.
  const gap = () => (day ? ui.fill(w) : ui.space(w, SIZE.gap));
  if (day) drawTimeline(ui, env, L, w, day);
  else message(ui, L, w, noClasses(ctx, env));
  gap();
  if (week.rows.length) {
    drawWeek(ui, env, L, w, week);
    gap();
  }
  if (term) {
    drawTerm(ui, env, L, w, term);
    gap();
  }
}

// No class in the next 30 days: the term is over, or there is no timetable at all.
function noClasses(ctx, env) {
  const sem = ctx.cfg.semester || {};
  if (!((ctx.courses && ctx.courses.courses) || []).length) return { icon: 'book.fill', title: '還沒有課表', text: '把課號給 Claude，這裡就會有課表', url: env.link('class') };
  return { icon: 'checkmark.circle.fill', title: '這學期的課上完了', text: sem.winterBreakStart && sem.winterBreakStart > ctx.today ? `寒假 ${T.mdw(sem.winterBreakStart)}開始` : '', url: env.link('class') };
}

module.exports = { render };
