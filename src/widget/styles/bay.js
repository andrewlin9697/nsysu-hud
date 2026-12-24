'use strict';
// 西子灣: the view from the campus seawall, painted ahead of time for every part of the day
// (scripts/art/bay.py). Which picture is shown follows the real sunrise, sunset and weather; every
// word on it is native text, over the sky at the top and on the dark seawall at the bottom.

const T = require('../../lib/time');
const { estimate, clip } = require('../draw');
const { brief, itemName, whenShort, em } = require('./shorten');

const VERSION = 1; // same number as in bay.py; the phone keeps a picture for ever under its name
const RISE = 6 * 60 + 30; // when the forecast is missing
const SET = 17 * 60 + 30;

// Colours for the pages, and for the widget while its picture isn't on the phone yet.
// sky: top, middle, just above the sea; sea: far, near; wall: rim, face.
const SCENES = {
  night: { sky: ['#040819', '#0B1635', '#22365F'], sea: ['#182850', '#080E20'], wall: ['#131828', '#06080F'], accent: '#FFD58A' },
  predawn: { sky: ['#0D143B', '#2B3770', '#7C7393'], sea: ['#4A5080', '#171E42'], wall: ['#1D2138', '#0B0E1B'], accent: '#C9B8F0' },
  dawn: { sky: ['#28376C', '#6D6290', '#8E6C92'], sea: ['#6F7DA6', '#35507C'], wall: ['#2C3452', '#121828'], accent: '#FFB9C4' },
  sunrise: { sky: ['#264E8A', '#4C6FA4', '#8A7FA4'], sea: ['#8E8FAE', '#2E6488'], wall: ['#383A50', '#151926'], accent: '#FFC9A3' },
  morning: { sky: ['#184E8E', '#2164A6', '#3079B6'], sea: ['#3E86B4', '#125C80'], wall: ['#304656', '#15222D'], accent: '#8ED8FF' },
  noon: { sky: ['#0C4A92', '#1160AC', '#1E77BC'], sea: ['#2C86BE', '#0A6090'], wall: ['#2A4A5E', '#12242F'], accent: '#7FE0F5' },
  afternoon: { sky: ['#234F82', '#2C6194', '#4580AC'], sea: ['#6A8CA0', '#275A74'], wall: ['#34434E', '#172129'], accent: '#FFE3A3' },
  golden: { sky: ['#31447A', '#545F8C', '#8A748C'], sea: ['#A08678', '#4A5068'], wall: ['#3D3648', '#17141F'], accent: '#FFD07A' },
  lowsun: { sky: ['#1F1A4E', '#6A2F6C', '#C25A62'], sea: ['#C06A58', '#4A2850'], wall: ['#301F42', '#130C1E'], accent: '#FFB760' },
  sunset: { sky: ['#181445', '#572867', '#AF4662'], sea: ['#AE4E54', '#3A1E4C'], wall: ['#2A1A3C', '#100A1B'], accent: '#FFA45C' },
  lastlight: { sky: ['#12123E', '#432561', '#8E3C64'], sea: ['#8C3E54', '#2C1A46'], wall: ['#221738', '#0D0918'], accent: '#FF9466' },
  dusk: { sky: ['#0D1036', '#30275E', '#6C4070'], sea: ['#5E3A64', '#1C183E'], wall: ['#1B1733', '#0A0916'], accent: '#F79AA6' },
  blue: { sky: ['#081238', '#1B326C', '#6A7099'], sea: ['#4A5E92', '#122046'], wall: ['#16243F', '#080E1B'], accent: '#FFC58C' },
  evening: { sky: ['#060D2A', '#0F2150', '#3A5488'], sea: ['#263E70', '#0A1430'], wall: ['#131C32', '#070B16'], accent: '#FFD58A' },
  cloudy: { sky: ['#3A4751', '#4C5A65', '#6C7981'], sea: ['#7C8C92', '#34525C'], wall: ['#343D45', '#151A20'], accent: '#D5E3E8' },
  rain: { sky: ['#2A333C', '#3B4852', '#5E6D74'], sea: ['#66767C', '#324A52'], wall: ['#2A333A', '#10151A'], accent: '#FFCB63' },
  cloudynight: { sky: ['#0B0E1A', '#171D2E', '#343849'], sea: ['#2A3044', '#0C111F'], wall: ['#161A26', '#080A10'], accent: '#FFD58A' },
  rainnight: { sky: ['#090D17', '#131B2A', '#2C3548'], sea: ['#242D40', '#0A101C'], wall: ['#151C28', '#070B11'], accent: '#FFC45E' },
};
const fileOf = (scene) => `bay-${scene}-${VERSION}.jpg`;

// ---------------------------------------------------------------- which scene

// First minute of each scene on a clear day, from sunrise and sunset (minutes after midnight). A picture
// stays on the screen for about a quarter of an hour, so the quick ones start a little early.
function timetable(rise, set) {
  const mid = (rise + set) / 2;
  return [
    [rise - 80, 'predawn'], [rise - 38, 'dawn'], [rise - 10, 'sunrise'], [rise + 45, 'morning'], [mid - 75, 'noon'], [mid + 90, 'afternoon'], [set - 105, 'golden'],
    [set - 42, 'lowsun'], [set - 17, 'sunset'], [set - 4, 'lastlight'], [set + 9, 'dusk'], [set + 27, 'blue'], [set + 55, 'evening'], [set + 240, 'night'],
  ];
}

// WMO codes, see describeCode in weather.js. Snow doesn't happen here; a grey sky is close enough.
const isWet = (c) => (c >= 51 && c <= 67) || (c >= 80 && c <= 82) || c >= 95;
const isGrey = (c) => c === 3 || c === 45 || c === 48 || (c >= 71 && c <= 77) || c === 85 || c === 86;

const minuteOf = (d) => (d && typeof d.getTime === 'function' && !Number.isNaN(d.getTime()) ? T.parts(d).minutes : null);

/** (now, sunrise, sunset: Date | null, WMO weather code | null) → name of a scene. Only times of day count. */
function sceneAt(now, sunrise, sunset, code) {
  const m = T.parts(now).minutes;
  let [rise, set] = [minuteOf(sunrise), minuteOf(sunset)];
  if (rise == null || set == null || set - rise < 6 * 60) [rise, set] = [RISE, SET];
  if (isWet(code) || isGrey(code)) {
    const light = m >= rise - 25 && m < set + 15;
    return `${isWet(code) ? 'rain' : 'cloudy'}${light ? '' : 'night'}`;
  }
  return timetable(rise, set).reduce((scene, [from, name]) => (m >= from ? name : scene), 'night');
}
/** The same, as the file name of the picture: "bay-noon-1.jpg". */
const pictureAt = (...a) => fileOf(sceneAt(...a));

// { rise, set, next }: today's times or null; next = { up, at } is the coming sunrise or sunset, if known.
function sunOf(ctx) {
  const days = (ctx.weather && ctx.weather.wx && ctx.weather.wx.days) || [];
  const day = (key) => days.find((d) => d.key === key) || {};
  const today = day(ctx.today);
  const rise = today.sunrise || (ctx.sun && ctx.sun.sunrise) || null;
  const set = today.sunset || (ctx.sun && ctx.sun.sunset) || null;
  const next = [[true, rise], [false, set], [true, day(ctx.tomorrow).sunrise]].find(([, at]) => at && at > ctx.now);
  return { rise, set, next: next ? { up: next[0], at: next[1] } : null };
}

// The weather code of this moment: the last observation while it is fresh, else the forecast for this hour.
function codeNow(ctx) {
  const wx = ctx.weather && ctx.weather.wx;
  if (!wx) return null;
  const c = wx.current;
  if (c && c.code != null && c.time && Math.abs(ctx.now - c.time) < 90 * 60000) return c.code;
  const h = wx.hours.find((x) => ctx.now - x.time >= 0 && ctx.now - x.time < 3600000);
  return h ? h.code : null;
}

function sceneOf(ctx) {
  const s = sunOf(ctx);
  return sceneAt(ctx.now, s.rise, s.set, codeNow(ctx));
}

function art(f, env) {
  return [fileOf(sceneOf(env.ctx))];
}

// ---------------------------------------------------------------- words

const SMALL = 12;
const GAP = 13;

function sunLine(ctx) {
  const { next } = sunOf(ctx);
  if (!next) return ctx.focus.date; // never a made-up time
  return next.up ? `日出 ${T.hm(next.at)}` : `太陽 ${T.hm(next.at)} 下山`;
}

/** The line on the seawall: the weather, then as many of the coming things as fit into `room` points. */
function facts(f, room, courses) {
  const out = [];
  let used = 0;
  const add = (x) => {
    const w = (x.icon ? 17 : 0) + (x.name ? estimate(x.name, SMALL) + 4 : 0) + estimate(x.value, SMALL, 'semibold');
    if (used + w + (out.length ? GAP : 0) > room) return false;
    used += w + (out.length ? GAP : 0);
    out.push(x);
    return true;
  };
  const wx = f.weather;
  if (wx) add({ icon: wx.icon, name: wx.need ? wx.range : wx.day === '明天' ? '明天' : '', value: wx.need ? (wx.day === '明天' ? '明天帶傘' : '要帶傘') : wx.range, tab: 'weather', label: '天氣', hot: wx.need });
  const when = (i) => (i.overdue ? '已過期' : whenShort(i).replace(/^約 /, '約'));
  const fact = (i, name) => ({ name: name.replace(/^(寒假|暑假)開始$/, '$1'), value: when(i), url: i.url, tab: i.tab, label: i.title, hot: i.color === 'red' || i.overdue });
  const first = out.length;
  for (const i of f.items) {
    if (out.length >= first + 3) break;
    for (const max of [6.2, 5.2, 4.2]) {
      const name = itemName(i, max, courses);
      if (name && em(name) <= max + 0.6 && add(fact(i, name))) break;
    }
  }
  // Only things with long names: the first one, cut.
  if (out.length === first && f.items.length) {
    const i = f.items[0];
    add(fact(i, clip(itemName(i, 8, courses), room - used - GAP * 2 - estimate(when(i), SMALL, 'semibold'), SMALL)));
  }
  if (out.length < first + 2 && f.noticeCount) add({ name: '新公告', value: `${f.noticeCount} 則`, url: f.notice && f.notice.url, tab: 'agenda', label: '公告' });
  if (!out.length) out.push({ name: f.date, value: f.tag, tab: 'agenda', label: '行程' });
  return out;
}

// ---------------------------------------------------------------- widget

const barLook = (s) => ({ bg: ['#FFFFFF', 0.14], fg: ['#FFFFFF', 0.9], onBg: s.accent, onFg: s.wall[1] });

function skin(ui, env) {
  const { c } = ui;
  const s = SCENES[sceneOf(env.ctx)];
  return {
    bg: c(s.wall[1]), gradient: ui.gradient([[0, c(s.sky[0])], [0.5, c(s.sky[1])], [1, c(s.wall[1])]]), card: c('#FFFFFF', 0.11),
    text: c('#FFFFFF'), sec: c('#FFFFFF', 0.78), ter: c('#FFFFFF', 0.56), accent: c(s.accent), bar: barLook(s),
  };
}

// How far the words reach: they end before the sun while it is low (same widths as in bay_scenes.py).
const WIDE = 232;
const BESIDE_SUN = { golden: 204, lowsun: 195, sunset: 204, lastlight: 204 };
const iconColor = (name) => (/rain|drizzle|bolt/.test(name) ? '#9CCBFF' : /^(sun|moon)|cloud\.sun|cloud\.moon/.test(name) ? '#FFD98A' : '#DCE6EE');

function render(ui, f, env) {
  const { c } = ui;
  const { ctx } = env;
  const h = f.hero;
  const scene = sceneOf(ctx);
  const s = SCENES[scene];
  const courses = (ctx.courses && ctx.courses.courses) || [];
  const white = (a = 1) => c('#FFFFFF', a);
  const shade = (radius, a) => ({ color: c('#000000', a), radius, y: 1 });

  const w = new ui.sc.ListWidget();
  w.backgroundColor = c(s.sky[0]);
  const picture = env.art[fileOf(scene)];
  if (picture) w.backgroundImage = picture;
  else w.backgroundGradient = ui.gradient([[0, c(s.sky[0])], [0.34, c(s.sky[1])], [0.564, c(s.sky[2])], [0.566, c(s.sea[0])], [0.776, c(s.sea[1])], [0.779, c(s.wall[0])], [1, c(s.wall[1])]]);
  w.setPadding(13, 18, 12, 18); // top, left, bottom, right

  // What it is; on the right the sun and the temperature.
  const open = { url: h.url || env.link(h.tab) };
  const wide = BESIDE_SUN[scene] || WIDE;
  const top = ui.row(w, { h: 16 });
  const tag = ui.row(top, { gap: 5 });
  ui.tap(tag, open, h.title);
  ui.icon(tag, h.icon, 14, white());
  ui.text(tag, h.label, 13, white(), { weight: 'semibold', shadow: shade(4, 0.35) });
  ui.fill(top);
  const sky = ui.row(top, { gap: 9 });
  ui.tap(sky, { url: env.link('weather') }, '天氣');
  ui.text(sky, sunLine(ctx), SMALL, white(0.94), { shadow: shade(4, 0.35) });
  if (f.temp) ui.text(sky, f.temp, 13, white(), { weight: 'semibold', shadow: shade(4, 0.35) });

  // The big one, straight on the sky.
  const hero = ui.col(w, { w: wide });
  ui.tap(hero, open, h.title);
  const big = ui.row(hero, { align: 'bottom', gap: 5 });
  ui.text(big, h.big, /[^\d:]/.test(h.big) ? 56 : 64, white(), { weight: 'light', scale: 0.5, shadow: shade(12, 0.28) });
  if (h.unit) ui.text(ui.col(big, { pad: [0, 0, 11, 0] }), h.unit, 24, white(), { weight: 'regular', shadow: shade(8, 0.3) });
  ui.text(hero, brief(h.title, 18, courses, 'bold'), 18, white(), { weight: 'bold', scale: 0.6, shadow: shade(6, 0.4) });
  ui.space(hero, 2);
  const line = ui.row(hero, { h: 17, gap: 7 });
  let where = h.place ? `${h.place}${h.placeNote ? `（${h.placeNote}）` : ''}` : h.target ? '' : h.when;
  const o = { weight: 'medium', shadow: shade(4, 0.4) };
  if (h.target) {
    const clock = ui.timerWidth(h.target, env.now, 13);
    const rest = wide - clock - estimate(h.verb, 13, 'medium') - 7 - 4;
    // "平常教室" is left out rather than making the room itself hard to read.
    if (h.placeNote && estimate(where, 13, 'medium') > rest / 0.8) where = h.place;
    if (where) ui.text(estimate(where, 13, 'medium') > rest ? ui.row(line, { w: Math.max(40, rest) }) : line, where, 13, white(), { ...o, scale: 0.65 });
    const count = ui.row(line, { gap: 4 });
    ui.timer(count, h.target, env.now, 13, white(), { ...o, w: clock });
    ui.text(count, h.verb, 13, white(), o);
  } else ui.text(line, where || h.progressLabel || f.date, 13, white(), { ...o, scale: 0.65 });
  ui.fill(w);

  // On the seawall: the weather and what comes next.
  const wall = ui.row(w, { h: 17 });
  const list = facts(f, 329 - 36, courses);
  list.forEach((x, n) => {
    if (n) { if (list.length > 2) ui.fill(wall); else ui.space(wall, 22); }
    const q = ui.row(wall, { gap: 4 });
    ui.tap(q, { url: x.url || env.link(x.tab) }, x.label);
    if (x.icon) ui.icon(q, x.icon, 13, c(iconColor(x.icon)));
    if (x.name) ui.text(q, x.name, SMALL, white(0.84));
    ui.text(q, x.value, SMALL, c(x.hot ? '#FFC36B' : '#FFFFFF'), { weight: 'semibold' });
  });
  if (list.length <= 2) ui.fill(wall);
  ui.space(w, 9);
  env.bar(w, barLook(s));
  return w;
}

module.exports = { art, skin, render, sceneAt, pictureAt, timetable, facts, sunLine, codeNow, SCENES, fileOf };
