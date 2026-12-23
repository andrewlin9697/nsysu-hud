'use strict';
// 邏輯波形: the day as a timing diagram, the way a logic analyser shows signals. The traces are one
// drawing behind the widget; the big time, the live countdown and the buttons are native on top.

const T = require('../../lib/time');
const { createCanvas, estimate, fitSize, clip } = require('../draw');
const { signals, valueAt, HOUR } = require('./wave-signals');
const { brief, itemName, whenShort, variantOf, CJK_RE } = require('./shorten');

// Canvas size and where the diagram sits on it, in widget points.
const W = 352;
const H = 351;
const PLOT = { x0: 76, x1: 334, top: 110, bottom: 264, mark: 97, axis: 268 };
const LABEL = 10.5;
const SMALL = 9.5;

// One look per visit, all the same instrument. Colours by signal; `exam` is only for exams.
const LOOKS = [
  { // 霓虹
    bg: ['#04090D', '#0A1720'], text: '#FFFFFF', sec: '#8FAAB9', grid: '#9FD8FF', clk: '#6E8EA3', scan: 0,
    exam: '#FF3D71', class: '#45C8FF', event: '#B58CFF', clash: '#FF9F43', off: '#7DF0A8', allday: '#B58CFF', stock: '#FFC53D', sun: '#37E2D5', rain: '#5B97FF', free: '#7DF0A8', uv: '#FF9F43',
  },
  { // 綠磷光
    bg: ['#020A05', '#04150B'], text: '#E9FFF0', sec: '#6FBF8B', grid: '#3BFF8A', clk: '#2F9A57', scan: 0.3,
    exam: '#D8FF5E', class: '#4BFF93', event: '#4BFF93', clash: '#D8FF5E', off: '#38D977', allday: '#38D977', stock: '#38D977', sun: '#38D977', rain: '#38D977', free: '#2FC468', uv: '#2FC468',
  },
  { // 青與洋紅
    bg: ['#0A0416', '#170A2C'], text: '#FFFFFF', sec: '#A99BD0', grid: '#FF4FD8', clk: '#8474C0', scan: 0,
    exam: '#FF3DB8', class: '#28E0FF', event: '#B196FF', clash: '#FFD166', off: '#28E0FF', allday: '#B196FF', stock: '#FFD166', sun: '#FF8A5C', rain: '#6AA5FF', free: '#28E0FF', uv: '#FF8A5C',
  },
  { // 琥珀終端
    bg: ['#0D0702', '#1A0E04'], text: '#FFF4DC', sec: '#C79A5A', grid: '#FFB347', clk: '#A8742F', scan: 0.3,
    exam: '#FF6A3D', class: '#FFB01F', event: '#FFB01F', clash: '#FF6A3D', off: '#E8962A', allday: '#E8962A', stock: '#E8962A', sun: '#E8962A', rain: '#E8962A', free: '#D08A2C', uv: '#D08A2C',
  },
  { // 藍圖
    bg: ['#08285A', '#0B3577'], text: '#FFFFFF', sec: '#B4CFF4', grid: '#CFE3FF', clk: '#9DBDEB', scan: 0,
    exam: '#FF9DAC', class: '#FFFFFF', event: '#FFE27A', clash: '#FFB36B', off: '#9FF0C8', allday: '#FFE27A', stock: '#FFE27A', sun: '#8DEBFF', rain: '#B9D0FF', free: '#9FF0C8', uv: '#FFC08A',
  },
];

const lookOf = (env) => LOOKS[variantOf(env, LOOKS.length)];
const mix = (a, b, t) => `#${[1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('')}`;

// ---------------------------------------------------------------- label layout

/**
 * Where each pulse's name goes: inside it, else beside it over the low line (right first, then left),
 * else cut to fit. xOf: minutes → x. → [{ text, size, x, w, side } | null] in the order of `pulses`.
 */
function placeLabels(pulses, xOf, x0, x1, courses) {
  const PAD = 4;
  const IN = 2.6; // four characters have to fit a three-hour class
  const width = (s, size) => estimate(s, size, 'semibold');
  const spans = pulses.map((p) => [xOf(p.a), Math.max(xOf(p.b), xOf(p.a) + 3)]);
  let taken = x0 - PAD; // right end of whatever is already written or drawn to the left
  return pulses.map((p, i) => {
    const [a, b] = spans[i];
    const next = i + 1 < spans.length ? spans[i + 1][0] : x1 + PAD;
    const room = { in: b - a - IN * 2, right: next - b - PAD * 2, left: a - taken - PAD * 2 };
    const from = Math.max(taken, b);
    taken = from;
    if (!p.label) return null;
    const names = [...new Set([p.label, brief(p.label, 8, courses), brief(p.label, 6, courses), brief(p.label, 4.2, courses)])];
    const short = names[names.length - 1];
    let pick = null;
    // A shorter name inside beats a long one outside.
    for (const s of names) if (!pick && width(s, SMALL) <= room.in) pick = [s, 'in'];
    for (const s of names) for (const side of ['right', 'left']) if (!pick && width(s, SMALL) <= room[side]) pick = [s, side];
    if (!pick) {
      const side = ['in', 'right', 'left'].sort((m, n) => room[n] - room[m])[0];
      if (room[side] < 15) return null;
      pick = [clip(short, room[side], SMALL, 'semibold'), side];
    }
    const [text, side] = pick;
    const size = fitSize(text, room[side], LABEL, SMALL, 'semibold');
    const w = Math.min(room[side], width(text, size));
    const x = side === 'in' ? (a + b) / 2 - w / 2 : side === 'right' ? b + PAD : a - PAD - w;
    if (side === 'right') taken = x + w;
    return { text, size, x, w, side };
  });
}

/** How many of the coming items fit on one line, each { item, name, when, w }. Never cut mid-word. */
function fitRow(items, room, courses, gap = 13) {
  const out = [];
  let used = 0;
  for (const item of items) {
    const when = whenShort(item).replace(/^約 /, '約').replace(/(\d) 天$/, '$1天');
    for (const max of [7, 5.5, 4.2]) {
      const name = itemName(item, max, courses);
      const w = estimate(name, LABEL) + 4 + estimate(when, LABEL, 'medium');
      if (used + w + (out.length ? gap : 0) <= room && estimate(name, 1) <= 8) {
        used += w + (out.length ? gap : 0);
        out.push({ item, name, when, w });
        break;
      }
    }
    if (out.length === 3) break;
  }
  return out;
}

// ---------------------------------------------------------------- drawing

const px = (cv, v) => Math.round(v * cv.S);

// Many rectangles in one colour, on whole pixels so thin lines stay even.
function rects(cv, ui, list, color) {
  if (!list.length) return;
  const p = new ui.sc.Path();
  for (const [x, y, w, h] of list) p.addRect(new ui.sc.Rect(px(cv, x), px(cv, y), Math.max(1, px(cv, w)), Math.max(1, px(cv, h))));
  cv.g.addPath(p);
  cv.g.setFillColor(color);
  cv.g.fillPath();
}

// A lit line: the halo is built from wide, faint strokes, more of them than draw.js's glow(), as
// these long straight traces show every step.
function neon(cv, ui, cmds, hex, width, strength) {
  for (const [w, a] of [[8.5, 0.035], [6.6, 0.05], [5, 0.07], [3.6, 0.1], [2.4, 0.16]]) cv.line(cmds, ui.c(hex, a * strength), width + w);
  cv.line(cmds, ui.c(hex), width);
}

// Text by its middle: Chinese sits lower in its line than digits do.
function mid(cv, str, x, y, o) {
  cv.text(str, x, y - o.size * (CJK_RE.test(str) ? 0.68 : 0.6), o);
}

function trace(row, s, xOf, hi, lo) {
  const end = (p) => Math.max(xOf(p.b), xOf(p.a) + 3);
  const start = row.pulses[0] && row.pulses[0].openStart ? hi : lo;
  const cmds = [['M', PLOT.x0, start]];
  let level = start;
  const go = (x, y) => { cmds.push(['L', x, level], ['L', x, y]); level = y; };
  for (const p of row.pulses) {
    if (!p.openStart) go(xOf(p.a), hi);
    if (!p.openEnd) go(end(p), lo);
  }
  cmds.push(['L', PLOT.x1, level]);
  return cmds;
}

function drawBackground(cv, ui, look) {
  const N = 26;
  for (let i = 0; i < N; i++) rects(cv, ui, [[0, (H / N) * i, W, H / N + 1]], ui.c(mix(look.bg[0], look.bg[1], i / (N - 1))));
}

function drawDiagram(cv, ui, look, s, h, courses) {
  const { c } = ui;
  const { x0, x1, top, bottom, mark, axis } = PLOT;
  const xOf = (min) => x0 + ((min - s.from) / (s.to - s.from)) * (x1 - x0);
  const n = s.rows.length + 1;
  const pitch = Math.min(33, (bottom - top) / n);
  const tall = Math.min(19, pitch * 0.63);
  const y0 = top + ((bottom - top) - pitch * n) / 2;
  const hiOf = (i) => y0 + pitch * i + (pitch - tall) / 2;
  const cx = xOf(s.cursor.min);
  const colorOf = (id) => look[id] || look.class;

  // Graph paper: a faint line every hour, a clearer one every three.
  const hours = [];
  for (let m = Math.ceil(s.from / HOUR) * HOUR; m <= s.to; m += HOUR) hours.push(m);
  rects(cv, ui, hours.filter((m) => m % 180).map((m) => [xOf(m), top - 3, 0.4, bottom - top + 4]), c(look.grid, 0.07));
  rects(cv, ui, hours.filter((m) => m % 180 === 0).map((m) => [xOf(m), top - 3, 0.4, bottom - top + 6]), c(look.grid, 0.2));
  for (const m of hours.filter((v) => v % 180 === 0)) mid(cv, String(m / HOUR).padStart(2, '0'), xOf(m), axis + 5, { size: SMALL, color: c(look.sec), design: 'Monospaced', align: 'center', w: 24 });

  // CLK: one pulse an hour. It makes the hours easy to count.
  const clk = [['M', x0, hiOf(0) + tall]];
  for (let m = s.from; m < s.to; m += HOUR) clk.push(['L', xOf(m), hiOf(0) + tall], ['L', xOf(m), hiOf(0)], ['L', xOf(m + 30), hiOf(0)], ['L', xOf(m + 30), hiOf(0) + tall]);
  clk.push(['L', x1, hiOf(0) + tall]);
  neon(cv, ui, clk, look.clk, 1.1, 0.45);

  const labels = [];
  s.rows.forEach((r, k) => {
    const hi = hiOf(k + 1);
    const lo = hi + tall;
    const color = colorOf(r.id);
    const lit = r.pulses.some((p) => p.hero);
    for (const p of r.pulses) {
      const a = xOf(p.a);
      const b = Math.max(xOf(p.b), a + 3);
      // Light falling from the top of the pulse: layers that all start there and reach less and less far.
      const layers = 8;
      for (let i = 1; i <= layers; i++) rects(cv, ui, [[a, hi, b - a, (tall * i) / layers]], c(color, (p.hero ? 0.085 : 0.05)));
    }
    neon(cv, ui, trace(r, s, xOf, hi, lo), color, lit ? 1.9 : 1.5, lit ? 1.25 : 0.85);
    const y = hi + tall / 2;
    placeLabels(r.pulses, xOf, x0, x1, courses).forEach((t, i) => {
      const p = r.pulses[i];
      if (t) labels.push({ ...t, y: t.side === 'in' ? y : lo - 8.5, past: p.b <= s.cursor.min });
      // Sunrise and sunset at the two ends of the sun's pulse.
      if (!t || !p.ends) return;
      const [a, b] = [xOf(p.a), xOf(p.b)];
      const w = estimate('00:00', 9) + 1;
      if (!p.openStart && t.x - a > w + 10) labels.push({ text: p.ends[0], size: 9, x: a + 5, w, y, soft: true, past: p.a < s.cursor.min });
      if (!p.openEnd && b - t.x - t.w > w + 10) labels.push({ text: p.ends[1], size: 9, x: b - 5 - w, w, y, soft: true, past: p.b <= s.cursor.min });
    });
    if (r.note) labels.push({ text: r.note, size: SMALL, x: x0 + 6, w: estimate(r.note, SMALL), y: lo - 8.5, soft: true, quiet: true });
    if (r.aside) {
      const i = Math.max(0, r.pulses.findIndex((p) => !s.cursor.now || p.b > s.cursor.min));
      const w = estimate(r.aside, SMALL, 'semibold');
      const room = [i ? xOf(r.pulses[i - 1].b) + 4 : x0 + 4, xOf(r.pulses[i].a) - 5];
      const after = [xOf(r.pulses[i].b) + 5, i + 1 < r.pulses.length ? xOf(r.pulses[i + 1].a) - 4 : x1];
      const x = room[1] - room[0] >= w ? room[1] - w : after[1] - after[0] >= w ? after[0] : null;
      if (x != null && labels.every((l) => l.y < hi || l.x + l.w < x || l.x > x + w)) labels.push({ text: r.aside, size: SMALL, x, w, y: lo - 8.5, warn: true, past: r.pulses[i].b <= s.cursor.min });
    }
  });

  // What is over today fades out.
  if (s.cursor.now && cx > x0 + 1) rects(cv, ui, [[x0 - 6, top - 3, cx - x0 + 6, bottom - top + 4]], c(mix(look.bg[0], look.bg[1], 0.5), 0.52));

  // The dashed cursor never runs through a word.
  const heroRow = s.rows.find((r) => r.pulses.some((p) => p.hero));
  const hot = colorOf(s.cursor.row || (heroRow ? heroRow.id : HERO_ROW[h.kind]));
  const dash = (x, color, alpha) => {
    const list = [];
    for (let y = mark + 9; y < bottom; y += 5) if (!labels.some((l) => x > l.x - 2.5 && x < l.x + l.w + 2.5 && y + 3 > l.y - 6.5 && y < l.y + 6.5)) list.push([x - 0.4, y, 0.8, 2.8]);
    rects(cv, ui, list, c(color, alpha));
  };
  const flag = (x, color) => cv.fill([['M', x - 4.6, mark], ['L', x + 4.6, mark], ['L', x, mark + 7], ['Z']], c(color));
  // Δt, measured the way a scope does it: from now to the edge everybody is waiting for.
  const ex = s.edge == null ? null : xOf(s.edge);
  const span = s.cursor.now ? (ex == null ? null : [cx, ex]) : h.target && s.cursor.row ? [x0, cx] : null;
  const my = mark + 3.4;
  if (ex != null) dash(ex, hot, 0.75);
  dash(cx, s.cursor.now ? look.text : hot, 0.95);
  if (span && span[1] - span[0] > 15) {
    const [a, b] = [span[0] + (s.cursor.now ? 6.5 : 0), span[1] - 6.5];
    const word = b - a > 24 ? estimate('Δt', 9) + 5 : 0;
    const m = (a + b) / 2;
    const parts = word ? [[a, m - word / 2], [m + word / 2, b]] : [[a, b]];
    for (const [p, q] of parts) cv.line([['M', p, my], ['L', q, my]], c(hot, 0.8), 0.9);
    if (!s.cursor.now) cv.fill([['M', x0 + 4.5, my - 3], ['L', x0 - 0.5, my], ['L', x0 + 4.5, my + 3], ['Z']], c(hot, 0.9));
    if (word) mid(cv, 'Δt', m, my, { size: 9, color: c(hot), weight: 'medium', align: 'center', w: 20 });
  }
  if (ex != null) flag(ex, hot);
  flag(cx, s.cursor.now ? look.text : hot);

  // Names, and what each signal reads at the cursor, like the value column of an analyser.
  const day = s.tomorrow ? '明天' : '今天';
  mid(cv, `${day} ${T.md(s.key)}`, 18, my, { size: SMALL, color: c(look.sec), w: 56 });
  const side = (name, i, color, v) => {
    const y = hiOf(i) + tall / 2;
    mid(cv, name, 18, y, { size: 11.5, color: c(color), weight: 'semibold', design: CJK_RE.test(name) ? '' : 'Monospaced', w: 40 });
    mid(cv, String(v), PLOT.x0 - 9, y, { size: LABEL, color: c(v ? look.text : look.sec, v ? 1 : 0.8), weight: 'medium', design: 'Monospaced', align: 'right', w: 12 });
  };
  side('CLK', 0, look.clk, s.cursor.min % HOUR < 30 ? 1 : 0);
  s.rows.forEach((r, k) => side(r.name, k + 1, colorOf(r.id), valueAt(r, s.cursor.min)));

  for (const l of labels) {
    const dim = s.cursor.now && l.past;
    const color = l.quiet ? c(look.sec) : l.warn && !dim ? c(look.stock) : c(look.text, dim ? 0.62 : l.soft ? 0.8 : 1);
    mid(cv, l.text, l.x, l.y, { size: l.size, color, weight: l.soft ? 'regular' : 'semibold', w: l.w + 14 }); // some slack: widths are estimates
  }
}

// CRT looks: scan lines over everything drawn.
function drawGlass(cv, ui, look) {
  if (!look.scan) return;
  const lines = [];
  for (let y = 0; y < H * cv.S; y += 8) lines.push(new ui.sc.Rect(0, y, W * cv.S + 1, 3));
  const p = new ui.sc.Path();
  p.addRects(lines);
  cv.g.addPath(p);
  cv.g.setFillColor(ui.c('#000000', look.scan));
  cv.g.fillPath();
}

// The little step in front of "下一個上升緣".
function edgeIcon(ui, color, falling) {
  const cv = createCanvas(ui, 13, 10, { scale: 3 });
  const [a, b] = falling ? [1.5, 8.5] : [8.5, 1.5];
  cv.line([['M', 0.5, a], ['L', 6.5, a], ['L', 6.5, b], ['L', 12.5, b]], color, 1.6);
  return cv.done();
}

// ---------------------------------------------------------------- widget

const falls = (h) => h.kind === 'now' || h.verb === '後結束';
const edgeWord = (h) => (h.kind === 'free' ? '整天低電位' : falls(h) ? '下一個下降緣' : '下一個上升緣');
const HERO_ROW = { exam: 'exam', now: 'class', class: 'class', event: 'event', opening: 'event', deadline: 'event', date: 'event', todo: 'event', review: 'event', term: 'off', free: 'off' };
const heroColor = (look, h) => (h.color === 'red' ? look.exam : look[HERO_ROW[h.kind]] || look.class);

const barLook = (look) => ({ bg: [look.grid, 0.13], fg: look.text, onBg: look.class, onFg: look.bg[0], r: 7 });

function skin(ui, env) {
  const look = lookOf(env);
  const { c } = ui;
  return {
    gradient: ui.gradient([[0, c(look.bg[0])], [1, c(look.bg[1])]]), card: c(look.grid, 0.09), text: c(look.text), sec: c(look.sec), ter: c(look.sec, 0.75), accent: c(look.class), bar: barLook(look),
  };
}

function render(ui, f, env) {
  const { c } = ui;
  const look = lookOf(env);
  const s = signals(env.ctx);
  const h = f.hero;
  const hot = heroColor(look, h);
  const courses = env.ctx.courses.courses;
  const cv = createCanvas(ui, W, H, { opaque: true });
  drawBackground(cv, ui, look);
  drawDiagram(cv, ui, look, s, h, courses);
  drawGlass(cv, ui, look);

  const w = new ui.sc.ListWidget();
  w.backgroundColor = c(look.bg[0]);
  w.backgroundImage = cv.done();
  w.setPadding(15, 18, 12, 18);

  const line = ui.row(w, { gap: 5, h: 15 });
  if (h.kind !== 'free') {
    const g = line.addImage(edgeIcon(ui, c(hot), falls(h)));
    g.imageSize = new ui.sc.Size(13, 10);
  }
  ui.text(line, edgeWord(h), LABEL, c(look.sec), { weight: 'medium' });
  ui.text(line, h.label, LABEL, c(hot), { weight: 'semibold' });
  ui.fill(line);
  const right = ui.row(line, { gap: 3 });
  ui.tap(right, { url: env.link('weather') }, '天氣');
  ui.text(right, f.date, LABEL, c(look.sec));
  if (f.temp) {
    ui.space(right, 2);
    ui.icon(right, f.tempIcon || 'cloud.fill', 11, c(look.sec));
    ui.text(right, f.temp, LABEL, c(look.sec), { design: 'Monospaced' });
  }

  const head = ui.row(w, { gap: 13, h: 60 });
  ui.tap(head, { url: h.url || env.link(h.tab) }, h.title);
  // A fixed box, or a long title next to it would squeeze the time.
  const wide = [...h.big].reduce((n, ch) => n + (CJK_RE.test(ch) ? 1 : 0.625), 0) * 45 + 2;
  const big = ui.row(head, { align: 'bottom', gap: 2, w: Math.ceil(wide + (h.unit ? 18 : 0)) });
  const glow = { color: c(hot, 0.85), radius: 11 };
  ui.text(big, h.big, 45, c(look.text), { weight: 'bold', design: 'Monospaced', scale: 0.5, shadow: glow });
  if (h.unit) {
    const u = ui.col(big, { pad: [0, 0, 7, 0] }); // sits on the digits' baseline
    ui.text(u, h.unit, 16, c(look.text), { weight: 'semibold' });
  }
  // The other column takes what is left; each line sits in a row so that long ones shrink to it.
  const side = ui.col(head, { gap: 2 });
  const say = (str, size, color, o) => { const r = ui.row(side); ui.text(r, str, size, color, o); ui.fill(r); };
  say(h.title, 15, c(look.text), { weight: 'bold', scale: 0.6 });
  const where = h.place ? `${h.place}${h.placeNote ? `（${h.placeNote}）` : ''}` : h.when;
  if (where) say(where, 11.5, c(hot), { scale: 0.65, weight: 'medium' });
  if (h.target) {
    const t = ui.row(side, { gap: 4 });
    ui.text(t, 'Δt', 11, c(look.sec));
    ui.timer(t, h.target, env.now, 12.5, c(look.text), { design: 'Monospaced', weight: 'medium' });
    ui.text(t, h.verb, 11, c(look.sec));
    ui.fill(t);
  } else if (h.kind === 'term') say(h.progressLabel, 11, c(look.sec)); // "寒假過了 13%"

  // Invisible rows over the traces: tapping one opens what it is about.
  ui.space(w, 20);
  const area = ui.col(w);
  for (const r of [{ tab: 'agenda', name: '時間' }, ...s.rows]) {
    const q = ui.col(area);
    ui.tap(q, { url: env.link(r.tab) }, r.name);
    const full = ui.row(q);
    ui.fill(full);
    ui.fill(q);
  }
  ui.space(w, 22);

  // What comes after that, as many as fit.
  const next = ui.row(w, { h: 14, gap: 0 });
  const wx = f.weather && !s.rows.some((r) => r.id === 'rain') ? f.weather.umbrella : ''; // the rain row already says it
  const cells = fitRow(f.items, 329 - 36 - (wx ? estimate(wx, LABEL, 'medium') + 13 : 0), courses);
  cells.forEach((q, k) => {
    if (k) ui.fill(next);
    const box = ui.row(next, { gap: 4 });
    ui.tap(box, { url: q.item.url || env.link(q.item.tab) }, q.item.title);
    ui.text(box, q.name, LABEL, c(look.sec));
    ui.text(box, q.when, LABEL, c(look.text), { weight: 'medium' });
  });
  if (wx) {
    if (cells.length) ui.fill(next);
    const box = ui.row(next);
    ui.tap(box, { url: env.link('weather') }, '天氣');
    ui.text(box, wx, LABEL, c(f.weather.need ? look.stock : look.sun), { weight: 'medium' });
  }
  ui.space(w, 9);
  env.bar(w, barLook(look));
  return w;
}

module.exports = { skin, render, placeLabels, fitRow, edgeWord, LOOKS, PLOT };
