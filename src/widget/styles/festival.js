'use strict';
// 節日限定: a picture for one special day (聖誕節, 跨年, 大年初一, 開學) that is gone again the next morning.
// The pictures are made ahead of time (scripts/art/festival.py). The day's real information stays on them:
// date and weather at the top, and what matters most in a panel above the buttons.

const T = require('../../lib/time');
const { estimate } = require('../draw');
const { brief } = require('./shorten');

const SOON = 3 * 3600000;
const INNER = 329 - 32 - 24; // room inside the panel on the narrowest iPhone
const ANIMALS = '鼠牛虎兔龍蛇馬羊猴雞狗豬';

// back: colours while the picture isn't on the phone yet. line: the panel; strong: the same for an exam, a
// class or anything within three hours. skin: the pages. words: part of the picture, except on 12/31.
const SCENES = {
  xmas: {
    file: 'fest-xmas-1.jpg', words: '聖誕快樂', back: [[0, '#0B1430'], [0.5, '#17301F'], [0.52, '#33190D'], [1, '#0C0604']], ink: '#FFFFFF', shade: '#05070F', warn: '#FFD27A', title: '#FFE3A6',
    line: { bg: ['#0B1710', 0.72], fg: '#FFF8E7', sec: ['#FFF8E7', 0.78], accent: '#FFD27A', edge: ['#FFD27A', 0.32] }, strong: { bg: '#FBE8BC', fg: '#12301F', sec: ['#12301F', 0.86], accent: '#A8121A' },
    bar: { bg: ['#0F2A1C', 0.88], fg: '#FFE7B8', onBg: '#FFD27A', onFg: '#0C2417' }, skin: { top: '#103222', bottom: '#06130D', text: '#FFF8E7', accent: '#FFD27A' },
  },
  fire: {
    file: 'fest-fire-1.jpg', words: '跨年倒數', back: [[0, '#0B0B22'], [0.55, '#2A1640'], [0.68, '#141030'], [1, '#07060F']], ink: '#FFFFFF', shade: '#000000', warn: '#FFD27A', title: '#FFFFFF',
    line: { bg: ['#120B26', 0.78], fg: '#FFF4DF', sec: ['#FFF4DF', 0.78], accent: '#FFC95C', edge: ['#FFCD82', 0.36] }, strong: { bg: '#FFDFA0', fg: '#1B1033', sec: ['#1B1033', 0.86], accent: '#9A1246' },
    bar: { bg: ['#1C1236', 0.86], fg: '#FFE9C6', onBg: '#FFC95C', onFg: '#1B1033' }, skin: { top: '#1A1440', bottom: '#07060F', text: '#FFF6E6', accent: '#FFC24D' },
  },
  spring: {
    file: 'fest-spring-1.jpg', words: '大年初一', back: [[0, '#B1151A'], [0.6, '#8E0D12'], [1, '#5A0608']], ink: '#FFF1CF', shade: '#5A0305', warn: '#FFE08A', title: '#FFE9B8',
    line: { bg: ['#7A0A0D', 0.92], fg: '#FFF1D6', sec: ['#FFF1D6', 0.84], accent: '#FFD884', edge: ['#F3BE5E', 0.50] }, strong: { bg: '#FFE9B4', fg: '#5E080A', sec: ['#5E080A', 0.88], accent: '#A8121A' },
    bar: { bg: ['#860C10', 0.95], fg: '#FFE6AE', onBg: '#FFD884', onFg: '#5E080A' }, skin: { top: '#7A0F12', bottom: '#360406', text: '#FFF4DE', accent: '#FFD884' },
  },
  school: {
    file: 'fest-school-1.jpg', words: '開學', back: [[0, '#8ACBFF'], [0.6, '#5DB0F8'], [1, '#459CF0']], ink: '#08285F', shade: null, warn: '#8A1E00', title: '#FFFFFF',
    line: { bg: ['#FFFFFF', 0.95], fg: '#123A7A', sec: ['#123A7A', 0.86], accent: '#B93A06' }, strong: { bg: '#10397F', fg: '#FFFFFF', sec: ['#FFFFFF', 0.88], accent: '#FFD83A' },
    bar: { bg: '#FFFFFF', fg: '#14479A', onBg: '#FFD83A', onFg: '#10397F', edge: null }, skin: { top: '#17499C', bottom: '#0A2456', text: '#FFFFFF', accent: '#FFD83A' },
  },
};

// The next 1 January, 00:00 in Taipei. On New Year's Day itself it is today: `here`.
function newYear(now) {
  const p = T.parts(now);
  const here = p.m === 1 && p.d === 1;
  const year = here ? p.y : p.y + 1;
  return { year, at: T.at(`${year}-01-01`), here };
}
// 2027 → 羊. Only right from 大年初一 on, which is when it is used.
const animalOf = (year) => ANIMALS[(((year - 4) % 12) + 12) % 12];

const isStrong = (h, now) => ['exam', 'now', 'class'].includes(h.kind) || (!!h.target && h.target > now && h.target - now < SOON);

// The goat only looks over the words in its own year; in the others a golden 春 hangs there.
const fileOf = (name, ctx) => (name === 'spring' && animalOf(T.parts(ctx.now).y) !== '羊' ? 'fest-spring-any-1.jpg' : SCENES[name].file);

function firstClass(ctx) {
  const b = ((ctx.status && ctx.status.blocks) || [])[0];
  return b && b.startAt ? `第一堂 ${T.hm(b.startAt)}${b.course && b.course.short ? ` ${b.course.short}` : ''}` : '';
}

// ---------------------------------------------------------------- parts

// "09:10", "明天 09:10", "53 天", "12:00 下課"
function whenText(h) {
  if (h.rest) return `${h.label} ${h.big} ${h.unit}`;
  if (h.kind === 'now') return `${h.big} 下課`;
  if (/\D/.test(h.big) && h.when && h.when.includes(h.big) && h.when.length <= 9) return h.when;
  return `${/:/.test(h.big) && h.day && h.day !== '今天' ? `${h.day} ` : ''}${h.big}${h.unit ? ` ${h.unit}` : ''}`;
}

function heroPanel(ui, w, f, env, s) {
  const c = (v) => ui.c(...[].concat(v));
  const h = f.hero;
  const strong = isStrong(h, env.now);
  const look = strong ? s.strong : s.line;
  const courses = (env.ctx.courses && env.ctx.courses.courses) || [];
  const right = whenText(h);
  const edge = look.edge ? { border: c(look.edge), bw: 1 } : {};
  const clock = h.target ? ui.timerWidth(h.target, env.now, 13) + 3 + estimate(h.verb, 12, 'medium') : 0;
  const sub = !h.target && !h.rest && h.when && !right.includes(h.when) && !h.when.includes(right) ? h.when : '';
  const free = INNER - 20 - estimate(right, 14, 'bold') - 8;
  const one = free - (clock || (sub ? estimate(sub, 12, 'medium') : 0)) - 8;
  const open = (box) => ui.tap(box, { url: h.url || env.link(h.tab) }, h.title);
  const count = (row) => {
    const q = ui.row(row, { gap: 3 });
    ui.timer(q, h.target, env.now, 13, c(look.fg), { weight: 'semibold' });
    ui.text(q, h.verb, 12, c(look.sec), { weight: 'medium' });
  };
  const title = (row, size, room, weight) => {
    // The picture says which day it is already.
    const name = brief(h.rest && h.name.includes(s.words) ? '好好過年' : h.title, room / size, courses, weight);
    ui.text(estimate(name, size, weight) > room ? ui.row(row, { w: room }) : row, name, size, c(look.fg), { weight, scale: 0.6 });
  };
  if (!strong && one >= 72) {
    const row = open(ui.row(w, { h: 32, gap: 6, pad: [0, 12, 0, 12], r: 16, bg: c(look.bg), ...edge }));
    ui.icon(row, h.icon, 14, c(look.accent));
    title(row, 14, one, 'semibold');
    ui.fill(row);
    if (sub) ui.text(row, sub, 12, c(look.sec), { weight: 'medium' });
    ui.text(row, right, 14, c(look.accent), { weight: 'bold' });
    if (h.target) count(row);
    return;
  }
  const box = open(ui.col(w, { h: 46, gap: 2, pad: [6, 12, 6, 12], r: 15, bg: c(look.bg), ...edge }));
  const a = ui.row(box, { h: 19, gap: 6 });
  ui.icon(a, h.icon, 14, c(look.accent));
  title(a, 15, free, 'bold');
  ui.fill(a);
  ui.text(a, right, 15, c(look.accent), { weight: 'bold' });
  const b = ui.row(box, { h: 15, gap: 8 });
  const place = h.place ? `${h.place}${h.placeNote ? `（${h.placeNote}）` : ''}` : h.label;
  const room = INNER - clock - 8;
  ui.text(estimate(place, 12, 'medium') > room ? ui.row(b, { w: room }) : b, place, 12, c(look.sec), { weight: 'medium', scale: 0.7 });
  ui.fill(b);
  if (h.target) count(b);
  else if (sub) ui.text(b, sub, 12, c(look.sec), { weight: 'medium' });
}

function header(ui, w, f, env, s) {
  const { c } = ui;
  const o = { weight: 'semibold', shadow: s.shade ? { color: c(s.shade, 0.85), radius: 4, y: 1 } : null };
  const top = ui.row(w, { h: 18 });
  const date = ui.row(top);
  ui.tap(date, { url: env.link('agenda') }, '行程');
  ui.text(date, f.date, 14, c(s.ink), o);
  ui.fill(top);
  const wx = f.weather;
  if (!wx && !f.temp) return;
  const sky = ui.row(top, { gap: 4 });
  ui.tap(sky, { url: env.link('weather') }, '天氣');
  const symbol = wx ? wx.icon : f.tempIcon;
  if (symbol) ui.icon(sky, symbol, 14, c(s.ink));
  ui.text(sky, wx ? `${wx.day === '明天' ? '明天 ' : ''}${wx.range}` : f.temp, 13, c(s.ink), o);
  if (wx && wx.need) ui.text(sky, '要帶傘', 13, c(s.warn), o);
}

// ---------------------------------------------------------------- the four days

const line = (ui, w, str, size, color, o) => ui.centered(w, (r) => ui.text(r, str, size, color, { scale: 0.6, ...o }));
const halo = (ui, hex, radius, a, y = 2) => ({ color: ui.c(hex, a), radius, y });

// While the picture that shows them isn't on the phone yet.
function bigWords(ui, w, s, size, shadow) {
  line(ui, w, s.words, size, ui.c(s.title), { weight: 'heavy', design: 'Rounded', shadow });
  ui.fill(w);
}

// The coming year, written with sparklers: one small picture per digit, so it is right every year.
const digitFile = (d) => `fest-digit-${d}-1.png`;
const digitsOf = (year) => [...new Set(String(year))].map(digitFile);
function yearRow(ui, w, year, env, s) {
  const files = digitsOf(year);
  if (!files.every((f) => env.art[f])) return line(ui, w, String(year), 72, ui.c('#FFD27A'), { weight: 'heavy', design: 'Rounded', shadow: halo(ui, '#FFB040', 14, 0.8, 0) });
  return ui.centered(w, (r) => {
    for (const d of String(year)) {
      const im = r.addImage(env.art[digitFile(d)]);
      im.imageSize = new ui.sc.Size(56, 84);
      im.resizable = true;
    }
  });
}

const MIDDLE = {
  xmas(ui, w, f, env, s, picture) {
    if (!picture) bigWords(ui, w, s, 50, halo(ui, '#FFB040', 16, 0.55, 0));
  },
  fire(ui, w, f, env, s) {
    const next = newYear(env.now);
    yearRow(ui, w, next.year, env, s);
    ui.fill(w);
    if (next.here) {
      line(ui, w, '新年快樂', 38, ui.c(s.title), { weight: 'heavy', design: 'Rounded', shadow: halo(ui, '#FFB040', 14, 0.9, 0) });
      ui.space(w, 10);
      return;
    }
    line(ui, w, s.words, 14, ui.c(s.title), { weight: 'bold', shadow: halo(ui, s.shade, 6, 1, 1) });
    ui.centered(w, (r) => ui.timer(r, next.at, env.now, 40, ui.c(s.title), { weight: 'heavy', h: 46, shadow: halo(ui, '#FFB040', 12, 0.9, 0) }));
    ui.space(w, 6);
  },
  spring(ui, w, f, env, s, picture) {
    if (!picture) bigWords(ui, w, s, 50, halo(ui, s.shade, 6, 0.95));
    line(ui, w, `${animalOf(T.parts(env.now).y)}年快樂`, 15, ui.c(s.title), { weight: 'bold', shadow: halo(ui, s.shade, 5, 1, 1) });
    ui.space(w, isStrong(f.hero, env.now) ? 4 : 7);
  },
  school(ui, w, f, env, s, picture) {
    if (!picture) bigWords(ui, w, s, 72, halo(ui, '#0E3A86', 4, 0.9, 3));
    line(ui, w, firstClass(env.ctx) || '新學期第一天', 15, ui.c(s.ink), { weight: 'bold' });
    ui.space(w, 7);
  },
};

function render(ui, f, env, name) {
  const { c } = ui;
  const s = SCENES[name];
  const w = new ui.sc.ListWidget();
  const picture = env.art[fileOf(name, env.ctx)];
  w.backgroundColor = c(s.back[0][1]);
  if (picture) w.backgroundImage = picture;
  else w.backgroundGradient = ui.gradient(s.back.map(([at, hex]) => [at, c(hex)]));
  w.setPadding(13, 16, 12, 16); // top, left, bottom, right
  header(ui, w, f, env, s);
  ui.fill(w);
  MIDDLE[name](ui, w, f, env, s, !!picture);
  heroPanel(ui, w, f, env, s);
  ui.space(w, 9);
  env.bar(w, s.bar);
  return w;
}

function skin(ui, env, name) {
  const { c } = ui;
  const { skin: k, bar } = SCENES[name];
  return { bg: c(k.bottom), gradient: ui.gradient([[0, c(k.top)], [1, c(k.bottom)]]), card: c('#FFFFFF', 0.10), text: c(k.text), sec: c(k.text, 0.78), ter: c(k.text, 0.56), accent: c(k.accent), bar: name === 'school' ? { bg: ['#FFFFFF', 0.16], fg: '#FFFFFF', onBg: bar.onBg, onFg: bar.onFg } : bar };
}

const scene = (name) => ({
  art: (f, env) => [fileOf(name, env.ctx), ...(name === 'fire' ? digitsOf(newYear(env.ctx.now).year) : [])].filter(Boolean),
  skin: (ui, env) => skin(ui, env, name),
  render: (ui, f, env) => render(ui, f, env, name),
});

module.exports = { scene, SCENES, newYear, animalOf, isStrong, fileOf, digitsOf, whenText };
