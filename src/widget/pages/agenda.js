'use strict';
// 行程: today and tomorrow, then what comes after. The big card is what matters most, circles tick
// things off, classes are folded into one line per day. What to show: agenda-model.js.

const { estimate } = require('../draw');
const { DIM, agendaModel, rowText, fitTitle, isTime } = require('./agenda-model');
const { SIZE, WIDTH, header, message, countdown } = require('./parts');

function tick(ui, env, L, parent, i, h, size, p, tone) {
  const s = ui.row(parent, { w: DIM.lead, h });
  ui.icon(s, 'circle', size, tone && tone !== 'gray' ? p.tone(tone, 3) : p.ring);
  ui.fill(s);
  return ui.tap(s, { id: `done:${i.id}` }, `完成：${i.title}`, env.link('agenda'));
}

function drawTop(ui, env, L, w, t) {
  const tone = t.color === 'red' || t.color === 'orange' ? t.color : 'blue';
  const p = L.tile(tone, 0.16, L.page);
  const c = L.box(w, p, { pad: [0, DIM.side, 0, DIM.side], h: t.height, v: false, edge: true });
  if (t.canDone) tick(ui, env, L, c, t, t.height, 20, p, tone);
  else {
    const s = ui.row(c, { w: DIM.lead, h: t.height });
    ui.icon(s, t.icon, 18, p.tone(tone, 3));
    ui.fill(s);
  }
  const pillW = Math.ceil(estimate(t.pill, 14, 'semibold')) + 18;
  const room = WIDTH - 2 * DIM.side - DIM.lead - pillW - 8;
  const title = fitTitle(t, room, 16.5, env.ctx.courses);
  const long = estimate(title, 16.5, 'semibold') > room * 1.35;
  const b = ui.col(c, { gap: long ? 0 : 3 });
  ui.tap(b, { url: t.url || env.link(t.tab) }, t.title);
  const a = ui.row(b, { h: long ? 34 : 22 });
  ui.text(a, title, long ? 13.5 : 16.5, p.text, { weight: 'semibold', scale: 0.7, lines: long ? 2 : 1 });
  ui.space(a, 6);
  ui.fill(a);
  const q = L.tile(tone, 0.34, L.page);
  const pill = ui.row(a, { w: pillW, h: 21, r: 9, bg: q.bg });
  ui.fill(pill);
  ui.text(pill, t.pill, 14, q.tone(tone), { weight: 'semibold', design: 'Rounded' });
  ui.fill(pill);
  const z = ui.row(b, { h: 17 });
  ui.text(z, t.place ? `${t.place}${t.note && t.kind !== 'opening' ? `（${t.note}）` : ''}` : t.line || t.note || '', 12.5, p.sec, { scale: 0.7 });
  ui.space(z, 6);
  ui.fill(z);
  if (t.target) {
    countdown(ui, env, z, t.target, 13.5, p.tone(tone), { weight: 'semibold' });
    ui.space(z, 2);
    ui.text(z, t.verb, 11.5, p.sec);
  }
}

function drawTerm(ui, env, L, w, t) {
  const p = L.card;
  const c = L.box(w, p, { v: false, pad: [0, DIM.side + 2, 0, DIM.side + 2], h: t.height });
  ui.tap(c, { url: env.link('agenda') }, t.rest ? `${env.ctx.breakName}還有 ${t.days} 天` : '開學倒數');
  ui.text(c, t.days === 1 ? '明天' : String(t.days), t.days === 1 ? 27 : 38, p.text, { weight: 'bold', design: 'Rounded' });
  ui.space(c, 7);
  const a = ui.col(c, { gap: 1 });
  ui.text(a, t.rest ? '天可以放' : t.days === 1 ? '開學' : '天後開學', 14.5, p.text, { weight: 'semibold' });
  ui.text(a, t.when, 12, p.sec);
  ui.fill(c);
  const b = ui.col(c, { gap: 6, w: 112 });
  const l = ui.row(b);
  ui.fill(l);
  ui.text(l, t.label, 12, p.sec, { weight: 'medium' });
  ui.meter(b, Math.max(0.05, t.progress), { w: 112, h: 6, color: p.tone(L.accent, 3), track: p.well });
}

// Fills whatever height is left over: beside each other when that is little, stacked when it is a lot.
function drawNote(ui, env, L, w, n, spare) {
  if (spare > 50) return message(ui, L, w, { ...n, url: env.link('agenda') });
  const p = L.card;
  const c = L.box(w, p, { pad: [0, DIM.side, 0, DIM.side] });
  ui.tap(c, { url: env.link('agenda') }, n.title);
  ui.fill(c);
  const r = ui.row(c);
  const s = ui.row(r, { w: DIM.lead + 8 });
  ui.icon(s, n.icon, 22, p.tone(n.tone, 3));
  ui.fill(s);
  const b = ui.col(r, { gap: 2 });
  ui.text(b, n.title, 15, p.text, { weight: 'semibold', scale: 0.7 });
  ui.text(b, n.text, 12, p.sec, { scale: 0.7 });
  ui.fill(r);
  ui.fill(c);
  return c;
}

function drawClasses(ui, env, L, parent, list, h) {
  const p = L.card;
  const line = ui.row(parent, { h });
  ui.tap(line, { url: env.link('class') }, '課表');
  const s = ui.row(line, { w: DIM.lead, h });
  ui.space(s, 1);
  ui.icon(s, 'book.fill', 14, p.sec);
  ui.fill(s);
  list.forEach((c, n) => {
    if (n) ui.space(line, 5);
    const q = L.tile(c.hue, c.on ? 0.55 : 0.26);
    const chip = ui.row(line, { pad: [3, 7, 3, 7], r: 7, bg: q.bg, gap: 4 });
    if (c.on || n === 0 || list.length < 3) ui.text(chip, c.on ? `到 ${c.end}` : c.start, 11.5, q.sec, { design: 'Rounded', weight: 'medium' });
    ui.text(chip, c.name, 12, q.text, { weight: 'semibold', scale: 0.6 });
  });
  ui.fill(line);
}

function drawRow(ui, env, L, parent, i, group, h) {
  const p = L.card;
  const t = rowText(i, group, env.ctx);
  const line = ui.row(parent, { h });
  if (i.canDone) tick(ui, env, L, line, i, h, 17, p, null);
  else {
    const s = ui.row(line, { w: DIM.lead, h });
    ui.space(s, 1);
    ui.icon(s, i.icon, 14, t.tone ? p.tone(t.tone, 3) : p.sec);
    ui.fill(s);
  }
  const b = ui.row(line, { h });
  ui.tap(b, { url: i.url || env.link(i.tab || 'agenda') }, i.title);
  if (t.time) {
    const k = ui.row(b, { w: DIM.time, h });
    ui.text(k, t.time, isTime(t.time) || /\d/.test(t.time) ? 13 : 12, t.tone && t.tone !== 'gray' ? p.tone(t.tone) : p.sec, { weight: 'medium', design: 'Rounded', scale: 0.8 });
    ui.fill(k);
  }
  ui.text(b, t.title, 14, p.text, { scale: 0.75 });
  if (t.sub) {
    ui.space(b, 6);
    ui.text(b, t.sub, 12, p.sec, { scale: 0.8 });
  }
  ui.space(b, 5);
  ui.fill(b);
  if (t.live) countdown(ui, env, b, t.live, 12.5, t.tone ? p.tone(t.tone) : p.sec);
  else if (t.right) {
    const loud = t.tone === 'orange' || t.tone === 'red' ? t.tone : null;
    const z = ui.row(b, { w: Math.ceil(estimate(t.right, 12)) + (loud && !p.keeps(loud) ? 20 : 10), h }); // its own width: only the title gives way
    ui.fill(z);
    L.say(z, t.right, 12, p, loud, { color: p.sec, scale: 0.8 });
  }
}

function drawGroup(ui, env, L, w, g, h, o) {
  const p = L.card;
  const n = g.rows.length + (g.classes.length ? 1 : 0);
  const c = L.box(w, p, { pad: [DIM.pad, DIM.side, DIM.pad, DIM.side] });
  const r = ui.row(c, { align: 'top' });
  const side = ui.col(r, { w: DIM.label, h: n * h });
  ui.space(side, (h - 16) / 2);
  ui.text(side, g.label, 13, g.key === 'today' ? p.tone(L.accent) : p.text, { weight: 'bold' });
  if (g.date && n > 1) ui.text(side, g.date, 10.5, p.sec, { design: 'Rounded', weight: 'medium' });
  if (o.hidden) {
    ui.fill(side);
    ui.text(side, '還有', 10.5, p.sec);
    ui.text(side, `${o.hidden} 項`, 10.5, p.sec, { weight: 'semibold' });
    ui.space(side, (h - 16) / 2);
    ui.tap(side, { url: env.link('agenda') }, `還有 ${o.hidden} 項`);
  }
  const rows = ui.col(r);
  if (g.classes.length) drawClasses(ui, env, L, rows, g.classes, h);
  for (const i of g.rows) drawRow(ui, env, L, rows, i, g.key, h);
  if (o.last) ui.fill(c); // the last card takes up what a taller phone has to spare
}

// Overdue reminders: one quiet line; the list opens in the app.
function drawLate(ui, env, L, w, n) {
  const p = L.card;
  const c = L.box(w, p, { pad: [0, DIM.side, 0, DIM.side], h: DIM.late });
  ui.tap(c, { url: env.link('late') }, `過期 ${n} 項`);
  const r = ui.row(c, { h: DIM.late, gap: 5 });
  ui.icon(r, 'clock.fill', 11, p.sec);
  ui.text(r, `過期 ${n} 項`, 12, p.sec, { weight: 'medium' });
  ui.fill(r);
  ui.text(r, '點開看', 11, p.sec);
  ui.icon(r, 'chevron.right', 9, p.sec);
}

function render(ui, env, L, w) {
  const { ctx } = env;
  const f = ctx.focus;
  const m = agendaModel(ctx);
  const tag = ctx.todayInfo.exam ? ctx.todayInfo.exam.label : ctx.todayInfo.winterBreak ? ctx.breakName : ctx.todayInfo.holiday ? '放假' : '';
  const last = m.groups[m.groups.length - 1];
  const tall = !!last && last.rows.length + (last.classes.length ? 1 : 0) > 2;
  const hint = !tag && [m.top, ...m.groups.flatMap((g) => g.rows)].some((i) => i && i.canDone) ? '按圓圈就算完成' : '';
  header(ui, env, L, w, { icon: 'calendar', title: '行程', sub: [f.date, tag, m.hidden && !tall ? `還有 ${m.hidden} 項` : hint].filter(Boolean).join('・') });
  ui.space(w, SIZE.gap);
  if (m.top) {
    (m.top.term ? drawTerm : drawTop)(ui, env, L, w, m.top);
    ui.space(w, SIZE.gap);
  }
  // The note stands where the missing entries would be: after today and tomorrow.
  const at = m.note && !ctx.countdown.error ? m.groups.filter((g) => g.key === 'today' || g.key === 'tomorrow').length : 0;
  const cards = m.groups.map((g) => () => drawGroup(ui, env, L, w, g, m.rowH, { last: g === last && !m.note, hidden: g === last && tall ? m.hidden : 0 }));
  if (m.note) cards.splice(at, 0, () => drawNote(ui, env, L, w, m.note, m.spare));
  for (const draw of cards) { draw(); ui.space(w, SIZE.gap); }
  if (m.late) { drawLate(ui, env, L, w, m.late); ui.space(w, SIZE.gap); }
}

module.exports = { render, drawRow };
