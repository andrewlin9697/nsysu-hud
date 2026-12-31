'use strict';
// 極光: a full-bleed northern sky (art/aurora-N.jpg, made by scripts/art/aurora.py) behind a huge,
// ultra-light clock. Every appearance brings another sky: other colours, other curtains, other land.
// All text is native; the pictures are dark where it sits, and a gradient stands in without them.

const { estimate, clip } = require('../draw');
const { brief, itemName, dayOf, whenLeft, CJK_RE } = require('./shorten');

// accent: the timer and small marks; glow: the light around the number; sky: the stand-in for the
// picture, top to bottom; page: background of the opened pages.
const SKIES = [
  {
    art: 'aurora-1.jpg', accent: '#7CFFD0', glow: '#5CFFC8',
    sky: [[0, '#080A20'], [0.2, '#0E2040'], [0.38, '#0F6468'], [0.53, '#22B98A'], [0.575, '#0B3038'], [0.7, '#051418'], [1, '#02070B']],
    page: ['#0A1230', '#0D3B4A', '#06161C'],
  },
  {
    art: 'aurora-2.jpg', accent: '#FFB3E0', glow: '#FF8AD8',
    sky: [[0, '#0D0826'], [0.2, '#34145E'], [0.38, '#8A35B0'], [0.52, '#D85AB4'], [0.575, '#2E1840'], [0.7, '#120920'], [1, '#05030B']],
    page: ['#1A0F3C', '#4A2064', '#120A22'],
  },
  {
    art: 'aurora-3.jpg', accent: '#9BE6FF', glow: '#6CCBFF',
    sky: [[0, '#050A1C'], [0.2, '#0B2456'], [0.36, '#1E66C4'], [0.46, '#58BFEA'], [0.51, '#123C5E'], [0.62, '#21485C'], [1, '#06121B']],
    page: ['#081433', '#14486E', '#081822'],
  },
  {
    art: 'aurora-4.jpg', accent: '#FFD07A', glow: '#C8FF9A',
    sky: [[0, '#171008'], [0.2, '#4A3A16'], [0.36, '#3F8A44'], [0.48, '#2FB872'], [0.54, '#12302A'], [0.62, '#0A1C18'], [1, '#040C0C']],
    page: ['#1C170C', '#1E4A34', '#07140F'],
  },
  {
    art: 'aurora-5.jpg', accent: '#9CFFB4', glow: '#FF7A72',
    sky: [[0, '#1C0612'], [0.2, '#7A1626'], [0.38, '#C8433F'], [0.48, '#45B56A'], [0.54, '#14302C'], [0.62, '#0A1416'], [1, '#05090B']],
    page: ['#2C0A18', '#4E1C28', '#0A1614'],
  },
];
const SIDE = 20; // text margin; the buttons sit a little further out, following the widget's corner
const BEARING = 6; // empty space left of a digit this big, taken off so it lines up with the text
const ROOM = 312; // points for one line of facts on the user's phone

const skyOf = (env) => SKIES[(env.day || 0) % SKIES.length];
const barLook = (s) => ({ bg: ['#FFFFFF', 0.12], fg: ['#FFFFFF', 0.9], onBg: s.accent, onFg: '#06121A' });

function skin(ui, env) {
  const s = skyOf(env);
  const { c } = ui;
  return {
    gradient: ui.gradient([[0, c(s.page[0])], [0.5, c(s.page[1])], [1, c(s.page[2])]]),
    card: c('#FFFFFF', 0.09), text: c('#FFFFFF'), sec: c('#FFFFFF', 0.72), ter: c('#FFFFFF', 0.5), accent: c(s.accent), bar: barLook(s),
  };
}

// ---------------------------------------------------------------- facts

// "今天 14:00" / "明天" / "5 天後" / "約 5 天後"
function whenOf(i) {
  if (i.overdue) return '已過期';
  if (i.until || i.from) return i.until || i.from;
  if (i.days >= 2) return `${i.tentative ? '約 ' : ''}${i.days} 天後`;
  return `${i.tentative ? '可能' : ''}${dayOf(i)}${i.time ? ` ${i.time}` : ''}`;
}

const wxColor = (icon) => (/rain|drizzle|bolt|snow/.test(icon) ? '#9FD8FF' : /sun|moon/.test(icon) ? '#FFE08A' : '#E3EAF2');

// Weather, then what comes next: as many as fit in one line without squeezing their names.
function factsOf(f, courses) {
  const wx = f.weather && { icon: f.weather.icon, text: f.weather.range, mark: f.weather.need ? '帶傘' : '', tab: 'weather', label: '天氣' };
  const note = f.notice && f.noticeCount ? { icon: 'megaphone.fill', text: brief(f.notice.short, 4.6, courses), url: f.notice.url, tab: 'agenda', label: '公告' } : null;
  const one = (i, max) => ({ text: itemName(i, max, courses), max, when: whenOf(i), hot: i.color === 'red' ? 'red' : i.color === 'orange' && i.days <= 1 ? 'orange' : '', url: i.url, tab: i.tab, label: i.title });
  const width = (x) => estimate(x.text, 12.5, 'medium') + (x.icon ? 18 : 0) + (x.mark ? 5 + estimate(x.mark, 12.5, 'semibold') : 0) + (x.when ? 5 + estimate(x.when, 12.5, 'semibold') : 0);
  const total = (list) => list.reduce((a, x) => a + width(x), 0) + (list.length - 1) * 15;
  const items = f.items;
  for (const [n, max] of [[3, 5.2], [2, 7], [2, 5.2], [2, 4.2], [1, 12]]) {
    const picked = items.slice(0, n).map((i) => one(i, max));
    if (picked.length < Math.min(n, items.length)) continue;
    const list = [wx, ...picked].filter(Boolean);
    if (!picked.every((x) => estimate(x.text, 1, 'medium') <= x.max + 0.3) || total(list) > ROOM) continue;
    if (note && items.length < 3 && total([...list, note]) <= ROOM) list.push(note);
    return list;
  }
  const first = items.slice(0, 1).map((i) => { const x = one(i, 9); return { ...x, text: clip(x.text, 130, 12.5, 'medium') }; });
  return [wx, ...first, !items.length && note].filter(Boolean);
}

// ---------------------------------------------------------------- picture

// Size of the big number: a time like "09:10" fills the line; "明天" is as tall as the digits.
function bigSize(h) {
  const room = ROOM - (h.unit ? 40 : 0);
  return Math.min(CJK_RE.test(h.big) ? 88 : 112, Math.floor(room / Math.max(0.1, estimate(h.big, 1, 'light'))));
}

// Has a real start and end, so "how far along" means something.
const underWay = (h) => h.kind === 'now' || h.kind === 'term' || h.progressLabel === '考試時間' || h.progressLabel === '下課空檔';

function render(ui, f, env) {
  const { c } = ui;
  const s = skyOf(env);
  const h = f.hero;
  const courses = env.ctx.courses && env.ctx.courses.courses;
  const white = c('#FFFFFF');
  const soft = { color: c('#000000', 0.55), radius: 3, y: 0.5 }; // keeps small text clear of bright rays
  const w = new ui.sc.ListWidget();
  w.setPadding(0, 0, 0, 0);
  const img = env.art[s.art];
  if (img) w.backgroundImage = img;
  else w.backgroundGradient = ui.gradient(s.sky.map(([at, hex]) => [at, c(hex)]));

  // Top line: what the number is about; date and temperature on the right.
  const top = ui.row(w, { pad: [17, SIDE, 0, SIDE], gap: 6 });
  ui.icon(top, h.icon, 15, white);
  ui.text(top, h.label, 13, white, { weight: 'semibold', shadow: soft });
  ui.fill(top);
  ui.text(top, f.date, 13, c('#FFFFFF', 0.88), { weight: 'medium', shadow: soft });
  if (f.temp) {
    const t = ui.row(top, { gap: 3 });
    if (f.tempIcon) ui.icon(t, f.tempIcon, 13, c('#FFFFFF', 0.88));
    ui.text(t, f.temp, 13, c('#FFFFFF', 0.88), { weight: 'medium', shadow: soft });
    ui.tap(t, { url: env.link('weather') }, '天氣');
  }

  // The number high in the sky, the name over the dark land; the whole area opens the hero.
  const mid = ui.col(w, { bg: c('#000000', 0.01) });
  ui.tap(mid, { url: h.url || env.link(h.tab) }, h.title);
  const num = ui.row(mid, { align: 'bottom', gap: 6, pad: [CJK_RE.test(h.big) ? 14 : 0, SIDE - BEARING, 0, SIDE] });
  const glow = { color: c(s.glow, 0.75), radius: 11 };
  ui.text(num, h.big, bigSize(h), white, { weight: 'thin', scale: 0.6, shadow: glow }); // SF's thin is the mock-up's extra-light
  if (h.unit) {
    const u = ui.col(num, { pad: [0, 0, 21, 0] });
    ui.text(u, h.unit, 28, white, { weight: 'light', shadow: glow });
  }
  ui.fill(num);
  ui.fill(mid);
  const names = ui.row(mid, { align: 'bottom', gap: 10, pad: [0, SIDE, 0, SIDE] });
  const clockW = h.target ? Math.ceil(ui.timerWidth(h.target, env.now, 19) * 0.9) : 0;
  const title = brief(h.title, 9.4, courses, 'bold');
  // A title that would have to shrink a lot gets two smaller lines instead.
  const tight = estimate(title, 23, 'bold') * 0.7 > ROOM - clockW - 10;
  ui.text(names, title, tight ? 18 : 23, white, { weight: 'bold', lines: tight ? 2 : 1, scale: tight ? 0.8 : 0.62, shadow: soft });
  ui.fill(names);
  if (h.target) ui.timer(names, h.target, env.now, 19, c(s.accent), { weight: 'light', design: 'Rounded', w: clockW, h: 25 });
  ui.space(mid, 3);
  const where = ui.row(mid, { gap: 10, pad: [0, SIDE, 0, SIDE] });
  const place = h.place ? `${h.place}${h.placeNote ? `（${h.placeNote}）` : ''}` : h.when;
  const right = h.target ? h.verb : h.place ? whenLeft(h) : h.kind === 'term' && h.progress > 0.01 ? h.progressLabel : '';
  if (place) ui.text(where, clip(place, (ROOM - (right ? estimate(right, 12) + 12 : 0)) / 0.8, 13), 13, c('#FFFFFF', 0.78), { scale: 0.7 });
  ui.fill(where);
  if (right) ui.text(where, right, 12, c('#FFFFFF', 0.66));

  // Hairline, then a few facts. While something is under way (a class, a break, the holidays) the
  // line fills up like a comet's trail: a gradient, so it needs no measuring.
  const low = ui.col(w, { pad: [11, SIDE, 0, SIDE] });
  const p = underWay(h) ? Math.min(1, Math.max(0, h.progress)) : 0;
  const rest = c('#FFFFFF', 0.2);
  const rule = p > 0.02
    ? ui.row(low, { h: 2, r: 1, gradient: ui.gradient([[0, c(s.accent, 0.12)], [p, c(s.accent)], [Math.min(1, p + 0.001), rest], [1, rest]], 'h') })
    : ui.row(low, { h: 1, bg: rest });
  ui.fill(rule);
  ui.space(low, p > 0.02 ? 9 : 10);
  const facts = ui.row(low, { h: 17 });
  const list = factsOf(f, courses);
  const HOT = { red: c('#FF9A94'), orange: c('#FFC98A'), '': white };
  if (!list.length) ui.text(facts, '接下來沒有別的安排', 12.5, c('#FFFFFF', 0.7));
  list.forEach((x, k) => {
    if (k) ui.fill(facts);
    const q = ui.row(facts, { gap: 5 });
    if (x.icon) ui.icon(q, x.icon, 13, c(x.tab === 'weather' ? wxColor(x.icon) : s.accent));
    ui.text(q, x.text, 12.5, c('#FFFFFF', 0.86), { weight: 'medium', scale: 0.8 });
    if (x.mark) ui.text(q, x.mark, 12.5, c('#9FD8FF'), { weight: 'semibold', scale: 0.8 });
    if (x.when) ui.text(q, x.when, 12.5, HOT[x.hot], { weight: 'semibold', scale: 0.8 });
    ui.tap(q, { url: x.url || env.link(x.tab) }, x.label);
  });
  if (list.length < 2) ui.fill(facts);

  const foot = ui.col(w, { pad: [11, 12, 12, 12] });
  env.bar(foot, barLook(s));
  return w;
}

module.exports = { art: (f, env) => [skyOf(env).art], skin, render, factsOf, SKIES };
