'use strict';
// 資訊磚: the headline on a glowing tile, a ring for the time left, and four small tiles that each
// carry their own instrument (bento-tiles.js). Every appearance is made of another material; the
// headline keeps its colour, because that one means something: red = exam, blue = class.

const { createCanvas, estimate } = require('../draw');
const { mix, rgba, hexOf } = require('../pages/look');
const { brief, variantOf, CJK_RE } = require('./shorten');
const { tilesFor, artOf, ART } = require('./bento-tiles');

// bg: behind the tiles, card: a tile from top to bottom, edge: its hairline. Accents, by meaning:
// a = classes and dates, b = events, c = things to do, d = news and markets.
const MATERIALS = [
  { name: '石墨', bg: ['#1C1C1F', '#121214'], card: ['#38383E', '#28282C'], edge: '#FFFFFF', a: '#5AB0FF', b: '#C39BFF', c: '#5FE0A5', d: '#FFC65A' },
  { name: '午夜', bg: ['#0E1526', '#080C17'], card: ['#273454', '#19223A'], edge: '#A9C4FF', a: '#7CC4FF', b: '#FFA9C6', c: '#7FE7CB', d: '#FFC877' },
  { name: '松林', bg: ['#0D1814', '#070E0B'], card: ['#21382E', '#152620'], edge: '#A9F0CE', a: '#86E3AE', b: '#8FD8F2', c: '#FFD777', d: '#FFAB8C' },
  { name: '梅紫', bg: ['#1A0F1F', '#0F0912'], card: ['#3B2745', '#271A2E'], edge: '#EBC0FF', a: '#C6A4FF', b: '#FF9CCB', c: '#85E3DE', d: '#FFC97C' },
  { name: '赤陶', bg: ['#1C120C', '#110A06'], card: ['#3F2D21', '#2A1D15'], edge: '#FFD9B5', a: '#FFB982', b: '#F4DD94', c: '#A5DDB8', d: '#FF9C88' },
  { name: '黑曜', bg: ['#050506', '#000000'], card: ['#222226', '#121214'], edge: '#FFFFFF', a: '#4DA3FF', b: '#D07CFF', c: '#3ADB76', d: '#FFB02E' },
];

// The headline's tile by colour. glow: soft lights [x, y, radius, colour, strength]; ring: tail → head.
const MOODS = {
  red: { base: ['#561519', '#2C0A11'], ink: '#FFC2BC', ring: ['#A3182C', '#FF6B52'], glow: [[208, 4, 128, '#FF3B30', 0.05], [226, 118, 84, '#FF9330', 0.034], [30, 138, 84, '#C2185B', 0.036]] },
  orange: { base: ['#54310A', '#2B1804'], ink: '#FFDFAE', ring: ['#B25A00', '#FFC04D'], glow: [[208, 4, 128, '#FF9F0A', 0.045], [226, 118, 84, '#FF5E3A', 0.036], [30, 138, 84, '#D98A00', 0.03]] },
  blue: { base: ['#15346A', '#0A1B3C'], ink: '#B9DBFF', ring: ['#1746B5', '#54C1FF'], glow: [[208, 4, 128, '#2F7DFF', 0.052], [226, 118, 84, '#22C7E8', 0.034], [30, 138, 84, '#6A4DFF', 0.036]] },
  teal: { base: ['#0D4242', '#072325'], ink: '#B4F3E6', ring: ['#0C7C6E', '#5DF0C8'], glow: [[208, 4, 128, '#16C7A5', 0.046], [226, 118, 84, '#3E9BFF', 0.036], [30, 138, 84, '#1FA36B', 0.03]] },
  gray: { base: ['#3A404E', '#1F232C'], ink: '#DCE3EE', ring: ['#5A6478', '#C9D4E8'], glow: [[208, 4, 128, '#8EA0C0', 0.04], [226, 118, 84, '#B7A5D8', 0.026], [30, 138, 84, '#6E7D99', 0.03]] },
};
const moodOf = (h) => (h.kind === 'term' || h.kind === 'free' ? MOODS.teal : MOODS[h.color] || MOODS.blue);

const HERO = { w: 224, h: 122 };
const RING = { w: 100, size: 80, top: 9 };
const GAP = 8;
const R = 22; // the widget's corner minus the margin, so the curves run in parallel
const blend = (a, b, t) => hexOf(mix(rgba(a), rgba(b), t));

const barLook = (m) => ({ bg: [m.edge, 0.13], fg: ['#FFFFFF', 0.88], onBg: blend(m.a, '#FFFFFF', 0.2), onFg: '#101114' });

function skin(ui, env) {
  const m = MATERIALS[variantOf(env, MATERIALS.length)];
  const { c } = ui;
  return {
    gradient: ui.gradient([[0, c(m.bg[0])], [1, c(m.bg[1])]]), card: c(blend(m.card[0], m.card[1], 0.5)), text: c('#FFFFFF'), sec: c('#FFFFFF', 0.68), ter: c('#FFFFFF', 0.46),
    accent: c(m.a), border: c(m.edge, 0.12), bw: 0.7, r: 16, bar: barLook(m),
  };
}

// Light from above: a bright hairline along the top, then the colour falls off.
function lit(ui, [top, bottom]) {
  const { c } = ui;
  const shine = c(blend(top, '#FFFFFF', 0.2));
  return ui.gradient([[0, shine], [0.012, shine], [0.028, c(top)], [1, c(bottom)]]);
}
// The same, painted. Pictures behind text are opaque, so nothing depends on what shows through them.
function litCanvas(ui, w, h, [top, bottom], scale) {
  const cv = createCanvas(ui, w, h, { opaque: true, scale });
  const n = 40;
  for (let i = 0; i < n; i++) cv.rect(0, (h / n) * i, w, h / n + 1, ui.c(blend(top, bottom, i / (n - 1))));
  cv.rect(0, 0, w, 1.2, ui.c(blend(top, '#FFFFFF', 0.26)));
  return cv;
}
const at = (B, u, cjk) => Math.max(0, (B - u) * 0.712 - (cjk ? u * 0.16 : 0)); // top padding that puts text of size u on the baseline of size B in a centred row

// ---------------------------------------------------------------- the headline

function heroArt(ui, mood) {
  const { c } = ui;
  const cv = litCanvas(ui, HERO.w, HERO.h, mood.base);
  // Soft lights: many faint discs, packed like a bell curve so no edge shows.
  const n = 34;
  for (const [x, y, r, hex, a] of mood.glow) for (let i = 1; i <= n; i++) cv.circle(x, y, r * Math.sqrt(Math.log((n + 1) / i) / Math.log(n + 1)) * 1.25, c(hex, a * 0.55));
  for (let i = 0; i < 6; i++) cv.circleLine(HERO.w - 6, 6, 34 + i * 25, c('#FFFFFF', 0.085 - i * 0.012), 1);
  return cv.done();
}

const DOES = { 後開始: '開始', 後下課: '下課', 後上課: '上課', 後開放: '開放', 後結束: '結束' };

/** Words and sizes: title and place share a line when they fit, else the number gets smaller.
 *  Heights are counted with 1.4 × size for a line with Chinese in it, which is what iOS may use. */
function heroText(h, courses) {
  const room = HERO.w - 28;
  const place = h.place ? `${h.place}${h.placeNote ? `（${h.placeNote}）` : ''}` : h.target && h.kind !== 'now' ? '' : h.when;
  const unit = h.unit || (/^\d{1,2}:\d{2}$/.test(h.big) ? DOES[h.verb] || '' : '');
  const title = brief(h.title, 13.5, courses);
  const tw = estimate(title, 15, 'semibold');
  if (!place || tw + 8 + estimate(place, 12) <= room) return { title, place, unit, size: 52, rows: 1 };
  if (tw <= room / 0.85) return { title, place, unit, size: 40, rows: 2 };
  return { title: brief(h.title, 25, courses), place, unit, size: 37, rows: 3 };
}

function heroTile(ui, parent, h, env) {
  const { c } = ui;
  const mood = moodOf(h);
  const t = heroText(h, env.ctx.courses && env.ctx.courses.courses);
  const white = c('#FFFFFF');
  const soft = c('#FFFFFF', 0.78);
  const p = ui.col(parent, { r: R, h: HERO.h, pad: [11, 14, 8, 14], image: heroArt(ui, mood), border: c('#FFFFFF', 0.14), bw: 0.7 });
  ui.tap(p, { url: h.url || env.link(h.tab) }, h.title);
  const head = ui.row(p, { gap: 5, h: 17.5 });
  ui.icon(head, h.icon, 14, c(mood.ink));
  const day = ['接下來', '快截止了'].includes(h.label) && h.target ? `・${h.day}` : '';
  ui.text(head, `${h.label}${day}${t.rows === 3 && t.place ? `・${t.place}` : ''}`, 12.5, c(mood.ink), { weight: 'semibold', scale: 0.8 });
  ui.fill(head);
  ui.fill(p);
  const size = CJK_RE.test(h.big) ? t.size * 0.86 : t.size;
  const num = ui.row(p, { gap: 5 });
  ui.text(num, h.big, size, white, { weight: 'bold', design: 'Rounded', scale: 0.6, shadow: { color: c('#000000', 0.3), radius: 6, y: 2 } });
  if (t.unit) ui.text(ui.col(num, { pad: [at(size, 15, true), 0, 0, 0] }), t.unit, 15, soft, { weight: 'semibold' });
  ui.fill(num);
  const line = ui.row(p, { gap: 7 });
  ui.text(line, t.title, t.rows === 3 ? 13.5 : 15, white, { weight: 'semibold', scale: 0.72, lines: t.rows === 3 ? 2 : 1 });
  if (t.rows === 1 && t.place) ui.text(ui.col(line, { pad: [at(15, 12), 0, 0, 0] }), t.place, 12, soft, { scale: 0.8 });
  ui.fill(line);
  if (t.rows === 2) ui.text(p, t.place, 12, soft, { scale: 0.75 });
}

// ---------------------------------------------------------------- the ring

/**
 * What the ring says: { n, unit, icon, below }. `timer` = the size of the live countdown inside the ring,
 * so nothing standing still can contradict it; only from 10 hours on (too wide for the ring) it goes
 * below (null) and the ring shows the hours.
 */
function ringText(h, now) {
  if (h.target) {
    const min = Math.max(0, Math.ceil((h.target - now) / 60000));
    if (min < 600) return { timer: min < 60 ? 17 : 12.5, below: h.verb };
    return { n: String(Math.round(min / 60)), unit: '小時', below: null };
  }
  if (h.kind === 'term') return { n: String(Math.round(h.progress * 100)), unit: '%', below: h.progressLabel.replace(/\s*\d+%$/, '') };
  // Tomorrow morning is a matter of hours, not "1 天".
  if (h.at && h.at > now && h.at - now < 36 * 3600000) return { n: String(Math.round((h.at - now) / 3600000)), unit: '小時', below: h.verb };
  if (h.days > 0) return { n: String(h.days), unit: '天', below: h.kind === 'class' ? h.day : h.unit || !h.when ? '倒數' : h.when };
  return { icon: h.icon, below: h.kind === 'exam' ? '全天' : h.progressLabel || h.day || '今天' };
}

// The ring on its tile: it brightens towards its head and glows a little.
function ringArt(ui, value, [tail, head], card) {
  const { c } = ui;
  const cv = litCanvas(ui, RING.w, HERO.h, card, 3);
  const [x, y, th] = [RING.w / 2, RING.top + RING.size / 2, 8.5];
  const r = RING.size / 2 - th / 2 - 3;
  const v = Math.min(1, Math.max(0, value));
  const pt = (t) => { const a = t * 2 * Math.PI - Math.PI / 2; return [x + r * Math.cos(a), y + r * Math.sin(a)]; };
  const arc = (a, b) => { const n = Math.max(1, Math.ceil((b - a) * 80)); return Array.from({ length: n + 1 }, (_, i) => [i ? 'L' : 'M', ...pt(a + ((b - a) * i) / n)]); };
  cv.circleLine(x, y, r, c('#000000', 0.26), th);
  cv.circleLine(x, y, r, c(head, 0.12), th);
  if (v <= 0) return cv.done();
  const w = Math.max(v, 0.004);
  // Glow: the same shape a little wider, with round ends, twice.
  const cap = (t, wide, dir) => { const [px, py] = pt(t); const a0 = t * 2 * Math.PI - Math.PI / 2; return Array.from({ length: 9 }, (_, i) => { const a = a0 + (dir > 0 ? 0 : Math.PI) + (i / 8) * Math.PI; return ['L', px + wide * Math.cos(a), py + wide * Math.sin(a)]; }); };
  const edge = (a, b, len) => { const k = Math.max(2, Math.ceil(Math.abs(b - a) * 80)); return Array.from({ length: k + 1 }, (_, i) => { const t = (a + ((b - a) * i) / k) * 2 * Math.PI - Math.PI / 2; return ['L', x + len * Math.cos(t), y + len * Math.sin(t)]; }); };
  if (w < 0.97) for (const extra of [4.2, 2.8, 1.4]) { const wide = th / 2 + extra; const line = [...edge(0, w, r + wide), ...cap(w, wide, 1), ...edge(w, 0, r - wide), ...cap(0, wide, -1)]; line[0] = ['M', line[0][1], line[0][2]]; cv.fill([...line, ['Z']], c(head, 0.07)); }
  else for (const extra of [4.2, 2.8, 1.4]) cv.circleLine(x, y, r, c(head, 0.07), th + extra * 2);
  cv.circle(...pt(0), th / 2, c(tail));
  const n = Math.max(1, Math.ceil(w * 64));
  for (let i = 0; i < n; i++) cv.line(arc((w * i) / n, Math.min(w, (w * (i + 1)) / n + 0.004)), c(blend(tail, head, n > 1 ? i / (n - 1) : 1)), th);
  if (w > 0.93) cv.circle(...pt(w + 0.012), th / 2, c('#000000', 0.28));
  cv.circle(...pt(w), th / 2, c(head));
  cv.circle(...pt(w), 1.7, c('#FFFFFF', 0.95));
  return cv.done();
}

function ringTile(ui, parent, h, env, m) {
  const { c } = ui;
  const t = ringText(h, env.now);
  const mood = moodOf(h);
  const q = ui.col(parent, { r: R, h: HERO.h, w: RING.w, pad: [RING.top, 0, 0, 0], image: ringArt(ui, h.progress, mood.ring, m.card), border: c(m.edge, 0.12), bw: 0.7 });
  ui.tap(q, { url: h.url || env.link(h.tab) }, h.title);
  const s = ui.col(q, { h: RING.size });
  ui.fill(s);
  if (t.timer) ui.centered(s, (x) => ui.timer(x, h.target, env.now, t.timer, c('#FFFFFF'), { design: 'Rounded', weight: 'bold' }));
  else if (t.icon) ui.centered(s, (x) => ui.icon(x, t.icon, 26, c(mood.ink)));
  else {
    ui.centered(s, (x) => ui.text(x, t.n, t.n.length > 2 ? 20 : 25, c('#FFFFFF'), { weight: 'bold', design: 'Rounded' }));
    ui.centered(s, (x) => ui.text(x, t.unit, 10.5, c('#FFFFFF', 0.66), { weight: 'medium' }));
  }
  ui.fill(s);
  ui.space(q, 4);
  ui.centered(ui.col(q, { pad: [0, 7, 0, 7] }), (r) => (t.below == null
    ? ui.timer(r, h.target, env.now, 13, c('#FFFFFF', 0.86), { design: 'Rounded', weight: 'semibold', w: Math.ceil(ui.timerWidth(h.target, env.now, 13) * 0.96) })
    : ui.text(r, t.below, 11.5, c('#FFFFFF', 0.72), { weight: 'medium', scale: 0.7 })));
  ui.fill(q);
}

// ---------------------------------------------------------------- the small tiles

const NUM = 24;
function smallTile(ui, parent, t, env, m) {
  const { c } = ui;
  const white = c('#FFFFFF');
  const sec = c('#FFFFFF', t.sky ? 0.86 : 0.66);
  const q = ui.col(parent, { r: R, gradient: lit(ui, t.sky || m.card), border: c(t.sky ? '#FFFFFF' : m.edge, t.sky ? 0.18 : 0.12), bw: 0.7 });
  ui.tap(q, t.id ? { id: t.id } : { url: t.url || env.link(t.tab) }, t.title, env.link(t.tab));
  const two = t.lines === 2 && t.big != null; // a long title: the date moves up to the number
  const art = two ? null : artOf(ui, t);

  // Upper part: words on the left, the instrument in the corner.
  const top = ui.row(q, { align: 'top' });
  const left = ui.col(top, { pad: [two ? 7 : 8, 12, 0, 0] });
  if (!two) {
    const row = ui.row(left, { h: 15.5, gap: 5 });
    if (t.icon) ui.icon(row, t.icon, 12.5, c(t.hue));
    ui.text(row, t.label, 11, sec, { weight: 'medium', scale: 0.75 });
    ui.fill(left);
  }
  if (t.big != null) {
    const size = two ? 19 : NUM;
    const n = ui.row(left, { h: two ? 23 : 29, gap: 3 });
    const small = (str, hue) => ui.text(ui.col(n, { pad: [at(size, 12.5, CJK_RE.test(str)), 0, 0, 0] }), str, 12.5, hue ? c(hue) : sec, { weight: hue ? 'semibold' : 'medium', scale: 0.8 });
    if (two && t.icon) { ui.icon(n, t.icon, 13, c(t.hue)); ui.space(n, 2); }
    if (t.pre) small(t.pre);
    ui.text(n, t.big, CJK_RE.test(t.big) ? size - 3 : size, t.bigHue ? c(t.bigHue) : white, { weight: 'bold', design: 'Rounded', scale: 0.7 });
    if (t.unit) small(t.unit, t.unitHue);
    if (two) small(` ${t.label}`);
  }
  ui.fill(top);
  if (art) { const img = top.addImage(art); img.imageSize = new ui.sc.Size(ART.w, ART.h); }

  if (two) ui.fill(q);

  // Lower part: the name, or a longer text.
  if (t.lines === 2) {
    const s = ui.col(q, { pad: [0, 12, 8, 12] });
    ui.text(s, t.sub, two ? 12.5 : 13, white, { weight: 'medium', lines: 2, scale: 0.8 });
    ui.fill(ui.row(s)); // keeps the tile full width
  } else {
    const s = ui.row(q, { h: 25, pad: [0, 12, 7.5, 12], gap: 6 });
    ui.text(s, t.sub, 12.5, t.subHue ? c(t.subHue) : white, { weight: 'medium', scale: 0.72 });
    if (t.more) ui.text(s, t.more, 11.5, sec, { scale: 0.8 });
    ui.fill(s);
  }
}

function render(ui, f, env) {
  const { c } = ui;
  const m = MATERIALS[variantOf(env, MATERIALS.length)];
  const w = new ui.sc.ListWidget();
  w.backgroundGradient = ui.gradient([[0, c(m.bg[0])], [1, c(m.bg[1])]]);
  w.setPadding(10, 10, 10, 10);
  const top = ui.row(w, { gap: GAP, align: 'top' });
  heroTile(ui, top, f.hero, env);
  ringTile(ui, top, f.hero, env, m);
  const tiles = tilesFor(f, env, m);
  // Four tiles make two rows; with fewer, the first ones get a whole row each.
  const rows = tiles.length > 3 ? [tiles.slice(0, 2), tiles.slice(2, 4)] : tiles.length === 3 ? [tiles.slice(0, 1), tiles.slice(1)] : tiles.map((t) => [t]);
  for (const list of rows) {
    ui.space(w, GAP);
    const line = ui.row(w, { gap: GAP });
    for (const t of list) smallTile(ui, line, t, env, m);
  }
  ui.space(w, GAP);
  env.bar(w, barLook(m));
  return w;
}

module.exports = { skin, render, heroText, ringText, MATERIALS };
