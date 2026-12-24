'use strict';
// 工具: the study timer, what to eat, and the score of 打王. What to say: tools-model.js.

const { createCanvas, ringImage } = require('../draw');
const { picture } = require('../styles/rpg-loot');
const { toolsModel } = require('./tools-model');
const { image, hex } = require('./charts');
const { rgba, contrast, readable } = require('./look');
const { SIZE, header } = require('./parts');

// Heights in points; the score takes what is left.
const TOP_H = 122;
const PAD = 10;
const SIDE = 11;
const FOOD_W = 114;
const RING = 92; // beside it, 51 pt are left on the narrowest iPhone
const WEEK = { w: 76, h: 81, bar: 7, letter: 8.5 };
const TREASURE = 7 / 3; // points per art pixel: 7 screen pixels
const FLAME = 2;
const STEPS = 10;

const TINT = (L) => (L.card.light ? 0.16 : 0.26);

// The accent, or the text's colour where the accent would vanish in the card (cream on cream).
const accentOf = (L) => (contrast(rgba(L.accent), L.card.rgb) >= 1.7 ? L.accent : L.hexOf(rgba(L.card.text)));

// A button in the accent colour, or in a tint of it. At night nothing is filled.
function button(ui, env, L, parent, label, id, o) {
  const q = L.tile(accentOf(L), o.strong && !L.dimmed ? 1 : TINT(L));
  const other = q.light ? '#FFFFFF' : '#111111';
  const on = (c) => contrast(rgba(c), q.rgb);
  const fg = on(q.text) >= 4.4 || on(other) <= on(q.text) ? q.text : ui.c(other);
  const b = ui.row(parent, { h: o.h, r: Math.min(L.r, o.h / 2), bg: q.bg, pad: [0, 5, 0, 5] });
  ui.fill(b);
  if (o.icon) { ui.icon(b, o.icon, 10, fg); ui.space(b, 4); }
  ui.text(b, label, o.size, fg, { weight: 'semibold', scale: 0.7 });
  ui.fill(b);
  return ui.tap(b, id.id ? id : { url: id.url }, o.say || label, env.link('tools'));
}

// The last seven days, today on the right.
function weekImage(ui, L, p, bars) {
  const cv = createCanvas(ui, WEEK.w, WEEK.h, { scale: 3 });
  const color = p.tone(accentOf(L), 3);
  const step = WEEK.w / bars.length;
  const floor = WEEK.h - 15;
  bars.forEach((b, i) => {
    const x = step * (i + 0.5);
    cv.round(x - WEEK.bar / 2, 0, WEEK.bar, floor, WEEK.bar / 2, p.well);
    if (b.value) cv.round(x - WEEK.bar / 2, floor * (1 - b.value), WEEK.bar, floor * b.value, WEEK.bar / 2, b.today ? color : ui.c(hex(color), 0.62));
    cv.text(b.day, x, WEEK.h - 11.5, { size: WEEK.letter, color: b.today ? p.text : p.sec, weight: b.today ? 'bold' : 'medium', align: 'center', w: step + 4 });
  });
  return cv.done();
}

function drawStudy(ui, env, L, parent, s) {
  const p = L.card;
  const c = L.box(parent, p, { pad: [PAD, SIDE, PAD, SIDE], h: TOP_H });
  const color = p.tone(accentOf(L), 3);
  if (s.running) {
    const r = ui.row(c, { h: TOP_H - 2 * PAD });
    const size = s.endsAt - env.now >= 3600000 ? 16 : 22;
    ui.ring(r, s.progress, { size: RING, thickness: 8, color, track: p.well, image: (v) => ringImage(ui, v, RING, { thickness: 8, color, track: p.well }) }, (inner) => {
      ui.centered(inner, (q) => {
        ui.space(q, 3); // the box is a little wider than the digits
        const box = ui.row(q, { w: ui.timerWidth(s.endsAt, env.now, size, 'Rounded'), h: Math.ceil(size * 1.24) });
        const d = box.addDate(s.endsAt);
        d.applyTimerStyle();
        d.centerAlignText();
        ui.style(d, size, p.text, { design: 'Rounded', weight: 'semibold', scale: 0.5 });
      });
    });
    ui.space(r, 10);
    const b = ui.col(r, { h: RING });
    ui.fill(b);
    const words = ui.col(b, { gap: 2 });
    ui.text(words, '讀書中', 15, p.text, { weight: 'semibold', scale: 0.8 });
    ui.text(words, s.until, 12.5, p.sec, { weight: 'medium', design: 'Rounded', scale: 0.8 });
    ui.tap(words, { url: env.link('tools') }, '讀書計時');
    ui.space(b, 9);
    button(ui, env, L, b, '結束', { id: 'study:stop' }, { h: 32, size: 13.5, say: '結束讀書計時' });
    ui.fill(b);
    return;
  }
  const a = ui.row(c, { h: 14 });
  ui.text(a, '讀書計時', 12, p.sec, { weight: 'medium' });
  ui.fill(a);
  if (s.week) ui.text(a, s.week, 10.5, p.sec, { design: 'Rounded', scale: 0.7 });
  ui.space(c, 7);
  const r = ui.row(c, { h: WEEK.h });
  const b = ui.col(r, { gap: 7 });
  s.starts.forEach((x, i) => button(ui, env, L, b, x.label, { id: x.id }, { h: (WEEK.h - 7) / 2, size: 14.5, icon: 'play.fill', strong: !i, say: `讀書 ${x.label}` }));
  ui.space(r, 11);
  const w = ui.row(r, { w: WEEK.w, h: WEEK.h });
  image(ui, w, weekImage(ui, L, p, s.bars), WEEK.w, WEEK.h);
  ui.tap(w, { url: env.link('tools') }, '讀書時間');
}

// A rice bowl with chopsticks and steam, for as long as nothing is picked.
function bowl(ui, parent, color, size) {
  const cv = createCanvas(ui, 40, 36, { scale: 3 });
  cv.line([['M', 23, 13], ['L', 35, 1.5]], color, 2);
  cv.line([['M', 28, 13.5], ['L', 38.5, 5]], color, 2);
  for (const x of [9, 16]) cv.line([['M', x, 11.5], ['C', x - 3.5, 8.5, x + 3.5, 6, x, 2.5]], color, 1.8);
  cv.fill([['M', 2, 15], ['L', 38, 15], ['C', 37, 24, 33, 29, 27, 31], ['L', 13, 31], ['C', 7, 29, 3, 24, 2, 15], ['Z']], color);
  cv.round(13, 32, 14, 3, 1.5, color);
  return image(ui, parent, cv.done(), size, size * 0.9);
}

function drawFood(ui, env, L, parent, f) {
  const p = L.card;
  const c = L.box(parent, p, { pad: [PAD, SIDE, PAD, SIDE], w: FOOD_W, h: TOP_H });
  const t = ui.col(c, { h: TOP_H - 2 * PAD - 38 });
  ui.tap(t, { url: env.link('tools') }, '吃什麼');
  const a = ui.row(t, { h: 14 });
  ui.text(a, f.title, 12, p.sec, { weight: 'medium', scale: 0.8 });
  ui.fill(a);
  if (f.hint) ui.text(a, f.hint, 10, p.sec, { scale: 0.7 });
  ui.fill(t);
  if (f.pick) ui.text(t, f.pick, f.size, p.text, { weight: 'bold', lines: f.lines, scale: 0.7 });
  else ui.centered(t, (r) => bowl(ui, r, p.tone(accentOf(L), 3), 36));
  ui.fill(t);
  ui.space(c, 7);
  if (f.none) button(ui, env, L, c, '加幾家店', { url: env.link('tools') }, { h: 31, size: 13.5 });
  else button(ui, env, L, c, f.button, { id: 'food:next' }, { h: 31, size: 13.5, strong: !f.pick, say: `${f.title}：${f.button}` });
}

// The accent as small text in a slot, which is a little darker or lighter than the card around it.
function inSlot(ui, L, p) {
  const f = readable(rgba(accentOf(L)), p.wellRgb, 4.5, p.light ? [0, 0, 0] : [255, 255, 255]);
  return L.dimmed || f.moved > 0.4 ? p.tone(accentOf(L)) : ui.c(L.hexOf(f.rgb));
}

function drawSlot(ui, L, parent, x, p, soft) {
  const chest = x.kind === 'chest';
  const c = ui.col(parent, { r: Math.min(L.r, 10), bg: p.well, ...(chest ? { border: p.tone(accentOf(L), 3), bw: 1.5 } : {}) });
  ui.fill(c);
  ui.centered(c, (r) => { const img = picture(ui, r, x.item, TREASURE, x.kind === 'empty' ? soft : null); if (L.dimmed) img.imageOpacity = 0.5; });
  if (x.kind !== 'empty') {
    ui.space(c, 4);
    ui.centered(c, (r) => ui.text(r, chest ? x.when : x.name, 11, chest ? inSlot(ui, L, p) : p.text, { weight: 'semibold', scale: 0.7 }));
    ui.centered(c, (r) => ui.text(r, x.exam || ' ', 10, p.sec, { scale: 0.7 }));
  }
  ui.fill(c);
}

function drawScore(ui, env, L, w, m) {
  const p = L.card;
  const c = L.box(w, p, { pad: [PAD, SIDE, PAD, SIDE] });
  ui.tap(c, { url: env.link('tools') }, '打王記分');
  const veil = (alpha) => ui.c(p.light ? '#000000' : '#FFFFFF', alpha); // see-through, for cards on a gradient
  const color = p.tone(accentOf(L), 3);
  const a = ui.row(c, { h: 20 });
  ui.text(a, m.level, 17, p.tone(accentOf(L)), { weight: 'bold', design: 'Rounded' });
  ui.space(a, 8);
  // Ten steps; the one in progress is filled up to where it is.
  for (let i = 0; i < STEPS; i++) {
    if (i) ui.space(a, 2.5);
    const v = Math.min(1, Math.max(0, m.value * STEPS - i));
    const s = ui.row(a, { h: 8, r: 2.5, ...(v > 0 && v < 1 ? { gradient: ui.gradient([[0, color], [v, color], [v, p.well], [1, p.well]], 'h') } : { bg: v ? color : p.well }) });
    ui.fill(s);
  }
  ui.space(a, 8);
  ui.text(a, m.xp, 11.5, p.sec, { weight: 'medium', design: 'Rounded' });
  ui.space(a, 11);
  const f = picture(ui, a, 'flame', FLAME, m.alive ? null : veil(0.32));
  if (L.dimmed) f.imageOpacity = 0.45;
  ui.space(a, 4);
  ui.text(a, m.days, 12, m.alive ? p.text : p.sec, { weight: 'semibold' });
  ui.space(c, 9);
  const r = ui.row(c, { gap: 6 });
  for (const x of m.shelf) drawSlot(ui, L, r, x, p, veil(0.14));
}

function render(ui, env, L, w) {
  const m = toolsModel(env.ctx, { foodRoom: FOOD_W - 2 * SIDE - 2 });
  const top = header(ui, env, L, w, { icon: 'timer', title: '工具', sub: m.today });
  ui.space(top, 9);
  const add = ui.row(top, { h: SIZE.header, r: SIZE.header / 2, gap: 3, bg: L.card.bg, pad: [0, 9, 0, 8] });
  ui.icon(add, 'plus', 10, L.card.tone(L.accent, 3));
  ui.text(add, '新增', 12, L.card.text, { weight: 'semibold' });
  ui.tap(add, { url: env.link('add') }, '新增');
  ui.space(w, SIZE.gap);
  const r = ui.row(w, { gap: SIZE.gap });
  drawStudy(ui, env, L, r, m.study);
  drawFood(ui, env, L, r, m.food);
  ui.space(w, SIZE.gap);
  drawScore(ui, env, L, w, m.score);
  ui.space(w, SIZE.gap);
}

module.exports = { render };
