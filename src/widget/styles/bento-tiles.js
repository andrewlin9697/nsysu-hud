'use strict';
// The tiles under the headline of 資訊磚: which four, what they say, and the small instrument each
// one carries on its right: a calendar of dots, a clock, the sky, a gauge, the day's classes.

const T = require('../../lib/time');
const { createCanvas, estimate, clip } = require('../draw');
const { formatPrice, formatPct, trendColor, limitText } = require('../stocks');
const { hueOf } = require('../pages/look');
const { brief, itemName, dayOf } = require('./shorten');

// The picture an instrument is drawn on. It sits flush in the tile's upper right corner, so glows can
// run to the edge while the drawing itself keeps to RIGHT.
const ART = { w: 68, h: 52 };
const RIGHT = ART.w - 12;
const UP = '#FF6259'; // Taiwan: red = up, green = down
const DOWN = '#3BD671';
const RED = '#FF6A61';
const ORANGE = '#FFB340';

// ---------------------------------------------------------------- instruments (cv = canvas in points)

/** Weeks as rows of seven dots, Monday first. The way from today to the target is lit. */
function calendarDots(cv, c, hue, today, days) {
  const start = (T.weekdayOf(today) + 6) % 7; // today's column
  const rows = Math.max(3, Math.ceil((start + days + 1) / 7));
  if (rows > 5) return;
  const pitch = rows > 4 ? 6.4 : rows > 3 ? 7.2 : 8;
  const r = pitch * 0.28;
  const x0 = RIGHT - pitch * 6 - r;
  const y0 = 14 + r;
  for (let i = 0; i < rows * 7; i++) {
    const x = x0 + (i % 7) * pitch;
    const y = y0 + Math.floor(i / 7) * pitch;
    const d = i - start;
    if (d === days) { cv.circle(x, y, r + 2.4, c(hue, 0.25)); cv.circle(x, y, r + 0.9, c(hue)); } else if (d === 0) cv.circle(x, y, r + 0.3, c('#FFFFFF', 0.95));
    else cv.circle(x, y, r, c('#FFFFFF', d > 0 && d < days ? 0.45 : d < 0 ? 0.09 : 0.15));
  }
}

// A clock face with its marks. → turn (0–1, clockwise from 12) and distance to a point
function face(cv, c, x, y, r) {
  const p = (turn, len) => [x + Math.sin(turn * 2 * Math.PI) * len, y - Math.cos(turn * 2 * Math.PI) * len];
  cv.circle(x, y, r, c('#000000', 0.24));
  cv.circleLine(x, y, r - 0.5, c('#FFFFFF', 0.16), 1);
  return p;
}
function hand(cv, c, p, turn, len, width, color) {
  cv.line([['M', ...p(turn + 0.5, 2.4)], ['L', ...p(turn, len)]], color, width);
  cv.circle(...p(turn, len), width / 2, color);
}
function clock(cv, c, hue, time) {
  const [hh, mm] = time.split(':').map(Number);
  const r = 17;
  const p = face(cv, c, RIGHT - r, 13 + r, r);
  for (let i = 0; i < 12; i++) cv.line([['M', ...p(i / 12, r - 2.6)], ['L', ...p(i / 12, r - (i % 3 ? 4.1 : 5.6))]], c('#FFFFFF', i % 3 ? 0.3 : 0.75), 1);
  hand(cv, c, p, ((hh % 12) + mm / 60) / 12, 6.8, 2.6, c('#FFFFFF'));
  hand(cv, c, p, mm / 60, 10.6, 1.9, c(hue));
  cv.circle(...p(0, 0), 2, c(hue));
}

// Today's classes as arcs on a clock face (08:00–20:00 goes round once), with a hand for now.
function dayDial(cv, c, ctx) {
  const r = 19;
  const p = face(cv, c, RIGHT - r, 13 + r, r);
  const turn = (min) => (Math.min(20 * 60 - 1, Math.max(8 * 60, min)) % 720) / 720;
  const arc = (a, b, color, width) => { const n = Math.max(2, Math.ceil((b - a) / 12)); cv.line(Array.from({ length: n + 1 }, (_, i) => [i ? 'L' : 'M', ...p(turn(a + ((b - a) * i) / n), r - 4.5)]), color, width); };
  for (let i = 0; i < 12; i++) cv.circle(...p(i / 12, r - 4.5), i % 3 ? 0.6 : 0.95, c('#FFFFFF', i % 3 ? 0.3 : 0.65));
  const now = ctx.p.minutes;
  for (const b of ctx.status.blocks) {
    const [a, z] = [Math.max(8 * 60, b.startMin), Math.min(20 * 60 - 1, b.endMin)];
    const hue = hueOf(b.course, ctx.courses);
    if (z - a < 5) continue;
    if (now > a) arc(a, Math.min(z, now), c(hue, 0.38), 5);
    if (now < z) arc(Math.max(a, now), z, c(hue), 5);
  }
  if (now >= 8 * 60 && now < 20 * 60) { hand(cv, c, p, turn(now), r - 3, 1.7, c('#FFFFFF')); cv.circle(...p(0, 0), 2, c('#FFFFFF')); }
}

const CLOUD = [[10, 19, 8], [19.5, 13, 11.5], [30, 17.5, 8.5]];
function cloud(cv, c, x, y, k, top, base) {
  const part = (dx, dy, color, s) => { for (const [a, b, r] of CLOUD) cv.circle(x + (a + dx) * k, y + (b + dy) * k, r * k * s, color); };
  part(0, 1.4, c(base), 1);
  cv.round(x + 2 * k, y + 17 * k, 36.5 * k, 11.4 * k, 5.7 * k, c(base));
  part(0, 0, c(top), 1);
  cv.round(x + 2 * k, y + 16 * k, 36.5 * k, 10.4 * k, 5.2 * k, c(top));
}
// Light around a disc. It stops before the picture's lower and left edge, or that edge would show.
function glow(cv, c, x, y, r, hex, a) {
  const reach = Math.min(ART.h - y, x, r * 3) - r;
  for (let i = 10; i > 0; i--) cv.circle(x, y, r + (i / 10) * reach, c(hex, a));
}
function sun(cv, c, x, y, r) {
  glow(cv, c, x, y, r, '#FFE27A', 0.045);
  cv.circle(x, y, r, c('#FFC93C'));
  cv.circle(x - r * 0.08, y - r * 0.1, r * 0.84, c('#FFDB62'));
}

// Sky colours behind the weather, and what is drawn in it.
const SKIES = [
  [/bolt/, ['#23264D', '#4A4378']], [/rain|drizzle|snow/, ['#1E3355', '#3C6187']], [/fog|smoke/, ['#3B4653', '#5A6876']], [/sun\.max|sun\.min/, ['#15519E', '#2E83CF']], [/sun|moon/, ['#1C4E8F', '#3F7DB8']], [/./, ['#33465E', '#55697F']],
];
const skyOf = (icon) => SKIES.find(([re]) => re.test(icon))[1];
function weatherArt(cv, c, icon) {
  const x = RIGHT - 42;
  const wet = /rain|drizzle|snow|bolt/.test(icon);
  if (/sun\.max|sun\.min/.test(icon)) { sun(cv, c, RIGHT - 20, 29, 11.5); return; }
  if (/moon/.test(icon) && !/cloud/.test(icon)) { cv.circle(RIGHT - 18, 31, 12.5, c('#E9EEF7')); return; }
  if (/sun|moon/.test(icon)) sun(cv, c, RIGHT - 13, 22, 9);
  const fog = /fog|smoke/.test(icon);
  cloud(cv, c, x, wet || fog ? 8 : 15, 1, /bolt|heavy/.test(icon) ? '#C3CDDB' : '#F4F8FD', /bolt|heavy/.test(icon) ? '#94A2B5' : '#C2D2E4');
  const drops = /heavy/.test(icon) ? 6 : /drizzle/.test(icon) ? 4 : 5;
  if (/snow/.test(icon)) for (let i = 0; i < 5; i++) cv.circle(x + 7 + i * 7, 42 + (i % 2) * 5, 1.5, c('#FFFFFF', 0.95));
  else if (wet) for (let i = 0; i < drops; i++) {
    const dx = x + 8 + (i * 27) / (drops - 1);
    const dy = 39.5 + (i % 2) * 4;
    const len = /drizzle/.test(icon) ? 3 : 5.5;
    if (/bolt/.test(icon) && i > 1 && i < 4) continue;
    cv.line([['M', dx, dy], ['L', dx - len * 0.36, dy + len]], c('#9ADCFF', 0.95), 1.7);
  }
  if (/bolt/.test(icon)) cv.fill([['M', x + 22, 33], ['L', x + 15, 43], ['L', x + 20, 43], ['L', x + 17, 51], ['L', x + 27, 40], ['L', x + 21.5, 40], ['L', x + 25, 33], ['Z']], c('#FFD23F'));
  if (fog) for (let i = 0; i < 3; i++) cv.round(x + 2 + i * 3, 39.5 + i * 4.2, 34 - i * 5, 2, 1, c('#FFFFFF', 0.6 - i * 0.12));
}

// Sunset or sunrise over the sea.
function seaArt(cv, c) {
  const x = RIGHT - 22;
  const y = 29;
  glow(cv, c, x, y, 13, '#FFD08A', 0.05);
  cv.circle(x, y, 13, c('#FFB44A'));
  cv.circle(x, y - 1, 11, c('#FFC766'));
  for (const [w, dy, a] of [[52, 3, 1], [44, 7, 0.9], [36, 11, 0.8], [26, 15, 0.7]]) {
    cv.round(x - w / 2, y + dy - 1.4, w, 2.8, 1.4, c('#6E2B3E', a));
    cv.round(x - w / 4, y + dy + 1.8, w / 2, 1, 0.5, c('#FFD08A', 0.55 * a));
  }
}

const LEVELS = ['#30D158', '#FFD60A', '#FF9F0A', '#FF453A', '#BF5AF2', '#D0476B'];
const LEVEL_TOP = [0, 50, 100, 150, 200, 300, 500];
function gauge(cv, c, aqi, index) {
  const [x, y, r] = [RIGHT - 21.5, 36, 19];
  const pt = (a, len) => [x - Math.cos(a) * len, y - Math.sin(a) * len];
  LEVELS.forEach((hex, i) => {
    const a0 = ((i + 0.09) / 6) * Math.PI;
    const a1 = ((i + 0.91) / 6) * Math.PI;
    cv.line(Array.from({ length: 6 }, (_, k) => [k ? 'L' : 'M', ...pt(a0 + ((a1 - a0) * k) / 5, r)]), c(hex, i === index ? 1 : 0.3), 5);
  });
  const lo = LEVEL_TOP[index];
  const a = ((index + Math.min(1, (aqi - lo) / (LEVEL_TOP[index + 1] - lo))) / 6) * Math.PI;
  cv.line([['M', ...pt(a, 0)], ['L', ...pt(a, 13)]], c('#FFFFFF'), 2);
  cv.circle(x, y, 3, c('#FFFFFF'));
}

function spark(cv, c, hue, points) {
  const lo = Math.min(...points);
  const hi = Math.max(...points);
  const [x0, x1, y0, y1] = [2, RIGHT - 3, 17, 42];
  const xy = points.map((v, i) => [x0 + (i / (points.length - 1)) * (x1 - x0), hi === lo ? (y0 + y1) / 2 : y1 - ((v - lo) / (hi - lo)) * (y1 - y0)]);
  const top = xy.map(([a, b], i) => [i ? 'L' : 'M', a, b]);
  for (const [k, a] of [[1, 0.1], [0.66, 0.1], [0.33, 0.1]]) cv.fill([...top, ...[...xy].reverse().map(([p, q]) => ['L', p, q + (y1 + 6 - q) * k]), ['Z']], c(hue, a));
  cv.line(top, c(hue), 2);
  const [ex, ey] = xy[xy.length - 1];
  cv.circle(ex, ey, 5, c(hue, 0.25));
  cv.circle(ex, ey, 2.7, c('#FFFFFF'));
}

function weekDots(cv, c, hue, term) {
  const [cols, pitch, r] = [6, 8, 2.2];
  for (let i = 0; i < term.total; i++) {
    const x = RIGHT - (cols - 1 - (i % cols)) * pitch - r;
    const y = 15 + Math.floor(i / cols) * pitch;
    const now = i + 1 === term.week;
    const exam = term.exams.includes(i + 1);
    if (now) cv.circle(x, y, r + 1.9, c('#FFFFFF', 0.3));
    cv.circle(x, y, r + (now ? 0.5 : 0), now ? c('#FFFFFF') : exam ? c(ORANGE) : i + 1 < term.week ? c(hue, 0.75) : c('#FFFFFF', 0.16));
  }
}

// ---------------------------------------------------------------- the tiles
// { key, icon, hue, label, pre, big, unit, unitHue, sub, subHue, lines, sky, draw, tab | url | id, title }

const timed = (t) => /^\d{1,2}:\d{2}$/.test(t || '');

function weatherTile(f) {
  const wx = f.weather;
  if (!wx) return null;
  return {
    key: 'weather', icon: null, label: `${wx.day}天氣`, big: `${wx.hi}°`, unit: `/ ${wx.lo}°`, sub: wx.need && wx.rain ? `${wx.umbrella} ${wx.rain}` : wx.umbrella || wx.text, subHue: wx.need ? '#FFD98A' : null,
    sky: skyOf(wx.icon), draw: (cv, c) => weatherArt(cv, c, wx.icon), tab: 'weather', title: '天氣',
  };
}

// The class after the one in the headline, with the whole day on a dial.
function classTile(ctx, h, m) {
  const next = ctx.status.blocks.filter((b) => b.startAt > ctx.now && !(h.kind === 'class' && h.at && b.startAt.getTime() === h.at.getTime()))[0];
  if (!next || !['now', 'class', 'exam'].includes(h.kind)) return null;
  return {
    key: 'class', icon: 'book.fill', hue: m.a, label: h.kind === 'class' ? '再下一堂' : '下一堂', big: next.start, sub: next.course.short || next.course.name, more: next.course.room,
    draw: (cv, c) => dayDial(cv, c, ctx), tab: 'class', title: '今天的課',
  };
}

const KIND_HUE = { class: 'a', term: 'a', date: 'a', opening: 'b', activity: 'b', event: 'b', review: 'c', todo: 'c', deadline: 'c', notice: 'd', market: 'd', macro: 'd' };

function itemTile(i, ctx, m) {
  const courses = ctx.courses && ctx.courses.courses;
  const hue = i.color === 'red' ? RED : i.color === 'orange' && i.days <= 2 ? ORANGE : i.kind === 'exam' ? RED : m[KIND_HUE[i.kind] || 'a'];
  const near = i.days <= 1;
  const t = { key: i.id, icon: i.icon, hue, url: i.url, tab: i.tab, title: i.title, label: i.dateText };
  if (i.overdue) Object.assign(t, { big: '過期', label: i.note || i.dateText, bigHue: RED });
  else if (i.until === '現在') Object.assign(t, { big: '現在', label: '開始了' });
  else if (i.until) Object.assign(t, { pre: '到', big: i.until.replace(/^到 /, ''), label: '進行中', draw: (cv, c) => calendarDots(cv, c, hue, ctx.today, Math.max(0, T.diffDays(ctx.today, T.dateKey(i.at)))) });
  else if (i.from) Object.assign(t, { big: i.from.replace(/ 起$/, ''), unit: '起' });
  else if (near && timed(i.time)) Object.assign(t, { big: i.time, label: dayOf(i), draw: (cv, c) => clock(cv, c, hue, i.time) });
  else if (near) Object.assign(t, { big: dayOf(i) });
  else Object.assign(t, { big: String(i.days), unit: '天後' });
  if (i.tentative) t.pre = near ? '可能' : '約';
  if (!t.draw && !i.overdue) t.draw = (cv, c) => calendarDots(cv, c, hue, ctx.today, i.days);
  // Short enough for one line, or two lines when that would lose something.
  const one = itemName(i, 11, courses);
  const wide = estimate(one, 12.5, 'semibold');
  Object.assign(t, wide <= 160 ? { sub: one } : { sub: clip(brief(i.title, 21, courses), 300, 12.5, 'medium'), lines: 2 });
  if (!t.lines && i.place && wide + 6 + estimate(i.place, 11.5) <= 136) t.more = i.place;
  return t;
}

function sunTile(ctx) {
  const s = ctx.sun;
  if (!s) return null;
  const set = s.next === 'sunset';
  return { key: 'sun', icon: null, label: set ? '日落' : '日出', big: T.hm(s.nextAt), sub: set && s.cloud != null ? `雲量 ${s.cloud}%` : `${T.dateKey(s.nextAt) === ctx.today ? '今天' : '明天'}早上`, sky: ['#47244F', '#B4503A'], draw: seaArt, tab: 'weather', title: '日出日落' };
}

function airTile(ctx) {
  const a = ctx.airNow;
  if (!a || !a.level) return null;
  const more = a.peak && a.peak.aqi > a.aqi + 5;
  return { key: 'air', icon: 'aqi.medium', hue: a.level.color, label: '空氣品質', big: String(a.aqi), unit: a.level.short, unitHue: a.level.color, sub: more ? `今天最高 ${a.peak.aqi}，${a.peak.hour} 時` : a.pm25 != null ? `PM2.5　${Math.round(a.pm25)}` : 'AQI', draw: (cv, c) => gauge(cv, c, a.aqi, a.index), tab: 'weather', title: '空氣品質' };
}

const trendHue = (p) => ({ up: UP, down: DOWN }[trendColor(p)] || null);
function stockTile(ctx) {
  const s = ctx.stocks;
  const q = s.pinned[0];
  if (!q || q.price == null) return null;
  const x = s.index;
  const days = Object.keys(s.history || {}).sort().map((k) => (s.history[k] && s.history[k][q.code] ? s.history[k][q.code].close : null)).filter((n) => Number.isFinite(n)).slice(-14);
  const hue = trendHue(q.changePct) || '#C8CCD4';
  return {
    key: 'stock', icon: 'chart.bar.fill', hue, label: q.name, big: formatPrice(q.price), unit: days.length > 2 ? '' : limitText(q.limit) || formatPct(q.changePct), unitHue: hue,
    sub: days.length > 2 ? `${formatPct(q.changePct)}　${s.status.label}` : x && x.price != null ? `加權 ${formatPrice(Math.round(x.price))} ${formatPct(x.changePct)}` : s.status.label,
    subHue: days.length > 2 ? hue : x && x.price != null ? trendHue(x.changePct) : null, draw: days.length > 2 ? (cv, c) => spark(cv, c, hue, days) : null, tab: 'stocks', title: '台股',
  };
}

function noticeTile(f, m) {
  if (!f.noticeCount || !f.notice) return null;
  return { key: 'notice', icon: 'megaphone.fill', hue: m.d, label: `${f.notice.group || '公告'}${f.noticeCount > 1 ? `・${f.noticeCount} 則` : ''}`, big: null, sub: clip(brief(f.notice.short, 22).replace(/[\s\-–—,，、:：]+$/, ''), 300, 13, 'medium'), lines: 2, url: f.notice.url, tab: 'agenda', title: f.notice.short };
}

function termTile(ctx, m) {
  const t = ctx.term;
  if (!t) return null;
  return { key: 'term', icon: 'flag.fill', hue: m.a, label: '這學期', pre: '第', big: String(t.week), unit: '週', sub: t.text || `共 ${t.total} 週`, draw: (cv, c) => weekDots(cv, c, m.a, t), tab: 'class', title: '這學期' };
}

function nextClassTile(ctx, h, m) {
  const n = ctx.status.next;
  if (!n || h.kind === 'class' || n.dateKey === ctx.today || T.diffDays(ctx.today, n.dateKey) > 21) return null;
  return { key: 'next', icon: 'book.fill', hue: m.a, label: `${n.rel}第一堂`, big: n.start, sub: n.course.short || n.course.name, more: n.course.room, draw: (cv, c) => clock(cv, c, m.a, n.start), tab: 'class', title: '下次上課' };
}

function offlineTile(ctx) {
  if (ctx.weather.ok || ctx.stocks.ok || ctx.notices.feed) return null;
  return { key: 'offline', icon: 'arrow.clockwise', hue: ORANGE, label: '沒有抓到資料', big: null, sub: '網路可能斷了，按這裡再試一次', lines: 2, id: 'refresh', tab: 'agenda', title: '重新整理' };
}

function dateTile(ctx, f, m) {
  const [y, mo, d] = ctx.today.split('-').map(Number);
  const first = `${y}-${T.pad2(mo)}-01`;
  const lead = (T.weekdayOf(first) + 6) % 7;
  const count = T.diffDays(first, mo === 12 ? `${y + 1}-01-01` : `${y}-${T.pad2(mo + 1)}-01`);
  const month = (cv, c) => {
    const pitch = 6;
    for (let i = 0; i < count; i++) {
      const x = RIGHT - (6 - ((lead + i) % 7)) * pitch - 2;
      const y0 = 17 + Math.floor((lead + i) / 7) * pitch;
      if (i + 1 === d) cv.circle(x, y0, 4.2, c(m.a, 0.3));
      cv.circle(x, y0, i + 1 === d ? 2.6 : 1.7, i + 1 === d ? c(m.a) : c('#FFFFFF', i + 1 < d ? 0.12 : 0.34));
    }
  };
  return { key: 'date', icon: 'calendar', hue: m.a, label: `${y} 年`, big: f.md, unit: `週${f.weekday}`, sub: f.tag, draw: month, tab: 'agenda', title: '行程' };
}

/** Up to four tiles, the most useful first. A class day shows its bar; quiet days get the air, the
 *  sunset, a stock or the term instead of something that is still weeks away. */
function tilesFor(f, env, m) {
  const { ctx } = env;
  const h = f.hero;
  const out = [];
  const add = (t) => { if (t && out.length < 4 && !out.some((x) => x.key === t.key)) out.push(t); };
  const minor = (i) => ['market', 'macro', 'notice'].includes(i.kind);
  add(weatherTile(f));
  const classes = classTile(ctx, h, m);
  add(classes);
  const items = f.items.filter((i) => !(classes && i.kind === 'class' && !i.days));
  const bad = ctx.airNow && ctx.airNow.index >= 2;
  const near = items.filter((i) => (minor(i) ? i.days <= 2 : i.days <= 14));
  near.slice(0, bad ? 2 : 4).forEach((i) => add(itemTile(i, ctx, m)));
  if (bad) add(airTile(ctx));
  near.forEach((i) => add(itemTile(i, ctx, m)));
  if (ctx.sun && ctx.sun.isUp && ctx.sun.minutes <= 300) add(sunTile(ctx));
  add(offlineTile(ctx));
  add(airTile(ctx));
  add(noticeTile(f, m));
  add(stockTile(ctx));
  add(termTile(ctx, m));
  add(nextClassTile(ctx, h, m));
  items.forEach((i) => add(itemTile(i, ctx, m)));
  add(dateTile(ctx, f, m));
  return out;
}

/** The instrument as a transparent picture, ART.w × ART.h, or null. */
function artOf(ui, t) {
  if (!t.draw) return null;
  const cv = createCanvas(ui, ART.w, ART.h, { scale: 3 });
  t.draw(cv, ui.c);
  return cv.done();
}

module.exports = { tilesFor, artOf, ART };
