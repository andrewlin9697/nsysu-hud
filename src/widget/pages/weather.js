'use strict';
// 天氣: now and whether to take an umbrella, the next twelve hours (icons, temperature curve, rain
// chance), air quality, and the sun over 西子灣. What to show: weather-model.js.

const T = require('../../lib/time');
const { levelOf } = require('../air');
const { createCanvas, estimate } = require('../draw');
const { weatherModel, popOf } = require('./weather-model');
const { numberPanel, image, curve, path, shade, scale, hex } = require('./charts');
const { hexOf, rgba, contrast } = require('./look');
const { SIZE, header, message, countdown } = require('./parts');

// Heights in points; the two tiles at the bottom take what is left.
// The top row stands on the page itself, or on a card where the page is too loud for small text. A line
// of text is 1.2 × its size high, so on the page it brings its own air.
const NOW = { page: { size: 43, icon: 33, h: 52, gap: 4 }, card: { size: 36, icon: 28, h: 44, gap: SIZE.gap } };
const STRIP_H = 126;
const ICON_H = 30;
const COL = 50; // one of the six columns; together they fit the narrowest iPhone
const SIDE = 11;
const CHART = { h: 38, curve: 20, bars: 16 };
const ARC = { w: 58, h: 32 };
const TILE_IN = 124; // inside of a small tile on the narrowest iPhone
const STEPS = [25, 75, 125, 175, 250].map((aqi) => levelOf(aqi).color); // the scale under the number
const YELLOW = levelOf(75).color;

// Colours by meaning, dark enough on light skins.
const warm = (p, min = 3) => p.tone(p.light ? 'orange' : 'yellow', min);
const water = (p, min = 3) => p.tone(p.light ? 'blue' : 'teal', min);
const levelColor = (p, color, min) => p.tone(p.light && color === YELLOW ? '#A87B00' : color, min);
const iconColor = (p, name) => (/rain|drizzle|snow/.test(name) ? water(p) : /sun/.test(name) ? warm(p) : p.sec);

const quietPage = (L) => (L.skin.gradient ? L.skin.gradient.colors : [L.skin.bg]).every((c) => contrast(rgba(L.page.text), rgba(c)) >= 4.5);

function drawNow(ui, env, L, w, m, card) {
  const p = card || L.page;
  const d = card ? NOW.card : NOW.page;
  const r = card ? L.box(w, card, { v: false, pad: [0, SIDE, 0, SIDE], h: d.h, edge: true }) : ui.row(w, { h: d.h });
  ui.tap(r, { url: env.link('weather') }, '天氣');
  if (m.now) {
    ui.icon(r, m.now.icon, d.icon, iconColor(p, m.now.icon));
    ui.space(r, 7);
    ui.text(r, m.now.temp, d.size, p.text, { weight: 'semibold', design: 'Rounded' });
    ui.space(r, 6);
    const a = ui.col(r, { gap: 2 });
    if (m.now.text) ui.text(a, m.now.text, 15, p.text, { weight: 'semibold', scale: 0.7 });
    if (m.now.feels) ui.text(a, m.now.feels, 12.5, p.sec, { weight: 'medium' });
  }
  ui.space(r, 6);
  ui.fill(r);
  if (!m.umbrella) return;
  const u = m.umbrella;
  ui.icon(r, u.need ? 'umbrella.fill' : 'umbrella', 21, u.need ? water(p) : p.sec);
  ui.space(r, 6);
  const b = ui.col(r, { gap: 2 });
  ui.text(b, u.title, 15, u.need ? water(p, 4.5) : p.text, { weight: 'semibold', scale: 0.7 });
  ui.text(b, u.sub, 12, p.sec, { weight: 'medium', scale: 0.7 });
}

// The temperature as a curve with a dot per column, and a bar for the rain chance of every hour.
function stripChart(ui, p, hours, w) {
  const cv = createCanvas(ui, w, CHART.h, { scale: 3 });
  const hot = warm(p);
  const step = COL / 2;
  const at = scale(hours.map((h) => h.temp), { left: step, right: step * hours.length, top: 4, bottom: CHART.curve - 2 });
  // Run on to both edges instead of stopping in the middle of a column.
  const pts = curve([[0, at[0][1]], ...at.filter(([x]) => x < w - 1), [w, at[at.length - 1][1]]]);
  shade(cv, ui, pts, hot, { top: 0, floor: CHART.curve + 8, alpha: 0.32 });
  cv.line(path(pts), hot, 2);
  for (let i = 0; i < hours.length; i += 2) {
    cv.circle(...at[i], 3.8, ui.c(hexOf(p.rgb)));
    cv.circle(...at[i], 2.4, hot);
  }
  hours.forEach((h, i) => {
    const pop = popOf(h);
    const height = 2.5 + ((CHART.bars - 2.5) * pop) / 100;
    cv.round(step * i + (step - 16) / 2, CHART.h - height, 16, height, 3, ui.c(hex(water(p)), 0.4 + (0.6 * pop) / 100));
  });
  return cv.done();
}

function drawStrip(ui, env, L, w, s, p) {
  const c = L.box(w, p, { pad: [6, 0, 0, 0], h: STRIP_H, edge: true });
  ui.tap(c, { url: env.link('weather') }, '逐時天氣');
  const a = ui.row(c, { h: 15, pad: [0, SIDE, 0, SIDE] });
  ui.text(a, s.title, 12, p.sec, { weight: 'semibold' });
  if (s.range) {
    ui.space(a, 6);
    ui.text(a, s.range, 12.5, p.text, { weight: 'semibold', design: 'Rounded' });
  }
  ui.fill(a);
  ui.block(a, 7, 7, water(p), 2);
  ui.space(a, 4);
  ui.text(a, '降雨機率', 11, p.sec);
  ui.space(c, 2);
  const width = s.columns.length * COL;
  const line = (h, draw) => {
    const r = ui.row(c, { h });
    ui.fill(r);
    const b = ui.row(r, { w: width, h });
    for (const x of s.columns) draw(ui.col(b, { w: COL, h }), x);
    ui.fill(r);
  };
  const mid = (cell, str, size, color, weight) => ui.centered(cell, (r) => ui.text(r, str, size, color, { weight, design: 'Rounded' }));
  line(13, (q, x) => mid(q, `${T.pad2(x.hour)} 時`, 10.5, p.sec, 'medium'));
  line(ICON_H, (q, x) => {
    const air = x.pop == null ? (ICON_H - 18) / 2 : 0;
    ui.space(q, air);
    ui.centered(q, (r) => ui.icon(r, x.icon, 18, iconColor(p, x.icon)));
    if (x.pop != null) mid(q, `${x.pop}%`, 10, water(p, 4.5), 'semibold');
    ui.space(q, air);
  });
  line(17, (q, x) => mid(q, `${x.temp}°`, 13.5, p.text, 'semibold'));
  const r = ui.row(c, { h: CHART.h });
  ui.fill(r);
  image(ui, r, stripChart(ui, p, s.hours, width), width, CHART.h);
  ui.fill(r);
  ui.space(c, STRIP_H - 6 - 15 - 2 - 13 - ICON_H - 17 - CHART.h);
}

// ---------------------------------------------------------------- air and sun

function tile(ui, env, L, parent, p, o) {
  const c = L.box(parent, p, { pad: [0, SIDE, 0, SIDE], edge: true });
  ui.tap(c, { url: env.link('weather') }, o.label);
  ui.fill(c);
  const a = ui.row(c, { h: 15 });
  ui.icon(a, o.icon, 14, o.color);
  ui.space(a, 5);
  ui.text(a, o.label, 11.5, p.sec, { weight: 'medium', scale: 0.8 });
  ui.space(a, 4);
  ui.fill(a);
  if (o.note) ui.text(a, o.note, 10, p.ter, { scale: 0.8 });
  const b = ui.row(c, { h: 33 });
  ui.text(b, o.big, 27, p.text, { weight: 'semibold', design: 'Rounded', scale: 0.8 });
  o.draw(b, ui.row(c, { h: 15 }));
  ui.fill(c);
}

const missing = (ui, p, text) => (b, z) => { ui.fill(b); ui.text(z, text, 11, p.sec); ui.fill(z); };

function drawAir(ui, env, L, parent, a, p) {
  if (!a) return tile(ui, env, L, parent, p, { icon: 'aqi.medium', color: p.sec, label: '空氣品質', big: '—', draw: missing(ui, p, '現在抓不到') });
  const color = levelColor(p, a.level.color);
  // Beside the level: the worst hour still to come if it is clearly worse, else PM2.5 — if it fits.
  const worse = a.peak && a.peak.aqi >= a.aqi + 10;
  const room = TILE_IN - estimate(a.aqi, 27, 'semibold') - estimate(a.level.short, 13.5, 'semibold') - 13;
  const extra = (worse ? [`${a.peak.hour} 時最高 ${a.peak.aqi}`, `最高 ${a.peak.aqi}`] : a.pm25 == null ? [] : [`PM2.5 ${Math.round(a.pm25)}`]).find((t) => estimate(t, 10.5) * 0.85 <= room);
  return tile(ui, env, L, parent, p, {
    icon: 'aqi.medium', color, label: '空氣品質', note: '模型估計', big: String(a.aqi),
    draw(b, z) {
      ui.space(b, 5);
      ui.text(b, a.level.short, 13.5, color, { weight: 'semibold', scale: 0.7 });
      ui.space(b, 4);
      ui.fill(b);
      if (extra) ui.text(b, extra, 10.5, p.sec, { design: 'Rounded', scale: 0.7 });
      const on = Math.min(STEPS.length - 1, a.index);
      STEPS.forEach((step, i) => {
        if (i) ui.space(z, 3);
        ui.fill(ui.row(z, { h: 5, r: 2.5, bg: i === on ? levelColor(p, a.level.color, 3) : ui.c(hex(levelColor(p, step, 3)), 0.27) }));
      });
    },
  });
}

// The sun's way over the horizon; at night it travels back underneath.
function sunArc(ui, p, s) {
  const cv = createCanvas(ui, ARC.w, ARC.h, { scale: 3 });
  const mid = ARC.w / 2;
  const line = ARC.h - 9;
  const rx = mid - 6;
  const at = (t, up) => { const a = Math.PI * t; return up ? [mid - rx * Math.cos(a), line - 17 * Math.sin(a)] : [mid + rx * Math.cos(a), line + 5.5 * Math.sin(a)]; };
  const arc = (from, to, up) => Array.from({ length: 25 }, (_, i) => at(from + ((to - from) * i) / 24, up));
  const hot = p.tone('orange', 3);
  const dim = ui.c(hex(p.sec), 0.45);
  cv.line(path(arc(0, 1, true)), dim, 1.6);
  cv.line([['M', 0, line], ['L', ARC.w, line]], ui.c(hex(p.sec), 0.4), 1);
  const [x, y] = at(s.at, s.up);
  if (s.up) {
    const done = arc(0, s.at, true);
    cv.fill([...path(done), ['L', x, line], ['Z']], ui.c(hex(hot), 0.16));
    cv.line(path(done), hot, 2.2);
    for (const [r, a] of [[8, 0.14], [6, 0.25]]) cv.circle(x, y, r, ui.c(hex(hot), a));
    cv.circle(x, y, 3.8, hot);
  } else {
    cv.line(path(arc(0, 1, false)), ui.c(hex(p.sec), 0.25), 1.2);
    cv.circle(x, y, 3, p.sec);
  }
  return cv.done();
}

function drawSun(ui, env, L, parent, s, p) {
  const where = env.ctx.place ? '' : '西子灣';
  if (!s) return tile(ui, env, L, parent, p, { icon: 'sunset.fill', color: p.sec, label: `${where}日落`, big: '—', draw: missing(ui, p, '現在抓不到') });
  const down = s.next === 'sunset';
  return tile(ui, env, L, parent, p, {
    icon: down ? 'sunset.fill' : 'sunrise.fill', color: p.tone('orange', 3), label: down ? `${where}日落` : '日出', note: T.dateKey(s.nextAt) === env.ctx.today ? '' : '明天', big: T.hm(s.nextAt),
    draw(b, z) {
      ui.space(b, 4);
      ui.fill(b);
      image(ui, b, sunArc(ui, p, s.position), ARC.w, ARC.h);
      if (s.line.live) countdown(ui, env, z, s.line.live, 12, p.tone('orange'), { weight: 'semibold' });
      ui.text(z, s.line.text, 11, p.sec, { scale: 0.7 });
      ui.fill(z);
    },
  });
}

function render(ui, env, L, w) {
  const { ctx } = env;
  const m = weatherModel(ctx);
  const p = numberPanel(L);
  header(ui, env, L, w, { icon: 'cloud.sun.fill', title: '天氣', sub: m.status, right: m.hiLo && { text: `高 ${m.hiLo.hi}° 低 ${m.hiLo.lo}°` } });
  const card = quietPage(L) ? null : p;
  const lead = ctx.weather.ok && (m.now || m.umbrella) ? (card ? NOW.card : NOW.page) : null;
  ui.space(w, lead ? lead.gap : SIZE.gap);
  if (lead) {
    drawNow(ui, env, L, w, m, card);
    ui.space(w, lead.gap);
  }
  if (m.strip) drawStrip(ui, env, L, w, m.strip, p);
  else message(ui, L, w, { icon: 'cloud.fill', title: ctx.weather.ok ? '沒有接下來幾小時的預報' : '抓不到天氣', text: '連上網路後，按下面的重新整理', url: env.link('weather') });
  ui.space(w, SIZE.gap);
  if (ctx.weather.ok || m.air) {
    const r = ui.row(w, { gap: SIZE.gap });
    drawAir(ui, env, L, r, m.air, p);
    if (ctx.weather.ok) drawSun(ui, env, L, r, m.sun, p);
    ui.space(w, SIZE.gap);
  }
}

module.exports = { render };
