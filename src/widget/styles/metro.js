'use strict';
// 捷運路線圖: everything ahead is a station on the orange line, in order of time; the next one is on the LED
// sign, and where the red line crosses it is news from the stock market. metro-lines.js works out where
// everything goes. The map is one drawing, the sign another; the time, the countdown and the taps are native.

const T = require('../../lib/time');
const { createCanvas, estimate, fitSize, clip } = require('../draw');
const { variantOf, CJK_RE } = require('./shorten');
const { plan, along, course, isRunning, widthOf, W, H, MAIN, THIN, EDGE, WHEN, HERO } = require('./metro-lines');

const DOTS = 'metro-led-1.png'; // the dark mask between the lamps of the sign
const SIGN = { w: 320, h: 92, pad: 16, row: 17 };
const AMBER = { hot: '#FFCB66', glow: '#FF9A17' };
const GREEN = { hot: '#A6FFC0', glow: '#2FE070' };
const RED = { hot: '#FFA79C', glow: '#FF3B2E' };

// rim: the edge of stations and trains; edge: between crossing lines
const LOOKS = [
  { // 夜
    bg: '#101A2E', edge: '#0C1424', rim: '#0C1424', sea: ['#16335F', '#0F2140'], shore: '#2C5590', text: '#FFFFFF', sub: '#C2D1E8', soon: '#FFC66E', late: '#FF9FAA', market: '#FFB3BC',
    main: '#FF9E1B', shine: '#FFC66E', red: '#F2364B', lines: ['#12B981', '#2E7CF6', '#8B6CF0'], metal: ['#7A8492', '#1D232B'], bar: { bg: '#FFFFFF', fg: '#101A2E', onBg: '#FF9E1B', onFg: '#101A2E', r: 8, edge: null },
  },
  { // 日
    bg: '#F5F2EA', edge: '#F5F2EA', rim: '#20252D', sea: ['#CBE3EF', '#DDEDF3'], shore: '#8DBBD2', text: '#16191F', sub: '#4E5663', soon: '#A84300', late: '#C4122F', market: '#C4122F',
    main: '#FA8A16', shine: '#FFC98A', red: '#E3172F', lines: ['#008C5F', '#0070BD', '#8246AF'], metal: ['#8C95A1', '#2A3038'], bar: { bg: '#20252D', fg: '#FFFFFF', onBg: '#FA8A16', onFg: '#16191F', r: 8, edge: null },
  },
  { // 湖水綠
    bg: '#0A2B2C', edge: '#061D1E', rim: '#061D1E', sea: ['#14494B', '#0D3537'], shore: '#2F807D', text: '#FFFFFF', sub: '#BFDAD5', soon: '#FFCE7A', late: '#FFA3A3', market: '#FFB7B0',
    main: '#FF9E1B', shine: '#FFD08A', red: '#FF4A4A', lines: ['#F3D250', '#4BB9F2', '#A8E05F'], metal: ['#7B918F', '#172524'], bar: { bg: '#F6F1E3', fg: '#0A2B2C', onBg: '#FF9E1B', onFg: '#0A2B2C', r: 8, edge: null },
  },
  { // 夜紫
    bg: '#211733', edge: '#160E25', rim: '#160E25', sea: ['#3A2760', '#2B1C49'], shore: '#6E52A6', text: '#FFFFFF', sub: '#D0C6E8', soon: '#FFC66E', late: '#FFA0B4', market: '#FFB0C4',
    main: '#FF9630', shine: '#FFC98F', red: '#FF3D64', lines: ['#2BD0BE', '#6D8BFF', '#D77BF0'], metal: ['#857C99', '#211B2C'], bar: { bg: '#FFFFFF', fg: '#211733', onBg: '#FF9630', onFg: '#211733', r: 8, edge: null },
  },
];
const lookOf = (env) => LOOKS[variantOf(env, LOOKS.length)];
const mix = (a, b, t) => `#${[1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('')}`;

// Text by its middle: Chinese sits lower in its line than digits do.
const mid = (cv, str, x, y, o) => cv.text(str, x, y - o.size * (CJK_RE.test(str) ? 0.68 : 0.6), o);

// ---------------------------------------------------------------- the sign

// { label, tone, day, right, lines: [1 or 2], size }
function signWords(h, p) {
  const label = h.rest ? h.label.replace(/還有$/, '線') : h.big === '過期' ? '過站了' : isRunning(h) ? '本站' : h.big === '現在' ? '到站了' : h.kind === 'term' ? '終點站' : h.kind === 'free' ? h.label
    : p.stations.some((s) => s.side === 'before') ? '下一大站' : '下一站';
  const day = h.target && h.day && h.day !== '今天' ? h.day : '';
  const wide = SIGN.w - 2 * SIGN.pad;
  const title = h.title;
  const size = fitSize(title, wide, 33, 23, 'bold');
  // Without a countdown: the date, unless the yellow sign has it already.
  const dated = !h.place && p.exit;
  const right = h.target ? h.verb : h.rest ? h.progressLabel : dated ? (h.kind === 'term' || h.big === '過期' ? h.label : h.day) : h.when && h.when !== h.big ? h.when : '';
  const out = { label, tone: h.big === '過期' ? RED : GREEN, day, right, lines: [title], size };
  if (estimate(title, size, 'bold') <= wide) return out;
  // Two smaller lines; the first ends at a gap if there is one near its end.
  out.size = 18.5;
  let n = 1;
  while (n < title.length && estimate(title.slice(0, n + 1), out.size, 'bold') <= wide) n += 1;
  const gap = Math.max(...[' ', '/', '）', '、', '，'].map((ch) => title.lastIndexOf(ch, n - 1)));
  const cut = gap > n * 0.4 ? gap + 1 : n;
  out.lines = [title.slice(0, cut).trim(), clip(title.slice(cut).trim(), wide, out.size, 'bold')].filter(Boolean);
  return out;
}

const RING = [1.3, 2.8].flatMap((r) => Array.from({ length: 8 }, (_, i) => [r * Math.cos((i * Math.PI) / 4), r * Math.sin((i * Math.PI) / 4)]));

function signPicture(ui, k, s, dots) {
  const { c } = ui;
  const { w, h, pad } = SIGN;
  const cv = createCanvas(ui, w, h, { scale: 3 });
  // A metal frame with the light from above.
  cv.round(0, 0, w, h, 13, c(k.metal[1]));
  cv.round(0, 0, w, h - 16, 13, c(k.metal[0]));
  for (let i = 0; i < 20; i++) cv.rect(0, 13 + i * 3.3, w, 3.4, c(mix(k.metal[0], k.metal[1], (i + 1) / 20)));
  cv.round(9, 0.6, w - 18, 1, 0.5, c('#FFFFFF', 0.4));
  cv.round(4, 4, w - 8, h - 8, 9.8, c('#030303'));
  cv.round(5, 5, w - 10, h - 10, 9, c('#0A0705'));
  cv.round(7, 7, w - 14, h - 14, 6, c('#33240F')); // lamps that are off

  const words = [{ t: s.label, x: pad, y: 24.5, size: SIGN.row, tone: s.tone, align: 'left', w: 100 }];
  const after = pad + widthOf(s.label, SIGN.row) + 9;
  if (s.day) words.push({ t: s.day, x: after, y: 24.5, size: SIGN.row, tone: AMBER, align: 'left', w: 80 });
  if (s.right) words.push({ t: s.right, x: w - pad, y: 24.5, size: SIGN.row, tone: AMBER, align: 'right', w: w - pad - after - 4, min: 11 });
  const [one] = s.lines;
  if (s.lines.length === 1 && one.length > 1 && one.length <= 5 && [...one].every((ch) => CJK_RE.test(ch))) {
    // Short names are spaced out, as on real signs.
    const step = Math.min(56, (w - 2 * pad - s.size) / (one.length - 1));
    [...one].forEach((ch, i) => words.push({ t: ch, x: pad + i * step, y: 61, size: s.size, tone: AMBER, align: 'left', w: 50 }));
  } else s.lines.forEach((t, i) => words.push({ t, x: pad, y: s.lines.length === 1 ? 61 : 50 + i * 22.5, size: s.size, tone: AMBER, align: 'left', w: w - 2 * pad + 4 }));
  const say = (q, color, dx = 0, dy = 0) => mid(cv, q.t, q.x + dx, q.y + dy, { size: q.size, color, weight: 'bold', align: q.align, w: q.w, min: q.min });
  for (const q of words) for (const [dx, dy] of RING) say(q, c(q.tone.glow, 0.075), dx, dy);
  for (const q of words) say(q, c(q.tone.hot));
  if (dots) cv.image(dots, 5, 5, w - 10, h - 10);
  else {
    // The same grid from straight lines while the picture isn't on the phone yet.
    const grid = new ui.sc.Path();
    for (let x = 7; x < w - 7; x += 2) grid.addRect(new ui.sc.Rect(Math.round(x * 3), 21, 2, (h - 14) * 3));
    for (let y = 7; y < h - 7; y += 2) grid.addRect(new ui.sc.Rect(21, Math.round(y * 3), (w - 14) * 3, 2));
    cv.g.addPath(grid);
    cv.g.setFillColor(c('#0A0705', 0.86));
    cv.g.fillPath();
  }
  // The glow between and around the lamps.
  for (const q of words) for (const [dx, dy] of RING.slice(0, 8)) say(q, c(q.tone.glow, 0.05), dx, dy);
  for (const q of words) say(q, c(q.tone.hot, 0.42));
  return cv.done();
}

// ---------------------------------------------------------------- the map

function drawLine(cv, c, k, pts, color) {
  const { cmds } = course(pts, 11);
  cv.line(cmds, c(k.edge), THIN + 2 * EDGE);
  cv.line(cmds, c(color), THIN);
}

// A rounded box in the train's own measures (along the line, across it), so that it bends with the line.
function onLine(road, s, [a0, o0, a1, o1], rear, front) {
  const list = [];
  const arc = (a, o, r, from) => { for (let i = 0; i <= 5; i++) { const q = ((from + i * 18) * Math.PI) / 180; list.push([a + r * Math.cos(q), o + r * Math.sin(q)]); } };
  const side = (o, from, to) => { const n = Math.max(1, Math.round(Math.abs(to - from) / 5)); for (let i = 1; i < n; i++) list.push([from + ((to - from) * i) / n, o]); };
  arc(a0 + rear, o0 + rear, rear, 180);
  side(o0, a0 + rear, a1 - front);
  arc(a1 - front, o0 + front, front, 270);
  arc(a1 - front, o1 - front, front, 0);
  side(o1, a1 - front, a0 + rear);
  arc(a0 + rear, o1 - rear, rear, 90);
  return [...list.map(([a, o], i) => { const [x, y, dx, dy] = along(road, s + a); return [i ? 'L' : 'M', x - dy * o, y + dx * o]; }), ['Z']];
}

function drawTrain(cv, c, k, road, s) {
  const part = (b, color, rear = 1.5, front = 1.5) => cv.fill(onLine(road, s, b, rear, front), c(color));
  part([-25.2, -13, 25.2, 13], k.rim, 9, 12);
  part([-23, -10.8, 23, 10.8], '#FFFFFF', 7, 10);
  part([13.5, -10.8, 23, 10.8], '#1A2230', 0.5, 9.4);
  for (const a of [-18.5, -8, 2.5]) part([a, -6.6, a + 8, 0.6], '#1A2230');
  part([-21, 4, 12.5, 6.6], k.main, 0.5, 0.5);
}

function drawMap(cv, ui, k, p) {
  const { c } = ui;
  cv.rect(0, 0, W, H, c(k.bg));
  // Water: 西子灣 lies at the end of the orange line.
  const [a, b, d, e] = p.sea;
  const way = Math.sign(b[0] - a[0]);
  for (let i = 0; i < 10; i++) cv.fill([['M', a[0], a[1] + i * 9], ['L', b[0] - way * i * 2, b[1] + i * 9], ['L', d[0] - way * i * 11, d[1]], ['L', ...e], ['Z']], c(mix(k.sea[0], k.sea[1], i / 9)));
  cv.line([['M', ...a], ['L', ...b], ['L', ...d]], c(k.shore), 1.5);

  for (const l of p.lines) drawLine(cv, c, k, l.pts, k.lines[l.tone]);
  // Both halves first in the dark, so the line has no seam at the station.
  for (const arm of p.red) cv.line(course(arm, 11).cmds, c(k.edge), THIN + 2 * EDGE);
  for (const arm of p.red) cv.line(course(arm, 11).cmds, c(k.red), THIN);
  cv.line(p.road.cmds, c(k.edge), MAIN + 2 * EDGE);
  cv.line(p.road.cmds, c(k.main), MAIN);
  cv.line(p.road.cmds, c(k.shine, 0.6), 2);

  for (const s of p.stations) {
    const { x, y, market } = s;
    cv.circle(x, y, s.r, c(k.rim));
    cv.circle(x, y, market ? 10 : 6.8, c('#FFFFFF'));
    if (market) cv.circleLine(x, y, 6.2, c(k.red), 3.6);
    else if (s.item.overdue) cv.circle(x, y, 3.4, c(k.red));
  }
  const [hx, hy] = p.hero;
  cv.circle(hx, hy, HERO, c(k.rim));
  cv.circle(hx, hy, 21.3, c('#FFFFFF'));
  cv.circleLine(hx, hy, 14.5, c(k.main), 7);
  cv.circle(hx, hy, 4.2, c(k.rim));
  drawTrain(cv, c, k, p.road, p.train);

  if (p.exit) {
    const { x, y, w, h, words } = p.exit;
    cv.round(x - 2.5, y - 2.5, w + 5, h + 5, 7, c(k.edge));
    cv.round(x, y, w, h, 5, c('#FFD21F'));
    words.forEach((t, i) => mid(cv, t, x + w / 2, y + 4 + 7.5 + i * 15, { size: 12, color: c('#111111'), weight: 'bold', align: 'center', w: w - 4 }));
  }
  const tone = (s) => (s.item.overdue ? k.late : s.market ? k.market : s.item.days <= 1 && !s.item.tentative ? k.soon : k.sub);
  const write = (l, str, dy, o) => mid(cv, str, l.align === 'center' ? l.x0 + l.w / 2 : l.align === 'right' ? l.x0 + l.w : l.x0, l.y0 + dy, { align: l.align, w: l.w + 12, ...o });
  for (const s of p.stations) {
    const l = s.label;
    if (l.lines === 1) { write(l, `${l.name} ${s.when}`, 7, { size: l.size, color: c(s.market || s.item.overdue ? tone(s) : k.text), weight: 'bold' }); continue; }
    write(l, l.name, 6.8, { size: l.size, color: c(k.text), weight: 'bold' });
    write(l, s.when, 20, { size: WHEN, color: c(tone(s)), weight: 'semibold' });
  }
  if (p.now) write(p.now, '現在', 7, { size: 11.5, color: c(k.sub), weight: 'semibold' });
  cv.round(12.5, 307.5, W - 25, 35, 10.5, c(k.bg)); // the lines pass behind the buttons
}

// ---------------------------------------------------------------- widget

const art = () => [DOTS];

function skin(ui, env) {
  const k = lookOf(env);
  const { c } = ui;
  const light = k === LOOKS[1];
  return { bg: c(k.bg), card: light ? c('#FFFFFF') : c('#FFFFFF', 0.09), text: c(k.text), sec: c(k.sub), ter: c(k.sub, 0.8), accent: c(light ? '#AD4700' : k.main), r: 10, bar: k.bar };
}

// Which thing each strip of the map belongs to, from left to right: [{ x0, x1, to }]
function cells(targets, y, keep) {
  const out = [];
  for (let x = 4; x < W; x += 8) {
    let to = null;
    let best = 1e9;
    for (const t of targets) for (const [x0, y0, x1, y1] of t.boxes) { const d = Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(y0 - y, 0, y - y1)); if (d < best) [best, to] = [d, t]; }
    if (keep && x > keep.x0 && x < keep.x1) to = keep.to;
    const last = out[out.length - 1];
    if (last && last.to === to) last.x1 = x + 4;
    else out.push({ x0: x - 4, x1: x + 4, to });
  }
  return out;
}

function render(ui, f, env) {
  const { c } = ui;
  const k = lookOf(env);
  const h = f.hero;
  const wx = f.weather;
  const sky = wx ? [`${wx.day === '明天' ? '明天 ' : ''}${wx.range}`, wx.need ? '要帶傘' : ''].filter(Boolean) : [];
  const p = plan(f, variantOf(env, LOOKS.length), {
    courses: (env.ctx.courses && env.ctx.courses.courses) || [], target: h.target ? T.mdw(T.dateKey(h.target)) : '', wx: sky.length ? 20 + sky.reduce((a, s) => a + estimate(s, 12.5, 'semibold') + 5, 0) : 0,
  });
  const cv = createCanvas(ui, W, H, { opaque: true });
  drawMap(cv, ui, k, p);
  const words = signWords(h, p);

  const w = new ui.sc.ListWidget();
  w.backgroundColor = c(k.bg);
  w.backgroundImage = cv.done();
  w.setPadding(14, 0, 12, 0);
  const open = { url: h.url || env.link(h.tab), title: h.title };

  const top = ui.row(w);
  ui.fill(top);
  const sign = ui.col(top, { w: SIGN.w, h: SIGN.h, pad: [11, SIGN.pad, 0, SIGN.pad], image: signPicture(ui, k, words, env.art[DOTS]) });
  ui.tap(sign, open, h.title);
  const row = ui.row(sign, { h: 27 });
  ui.fill(row);
  if (h.target) {
    ui.timer(row, h.target, env.now, SIGN.row, c(AMBER.hot), { weight: 'semibold', design: 'Monospaced', shadow: { color: c(AMBER.glow, 0.9), radius: 5 } });
    ui.space(row, Math.ceil(widthOf(words.right, SIGN.row)) + 6); // the word after it is part of the sign
  }
  ui.fill(sign);
  ui.fill(top);

  // Over the map: the time, and invisible cells that open what is drawn below them.
  const hero = { ...open, boxes: [[p.hero[0] - HERO, p.hero[1] - HERO, p.hero[0] + HERO, p.hero[1] + HERO], ...(p.exit ? [[p.exit.x, p.exit.y, p.exit.x + p.exit.w, p.exit.y + p.exit.h]] : [])] };
  const targets = [hero, ...p.stations.map((s) => ({ url: s.item.url || env.link(s.item.tab), title: s.item.title, boxes: [[s.x - s.r, s.y - s.r, s.x + s.r, s.y + s.r], [s.label.x0, s.label.y0, s.label.x0 + s.label.w, s.label.y0 + s.label.h]] }))];
  const strip = (parent, y, o, keep, draw) => {
    const line = ui.row(parent, o);
    const list = cells(targets, y, keep);
    list.forEach((q, i) => {
      const cell = ui.row(line, { w: i < list.length - 1 ? q.x1 - q.x0 : 0, h: o.h || 0, align: 'center' });
      ui.tap(cell, { url: q.to.url }, q.to.title);
      if (keep && q.to === keep.to && q.x1 > keep.x0 && q.x0 < keep.x1) draw(cell, q);
      else ui.fill(cell);
    });
    return line;
  };
  // The time keeps its distance to the sign or, low on the map, to the buttons; whatever another
  // iPhone is higher or lower goes to the other side.
  const t = p.time;
  const [head, foot] = [t.y - 106, 283 - t.y - 66];
  const bands = (y, h) => {
    const n = Math.max(1, Math.round(h / 34));
    for (let i = 0; i < n; i++) {
      const band = ui.col(w);
      ui.fill(band);
      strip(band, y + (h * (i + 0.5)) / n, { h: 12 });
      ui.fill(band);
    }
  };
  if (head > foot) bands(106, head); else ui.space(w, head);
  strip(w, t.y + 33, { h: 66 }, { x0: t.x - 8, x1: t.x + t.w + 8, to: { ...open } }, (cell, q) => {
    const last = q.x1 >= W;
    if (t.right) ui.fill(cell); else ui.space(cell, Math.max(0, t.x - q.x0));
    const inner = ui.row(cell, { align: 'bottom', gap: 4 });
    ui.text(inner, h.big, t.size, c(k.text), { weight: 'heavy', design: 'Rounded', scale: 0.5, shadow: { color: c(k.bg), radius: 6 } });
    if (h.unit) ui.text(ui.col(inner, { pad: [0, 0, 9, 0] }), h.unit, 21, c(k.text), { weight: 'bold' });
    if (t.right) ui.space(cell, Math.max(0, (last ? W : q.x1) - t.x - t.w)); else ui.fill(cell);
  });
  if (head > foot) ui.space(w, foot); else bands(t.y + 66, foot);
  const last = ui.row(w, { h: 20, pad: [0, 18, 0, 18] });
  if (p.right || !sky.length) ui.fill(last);
  if (sky.length) {
    const s = ui.row(last, { gap: 5, h: 20 });
    ui.tap(s, { url: env.link('weather') }, '天氣');
    ui.icon(s, wx.icon, 15, c(/^(sun|moon)|cloud\.sun|cloud\.moon/.test(wx.icon) ? (k === LOOKS[1] ? '#D98200' : '#FFD84A') : k.sub));
    sky.forEach((x, i) => ui.text(s, x, 12.5, c(i ? k.soon : k.text), { weight: 'semibold' }));
    if (!p.right) ui.fill(last);
  }
  ui.space(w, 8);
  env.bar(ui.row(w, { pad: [0, 16, 0, 16] }), k.bar);
  return w;
}

module.exports = { art, skin, render, signWords, LOOKS };
