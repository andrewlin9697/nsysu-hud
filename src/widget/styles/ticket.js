'use strict';
// 高鐵車票: the ride from the calendar as a paper ticket whose stub counts down, the line 南港–左營 with the
// user's stops lit up below it, then what comes next. Without a ride (preview) the hero is printed on
// the ticket. The ticket and the line are drawn; every word that matters is native text on top.

const T = require('../../lib/time');
const { createCanvas, estimate, clip } = require('../draw');
const { brief, itemName, whenShort, variantOf, CJK_RE } = require('./shorten');

const STATIONS = ['南港', '台北', '板橋', '桃園', '新竹', '苗栗', '台中', '彰化', '雲林', '嘉義', '台南', '左營'];

const LOOKS = [
  { bg: ['#1A2F50', '#0B1424'], paper: '#FBF6EC', weave: '#F2E7D1', ink: '#1D1B18', soft: '#6A6055', head: '#C9480A', chip: '#EADFCB', stub: '#F2690F', lamp: '#FF8A3A', hot: '#FFB27A' }, // 橘
  { bg: ['#12403A', '#071A18'], paper: '#F8F7EC', weave: '#E8EBD6', ink: '#17201C', soft: '#58645C', head: '#0A7455', chip: '#DBE6D2', stub: '#0B8562', lamp: '#35D3A0', hot: '#8FE8C6' }, // 綠
  { bg: ['#4A2140', '#1A0C1C'], paper: '#FDF5EF', weave: '#F6E3DC', ink: '#231619', soft: '#6F5A5E', head: '#BE2A4E', chip: '#F3DBD7', stub: '#D8365B', lamp: '#FF7391', hot: '#FFA9BA' }, // 莓紅
];

// The ticket keeps its colour over midnight: the ride's own day decides.
function lookOf(env) {
  const tk = env.ctx.ticket;
  const ahead = tk ? Math.max(0, T.diffDays(env.ctx.today, tk.key)) : 0;
  return LOOKS[variantOf({ day: Math.abs(env.day || 0) + ahead }, LOOKS.length)];
}

// ---------------------------------------------------------------- what is printed

/**
 * { head, date, big, unit, route: [from, to], arrive, line, chips, seed, stub }
 * stub: { top, target | word, foot, icon }. Anything unknown is simply not on the ticket.
 */
function printed(f, ctx) {
  const tk = ctx.ticket;
  if (tk) {
    return {
      head: tk.train || '高鐵', date: T.mdw(tk.key), big: tk.time, unit: '', route: [tk.from, tk.to].filter(Boolean), arrive: tk.arriveAt ? `${T.hm(tk.arriveAt)} 到` : '', line: '',
      chips: [tk.car && `${tk.car} 車`, tk.seat].filter(Boolean), seed: `${tk.train || ''}${tk.key}${tk.time}`,
      stub: tk.gone ? { top: '', word: '已開車', foot: '', icon: 'tram.fill' } : { top: '還有', target: tk.departAt, foot: '後開車' },
    };
  }
  const h = f.hero;
  // "還有 9 天", "寒假過了 13%" → the number large, like the hours on a stub.
  const m = /^(\D+?)\s*(\d+%?)\s*(\D*)$/.exec(h.progressLabel || '');
  return {
    head: h.label, date: h.target ? T.mdw(T.dateKey(h.target)) : h.when && h.when !== h.big && /\//.test(h.when) ? h.when : f.date, big: h.big, unit: h.unit, route: [], arrive: '', line: h.title,
    chips: h.place ? [h.place] : [], seed: `${h.id || h.title}`,
    stub: h.target ? { top: '還有', target: h.target, foot: h.verb } : m ? { top: m[1].trim(), word: m[2], foot: m[3].trim() } : { top: '', word: h.day || f.weekday, foot: '', icon: h.icon },
  };
}

// The hero as one of the things below the ticket, when it isn't the ride itself.
function heroThing(h, courses) {
  const clock = /^\d{1,2}:\d{2}$/.test(h.big);
  const when = h.kind === 'now' || h.verb === '後結束' ? `到 ${h.big}` : clock ? `${h.day && h.day !== '今天' ? `${h.day} ` : ''}${h.big}` : h.unit ? `${h.big} ${h.unit}` : h.big;
  return { name: brief(h.title, 7, courses), when, url: h.url, tab: h.tab, title: h.title, hot: h.color === 'red', target: h.target, verb: h.verb };
}

/** Up to three things after the ride: [{ name, when, url, tab, title, hot, target? }] */
function nextThings(f, ctx) {
  const courses = (ctx.courses && ctx.courses.courses) || [];
  const tk = ctx.ticket;
  const h = f.hero;
  const mine = h.kind === 'ride' && (!tk || h.id === tk.id);
  const things = f.items.filter((i) => !tk || i.id !== tk.id).map((i) => ({
    name: itemName(i, 7, courses), when: i.overdue ? '已過期' : whenShort(i), url: i.url, tab: i.tab, title: i.title, hot: i.overdue || i.color === 'red',
  }));
  if (tk && !mine && h.kind !== 'free') things.splice(h.kind === 'term' ? 3 : 0, 0, heroThing(h, courses)); // the first day of term can wait
  return things.slice(0, 3);
}

// ---------------------------------------------------------------- drawing

const PIC = { w: 328, h: 194 }; // the ticket and a little room for its shadow
const TICKET = { x: 4, y: 1, w: 320, h: 186, perf: 210, r: 14, notch: 9.5 };
const PAD = 18;
const CHIP = { h: 26, size: 14, bottom: 17 };
const LINE = { w: 320, h: 42, x0: 15, step: 290 / 11, y: 21 };
const K = 0.5523;

// One part of the ticket. Corners clockwise from the top left: positive = rounded, negative = punched out.
function piece(x, y, w, h, [tl, tr, br, bl]) {
  const out = [];
  const corner = (cx, cy, r, ax, ay, bx, by) => {
    const q = Math.abs(r);
    const [x1, y1, x2, y2] = [cx + ax * q, cy + ay * q, cx + bx * q, cy + by * q];
    const k = q * (1 - K);
    out.push([out.length ? 'L' : 'M', x1, y1]);
    if (r > 0) out.push(['C', cx + ax * k, cy + ay * k, cx + bx * k, cy + by * k, x2, y2]);
    else out.push(['C', x1 + bx * q * K, y1 + by * q * K, x2 + ax * q * K, y2 + ay * q * K, x2, y2]);
  };
  corner(x, y, tl, 0, 1, 1, 0);
  corner(x + w, y, tr, -1, 0, 0, 1);
  corner(x + w, y + h, br, 0, -1, -1, 0);
  corner(x, y + h, bl, 1, 0, 0, -1);
  return [...out, ['Z']];
}

const chipWidth = (s) => Math.min(150, Math.ceil(estimate(s, CHIP.size, 'bold')) + 18);

// Only decoration: the bars mean nothing.
function barcode(cv, ui, x, y, w, h, seed) {
  const p = new ui.sc.Path();
  const end = Math.round((x + w) * cv.S);
  let at = Math.round(x * cv.S);
  let n = [...seed].reduce((a, ch) => (a * 31 + ch.codePointAt(0)) % 9973, 7);
  while (at < end) {
    n = (n * 137 + 41) % 9973;
    const bar = Math.min([3, 3, 6, 9][n % 4], end - at);
    p.addRect(new ui.sc.Rect(at, Math.round(y * cv.S), bar, Math.round(h * cv.S)));
    at += bar + [3, 4, 7][Math.floor(n / 7) % 3];
  }
  cv.g.addPath(p);
  cv.g.setFillColor(ui.c('#1D1B18'));
  cv.g.fillPath();
}

function ticketPicture(ui, k, t) {
  const { c } = ui;
  const { x, y, w, h, perf, r, notch } = TICKET;
  const cv = createCanvas(ui, PIC.w, PIC.h, { scale: 3 });
  for (let i = 0; i < 9; i++) { const g = 3.6 - i * 0.9; cv.round(x - g, y + 7 - g, w + 2 * g, h + 2 * g, r + g, c('#000000', 0.05)); }
  cv.fill(piece(x, y, perf, h, [r, -notch, -notch, r]), c(k.paper));
  cv.fill(piece(x + perf, y, w - perf, h, [-notch, r, r, -notch]), c(k.stub));
  // The fine waves of security paper, all in one path per part.
  const waves = (x0, x1) => {
    const out = [];
    for (let j = 0; j < 17; j++) {
      const at = (px) => y + 13 + j * 10 + 4.2 * Math.sin(px / 13 + j * 0.62) + 2.2 * Math.sin(px / 5.6 - j * 0.9);
      for (let px = x0; px <= x1 + 0.1; px += (x1 - x0) / Math.round((x1 - x0) / 4)) out.push([px === x0 ? 'M' : 'L', px, at(px)]);
    }
    return out;
  };
  cv.line(waves(x + 5, x + perf - 11), c(k.weave), 0.8);
  cv.line(waves(x + perf + 11, x + w - 5), c('#FFFFFF', 0.13), 0.8);
  // Where it tears.
  const holes = new ui.sc.Path();
  const n = 23;
  for (let i = 0; i <= n; i++) { const q = 1.15; const cy = y + 16 + (i * (h - 32)) / n; holes.addEllipse(new ui.sc.Rect((x + perf - q) * cv.S, (cy - q) * cv.S, 2 * q * cv.S, 2 * q * cv.S)); }
  cv.g.addPath(holes);
  cv.g.setFillColor(c(k.bg[1], 0.62));
  cv.g.fillPath();
  const chips = t.chips.reduce((a, s) => a + chipWidth(s) + 8, 0);
  const left = x + PAD + chips + (chips ? 5 : 0);
  if (x + perf - PAD - left > 24) barcode(cv, ui, left, y + h - CHIP.bottom - CHIP.h, x + perf - PAD - left, CHIP.h, t.seed);
  return cv.done();
}

const stationX = (i) => LINE.x0 + i * LINE.step;

// A small white train, its nose at the left; `dir` 1 turns it round.
function train(cv, c, mid, y, dir, stripe) {
  const L = 31;
  const at = (x) => (dir < 0 ? mid - L / 2 + x : mid + L / 2 - x);
  const shape = (cmds, color) => cv.fill(cmds.map(([k, ...v]) => [k, ...v.map((n, i) => (i % 2 ? y + n : at(n)))]), color);
  const bar = (a, b, t, h, color) => shape([['M', a, t], ['L', b, t], ['L', b, t + h], ['L', a, t + h], ['Z']], color);
  shape([['M', 0.3, 8.1], ['C', 1, 5.6, 5.4, 0.7, 12, 0.5], ['L', L, 0.5], ['L', L, 9], ['L', 2.2, 9], ['C', 0.8, 9, 0.1, 8.8, 0.3, 8.1], ['Z']], c('#FFFFFF'));
  shape([['M', 6.4, 4.4], ['C', 7.9, 3, 9.2, 2.3, 10.9, 2.1], ['L', 10.9, 4.4], ['Z']], c('#1B2430'));
  for (let i = 0; i < 4; i++) bar(13.4 + i * 4.3, 16.2 + i * 4.3, 2.3, 2.1, c('#1B2430'));
  bar(3.4, L, 6.3, 1.2, c(stripe));
}

/** The whole line with the user's stops. tk may be null: then nothing is lit. */
function linePicture(ui, k, tk) {
  const { c } = ui;
  const cv = createCanvas(ui, LINE.w, LINE.h, { scale: 3 });
  const [a, b] = tk ? [STATIONS.indexOf(tk.from), STATIONS.indexOf(tk.to)] : [-1, -1];
  const y = LINE.y;
  cv.round(stationX(0), y - 1.5, stationX(11) - stationX(0), 3, 1.5, c('#FFFFFF', 0.22));
  if (a >= 0 && b >= 0) {
    const [p, q] = [stationX(Math.min(a, b)), stationX(Math.max(a, b))];
    cv.round(p, y - 5, q - p, 10, 1, c(k.lamp, 0.2));
    cv.round(p, y - 2.5, q - p, 5, 1, c(k.lamp));
  }
  STATIONS.forEach((name, i) => {
    const x = stationX(i);
    const on = i === a || i === b;
    const between = a >= 0 && b >= 0 && i > Math.min(a, b) && i < Math.max(a, b);
    if (on) {
      cv.circle(x, y, 10, c(k.lamp, 0.22));
      cv.circle(x, y, 6.4, c(k.lamp));
      cv.circle(x, y, 3.5, c('#FFFFFF'));
    } else {
      cv.circle(x, y, 3.3, c(between ? '#FFFFFF' : '#A9B4C2'));
      cv.circle(x, y, 1.9, c(between ? k.lamp : k.bg[1]));
    }
    const size = on ? 12 : 10.5;
    cv.text(name, x, 37 - size * 0.68, { size, color: c('#FFFFFF', on ? 1 : 0.62), weight: on ? 'bold' : 'medium', align: 'center', w: 34 });
  });
  // The train waits above the platform. Which way it goes is only known with two stops, or at the end of the line.
  const dir = a >= 0 && b >= 0 ? Math.sign(b - a) : a === 11 ? -1 : a === 0 ? 1 : 0;
  if (dir) train(cv, c, Math.max(16, Math.min(LINE.w - 16, stationX(a) + (tk.gone ? dir * LINE.step * 1.4 : 0))), tk.gone ? y - 13.5 : y - 17.5, dir, k.lamp);
  return cv.done();
}

// ---------------------------------------------------------------- widget

const barLook = (k) => ({ bg: ['#FFFFFF', 0.13], fg: '#FFFFFF', onBg: k.stub, onFg: '#FFFFFF', r: 9 });

function skin(ui, env) {
  const k = lookOf(env);
  const { c } = ui;
  return { gradient: ui.gradient([[0, c(k.bg[0])], [1, c(k.bg[1])]]), card: c('#FFFFFF', 0.1), text: c('#FFFFFF'), sec: c('#FFFFFF', 0.76), ter: c('#FFFFFF', 0.56), accent: c(k.hot), r: 14, bar: barLook(k) };
}

function drawMain(ui, parent, k, t) {
  const { c } = ui;
  const ink = c(k.ink);
  const main = ui.col(parent, { w: TICKET.perf, h: TICKET.h, pad: [8, PAD, CHIP.bottom, 8] });
  const top = ui.row(main, { h: 27, gap: 9 });
  ui.text(top, t.head, 19, c(k.head), { weight: 'bold', design: 'Rounded', scale: 0.6 });
  ui.text(top, t.date, 14, c(k.soft), { weight: 'semibold', scale: 0.7 });
  ui.fill(top);
  const twoLines = estimate(t.line, 20, 'heavy') > 176;
  const plain = !t.route.length && !t.line; // no station known: the time gets the room
  if (plain) ui.fill(main);
  const size = plain ? 62 : (twoLines ? 44 : 57) - (CJK_RE.test(t.big) ? 8 : 0);
  const big = ui.row(main, { h: Math.ceil(size * 1.2), align: 'bottom', gap: 4 });
  ui.text(big, t.big, size, ink, { weight: 'heavy', design: 'Rounded', scale: 0.5 });
  if (t.unit) ui.text(ui.col(big, { pad: [0, 0, 9, 0] }), t.unit, 22, ink, { weight: 'heavy' });
  ui.fill(big);
  if (t.route.length) {
    const stops = ui.row(main, { h: 31, gap: 6 });
    t.route.forEach((name, i) => {
      if (i) ui.text(stops, '→', 21, c(k.head), { weight: 'heavy' });
      ui.text(stops, name, 23, ink, { weight: 'heavy' });
    });
    if (t.arrive) ui.text(stops, t.arrive, 13, c(k.soft), { weight: 'semibold', scale: 0.7 });
    ui.fill(stops);
  } else if (t.line) {
    const name = ui.row(main);
    ui.text(name, t.line, twoLines ? 16 : 20, ink, { weight: 'heavy', lines: twoLines ? 2 : 1, scale: 0.6 });
    ui.fill(name);
  }
  ui.fill(main);
  const foot = ui.row(main, { h: CHIP.h, gap: 8 });
  for (const s of t.chips) {
    const chip = ui.row(foot, { w: chipWidth(s), h: CHIP.h, r: 7, bg: c(k.chip), pad: [0, 7, 0, 7] });
    ui.fill(chip);
    ui.text(chip, s, CHIP.size, ink, { weight: 'bold', scale: 0.6 });
    ui.fill(chip);
  }
  ui.fill(foot); // the barcode is part of the picture
}

function drawStub(ui, parent, t, now) {
  const white = ui.c('#FFFFFF');
  const wide = TICKET.w - TICKET.perf;
  const stub = ui.col(parent, { w: wide, h: TICKET.h, gap: 3 });
  const say = (str, size, o) => ui.centered(stub, (r) => ui.text(r, str, size, white, { weight: 'bold', scale: 0.5, ...o }));
  const { top, target, word, foot, icon } = t.stub;
  ui.fill(stub);
  if (icon) { ui.centered(stub, (r) => ui.icon(r, icon, 30, white)); ui.space(stub, 4); }
  if (top) say(top, 15.5);
  if (target) {
    // As large as the digits still to come allow.
    const size = Math.min(33, Math.floor((188 / ui.timerWidth(target, now, 100)) * 100) / 2);
    ui.centered(stub, (r) => ui.timer(r, target, now, size, white, { weight: 'heavy', design: 'Rounded' }));
  } else say(word, /^\d/.test(word) ? 42 : 23, { weight: 'heavy', design: 'Rounded' });
  if (foot) say(foot, 15.5);
  ui.fill(stub);
}

function render(ui, f, env) {
  const { c } = ui;
  const { ctx } = env;
  const k = lookOf(env);
  const h = f.hero;
  const tk = ctx.ticket;
  const t = printed(f, ctx);
  const white = (a = 1) => c('#FFFFFF', a);

  const w = new ui.sc.ListWidget();
  w.backgroundColor = c(k.bg[1]);
  w.backgroundGradient = ui.gradient([[0, c(k.bg[0])], [1, c(k.bg[1])]]);
  w.setPadding(14, 0, 12, 0);

  const mid = ui.row(w);
  ui.fill(mid);
  const ticket = ui.row(mid, { w: PIC.w, h: PIC.h, pad: [TICKET.y, TICKET.x, PIC.h - TICKET.h - TICKET.y, TICKET.x], image: ticketPicture(ui, k, t), align: 'top' });
  ui.tap(ticket, { url: tk ? env.link('agenda') : h.url || env.link(h.tab) }, tk ? '高鐵車票' : h.title);
  drawMain(ui, ticket, k, t);
  drawStub(ui, ticket, t, env.now);
  ui.fill(mid);

  const line = ui.row(w);
  ui.fill(line);
  const rail = line.addImage(linePicture(ui, k, tk));
  rail.imageSize = new ui.sc.Size(LINE.w, LINE.h);
  ui.fill(line);
  ui.fill(w);

  // What comes next, two in a line; the weather takes the last place.
  const things = nextThings(f, ctx);
  const live = tk && tk.gone && things[0] && things[0].target ? things.shift() : null; // the next thing takes over the countdown
  const cells = things.slice(0, live ? 1 : 3);
  const wx = f.weather;
  if (wx) cells.push({ icon: wx.icon, name: wx.day === '明天' ? '明天' : '', when: wx.need ? `${wx.range} 要帶傘` : wx.range, tab: 'weather', title: '天氣', hot: wx.need });
  if (cells.length < (live ? 2 : 4) && f.noticeCount) cells.push({ name: '新公告', when: `${f.noticeCount} 則`, url: f.notice && f.notice.url, tab: 'agenda', title: '公告' });
  const put = (parent, q, full) => {
    const s = ui.row(parent, { gap: 5, h: 18 });
    ui.tap(s, { url: q.url || env.link(q.tab) }, q.title);
    if (q.icon) ui.icon(s, q.icon, 14, c(/^(sun|moon)|cloud\.sun|cloud\.moon/.test(q.icon) ? '#FFD98A' : '#BFD6EC'));
    // The day is never cut; a long name is.
    const room = (full ? 200 : 158 - (q.icon ? 19 : 0)) - estimate(q.when, 12.5, 'semibold');
    if (q.name) ui.text(s, clip(q.name, room, 12.5, 'medium'), 12.5, white(0.84), { weight: 'medium', scale: 0.75 });
    ui.text(s, q.when, 12.5, c(q.hot ? k.hot : '#FFFFFF'), { weight: 'semibold', scale: 0.75 });
    ui.fill(s);
    if (full && q.target) {
      ui.timer(s, q.target, env.now, 13, c(k.hot), { weight: 'semibold', design: 'Monospaced' });
      ui.text(s, q.verb, 12.5, white(0.84), { weight: 'medium' });
    }
  };
  const lines = [...(live ? [[live]] : [])];
  for (let i = 0; i < cells.length; i += 2) lines.push(cells.slice(i, i + 2));
  lines.forEach((list, i) => {
    if (i) ui.space(w, 3);
    const r = ui.row(w, { gap: 10, pad: [0, 19, 0, 19] });
    for (const q of list) put(r, q, q === live);
    if (list.length === 1 && !live) { const s = ui.row(r, { h: 18 }); ui.fill(s); } // keeps the left half in place
  });
  if (lines.length) ui.fill(w);
  env.bar(ui.row(w, { pad: [0, 16, 0, 16] }), barLook(k));
  return w;
}

module.exports = { art: () => [], skin, render, printed, nextThings, STATIONS, LOOKS };
