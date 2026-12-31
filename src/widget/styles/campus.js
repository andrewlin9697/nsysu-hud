'use strict';
// 校園夜景: the real campus at night, seen from above the bay (scripts/art/campus.py). The building the
// user has to go to blazes with light, dots of light mark the way from the dormitory, and ships bring
// what comes next: the nearer to the beach, the sooner.
// 該出門了 (leave): the same view for the minutes before the first class or exam, with other words.

const T = require('../../lib/time');
const MAP = require('./campus-map.json'); // tenths of a point; made together with the pictures
const { createCanvas, estimate, fitSize, clip } = require('../draw');
const { buildingOf, dormOf } = require('../leave');
const { brief, itemName, dayOf, whenLeft } = require('./shorten');

const VERSION = 1; // same number as in campus.py; the phone keeps a picture for ever under its name
const W = 352;
const H = 351;
const AMBER = '#FFC46B';
const INK = '#1C1206';

// sky: hill far, hill near; sea: shore, open water (for the pages, and until the picture is on the phone)
const MOODS = {
  night: { hill: ['#050B12', '#0C1B20'], sea: ['#0B1D38', '#040A18'], page: ['#0C1C33', '#071021'], bar: ['#0A1C2E', 0.84] },
  dusk: { hill: ['#22345C', '#2A3F55'], sea: ['#223F70', '#0D1C3C'], page: ['#1A2E58', '#0C1733'], bar: ['#0C1B38', 0.84] },
  rain: { hill: ['#0D181C', '#1B2F31'], sea: ['#213D4D', '#0F212D'], page: ['#1B323F', '#0C1920'], bar: ['#0B1A23', 0.84] },
};
const ORDER = ['night', 'dusk', 'rain'];
const LIT = { EC: 'ec', CM: 'cm', IL: 'il' };
const SAME = { SS: 'CM', SW: 'IL' }; // two codes, one building
// Places without classrooms, as they are written in a calendar.
const MEET = [[/^(?:國立)?(?:中山大學)?\s*(?:學生)?活動中心/, 'ACT', '活動中心'], [/^(?:國立)?(?:中山大學)?\s*行政大樓/, 'ADM', '行政大樓'], [/逸仙館/, 'YAT', '逸仙館'], [/沙灘會館/, 'BCH', '沙灘會館']];
const pictureOf = (mood, spot) => `campus-${mood}${spot ? `-${LIT[spot]}` : ''}-${VERSION}.jpg`;
const shipOf = (n) => `campus-ship-${n}-${VERSION}.png`;

const at = ([x, y]) => [x / 10, y / 10];
const isRain = (name) => /rain|drizzle|bolt/.test(name || '');

// ---------------------------------------------------------------- what is where

/** Where the way goes: { spot, dorm, room, note, name } or null when it isn't on campus. */
function tripOf(ctx, h, leave) {
  const campus = (ctx.cfg && ctx.cfg.campus) || {};
  const place = leave ? leave.room : h.place;
  const id = leave ? leave.to.id : buildingOf(place, campus);
  const meet = id || !place ? null : MEET.find(([re]) => re.test(String(place)));
  const spot = SAME[id] || id || (meet && meet[1]);
  if (!spot || !MAP.roof[spot]) return null;
  const name = meet ? meet[2] : ((campus.buildings || {})[id] || {}).name || '';
  const code = /[\u4E00-\u9FFF]?[A-Z]{2} ?\d{3,4}(?:[-–]\d+|[A-Z])?/.exec(String(place || '')); // "電資大樓 工EC 3014 教室" → "工EC 3014"
  const dorm = (leave && leave.from) || (ctx.leave && ctx.leave.from) || dormOf(campus, ctx.settings);
  return { spot, name, room: code ? code[0] : name || String(place), note: leave ? (leave.usualRoom ? '平常教室' : '') : h.placeNote || '', dorm: dorm && MAP.dorm[dorm.id] ? dorm.id : null };
}

const moodOf = (f, env) => (isRain(f.tempIcon) ? 'rain' : ORDER[Math.abs(env.day || 0) % ORDER.length]);

// Boxes on the picture, in points. tip: where the little pointer ends; side: which edge it leaves from.
function chipBox(text, note, tip, o) {
  const w = Math.ceil(Math.max(estimate(text, o.size, 'bold'), note ? estimate(note, 9.5, 'semibold') : 0)) + o.pad * 2;
  const h = o.h + (note ? 11 : 0);
  if (tip[0] < 4 || tip[0] > W - 4) { // outside the picture: at the edge, pointing there
    const left = tip[0] < 4;
    return { x: left ? 22 : W - 22 - w, y: Math.min(Math.max(o.top, tip[1] - h / 2), 150), w, h, side: left ? 'left' : 'right', tip: [left ? 15 : W - 15, 0] };
  }
  if (o.below) return { x: Math.min(Math.max(16, tip[0] + 4 - w / 2), W - 16 - w), y: tip[1] + 29, w, h, side: 'up', tip: [tip[0] + 4, tip[1] + 22] };
  // High up it moves aside for the temperature in the corner rather than down over its building.
  const high = o.high && tip[1] - 8 - h < o.top;
  const y = Math.max(high ? o.high : o.top, tip[1] - 8 - h);
  return { x: Math.min(Math.max(16, tip[0] - w / 2), (high ? 288 : W - 16) - w), y, w, h, side: 'down', tip: [tip[0], Math.max(tip[1] - 1, y + h + 5)] };
}
const cross = (a, b, gap = 3) => a.x < b.x + b.w + gap && b.x < a.x + a.w + gap && a.y < b.y + b.h + gap && b.y < a.y + a.h + gap;

/** The room over its building and 「宿舍」 over the dormitory: { room, home } boxes that never touch. */
function chips(trip) {
  const home = trip.dorm ? chipBox('宿舍', '', at(MAP.dorm[trip.dorm]), { size: 11.5, pad: 7, h: 20, top: 16 }) : null;
  // From 翠亨 the way to 電資 runs above the building, where its label would be: that one hangs below.
  const look = { size: 14, pad: 10, h: 25, top: 38, below: trip.dorm === 'cuiheng' && trip.spot === 'EC' };
  let room = chipBox(trip.room, trip.note, at(MAP.roof[trip.spot]), { ...look, high: 27 });
  if (home && cross(room, home)) room = chipBox(trip.room, trip.note, at(MAP.roof[trip.spot]), look);
  if (home && cross(room, home)) {
    if (room.side === 'down') home.y = Math.max(16, room.y - home.h - 8);
    else room.y = home.y - room.h - 8 >= 38 ? home.y - room.h - 8 : home.y + home.h + 14;
  }
  return { room, home };
}

// ---------------------------------------------------------------- ships

const LANES = [247, 271, 295]; // the water line of the first, second and third ship
const LEFT = 190; // the words end here
const SHIP = { w: 43, h: 29, half: 17 }; // the picture, half a hull
const GAP = 6; // between a ship and its words

// The water's edge right of the words, at a height.
function shoreX(y) {
  const s = MAP.shore;
  for (let i = 1; i < s.length; i++) if (s[i][1] / 10 >= y) { const [[ax, ay], [bx, by]] = [s[i - 1], s[i]]; return (ax + ((bx - ax) * (y * 10 - ay)) / (by - ay)) / 10; }
  return s[s.length - 1][0] / 10;
}

// "今天" / "14:55" / "明天" / "5 天" / "到 2/22"
function whenOf(i) {
  if (i.overdue) return '過期';
  if (i.until || i.from) return i.until || i.from;
  if (i.days <= 0) return i.time && i.time !== '23:59' ? i.time : '今天';
  return `${i.tentative ? '約 ' : ''}${i.days === 1 ? dayOf(i) : `${i.days} 天`}`;
}

/** Up to three things, soonest first. In the winter break the holiday's own dates go first. */
function pickShips(f, ctx) {
  const holiday = !!(ctx.todayInfo && ctx.todayInfo.winterBreak);
  const rank = (i) => (i.kind === 'macro' || i.kind === 'market' ? 2 : holiday && !['date', 'ride', 'event'].includes(i.kind) ? 1 : 0);
  const list = f.items.map((i, n) => ({ i, n })).sort((a, b) => rank(a.i) - rank(b.i) || a.n - b.n).slice(0, 3).map((x) => x.i);
  return list.sort((a, b) => a.days - b.days || a.at - b.at);
}

// Names from long to short; a shorter one only counts when it says less.
function namesOf(item, courses) {
  const out = [];
  for (const max of [6.4, 5.3, 4.3, 3.3, 2.3]) {
    const name = itemName(item, max, courses).replace(/^(寒假|暑假)開始$/, '$1');
    if (name && !out.includes(name)) out.push(name);
  }
  return out.length ? out : ['？'];
}

// "報名 116 學測" → "報名學測", "English Club 預約" → "English Club": before anything is cut off.
function lesser(name) {
  const words = name.replace(/(\D) \d+ (?=\D)/g, '$1 ').split(' ');
  return words.map((_, n) => words.slice(0, words.length - n).join(' ').replace(/([\u4E00-\u9FFF]) (?=[\u4E00-\u9FFF])/g, '$1')).filter((x) => x.length > 1);
}

/**
 * Ships on their lanes: [{ item, text, size, w, y, ship, label, align }] (ship: middle of the hull, label: where the words
 * begin or end). Today lies at the beach, six weeks are far out; the words go to the side with room, and
 * a later ship is never nearer to the shore than an earlier one.
 */
function fleet(items, courses) {
  const near = [];
  return items.map((item, n) => {
    const y = LANES[n];
    const shore = Math.min(shoreX(y), W - 11);
    const first = shore + 1 - SHIP.half; // touching the sand, furthest out
    const last = LEFT + SHIP.half;
    const out = Math.min(1, Math.log(1 + Math.max(0, item.days)) / Math.log(43));
    const want = Math.min(first - out * (first - last), n ? shore - near[n - 1] : first);
    const when = whenOf(item);
    let best = null;
    const space = { right: first - SHIP.half - GAP - LEFT, left: shore - 2 - LEFT - SHIP.half * 2 - GAP }; // for the words
    const names = namesOf(item, courses);
    const fits = (name) => estimate(`${name} ${when}`, 9.5, 'bold') <= space.right;
    if (!names.some(fits)) names.push(...lesser(names[names.length - 1]).filter(fits).slice(0, 1));
    if (!names.some(fits)) names.push(clip(names[names.length - 1], space.right - estimate(` ${when}`, 9.5, 'bold') - 1, 9.5, 'bold')); // the day stays readable
    names.forEach((name, short) => {
      if (!fits(name) && short < names.length - 1) return;
      const text = `${name} ${when}`;
      for (const align of ['left', 'right']) {
        const size = fitSize(text, space[align], 12, 9.5, 'bold');
        const w = estimate(text, size, 'bold');
        if (w > space[align]) continue;
        const ship = align === 'left' ? Math.max(last, Math.min(want, shore - 2 - w - GAP - SHIP.half)) : Math.min(first, Math.max(want, LEFT + w + GAP + SHIP.half));
        const cost = Math.abs(ship - want) * 0.4 + (12 - size) * 9 + short * 13 + (ship > want + 0.5 && n && shore - ship < near[n - 1] - 4 ? 45 : 0) + (align === 'left' ? 0 : 3);
        if (!best || cost < best.cost - 0.01) best = { cost, item, text, size, w, y, ship, align, label: align === 'left' ? ship + SHIP.half + GAP : ship - SHIP.half - GAP };
      }
    });
    near.push(Math.max(shore - best.ship, n ? near[n - 1] : 0));
    return best;
  });
}

// ---------------------------------------------------------------- drawing

// Whole canvas pixels, so that strips next to each other show no seam.
const snap = (cv, v) => Math.round(v * cv.S) / cv.S;
const strip = (cv, x, y0, y1, w, color) => { const [a, b] = [snap(cv, y0), snap(cv, y1)]; if (b > a) cv.rect(x, a, w, b - a, color); };

// Until the picture is on the phone: the same map as lines.
function sketch(ui, cv, mood, spot) {
  const { c } = ui;
  const mix = (a, b, t) => `#${[1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('')}`;
  const bands = (y0, y1, a, b, n) => { for (let i = 0; i < n; i++) strip(cv, 0, y0 + ((y1 - y0) * i) / n, y0 + ((y1 - y0) * (i + 1)) / n, W + 1, c(mix(a, b, i / (n - 1)))); };
  bands(0, H, mood.hill[0], mood.hill[1], 24);
  const coast = MAP.coast.slice(0, -1).map(at);
  const line = coast.map(([x, y], i) => [i ? 'L' : 'M', x, y]);
  cv.fill([...line, ['L', 420, 420], ['L', -60, 420], ['Z']], c(mood.sea[0]));
  for (let i = 0; i < 12; i++) strip(cv, 0, 235 + i * 10, 245 + i * 10, W + 1, c(mood.sea[1], 0.06 + i * 0.05));
  cv.line(line.slice(0, -2), c('#8FB6E8', 0.16), 6);
  cv.line(line.slice(0, -2), c('#A9CBF2', 0.55), 1.2);
  for (const s of MAP.shapes) {
    const p = s.map(at).map(([x, y], i) => [i ? 'L' : 'M', x, y]);
    cv.fill([...p, ['Z']], c('#16304A', 0.9));
    cv.line([...p, ['Z']], c(AMBER, 0.62), 0.9);
  }
  if (spot) { const [x, y] = at(MAP.roof[spot]); for (const [r, a] of [[46, 0.05], [32, 0.07], [20, 0.12], [10, 0.25]]) cv.circle(x, y, r, c('#FFB45C', a)); }
}

// The light over buildings that have no picture of their own.
function beam(ui, cv, [x, y]) {
  const { c } = ui;
  const n = 14;
  for (const [w, a, hex] of [[34, 0.018, '#FF9F3D'], [27, 0.022, '#FFA94A'], [21, 0.03, '#FFB45C'], [16, 0.04, '#FFBE70'], [12, 0.06, '#FFC883'], [8.6, 0.09, '#FFD296'], [5.8, 0.15, '#FFE0B2'], [3.4, 0.24, '#FFF0D2']]) {
    for (let i = 0; i < n; i++) { const k = 1 + (i / n) * 0.35; strip(cv, x - (w * k) / 2, y - (y / n) * (i + 1), y - (y / n) * i, w * k, c(hex, a * (1 - (i / n) * 0.62))); }
  }
  const oval = (r, a) => { cv.g.setFillColor(c('#FFD79A', a)); const S = cv.S; cv.g.fillEllipse(new ui.sc.Rect((x - r) * S, (y - r * 0.46) * S, r * 2 * S, r * 0.92 * S)); };
  for (const [r, a] of [[34, 0.05], [25, 0.07], [17, 0.12], [11, 0.24], [6, 0.85]]) oval(r, a);
}

function route(ui, cv, dots) {
  const { c } = ui;
  if (!dots || dots.length < 2) return;
  const seen = [];
  for (const [x, y, hidden] of dots) { if (hidden) seen.push([]); else { if (!seen.length) seen.push([]); seen[seen.length - 1].push([x / 10, y / 10]); } }
  const all = dots.map(([x, y], i) => [i ? 'L' : 'M', x / 10, y / 10]);
  cv.line(all, c('#FF8A1F', 0.13), 9);
  for (const s of seen) if (s.length > 1) cv.line(s.map(([x, y], i) => [i ? 'L' : 'M', x, y]), c('#FFA53A', 0.42), 4.4);
  for (const [x, y, hidden] of dots) {
    cv.circle(x / 10, y / 10, hidden ? 1.7 : 2.3, c('#2A1400', hidden ? 0.35 : 0.6));
    cv.circle(x / 10, y / 10, hidden ? 1.15 : 1.65, c(hidden ? '#FFCF85' : '#FFF8E6', hidden ? 0.8 : 1)); // paler behind a building
  }
}

function chip(ui, cv, b, text, note, o) {
  const { c } = ui;
  const mid = b.y + b.h / 2;
  const point = b.side === 'down' ? (g) => { const x = Math.min(Math.max(b.tip[0], b.x + 12), b.x + b.w - 12); return [['M', x - 6 - g, b.y + b.h - 1], ['L', x + 6 + g, b.y + b.h - 1], ['L', b.tip[0], b.tip[1] + g], ['Z']]; }
    : b.side === 'up' ? (g) => [['M', b.tip[0] - 6 - g, b.y + 1], ['L', b.tip[0] + 6 + g, b.y + 1], ['L', b.tip[0], b.tip[1] - g], ['Z']]
    : (g) => { const edge = b.side === 'left' ? b.x + 1 : b.x + b.w - 1; return [['M', edge, mid - 6 - g], ['L', edge, mid + 6 + g], ['L', b.tip[0] + (b.side === 'left' ? -g : g), mid], ['Z']]; };
  for (const [g, a] of [[3, 0.10], [1.6, 0.18]]) cv.round(b.x - g, b.y - g + 1.2, b.w + g * 2, b.h + g * 2, o.r + g, c('#000812', a));
  cv.fill(point(0.8), c('#000812', 0.22));
  cv.round(b.x, b.y, b.w, b.h, o.r, c(o.bg));
  cv.fill(point(0), c(o.bg));
  cv.text(text, b.x + b.w / 2, b.y + (o.h - o.size * 1.21) / 2 + (note ? 0.5 : 0), { size: o.size, color: c(o.fg), weight: 'bold', align: 'center', w: b.w + 6 });
  if (note) cv.text(note, b.x + b.w / 2, b.y + o.h - 3.6, { size: 9.5, color: c(o.fg, 0.82), weight: 'semibold', align: 'center', w: b.w + 6 });
}

// A ship by hand, while its picture is missing.
function boat(ui, cv, x, y) {
  const { c } = ui;
  cv.fill([['M', x - 15, y - 5], ['L', x + 16, y - 5], ['L', x + 11, y], ['L', x - 12, y], ['Z']], c('#2B5B86'));
  cv.round(x - 10, y - 10, 11, 5.4, 1, c('#FFE2B0'));
  cv.circle(x - 5, y - 13, 1.3, c('#FFF4DC'));
  for (const [dx, w] of [[-10, 11], [-7, 6]]) cv.rect(x + dx, y + 2 + (w === 6 ? 2.6 : 0), w, 1, c('#FFD08A', 0.35));
}

// The whole picture on one canvas.
function paint(ui, f, env, trip, ships) {
  const { c } = ui;
  const { Rect } = ui.sc;
  const mood = moodOf(f, env);
  const cv = createCanvas(ui, W, H, { opaque: true });
  const base = env.art[pictureOf(mood)];
  if (base) cv.g.drawImageInRect(base, new Rect(0, 0, cv.g.size.width, cv.g.size.height));
  else sketch(ui, cv, MOODS[mood], trip && trip.spot);
  if (trip) {
    const lit = base && LIT[trip.spot] && env.art[pictureOf(mood, trip.spot)];
    const [x, y] = at(MAP.roof[trip.spot]);
    if (lit) cv.g.drawImageInRect(lit, new Rect(...MAP.lit[trip.spot]));
    else if (x > 4 && x < W - 4) beam(ui, cv, [x, y]);
    if (trip.dorm) route(ui, cv, MAP.routes[trip.dorm][trip.spot]);
  }
  ships.forEach((s, n) => {
    const img = env.art[shipOf(n + 1)];
    if (img) cv.image(img, s.ship - SHIP.w / 2, s.y - SHIP.h / 2 - 5, SHIP.w, SHIP.h);
    else boat(ui, cv, s.ship, s.y);
    const o = { size: s.size, weight: 'bold', align: s.align, w: s.w + 8 };
    for (const [dx, dy, a] of [[0, 1, 0.75], [0.7, 0.3, 0.35], [-0.7, 0.3, 0.35]]) cv.text(s.text, s.label + dx, s.y - s.size + dy, { ...o, color: c('#000C18', a) });
    cv.text(s.text, s.label, s.y - s.size, { ...o, color: c(s.item.color === 'red' || s.item.overdue ? '#FFB3A6' : '#FFFFFF') });
  });
  if (trip) {
    const b = chips(trip);
    if (b.home) chip(ui, cv, b.home, '宿舍', '', { size: 11.5, h: 20, r: 6.5, bg: '#FFFFFF', fg: '#10202C' });
    chip(ui, cv, b.room, trip.room, trip.note, { size: 14, h: 25, r: 8, bg: AMBER, fg: INK });
  }
  return cv.done();
}

// ---------------------------------------------------------------- the widget

const barLook = (m) => ({ bg: m.bar, fg: '#FFE9C9', onBg: AMBER, onFg: INK });

function skin(ui, env) {
  const { c } = ui;
  const m = MOODS[moodOf(env.ctx.focus, env)];
  return {
    bg: c(m.page[1]), gradient: ui.gradient([[0, c(m.page[0])], [1, c(m.page[1])]]), card: c('#8FB6E8', 0.12),
    text: c('#FFFFFF'), sec: c('#DCE8F6', 0.80), ter: c('#C6D6EA', 0.58), accent: c(AMBER), bar: { ...barLook(m), bg: ['#8FB6E8', 0.15] },
  };
}

function art(f, env, leave) {
  const mood = moodOf(f, env);
  const trip = tripOf(env.ctx, f.hero, leave);
  const out = [pictureOf(mood)];
  if (trip && LIT[trip.spot]) out.push(pictureOf(mood, trip.spot));
  if (!leave) pickShips(f, env.ctx).forEach((_, n) => out.push(shipOf(n + 1)));
  return out;
}

// Date and umbrella on the left, the temperature on the right.
function topRow(ui, w, f, env) {
  const { c } = ui;
  const shadow = { color: c('#000A14', 0.8), radius: 3, y: 1 };
  const top = ui.row(w, { h: 17, gap: 10 });
  const date = ui.row(top);
  ui.tap(date, { url: env.link('agenda') }, '行程');
  ui.text(date, f.date, 13, c('#FFFFFF'), { weight: 'semibold', shadow });
  const wx = f.weather;
  if (wx && wx.need) { // on the left, away from the beam
    const rain = ui.row(top, { gap: 4 });
    ui.tap(rain, { url: env.link('weather') }, '天氣');
    ui.icon(rain, 'umbrella.fill', 12, c('#A9D3FF'));
    ui.text(rain, wx.day === '明天' ? '明天帶傘' : '帶傘', 12, c('#D5E9FF'), { weight: 'semibold', shadow });
  }
  ui.fill(top);
  const temp = f.temp || (wx && wx.range);
  if (!temp) return;
  const sky = ui.row(top, { gap: 4 });
  ui.tap(sky, { url: env.link('weather') }, '天氣');
  const icon = f.temp ? f.tempIcon : wx && wx.icon;
  if (icon) ui.icon(sky, icon, 13, c(isRain(icon) ? '#A9D3FF' : /sun|moon/.test(icon) ? '#FFE0A3' : '#E4EDF6'));
  ui.text(sky, temp, 13, c('#FFFFFF'), { weight: 'semibold', shadow });
}

/**
 * The words at the bottom left. o: { label, icon, target, verb, big, unit, bigColor, title, sub, open, name, side(col) }
 * They are native text, so they stay sharp and the countdown runs by itself.
 */
function words(ui, w, env, o) {
  const { c } = ui;
  const shadow = (radius, a = 0.85) => ({ color: c('#00060E', a), radius, y: 1 });
  const row = ui.row(w, { align: 'bottom' });
  const left = ui.col(row, { w: LEFT - 16 });
  ui.tap(left, o.open, o.name);
  const line = ui.row(left, { gap: 6 });
  const amber = c(AMBER);
  if (o.icon) ui.icon(line, o.icon, 13, amber);
  const s = { weight: 'semibold', shadow: shadow(3) };
  if (o.target) {
    const clock = ui.timerWidth(o.target, env.now, 12.5);
    const room = LEFT - 16 - (o.icon ? 19 : 0) - 6 - clock - 3;
    const verb = estimate(o.label, 12.5, 'semibold') + estimate(o.verb, 12.5, 'semibold') <= room ? o.verb : '後';
    const label = estimate(o.label, 12.5, 'semibold') + estimate(verb, 12.5, 'semibold') > room ? ui.row(line, { w: Math.max(40, Math.floor(room - estimate(verb, 12.5, 'semibold'))) }) : line;
    ui.text(label, o.label, 12.5, amber, s);
    const count = ui.row(line, { gap: 3 });
    ui.timer(count, o.target, env.now, 12.5, amber, { ...s, w: clock });
    ui.text(count, verb, 12.5, amber, s);
  } else ui.text(line, [o.label, o.when].filter(Boolean).join('　'), 12.5, amber, s);
  const size = o.sub ? 48 : 57;
  const big = ui.row(left, { align: 'bottom', gap: 4 });
  ui.text(big, o.big, size, o.bigColor || c('#FFFFFF'), { weight: 'bold', scale: 0.5, shadow: shadow(9, 0.7) });
  if (o.unit) ui.text(ui.col(big, { pad: [0, 0, 9, 0] }), o.unit, 20, o.bigColor || c('#FFFFFF'), { weight: 'bold', shadow: shadow(6, 0.7) });
  ui.text(left, o.title, 16, c('#FFFFFF'), { weight: 'bold', scale: 0.6, shadow: shadow(4) });
  if (o.sub) { ui.space(left, 1); ui.text(left, o.sub, 12.5, c('#FFFFFF', 0.92), { weight: 'medium', scale: 0.7, shadow: shadow(3) }); }
  if (o.side) o.side(row);
  else ui.fill(row);
}

function frame(ui, f, env, trip, ships, body) {
  const m = MOODS[moodOf(f, env)];
  const w = new ui.sc.ListWidget();
  w.backgroundColor = ui.c(m.sea[1]);
  w.backgroundImage = paint(ui, f, env, trip, ships);
  w.setPadding(15, 16, 12, 16);
  body(w);
  ui.space(w, 6);
  env.bar(w, barLook(m));
  return w;
}

// The map between the date and the words opens the same as the words do.
function sky(ui, w, open, title) {
  const map = ui.col(w);
  ui.tap(map, open, title);
  ui.fill(map);
  ui.fill(ui.row(map));
}

function render(ui, f, env) {
  const { ctx } = env;
  const h = f.hero;
  const courses = (ctx.courses && ctx.courses.courses) || [];
  const trip = tripOf(ctx, h);
  const ships = fleet(pickShips(f, ctx), courses);
  const open = { url: h.url || env.link(h.tab) };
  // A place that isn't on this map is written under the title; on campus the label over the building says it.
  const elsewhere = trip || !h.place ? '' : `${h.place}${h.placeNote ? `（${h.placeNote}）` : ''}`;
  return frame(ui, f, env, trip, ships, (w) => {
    topRow(ui, w, f, env);
    sky(ui, w, open, h.title);
    words(ui, w, env, {
      label: h.label, target: h.target, verb: h.verb, when: h.rest ? '' : whenLeft(h), big: h.big, unit: h.unit, title: brief(h.title, 11, courses, 'bold'), sub: h.rest ? h.when : elsewhere, open, name: h.title,
      side: ships.length ? (row) => {
        ui.fill(row);
        const col = ui.col(row, { w: W - 32 - (LEFT - 16) - 4 });
        ships.forEach((s) => { const q = ui.row(col, { h: 24 }); ui.tap(q, { url: s.item.url || env.link(s.item.tab) }, s.item.title); ui.fill(q); });
      } : null,
    });
  });
}

// ---------------------------------------------------------------- 該出門了

const leave = {
  art: (f, env) => art(f, env, env.ctx.leave),
  skin,
  render(ui, f, env) {
    const { ctx } = env;
    const l = ctx.leave;
    const trip = l && tripOf(ctx, f.hero, l);
    if (!trip) return render(ui, f, env);
    const { c } = ui;
    const courses = (ctx.courses && ctx.courses.courses) || [];
    const open = { url: env.link(l.kind === 'exam' ? 'agenda' : 'class') };
    const soon = l.active || l.late;
    const wx = f.weather;
    return frame(ui, f, env, trip, [], (w) => {
      topRow(ui, w, { ...f, weather: wx && wx.need ? { ...wx, need: false } : wx }, env);
      sky(ui, w, open, l.title);
      words(ui, w, env, {
        icon: 'figure.walk', label: l.late ? '該出門了' : soon ? '快出門' : '下次出門', target: l.late ? l.startAt : l.at, verb: l.late ? (l.kind === 'exam' ? '後考試' : '後上課') : soon ? '後出門' : '後',
        big: T.hm(l.at), bigColor: c(AMBER), title: `走到${trip.name} ${l.minutes} 分鐘`, sub: `${l.start} ${brief(l.title, 7.4, courses, 'medium')}　${trip.room}`, open, name: l.title,
        side: wx && wx.need ? (row) => {
          ui.fill(row);
          const col = ui.col(row, { gap: 4 });
          ui.tap(col, { url: env.link('weather') }, '天氣');
          const pill = ui.row(col, { gap: 5, h: 30, pad: [0, 11, 0, 12], r: 15, bg: c('#A9D3FF') });
          ui.icon(pill, 'umbrella.fill', 16, c('#0A2036'));
          ui.text(pill, '帶傘', 15, c('#0A2036'), { weight: 'bold' });
          if (wx.rain) ui.text(col, `${wx.day === '明天' ? '明天 ' : ''}${wx.rain} 有雨`, 11, c('#D5E9FF'), { weight: 'medium', shadow: { color: c('#00060E', 0.85), radius: 3, y: 1 } });
        } : null,
      });
    });
  },
};

module.exports = { art: (f, env) => art(f, env), skin, render, leave, tripOf, chips, fleet, namesOf, pickShips, whenOf, shoreX, moodOf, pictureOf, shipOf, MOODS, ORDER, LIT, LEFT, SHIP, LANES };
