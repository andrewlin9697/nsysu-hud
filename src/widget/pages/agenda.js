'use strict';
// 行程: today and tomorrow, then what comes after. It draws the same ranked list as the main view
// (ctx.focus), so nothing is missing or listed twice. Classes are folded into one line per day.

const T = require('../../lib/time');
const { estimate } = require('../draw');
const { baseName } = require('../focus');
const { hueOf } = require('./look');
const { SIZE, BODY, WIDTH, header, message, countdown } = require('./parts');

const ROW = 24; // smallest row height; rows grow a little when there is room
const ROW_MAX = 29;
const PAD = 4; // above and below the rows of a group
const SIDE = 11;
const LABEL_W = 37;
const LEAD_W = 26;
const TIME_W = 45;
const TOP_H = 57;
const LISTED = new Set(['exam', 'opening', 'event', 'deadline', 'date', 'todo', 'review']);
const FIXED = new Set(['date:term', 'date:break', 'setup:term']);
const LABELS = { today: '今天', tomorrow: '明天', later: '之後', dates: '寒假', notices: '公告' };

const isTime = (s) => /^\d{1,2}:\d{2}$/.test(String(s || ''));
const shown = (title) => String(title || '').replace(/^(?:考試|小考)\s*[:：]\s*/, '');

// "計算機概論/計算機程式 期中考" → "計概/C++ 期中考"
function brief(title, courses) {
  let s = shown(title);
  for (const c of (courses && courses.courses) || []) {
    const name = baseName(c.name);
    if (c.short && c.short.length < name.length && s.includes(name)) s = s.replace(name, c.short);
  }
  return s;
}
// The longest form of a title that fits `room` points (it may still shrink a little).
const fitTitle = (i, room, size, courses) => {
  const forms = [shown(i.title), brief(i.title, courses), shown(i.short)];
  return forms.find((t) => t && estimate(t, size) <= room * 1.1) || forms.filter(Boolean).sort((a, b) => a.length - b.length)[0];
};

// ---------------------------------------------------------------- model

// The hero is left out of focus.items; this turns it back into a list item. Classes and the countdown
// to the new term are drawn differently, so they give null.
function heroItem(h, ctx) {
  if (!h || !LISTED.has(h.kind)) return null;
  const running = h.kind === 'exam' && h.label === '考試中';
  return {
    id: h.id, kind: h.kind, icon: h.icon, title: h.title, short: h.name, key: T.addDays(ctx.today, h.days), days: h.days,
    time: isTime(h.big) && !running ? h.big : null, at: h.target, place: h.place, note: h.placeNote, color: h.color, url: h.url, tab: h.tab,
    canDone: !!h.id && h.kind !== 'exam' && h.kind !== 'opening' && !FIXED.has(h.id), overdue: false, tentative: false,
    pill: running ? `到 ${h.big}` : isTime(h.big) ? `${h.day} ${h.big}` : h.unit ? `${h.big} ${h.unit}後` : h.big,
    target: h.target, verb: h.verb, when: h.kind === 'exam' ? h.when : T.mdw(T.addDays(ctx.today, h.days)), label: h.label,
  };
}

// An exam in the next two days that isn't the hero right now (you're in class) still gets the big card.
function topOf(ctx) {
  const f = ctx.focus;
  if (f.hero.kind === 'term') return { term: true, days: f.hero.days, name: f.hero.name, when: f.hero.when, label: f.hero.label, progress: f.hero.progress, height: 54 };
  const own = heroItem(f.hero, ctx);
  if (own) return { ...own, height: TOP_H };
  const e = f.items.find((i) => i.kind === 'exam' && !i.tentative && i.days <= 2);
  if (!e) return null;
  const day = e.when.split(' ')[0];
  return { ...e, pill: e.time ? `${day} ${e.time}` : e.when, target: e.time && e.at > ctx.now ? e.at : null, verb: '後開始', when: e.time ? '' : `${e.dateText} 全天`, height: TOP_H };
}

// Classes of a day that are not over, without the ones replaced by an exam.
function classLine(ctx, blocks) {
  const exams = ctx.countdown.items.filter((e) => e.kind === 'exam' && !e.uncertain && !e.allDay);
  return (blocks || [])
    .filter((b) => b.endAt > ctx.now && !exams.some((e) => e.start < b.endAt && e.end > b.startAt))
    .map((b) => ({ start: b.start, end: b.end, name: b.course.short || baseName(b.course.name), hue: hueOf(b.course, ctx.courses), on: b.startAt <= ctx.now }));
}

const groupOf = (i, ctx) => (ctx.todayInfo.winterBreak && i.kind === 'date' ? 'dates' : i.key <= ctx.today ? 'today' : i.key === ctx.tomorrow ? 'tomorrow' : 'later');

/** → { top, groups: [{ key, label, date, classes, rows }], hidden, rowH } — exactly what fits. */
function agendaModel(ctx) {
  const top = topOf(ctx);
  const winter = ctx.todayInfo.winterBreak;
  const order = winter ? ['dates', 'today', 'tomorrow', 'later'] : ['today', 'tomorrow', 'later'];
  const groups = {};
  const classes = { today: classLine(ctx, ctx.status.blocks), tomorrow: classLine(ctx, ctx.tomorrowBlocks) };
  let used = SIZE.gap + (top ? top.height + SIZE.gap : 0);
  let lines = 0;
  const open = (key) => {
    if (groups[key]) return;
    const day = { today: ctx.today, tomorrow: ctx.tomorrow }[key];
    groups[key] = { key, label: LABELS[key], date: day ? T.md(day) : null, classes: [], rows: [] };
    used += 2 * PAD + SIZE.gap;
  };
  const cost = (key) => ROW + (groups[key] ? 0 : 2 * PAD + SIZE.gap);
  for (const key of ['today', 'tomorrow']) {
    if (!classes[key].length) continue;
    open(key);
    groups[key].classes = classes[key];
    used += ROW;
    lines += 1;
  }

  const covered = (i) => i.kind === 'class' && i.key <= ctx.tomorrow; // already in the class line
  const all = ctx.focus.items.filter((i) => !covered(i) && !(top && i.id === top.id) && !(top && top.term && i.id === 'date:term'));
  // In the break the dates not to miss (course selection, train tickets) come first, but leave room
  // for what is on today and tomorrow.
  const dates = winter ? all.filter((i) => i.kind === 'date') : [];
  const soon = all.filter((i) => i.days <= 1 && !dates.includes(i));
  const need = soon.length * ROW + new Set(soon.map((i) => i.key)).size * (2 * PAD + SIZE.gap);
  const spare = Math.floor((BODY - used - need - 2 * PAD - SIZE.gap) / ROW);
  const first = dates.slice(0, Math.min(4, Math.max(2, spare)));
  const queue = [...first, ...all.filter((i) => !first.includes(i))];
  let hidden = 0;
  for (const i of queue) {
    const key = groupOf(i, ctx);
    if (hidden || used + cost(key) > BODY) { hidden += 1; continue; }
    open(key);
    used += ROW;
    lines += 1;
    groups[key].rows.push(i);
  }
  // A quiet week: the latest notices fill the space instead of a hole.
  if (!hidden) {
    const listed = new Set(ctx.focus.items.map((i) => i.id));
    for (const n of ctx.notices.recent) {
      if (listed.has(`notice:${n.id}`)) continue;
      if (used + cost('notices') > BODY) break;
      open('notices');
      used += ROW;
      lines += 1;
      groups.notices.rows.push({ id: `new:${n.id}`, kind: 'news', icon: 'megaphone.fill', title: n.short, key: ctx.today, at: ctx.now, group: n.group, url: n.url, color: 'secondary' });
    }
  }
  const list = [...order, 'notices'].filter((k) => groups[k]).map((k) => groups[k]);
  for (const g of list) if (g.key !== 'notices') g.rows.sort((a, b) => Number(!!b.overdue) - Number(!!a.overdue) || a.at - b.at);
  const rowH = lines ? Math.min(ROW_MAX, ROW + Math.floor(((BODY - used) / lines) * 2) / 2) : ROW;
  return { top, groups: list, hidden, rowH };
}

// What a row says: { time, title, sub, right, live, tone }. Short enough for one line.
function rowText(i, group, ctx) {
  const near = group === 'today' || group === 'tomorrow';
  const tone = { red: 'red', orange: 'orange', blue: 'blue', gray: 'gray' }[i.color] || null;
  if (group === 'notices') return { time: '', title: i.title, sub: '', right: i.group, live: null, tone: null };
  let time;
  let right = '';
  let live = null;
  if (near) {
    time = i.overdue ? overdueSince(i, ctx) : i.time || (i.kind === 'notice' ? '截止' : i.kind === 'todo' || i.kind === 'deadline' ? `${LABELS[group]}內` : '全天');
    if (i.overdue) right = '已過期';
    else if (i.tentative) right = '日期未定';
    else if (i.time && i.at > ctx.now && i.at - ctx.now < 36 * 3600000) live = i.at;
  } else {
    time = T.md(i.key);
    right = i.kind === 'notice' ? `剩 ${i.days} 天` : i.when.split(' ').slice(0, i.tentative ? 3 : 2).join(' ');
  }
  const room = WIDTH - 2 * SIDE - LABEL_W - LEAD_W - TIME_W - 12 - (live ? 50 : estimate(right, 12));
  const title = fitTitle(i, room, 14, ctx.courses);
  const extra = [near ? null : i.time, i.place, i.note && i.note !== '已過期' ? (i.kind === 'opening' || i.kind === 'activity' || i.kind === 'date' || i.kind === 'macro' || i.kind === 'market' ? i.note : null) : null].filter(Boolean);
  let sub = '';
  for (const x of extra) if (estimate(title, 14) + estimate(`${sub} ${x}`, 12) + 6 <= room) sub = sub ? `${sub} ${x}` : x;
  return { time, title, sub, right, live, tone };
}

// Reminders keep their day in ctx.agenda; the list only says "today" for overdue ones.
function overdueSince(i, ctx) {
  const r = ctx.agenda.reminders.find((x) => `rem:${x.id}` === i.id);
  return !r ? '過期' : r.dateKey === ctx.today ? T.hm(r.due) : T.md(r.dateKey);
}

// ---------------------------------------------------------------- drawing

function tick(ui, env, L, parent, i, h, size, p, tone) {
  const s = ui.row(parent, { w: LEAD_W, h });
  ui.icon(s, 'circle', size, tone && tone !== 'gray' ? p.tone(tone, 3) : p.ring);
  ui.fill(s);
  return ui.tap(s, { id: `done:${i.id}` }, `完成：${i.title}`, env.link('agenda'));
}

function drawTop(ui, env, L, w, t) {
  const tone = t.color === 'red' || t.color === 'orange' ? t.color : 'blue';
  const p = L.tile(tone, 0.16, L.page);
  const c = L.box(w, p, { pad: [0, SIDE, 0, SIDE], h: t.height, v: false, edge: true });
  if (t.canDone) tick(ui, env, L, c, t, t.height, 20, p, tone);
  else {
    const s = ui.row(c, { w: LEAD_W, h: t.height });
    ui.icon(s, t.icon, 18, p.tone(tone, 3));
    ui.fill(s);
  }
  const b = ui.col(c, { gap: 3 });
  ui.tap(b, { url: t.url || env.link(t.tab) }, t.title);
  const a = ui.row(b, { h: 22 });
  ui.text(a, fitTitle(t, 190, 16.5, env.ctx.courses), 16.5, p.text, { weight: 'semibold', scale: 0.6 });
  ui.space(a, 6);
  ui.fill(a);
  const q = L.tile(tone, 0.34, L.page);
  const pill = ui.row(a, { pad: [2, 8, 2, 8], r: 9, bg: q.bg });
  ui.text(pill, t.pill, 14, q.tone(tone), { weight: 'semibold', design: 'Rounded' });
  const z = ui.row(b, { h: 17 });
  ui.text(z, t.place ? `${t.place}${t.note && t.kind !== 'opening' ? `（${t.note}）` : ''}` : t.when || t.note || '', 12.5, p.sec, { scale: 0.7 });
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
  const c = L.box(w, p, { v: false, pad: [0, SIDE + 2, 0, SIDE + 2], h: t.height });
  ui.tap(c, { url: env.link('agenda') }, '開學倒數');
  ui.text(c, String(t.days), 38, p.text, { weight: 'bold', design: 'Rounded' });
  ui.space(c, 7);
  const a = ui.col(c, { gap: 1 });
  ui.text(a, `天後${t.name.replace('明天', '')}`, 14.5, p.text, { weight: 'semibold' });
  ui.text(a, t.when, 12, p.sec);
  ui.fill(c);
  const b = ui.col(c, { gap: 6, w: 112 });
  const l = ui.row(b);
  ui.fill(l);
  ui.text(l, t.label, 12, p.sec, { weight: 'medium' });
  ui.meter(b, Math.max(0.05, t.progress), { w: 112, h: 6, color: p.tone(L.accent, 3), track: p.well });
}

function drawClasses(ui, env, L, parent, list, h) {
  const p = L.card;
  const line = ui.row(parent, { h });
  ui.tap(line, { url: env.link('class') }, '課表');
  const s = ui.row(line, { w: LEAD_W, h });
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
  if (i.canDone) tick(ui, env, L, line, i, h, 17, p, i.overdue ? 'red' : null);
  else {
    const s = ui.row(line, { w: LEAD_W, h });
    ui.space(s, 1);
    ui.icon(s, i.icon, 14, t.tone ? p.tone(t.tone, 3) : p.sec);
    ui.fill(s);
  }
  const b = ui.row(line, { h });
  ui.tap(b, { url: i.url || env.link(i.tab || 'agenda') }, i.title);
  if (t.time) {
    const k = ui.row(b, { w: TIME_W, h });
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
  else if (t.right) L.say(b, t.right, 12, p, i.overdue ? 'red' : t.tone === 'orange' || t.tone === 'red' ? t.tone : null, { color: p.sec, scale: 0.8 });
}

function drawGroup(ui, env, L, w, g, h, o) {
  const p = L.card;
  const n = g.rows.length + (g.classes.length ? 1 : 0);
  const c = L.box(w, p, { pad: [PAD, SIDE, PAD, SIDE] });
  const r = ui.row(c, { align: 'top' });
  const side = ui.col(r, { w: LABEL_W, h: n * h });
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

function render(ui, env, L, w) {
  const { ctx } = env;
  const f = ctx.focus;
  const m = agendaModel(ctx);
  const tag = ctx.todayInfo.exam ? ctx.todayInfo.exam.label : ctx.todayInfo.winterBreak ? '寒假' : ctx.todayInfo.holiday ? '放假' : '';
  const last = m.groups[m.groups.length - 1];
  const tall = !!last && last.rows.length + (last.classes.length ? 1 : 0) > 2;
  header(ui, env, L, w, { icon: 'calendar', title: '行程', sub: [f.date, tag, m.hidden && !tall ? `還有 ${m.hidden} 項` : ''].filter(Boolean).join('・') });
  ui.space(w, SIZE.gap);
  if (m.top) {
    (m.top.term ? drawTerm : drawTop)(ui, env, L, w, m.top);
    ui.space(w, SIZE.gap);
  }
  if (!m.groups.length) message(ui, L, w, { icon: 'sun.max.fill', title: '這兩天沒有安排', text: '行事曆和提醒事項裡的事會排在這裡', url: env.link('agenda') });
  m.groups.forEach((g, n) => {
    if (n) ui.space(w, SIZE.gap);
    drawGroup(ui, env, L, w, g, m.rowH, { last: g === last, hidden: g === last && tall ? m.hidden : 0 });
  });
  ui.space(w, SIZE.gap);
}

module.exports = { render, agendaModel, heroItem, rowText, classLine, drawRow };
