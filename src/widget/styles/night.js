'use strict';
// 深夜: from midnight to 06:00 the widget turns its light down, whatever the style of the day is.
// Pure black, and nothing on it is brighter than 45 % white (LIMIT). One drawing: the moon in
// tonight's phase travels along an arc from midnight to sunrise, over faint stars and a
// constellation of the season. 換風格 wakes the style of the day.

const T = require('../../lib/time');
const { createCanvas, estimate, clip } = require('../draw');
const { brief, itemName, dayOf, CJK_RE } = require('./shorten');

const HOUR = 3600000;
const LIMIT = 0.171; // relative luminance of 45 % white on black

// Solid colours, strongest first: hi = the big number, mid = names, low = the rest, line = hairlines
// and buttons, link = between stars. The red keeps eyes used to the dark; the blue is moonlight.
const LOOKS = [
  { hi: '#717171', mid: '#5C5C5C', low: '#484848', line: '#1B1B1B', link: '#262626', faint: '#101010', moon: [112, 112, 112] },
  { hi: '#A3301F', mid: '#892719', low: '#701F13', line: '#260B06', link: '#371009', faint: '#160603', moon: [146, 44, 29] },
  { hi: '#4C6793', mid: '#3F567C', low: '#344766', line: '#111A29', link: '#192439', faint: '#0A0F18', moon: [76, 102, 146] },
];
const lookOf = (env) => LOOKS[(env.day || 0) % LOOKS.length];
const barLook = (k) => ({ bg: k.faint, fg: k.mid, onBg: k.low, onFg: '#000000', edge: k.line, line: k.link });

function skin(ui, env) {
  const k = lookOf(env);
  const { c } = ui;
  return { bg: c('#000000'), card: c(k.faint), text: c(k.hi), sec: c(k.mid), ter: c(k.low), accent: c(k.mid), border: c(k.line), bar: barLook(k) };
}

// ---------------------------------------------------------------- the moon

/** Tonight's moon: { angle, lit } — angle 0 = new, 180 = full, 360 = new again; lit = 0–1.
 *  Main terms of Meeus, Astronomical Algorithms, ch. 48: right to within a few hours. */
function moonPhase(date) {
  const t = (date.getTime() / 86400000 + 2440587.5 - 2451545) / 36525;
  const sin = (deg) => Math.sin((deg * Math.PI) / 180);
  const d = 297.8501921 + 445267.1114034 * t;
  const sun = 357.5291092 + 35999.0502909 * t;
  const moon = 134.9633964 + 477198.8675055 * t;
  const e = d + 6.289 * sin(moon) - 2.1 * sin(sun) + 1.274 * sin(2 * d - moon) + 0.658 * sin(2 * d) + 0.214 * sin(2 * moon) + 0.11 * sin(d);
  const angle = ((e % 360) + 360) % 360;
  return { angle, lit: (1 - Math.cos((angle * Math.PI) / 180)) / 2 };
}

const PHASES = [[12, '新月'], [80, '眉月'], [100, '上弦月'], [168, '盈凸月'], [192, '滿月'], [260, '虧凸月'], [280, '下弦月'], [348, '殘月'], [361, '新月']];
const phaseName = (angle) => PHASES.find(([to]) => angle < to)[1];

// The dark plains on the disc: x, y, radius on a disc of radius 1, north up. Overlapping, so they
// run into each other like the real ones.
const PLAINS = [
  [-0.6, -0.2, 0.24], [-0.68, 0.02, 0.2], [-0.56, 0.18, 0.17], [-0.42, -0.02, 0.18], [-0.4, -0.5, 0.24], [-0.2, -0.5, 0.26], [-0.3, -0.34, 0.2], [0.2, -0.46, 0.19], [0.27, -0.34, 0.17],
  [0.36, -0.16, 0.2], [0.5, -0.08, 0.18], [0.77, -0.32, 0.09], [0.64, 0.12, 0.13], [0.7, 0.22, 0.1], [0.48, 0.27, 0.09], [-0.24, 0.26, 0.18], [-0.12, 0.38, 0.15], [-0.55, 0.42, 0.1], [0, -0.14, 0.12],
];
const BRIGHT = [[-0.1, 0.7, 0.06], [-0.3, -0.14, 0.045], [-0.64, -0.4, 0.035]];

/** Draws the disc with its plains, then lays the night side over it. turn: degrees clockwise. */
function drawMoon(cv, ui, k, x, y, r, phase, turn) {
  const { c } = ui;
  const black = (a) => c('#000000', a);
  const [cos, sin] = [Math.cos((turn * Math.PI) / 180), Math.sin((turn * Math.PI) / 180)];
  const at = (px, py) => [x + r * (px * cos - py * sin), y + r * (px * sin + py * cos)];
  const tone = (f) => c(`#${k.moon.map((v) => Math.round(v * f).toString(16).padStart(2, '0')).join('')}`);
  cv.circle(x, y, r + 5, black(1)); // the arc stops short of the moon
  cv.circle(x, y, r, tone(0.94));
  for (const f of [1.3, 1.12, 0.94, 0.76, 0.56]) for (const [px, py, pr] of PLAINS) cv.circle(...at(px, py), pr * r * f, black(0.052));
  for (const [px, py, pr] of BRIGHT) cv.circle(...at(px, py), pr * r, tone(1));
  for (const [f, a] of [[0.97, 0.2], [0.92, 0.12], [0.86, 0.07]]) cv.circleLine(x, y, r * f, black(a), r * 0.07); // darker towards the edge
  // Waxing: the left side is dark, waning: the right. Several edges close together make a soft one.
  const waxing = phase.angle < 180;
  const edge = Math.cos((phase.angle * Math.PI) / 180) * (waxing ? 1 : -1);
  const side = waxing ? -1 : 1;
  if (phase.lit < 0.985) {
    for (const soft of [-0.1, -0.05, 0, 0.05, 0.1]) {
      const e = Math.max(-1, Math.min(1, edge + soft));
      const pts = [];
      for (let i = 0; i <= 24; i++) { const a = -Math.PI / 2 + (i / 24) * Math.PI; pts.push(at(side * 1.03 * Math.cos(a), 1.03 * Math.sin(a))); }
      for (let i = 24; i >= 0; i--) { const a = -Math.PI / 2 + (i / 24) * Math.PI; pts.push(at(e * Math.cos(a), 1.03 * Math.sin(a))); }
      cv.fill([...pts.map(([a, b], i) => [i ? 'L' : 'M', a, b]), ['Z']], black(0.36));
    }
  }
  cv.circleLine(x, y, r - 0.3, tone(0.3), 0.6);
}

// ---------------------------------------------------------------- the sky

// Constellations that are up between midnight and dawn, in degrees around their middle (north up,
// as seen from Taiwan): [name, stars [x, y, size], lines].
const SKY = {
  orion: ['獵戶座', [[-5, -7.4, 3], [2.5, -6.3, 2], [-1.6, 1.9, 2], [-0.3, 1.2, 2], [0.7, 0.3, 2], [-3.3, 9.7, 2], [5.1, 8.2, 3], [0, -9.9, 1]], [[0, 2], [2, 3], [3, 4], [4, 1], [2, 5], [4, 6], [0, 7], [7, 1]]],
  leo: ['獅子座', [[9, 6, 3], [9.1, 1.2, 1], [5.9, -1.8, 2], [6.5, -5.4, 1], [11.7, -8, 1], [13.5, -5.8, 1], [-6.8, -2.5, 2], [-7, 2.6, 1], [-15.5, 3.4, 2]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [2, 6], [6, 8], [8, 7], [7, 0], [6, 7]]],
  scorpius: ['天蠍座', [[10.1, -12.2, 2], [11.1, -9.4, 2], [11, -5.9, 1], [6.1, -6.4, 1], [4.3, -5.6, 3], [2.6, -3.8, 1], [-0.4, 2.3, 2], [-0.8, 6, 1], [-1.1, 10.4, 1], [-4.4, 11.2, 1], [-9, 11, 2], [-11.4, 8.1, 1], [-9.1, 5.1, 2]], [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12]]],
  cassiopeia: ['仙后座', [[6.2, 0.9, 2], [2.3, 3.5, 2], [0, -0.7, 2], [-3.6, -0.2, 2], [-6.4, -3.7, 1]], [[0, 1], [1, 2], [2, 3], [3, 4]]],
  dipper: ['北斗七星', [[10.2, -6.2, 3], [12.2, -0.9, 2], [5.3, 1.8, 2], [2, -1.5, 1], [-3.4, -0.5, 2], [-7.8, 0.6, 2], [-12.6, 6.2, 2]], [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 5], [5, 6]]],
};
const BY_MONTH = ['orion', 'dipper', 'leo', 'dipper', 'scorpius', 'scorpius', 'scorpius', 'cassiopeia', 'cassiopeia', 'cassiopeia', 'orion', 'orion'];

// The same stars all night, others tomorrow.
function dice(text) {
  let a = [...text].reduce((h, ch) => Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0, 2166136261);
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

const W = 352;
const H = 351;
const ARC = { x: 176, top: 79, r: 316, from: 46, to: 306 }; // the moon goes from x = from to x = to
const MOON = 21;
const arcY = (x) => ARC.top + ARC.r - Math.sqrt(ARC.r ** 2 - (x - ARC.x) ** 2);

/** How much of the night (midnight to sunrise) has gone, 0–1. */
function nightGone(ctx) {
  const start = T.at(ctx.today, 0);
  const end = ctx.sun && ctx.sun.sunrise > start ? ctx.sun.sunrise : T.at(ctx.today, '06:00');
  return Math.min(1, Math.max(0, (ctx.now - start) / (end - start)));
}

function drawSky(ui, k, ctx) {
  const { c } = ui;
  const cv = createCanvas(ui, W, H, { opaque: true });
  cv.rect(0, 0, W, H, c('#000000'));
  const p = nightGone(ctx);
  const mx = ARC.from + (ARC.to - ARC.from) * p;
  const my = arcY(mx);
  const rnd = dice(ctx.today);

  // The constellation stands where the moon isn't.
  const [, stars, lines] = SKY[BY_MONTH[ctx.p.m - 1]];
  const wide = Math.max(...stars.map((s) => s[0])) - Math.min(...stars.map((s) => s[0]));
  const tall = Math.max(...stars.map((s) => s[1])) - Math.min(...stars.map((s) => s[1]));
  const zoom = Math.min(62 / wide, 46 / tall);
  const cx = p < 0.5 ? 272 : 80;
  const cy = 66;
  const star = ([x, y]) => [cx + x * zoom, cy + y * zoom];

  const far = (x, y) => Math.hypot(x - mx, y - my) > MOON + 12 && Math.hypot(x - cx, y - cy) > 42 && Math.abs(y - arcY(x)) > 5;
  for (let i = 0, n = 0; n < 30 && i < 200; i++) {
    const x = 16 + rnd() * 320;
    const y = 40 + rnd() ** 1.4 * (x < 130 ? 88 : 104); // the headline starts below
    const big = rnd();
    if (!far(x, y)) continue;
    cv.circle(x, y, 0.45 + big ** 3 * 0.6, c(big > 0.8 ? k.low : big > 0.4 ? k.line : k.faint));
    n += 1;
  }
  cv.line(lines.flatMap(([a, b]) => [['M', ...star(stars[a])], ['L', ...star(stars[b])]]), c(k.link), 0.7);
  for (const s of stars) { cv.circle(...star(s), 2.4 + s[2] * 0.3, c('#000000')); cv.circle(...star(s), 0.5 + s[2] * 0.32, c(s[2] > 2 ? k.mid : k.low)); }

  // The arc: travelled part clearer, both ends fading out, a mark on every hour.
  const seg = (a, b, color, width) => { const n = Math.max(1, Math.ceil((b - a) / 9)); cv.line(Array.from({ length: n + 1 }, (_, i) => { const x = a + ((b - a) * i) / n; return [i ? 'L' : 'M', x, arcY(x)]; }), color, width); };
  for (let i = 0; i < 6; i++) { seg(-2 + i * 8, -2 + (i + 1) * 8, c(k.low, (i + 1) / 7), 1); seg(306 + i * 8, 306 + (i + 1) * 8, c(k.line, 1 - i / 6), 1); }
  if (mx > 46) seg(46, mx, c(k.low), 1);
  if (mx < 306) seg(Math.max(46, mx), 306, c(k.line), 1);
  const hours = ctx.sun && ctx.sun.sunrise ? (ctx.sun.sunrise - T.at(ctx.today, 0)) / HOUR : 6;
  for (let hr = 0; hr <= hours; hr++) { const x = ARC.from + ((ARC.to - ARC.from) * hr) / hours; cv.circle(x, arcY(x), 1.5, c(x <= mx ? k.low : k.line)); }
  drawMoon(cv, ui, k, mx, my, MOON, moonPhase(ctx.now), (p - 0.5) * 70);
  return cv.done();
}

// ---------------------------------------------------------------- words

/** The first thing with a time today. The headline can be an evening exam while a class comes first. */
function firstToday(ctx) {
  const h = ctx.focus.hero;
  const times = [
    ...ctx.status.blocks.map((b) => b.startAt),
    ...ctx.focus.items.filter((i) => i.time && !i.days && !['macro', 'market', 'notice'].includes(i.kind)).map((i) => i.at),
    ...(h.at && T.dateKey(h.at) === ctx.today ? [h.at] : []),
  ].filter((t) => t > ctx.now);
  return times.sort((a, b) => a - b)[0] || null;
}

/** "睡 7 小時還來得及", or '' when that isn't true: it needs half an hour more than it says, up to
 *  40 minutes before the first thing of the day. */
function sleepText(ctx) {
  const first = firstToday(ctx);
  const hours = first ? Math.floor(((first - ctx.now) / 60000 - 40 - 30) / 60) : 0;
  return hours >= 7 ? `睡 ${Math.min(8, hours)} 小時還來得及` : '';
}

// One more thing at most: what comes before the headline today, else the next thing this week.
function oneMore(ctx) {
  const list = ctx.focus.items.filter((i) => i.days <= 7 && !['macro', 'market', 'notice'].includes(i.kind));
  const first = firstToday(ctx);
  const i = list.find((x) => first && x.time && !x.days && x.at.getTime() === first.getTime()) || list[0];
  if (!i) return null;
  const when = i.overdue ? '已過期' : i.until || i.from ? i.until || i.from : i.days >= 2 ? `${i.tentative ? '約 ' : ''}${i.days} 天後` : `${i.tentative ? '可能' : ''}${dayOf(i)}${i.time ? ` ${i.time}` : ''}`;
  return { item: i, when };
}

function render(ui, f, env) {
  const { c } = ui;
  const { ctx } = env;
  const k = lookOf(env);
  const h = f.hero;
  const courses = ctx.courses && ctx.courses.courses;
  const [hi, mid, low] = [c(k.hi), c(k.mid), c(k.low)];
  const w = new ui.sc.ListWidget();
  w.backgroundColor = c('#000000');
  w.backgroundImage = drawSky(ui, k, ctx);
  w.setPadding(16, 12, 13, 12);
  const clear = c('#000000', 0.01); // taps need a background, and even 1 % white can be seen on black
  const line = (o) => ui.row(w, { pad: [0, 9, 0, 9], ...o });

  const top = line({ gap: 5, h: 17 });
  ui.icon(top, 'moon.stars.fill', 13, low);
  ui.text(top, `深夜　${f.date}　${phaseName(moonPhase(env.now).angle)}`, 12, low, { weight: 'medium' });
  ui.fill(top);
  if (ctx.sun && ctx.sun.sunrise > ctx.now) { ui.icon(top, 'sunrise.fill', 12, low); ui.text(top, `日出 ${T.hm(ctx.sun.sunrise)}`, 12, low, { weight: 'medium' }); }
  ui.fill(w);

  const a = ui.col(w, { pad: [0, 9, 0, 9], bg: clear });
  ui.tap(a, { url: h.url || env.link(h.tab) }, h.title);
  const place = h.place ? `${h.place}${h.placeNote ? `（${h.placeNote}）` : ''}` : h.target ? '' : h.when;
  const title = brief(h.title, place ? 12 : 18, courses);
  // A long title gets two lines, and the place moves up to the label.
  const long = estimate(title, 16, 'semibold') * 0.8 + (place ? estimate(place, 13) * 0.8 + 8 : 0) > 308;
  ui.text(a, long && place ? `${h.label}・${place}` : h.label, 12.5, mid, { weight: 'medium', scale: 0.8 });
  const size = CJK_RE.test(h.big) || long ? 46 : 60;
  const num = ui.row(a, { gap: 6 });
  ui.text(num, h.big, size, hi, { weight: 'semibold', design: 'Rounded', scale: 0.5 });
  if (h.unit) ui.text(ui.col(num, { pad: [(size - 20) * 0.712, 0, 0, 0] }), h.unit, 20, mid, { weight: 'semibold' });
  ui.fill(num);
  const names = ui.row(a, { gap: 8 });
  ui.text(names, long ? clip(title, 560, 15, 'semibold') : title, long ? 15 : 16, mid, { weight: 'semibold', scale: 0.75, lines: long ? 2 : 1 });
  if (place && !long) ui.text(names, place, 13, low, { scale: 0.7 });
  ui.fill(names);
  const sleep = sleepText(ctx);
  if (h.target || sleep) {
    ui.space(a, 2);
    const t = ui.row(a, { gap: 5 });
    if (h.target) { ui.timer(t, h.target, env.now, 13, low, { design: 'Rounded', weight: 'medium', w: Math.ceil(ui.timerWidth(h.target, env.now, 13) * 0.93) }); ui.text(t, sleep ? `${h.verb}，${sleep}` : h.verb, 13, low, { scale: 0.8 }); } else ui.text(t, sleep, 13, low);
    
    ui.fill(t);
  }

  const more = oneMore(ctx);
  const wx = f.weather;
  if (wx || more) factsLine(ui, w, env, k, wx, more, line, clear);
  ui.space(w, wx || more ? 9 : 14);
  env.bar(w, barLook(k));
  return w;
}

// A hairline, then the weather on the left and one more thing on the right.
function factsLine(ui, w, env, k, wx, more, line, clear) {
  const { c } = ui;
  const [mid, low] = [c(k.mid), c(k.low)];
  const courses = env.ctx.courses && env.ctx.courses.courses;
  ui.space(w, 9);
  ui.fill(ui.row(line({}), { h: 1, bg: c(k.line) }));
  ui.space(w, 8);
  const facts = line({ h: 17 });
  const name = more ? itemName(more.item, 7, courses) : '';
  const room = 308 - (more ? estimate(name, 12) + estimate(more.when, 12, 'medium') + 5 + 14 : 0);
  if (wx) {
    const q = ui.row(facts, { gap: 5, bg: clear });
    ui.icon(q, wx.icon, 13, low);
    const say = wx.umbrella || wx.text;
    const ways = [`${wx.day} ${wx.range} ${wx.rain ? `${wx.rain} ` : ''}${say}`, `${wx.range} ${wx.rain ? `${wx.rain} ` : ''}${say}`, `${wx.range} ${say}`];
    ui.text(q, ways.find((x) => estimate(x, 12) + 18 <= room) || ways[2], 12, low, { scale: 0.8 });
    ui.tap(q, { url: env.link('weather') }, '天氣');
  }
  ui.fill(facts);
  if (more) {
    const q = ui.row(facts, { gap: 5, bg: clear });
    ui.text(q, name, 12, low, { scale: 0.75 });
    ui.text(q, more.when, 12, mid, { weight: 'medium', scale: 0.8 });
    ui.tap(q, { url: more.item.url || env.link(more.item.tab) }, more.item.title);
  }
}

module.exports = { skin, render, moonPhase, phaseName, nightGone, firstToday, sleepText, oneMore, LOOKS, LIMIT };
