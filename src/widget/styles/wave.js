'use strict';
// 邏輯波形: the day as a timing diagram, the way a logic analyser shows signals. The traces are one
// drawing behind the widget; the big time, the live countdown and the buttons are native on top.

const T = require('../../lib/time');
const { createCanvas, estimate, fitSize, clip } = require('../draw');
const { signals, valueAt, drawnIds, HOUR } = require('./wave-signals');
const { brief, itemName, whenShort, variantOf, CJK_RE } = require('./shorten');

// Canvas size and where the diagram sits on it, in widget points.
const W = 352;
const H = 351;
const PLOT = { x0: 76, x1: 334, top: 110, bottom: 264, mark: 97, axis: 268 };
const LABEL = 10.5;
const SMALL = 9.5;
const TINY = 9;
const ARROW = 2.9; // half the width of the arrow on the awaited edge

// One look per visit, all the same instrument. Colours by signal; `exam` is only for exams and what
// is overdue. `accent` marks the open page and the like, so it must differ from the text colour;
// scan: strength of the CRT lines, fill: of the light inside a pulse (1 unless given).
const LOOKS = [
  { // 霓虹
    bg: ['#04090D', '#0A1720'], text: '#FFFFFF', sec: '#8FAAB9', grid: '#9FD8FF', clk: '#6E8EA3', accent: '#45C8FF', scan: 0,
    exam: '#FF3D71', class: '#45C8FF', event: '#B58CFF', clash: '#FF9F43', off: '#7DF0A8', allday: '#B58CFF', stock: '#FFC53D', sun: '#37E2D5', rain: '#5B97FF', free: '#7DF0A8', uv: '#FF9F43',
  },
  { // 綠磷光
    bg: ['#020A05', '#04150B'], text: '#E9FFF0', sec: '#6FBF8B', grid: '#3BFF8A', clk: '#2F9A57', accent: '#4BFF93', scan: 0.3,
    exam: '#D8FF5E', class: '#4BFF93', event: '#4BFF93', clash: '#D8FF5E', off: '#38D977', allday: '#38D977', stock: '#38D977', sun: '#38D977', rain: '#38D977', free: '#2FC468', uv: '#2FC468',
  },
  { // 青與洋紅
    bg: ['#0A0416', '#170A2C'], text: '#FFFFFF', sec: '#A99BD0', grid: '#FF4FD8', clk: '#8B7BC8', accent: '#28E0FF', scan: 0,
    exam: '#FF3DB8', class: '#28E0FF', event: '#B196FF', clash: '#FFD166', off: '#28E0FF', allday: '#B196FF', stock: '#FFD166', sun: '#FF8A5C', rain: '#6AA5FF', free: '#28E0FF', uv: '#FF8A5C',
  },
  { // 琥珀終端
    bg: ['#0D0702', '#1A0E04'], text: '#FFF4DC', sec: '#C79A5A', grid: '#FFB347', clk: '#B07A33', accent: '#FFB01F', scan: 0.3,
    exam: '#FF6A3D', class: '#FFB01F', event: '#FFB01F', clash: '#FF6A3D', off: '#E8962A', allday: '#E8962A', stock: '#E8962A', sun: '#E8962A', rain: '#E8962A', free: '#D08A2C', uv: '#D08A2C',
  },
  { // 藍圖
    bg: ['#072450', '#0A2F6A'], text: '#FFFFFF', sec: '#B4CFF4', grid: '#CFE3FF', clk: '#93B5E6', accent: '#8DEBFF', scan: 0, fill: 0.75,
    exam: '#FF9DAC', class: '#FFFFFF', event: '#FFE27A', clash: '#FFB36B', off: '#9FF0C8', allday: '#FFE27A', stock: '#FFE27A', sun: '#8DEBFF', rain: '#B9D0FF', free: '#9FF0C8', uv: '#FFC08A',
  },
];

const lookOf = (env) => LOOKS[variantOf(env, LOOKS.length)];
const endOf = (p, xOf) => Math.max(xOf(p.b), xOf(p.a) + 3); // a moment is a spike 3 points wide
const mix = (a, b, t) => `#${[1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('')}`;

// Bright colours (yellow, mint, white) light a pulse less, so the name inside stays readable.
function lightOf(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2);
  return Math.min(1, 0.42 / (0.2126 * r + 0.7152 * g + 0.0722 * b));
}

// ---------------------------------------------------------------- layout (pure)

/**
 * Where each pulse's name goes: inside it, else beside it over the low line (right first, then left),
 * else cut to fit. xOf: minutes → x. → [{ text, size, x, w, side } | null] in the order of `pulses`.
 */
function placeLabels(pulses, xOf, x0, x1, courses) {
  const PAD = 4;
  const IN = 2.6; // four characters have to fit a three-hour class
  const width = (s, size) => estimate(s, size, 'semibold');
  let taken = x0 - PAD; // right end of whatever is already written or drawn to the left
  return pulses.map((p, i) => {
    const [a, b] = [xOf(p.a), endOf(p, xOf)];
    const next = i + 1 < pulses.length ? xOf(pulses[i + 1].a) : x1 + PAD;
    const room = { in: b - a - IN * 2, right: next - b - PAD * 2, left: a - taken - PAD * 2 };
    taken = Math.max(taken, b);
    if (!p.label) return null;
    const names = [...new Set([p.label, brief(p.label, 8, courses), brief(p.label, 6, courses), brief(p.label, 4.2, courses)])];
    let pick = null;
    // A shorter name inside beats a long one outside.
    for (const s of names) if (!pick && width(s, SMALL) <= room.in) pick = [s, 'in'];
    for (const s of names) for (const side of ['right', 'left']) if (!pick && width(s, SMALL) <= room[side]) pick = [s, side];
    if (!pick) {
      const side = ['in', 'right', 'left'].sort((m, n) => room[n] - room[m])[0];
      if (room[side] < 15) return null;
      pick = [clip(names[names.length - 1], room[side], SMALL, 'semibold'), side];
    }
    const [text, side] = pick;
    const size = fitSize(text, room[side], LABEL, SMALL, 'semibold');
    const w = Math.min(room[side], width(text, size));
    const x = side === 'in' ? (a + b) / 2 - w / 2 : side === 'right' ? b + PAD : a - PAD - w;
    if (side === 'right') taken = x + w;
    return { text, size, x, w, side };
  });
}

/**
 * The diagram in points: { xOf, tall, hiOf(row), labels }, row 0 being CLK.
 * labels: [{ text, size, x, w, y (middle), align, row, past, soft, quiet, warn, plate }], x and w are
 * the box the words are expected to fill.
 */
function layout(s, courses) {
  const { x0, x1, top, bottom } = PLOT;
  const xOf = (min) => x0 + ((min - s.from) / (s.to - s.from)) * (x1 - x0);
  const n = s.rows.length + 1;
  const pitch = Math.min(33, (bottom - top) / n);
  const tall = Math.min(19, pitch * 0.63);
  const y0 = top + (bottom - top - pitch * n) / 2;
  const hiOf = (i) => y0 + pitch * i + (pitch - tall) / 2;
  const now = s.cursor.now ? s.cursor.min : -1;
  const goal = s.cursor.now ? s.edge : s.cursor.min;
  const labels = [];
  s.rows.forEach((r, k) => {
    const y = hiOf(k + 1) + tall / 2;
    const mine = [];
    const add = (l) => mine.push({ align: 'left', y, row: k + 1, ...l });
    const free = (x, w) => x >= x0 && x + w <= x1 + 1 && mine.every((l) => l.x + l.w + 3 < x || l.x > x + w + 3);
    placeLabels(r.pulses, xOf, x0, x1, courses).forEach((t, i) => {
      if (!t) return;
      const p = r.pulses[i];
      if (p.hero && t.side === 'in') t.x += p.a === goal ? ARROW / 2 : p.b === goal ? -ARROW / 2 : 0; // away from the arrow on the edge
      add({ ...t, align: t.side === 'in' ? 'center' : t.side === 'left' ? 'right' : 'left', past: p.b <= now, plate: !!p.unknown });
      if (!p.ends) return;
      // Sunrise and sunset at the two ends of the sun's pulse.
      const [a, b] = [xOf(p.a), xOf(p.b)];
      const w = estimate('00:00', TINY);
      if (!p.openStart && t.x - a > w + 11) add({ text: p.ends[0], size: TINY, x: a + 5, w, soft: true, past: p.a < now });
      if (!p.openEnd && b - t.x - t.w > w + 11) add({ text: p.ends[1], size: TINY, x: b - 5 - w, w, align: 'right', soft: true, past: p.b <= now });
    });
    if (r.note) add({ text: r.note, size: SMALL, x: x0 + 6, w: estimate(r.note, SMALL), soft: true, quiet: true });
    if (r.aside) {
      // "要帶傘" next to the first shower still to come, on whichever side is free.
      const p = r.pulses.find((q) => q.b > now) || r.pulses[0];
      const w = estimate(r.aside, SMALL, 'semibold');
      const clear = (x) => free(x, w) && r.pulses.every((q) => xOf(q.b) + 3 < x || xOf(q.a) > x + w + 3);
      const x = [xOf(p.a) - 5 - w, xOf(p.b) + 5].find(clear);
      if (x != null) add({ text: r.aside, size: SMALL, x, w, align: x < xOf(p.a) ? 'right' : 'left', warn: true, past: p.b <= now });
    }
    labels.push(...mine);
  });
  return { xOf, tall, hiOf, labels };
}

const GAP = 13; // at least this much between two facts

/**
 * The line of facts above the buttons: what comes next and isn't in the diagram already, then new
 * notices and the umbrella if there is room left. It all fits `room` points, whole words only.
 * o: { room, courses, rain: the diagram has a rain row, drawn: Set of item ids in it }
 * → [{ name, when, w, url, tab, title, warn }]
 */
function factLine(f, o) {
  const out = [];
  let used = 0;
  const add = (x) => {
    const w = estimate(x.name, LABEL) + (x.name && x.when ? 4 : 0) + estimate(x.when, LABEL, 'medium');
    const all = used + w + (out.length ? GAP : 0);
    if (all > o.room) return false;
    used = all;
    out.push({ ...x, w });
    return true;
  };
  // The umbrella goes last but books its room first; usually the 下雨 row already says it.
  const wx = f.weather && f.weather.umbrella && !o.rain ? { name: '', when: f.weather.umbrella, tab: 'weather', title: '天氣', warn: f.weather.need } : null;
  if (wx) used = estimate(wx.when, LABEL, 'medium') + GAP;
  // Next month's CPI or the holiday after next adds nothing: one fact per topic, bracketed part aside.
  const topic = (i) => i.title.replace(/\s*[（(][^（）()]*[）)]\s*/g, '');
  const news = f.items.filter((i) => !(o.drawn && o.drawn.has(i.id)));
  for (const item of news.filter((i, k) => news.findIndex((j) => topic(j) === topic(i)) === k).slice(0, 5)) {
    if (out.length === 3) break;
    const when = whenShort(item).replace(/^約 /, '約').replace(/(\d) 天$/, '$1天');
    [7, 5.5, 4.2].some((max) => {
      const name = itemName(item, max, o.courses);
      return estimate(name, 1) <= 8 && add({ name, when, url: item.url, tab: item.tab, title: item.title });
    });
  }
  if (out.length < 3 && f.noticeCount) add({ name: '新公告', when: `${f.noticeCount}則`, url: f.notice && f.notice.url, tab: 'agenda', title: '公告' });
  if (wx) out.push({ ...wx, w: estimate(wx.when, LABEL, 'medium') });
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

function pulse(p, xOf, hi, lo) {
  const [a, b] = [xOf(p.a), endOf(p, xOf)];
  return [...(p.openStart ? [['M', a, hi]] : [['M', a, lo], ['L', a, hi]]), ['L', b, hi], ...(p.openEnd ? [] : [['L', b, lo]])];
}

function trace(row, xOf, hi, lo) {
  const start = row.pulses[0] && row.pulses[0].openStart ? hi : lo;
  const cmds = [['M', PLOT.x0, start]];
  let level = start;
  const go = (x, y) => { cmds.push(['L', x, level], ['L', x, y]); level = y; };
  for (const p of row.pulses) {
    if (!p.openStart) go(xOf(p.a), hi);
    if (!p.openEnd) go(endOf(p, xOf), lo);
  }
  cmds.push(['L', PLOT.x1, level]);
  return cmds;
}

function drawBackground(cv, ui, look) {
  const N = 26;
  for (let i = 0; i < N; i++) rects(cv, ui, [[0, (H / N) * i, W, H / N + 1]], ui.c(mix(look.bg[0], look.bg[1], i / (N - 1))));
  // The screen is a little brighter behind the traces.
  cv.g.setFillColor(ui.c(look.grid, 0.008));
  for (let i = 0; i < 14; i++) {
    const [rx, ry] = [200 - i * 11, 124 - i * 7];
    cv.g.fillEllipse(new ui.sc.Rect((204 - rx) * cv.S, (190 - ry) * cv.S, rx * 2 * cv.S, ry * 2 * cv.S));
  }
}

// "Unknown" the way timing diagrams show it: both levels at once, hatched in between.
function hatch(cv, ui, x0, x1, hi, lo, hex) {
  const { c } = ui;
  rects(cv, ui, [[x0, hi, x1 - x0, lo - hi]], c(hex, 0.08));
  const lines = [];
  const step = 7;
  const tall = lo - hi;
  for (let x = x0 - tall; x < x1; x += step) {
    const [a, b] = [Math.max(x, x0), Math.min(x + tall, x1)];
    lines.push(['M', a, lo - (a - x)], ['L', b, lo - (b - x)]);
  }
  cv.line(lines, c(hex, 0.34), 0.8);
  for (const y of [hi, lo]) neon(cv, ui, [['M', x0, y], ['L', x1, y]], hex, 1.3, 0.6);
}

function drawDiagram(cv, ui, look, s, h, hot, courses) {
  const { c } = ui;
  const { x0, x1, top, bottom, mark, axis } = PLOT;
  const { xOf, tall, hiOf, labels } = layout(s, courses);
  const cx = xOf(s.cursor.min);
  const colorOf = (id) => look[id] || look.event;

  // Graph paper: a faint line every hour, a clearer one every three.
  const hours = [];
  for (let m = Math.ceil(s.from / HOUR) * HOUR; m <= s.to; m += HOUR) hours.push(m);
  rects(cv, ui, hours.filter((m) => m % 180).map((m) => [xOf(m), top - 3, 0.4, bottom - top + 4]), c(look.grid, 0.07));
  rects(cv, ui, hours.filter((m) => m % 180 === 0).map((m) => [xOf(m), top - 3, 0.4, bottom - top + 6]), c(look.grid, 0.2));
  for (const m of hours.filter((v) => v % 180 === 0)) mid(cv, T.pad2(m / HOUR), xOf(m), axis + 5, { size: SMALL, color: c(look.sec), design: 'Monospaced', align: 'center', w: 24 });

  // CLK: one pulse an hour. It makes the hours easy to count.
  const clk = [['M', x0, hiOf(0) + tall]];
  for (let m = s.from; m < s.to; m += HOUR) clk.push(['L', xOf(m), hiOf(0) + tall], ['L', xOf(m), hiOf(0)], ['L', xOf(m + 30), hiOf(0)], ['L', xOf(m + 30), hiOf(0) + tall]);
  clk.push(['L', x1, hiOf(0) + tall]);
  neon(cv, ui, clk, look.clk, 1.1, 0.45);

  s.rows.forEach((r, k) => {
    const hi = hiOf(k + 1);
    const lo = hi + tall;
    const color = colorOf(r.id);
    if (r.pulses.some((p) => p.unknown)) { hatch(cv, ui, x0, x1, hi, lo, color); return; }
    for (const p of r.pulses) {
      // Light falling from the top of the pulse: layers that all start there and reach less and less far.
      const tint = p.hero ? hot : color;
      const alpha = (p.hero ? 0.085 : 0.055) * lightOf(tint) * (look.fill || 1);
      const layers = 8;
      for (let i = 1; i <= layers; i++) rects(cv, ui, [[xOf(p.a), hi, endOf(p, xOf) - xOf(p.a), (tall * i) / layers]], c(tint, alpha));
    }
    neon(cv, ui, trace(r, xOf, hi, lo), color, 1.5, 0.85);
  });

  // The pulse everything is waiting for, in the colour of the big time.
  const target = h.at && (s.edge != null || !s.cursor.now) ? (s.edge == null ? s.cursor.min : s.edge) : null;
  s.rows.forEach((r, k) => {
    for (const p of r.pulses.filter((q) => q.hero)) neon(cv, ui, pulse(p, xOf, hiOf(k + 1), hiOf(k + 1) + tall), hot, 1.9, 1.25);
  });

  // What is over today fades out.
  if (s.cursor.now && cx > x0 + 1) rects(cv, ui, [[x0 - 4, top - 3, cx - x0 + 4, bottom - top + 4]], c(mix(look.bg[0], look.bg[1], 0.5), 0.52));

  // The dashed cursors never run through a word. On tomorrow's diagram there is only one, on what it marks.
  const main = s.cursor.now ? look.text : target != null ? hot : colorOf(s.cursor.row);
  const dash = (x, color, alpha) => {
    const list = [];
    for (let y = mark + 9; y < bottom; y += 5) if (!labels.some((l) => x > l.x - 2.5 && x < l.x + l.w + 2.5 && y + 3 > l.y - 6.5 && y < l.y + 6.5)) list.push([x - 0.4, y, 0.8, 2.8]);
    rects(cv, ui, list, c(color, alpha));
  };
  const flag = (x, color) => cv.fill([['M', x - 4.6, mark], ['L', x + 4.6, mark], ['L', x, mark + 7], ['Z']], c(color));
  const ex = s.cursor.now && target != null ? xOf(target) : null;
  if (ex != null) dash(ex, hot, 0.75);
  dash(cx, main, 0.95);

  // Δt, measured the way a scope does it: from now to the edge everybody is waiting for.
  const my = mark + 3.4;
  const [a, b] = target == null ? [0, 0] : s.cursor.now ? [cx + 6.5, ex - 6.5] : [x0, cx - 6.5];
  if (b - a > 2) {
    const word = b - a > 24 ? estimate('Δt', TINY) + 5 : 0;
    const m = (a + b) / 2;
    for (const [p, q] of word ? [[a, m - word / 2], [m + word / 2, b]] : [[a, b]]) cv.line([['M', p, my], ['L', q, my]], c(hot, 0.8), 0.9);
    if (!s.cursor.now) cv.fill([['M', x0 + 4.5, my - 3], ['L', x0 - 0.5, my], ['L', x0 + 4.5, my + 3], ['Z']], c(hot, 0.9));
    if (word) mid(cv, 'Δt', m, my, { size: TINY, color: c(hot), weight: 'medium', align: 'center', w: 20 });
  }
  if (ex != null) flag(ex, hot);
  flag(cx, main);

  // An arrow on the edge itself, the way data sheets mark the one that counts.
  s.rows.forEach((r, k) => {
    const p = r.pulses.find((q) => q.hero && !q.point);
    if (!p || target == null) return;
    const y = hiOf(k + 1) + tall / 2;
    const way = p.b === target ? 1 : -1;
    const x = xOf(target);
    cv.fill([['M', x - ARROW, y - 2.4 * way], ['L', x + ARROW, y - 2.4 * way], ['L', x, y + 3 * way], ['Z']], c(look.text));
  });

  // Names, and what each signal reads at the cursor, like the value column of an analyser.
  mid(cv, `${s.tomorrow ? '明天' : '今天'} ${T.md(s.key)}`, 18, my, { size: SMALL, color: c(look.sec), w: 56 });
  const side = (name, i, color, v) => {
    const y = hiOf(i) + tall / 2;
    mid(cv, name, 18, y, { size: 11.5, color: c(color), weight: 'semibold', design: CJK_RE.test(name) ? '' : 'Monospaced', w: 40 });
    mid(cv, v, x0 - 9, y, { size: LABEL, color: v === '0' ? c(look.sec, 0.8) : c(look.text), weight: 'medium', design: 'Monospaced', align: 'right', w: 12 });
  };
  side('CLK', 0, look.clk, s.cursor.min % HOUR < 30 ? '1' : '0');
  s.rows.forEach((r, k) => side(r.name, k + 1, colorOf(r.id), valueAt(r, s.cursor.min)));

  for (const l of labels) {
    if (l.plate) rects(cv, ui, [[l.x - 5, l.y - 6.5, l.w + 10, 13]], c(mix(look.bg[0], look.bg[1], 0.5), 0.9));
    const color = l.quiet ? c(look.sec) : l.warn && !l.past ? c(look.stock) : c(look.text, l.past ? 0.64 : l.soft ? 0.85 : 1);
    const x = l.align === 'center' ? l.x + l.w / 2 : l.align === 'right' ? l.x + l.w : l.x;
    mid(cv, l.text, x, l.y, { size: l.size, color, weight: l.soft ? 'regular' : 'semibold', align: l.align, w: l.w + 14 }); // some slack: widths are estimates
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
// The line above the big time. null = no edge to wait for, so no little step in front of it either.
function edgeWord(h) {
  if (h.id === 'done:exams') return ['傳輸完成', null];
  if (h.kind === 'free') return ['整天低電位', null];
  if (h.rest) return ['維持高電位', null];
  if (h.id === 'setup:term') return ['沒有訊號', null];
  if (h.big === '過期') return ['已經逾時', null];
  return falls(h) ? ['下一個下降緣', 'fall'] : ['下一個上升緣', 'rise'];
}
const HERO_ROW = { exam: 'exam', now: 'class', class: 'class', event: 'event', opening: 'event', deadline: 'event', date: 'event', todo: 'event', review: 'event', term: 'off', free: 'off' };
const heroColor = (look, h) => (h.color === 'red' ? look.exam : look[HERO_ROW[h.kind]] || look.class);

const barLook = (look) => ({ bg: [look.grid, 0.13], fg: look.text, onBg: look.accent, onFg: look.bg[0], r: 8, edge: [look.grid, 0.22] });

function skin(ui, env) {
  const look = lookOf(env);
  const { c } = ui;
  return {
    gradient: ui.gradient([[0, c(look.bg[0])], [1, c(look.bg[1])]]), card: c(look.grid, 0.09), text: c(look.text), sec: c(look.sec), ter: c(look.sec, 0.75), accent: c(look.accent), r: 9, bar: barLook(look),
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
  drawDiagram(cv, ui, look, s, h, hot, courses);
  drawGlass(cv, ui, look);

  const w = new ui.sc.ListWidget();
  w.backgroundColor = c(look.bg[0]);
  w.backgroundImage = cv.done();
  w.setPadding(15, 18, 12, 18);

  const line = ui.row(w, { gap: 5, h: 15 });
  const [word, step] = edgeWord(h);
  if (step) {
    const g = line.addImage(edgeIcon(ui, c(hot), step === 'fall'));
    g.imageSize = new ui.sc.Size(13, 10);
  }
  ui.text(line, word, LABEL, c(look.sec), { weight: 'medium' });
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
  // Without a place: the date, as the time and "明天" are already there.
  const where = h.place ? `${h.place}${h.placeNote ? `（${h.placeNote}）` : ''}` : h.at ? T.mdw(T.dateKey(h.at)) : h.when;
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

  const next = ui.row(w, { h: 14, gap: 0 });
  const facts = factLine(f, { room: 329 - 36, courses, rain: s.rows.some((r) => r.id === 'rain'), drawn: drawnIds(s) });
  facts.forEach((q, k) => {
    if (k) ui.fill(next);
    const cell = ui.row(next, { gap: 4 });
    ui.tap(cell, { url: q.url || env.link(q.tab) }, q.title);
    if (q.name) ui.text(cell, q.name, LABEL, c(look.sec));
    ui.text(cell, q.when, LABEL, c(q.tab !== 'weather' ? look.text : q.warn ? look.stock : look.sun), { weight: 'medium' });
  });
  if (facts.length < 2) ui.fill(next); // one fact stays left, and no stack is ever empty
  ui.space(w, 9);
  env.bar(w, barLook(look));
  return w;
}

module.exports = { skin, render, layout, placeLabels, factLine, edgeWord, LOOKS, PLOT, GAP };
