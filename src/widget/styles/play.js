'use strict';
// 正在播放: a music player. The hero is the track, its album cover is the course (or the kind of
// thing it is), the scrubber is the time passing, and the queue is what comes next. ⏮ ⏭ step through
// the queue (state.play.n); every other day the record comes out of its sleeve.

const T = require('../../lib/time');
const { createCanvas, estimate } = require('../draw');
const { matchCourses } = require('../focus');
const { COVERS, kit } = require('./play-covers');

const HOUR = 3600000;
const COVER = 108;
const DISC = 26; // how far the record sticks out
const CONTENT = 312; // width between the margins on the user's phone

// ---------------------------------------------------------------- covers

const COURSE = { EE1301B: 'cpp', EE1003B: 'calc', EE1700B: 'digital', CHEM115: 'chem', GENL0001J: 'chinese', GESP408: 'business', EE1300B: 'computer', PHY102E: 'physics' };
// Next term's courses find a cover by name; the rest get one of the patterns, always the same one.
const SUBJECTS = [
  [/微積分|calculus/i, 'calc'], [/物理|physics/i, 'physics'], [/化學|chem/i, 'chem'], [/數位|邏輯|digital|logic/i, 'digital'], [/程式|C\+\+|programming/i, 'cpp'],
  [/計算機|計概|computer/i, 'computer'], [/商務|business/i, 'business'], [/中文|國文|chinese/i, 'chinese'], [/英文|英語|english/i, 'table'],
];
const THINGS = [[/高鐵|[台臺]鐵|火車|車票/, 'train'], [/吃飯|聚餐|咖啡|[早午晚]餐/, 'free'], [/寒假|暑假|放假|連假|春節|過年/, 'break'], [/English|Job Talk|英文|英語/i, 'table']];
const KINDS = { exam: 'exam', review: 'exam', deadline: 'deadline', opening: 'table', activity: 'table', todo: 'todo', notice: 'notice', market: 'market', macro: 'market', term: 'break', date: 'school', free: 'free' };

const pattern = (s) => `mix${[...String(s)].reduce((a, ch) => (a * 31 + ch.codePointAt(0)) % 9973, 7) % 4}`;
const byName = (list, s) => (list.find(([re]) => re.test(s)) || [])[1];
const courseCover = (c) => COURSE[c.id] || byName(SUBJECTS, `${c.name} ${c.nameEn || ''}`) || pattern(c.id);

// o: a hero or a list item. A course wins ("微積分 閱卷" gets the calculus cover), then what the title
// says ("高鐵…"), then the kind.
function coverOf(o, courses) {
  const title = String(o.title || o.name || '');
  let course = o.course || null;
  if (!course && o.kind === 'class') course = courses.find((c) => String(o.id).endsWith(`:${c.id}`)) || null;
  if (!course && ['exam', 'review', 'deadline', 'todo'].includes(o.kind)) {
    const hits = matchCourses(title, courses);
    if (hits.length === 1) course = hits[0];
  }
  if (course) return courseCover(course);
  const word = ['event', 'date', 'todo', 'deadline', 'notice'].includes(o.kind) ? byName(THINGS, title) : null;
  return word || KINDS[o.kind] || pattern(title);
}

// ---------------------------------------------------------------- the track

const dayName = (i) => (i.days <= 0 ? '今天' : i.days === 1 ? '明天' : i.days === 2 ? '後天' : i.dateText);
const START = { exam: '開演', class: '上課', opening: '開放預約', macro: '公布' };
const startWord = (kind) => (kind in START ? START[kind] : ['event', 'activity', 'review', 'date'].includes(kind) ? '開始' : '');
const spaced = (...parts) => parts.filter(Boolean).join(' ');

// { kicker, name, type, sub, extra, progress, left, since, mid, target, right, playing, url, tab }
function heroTrack(h, env) {
  const t = { name: h.name, type: h.type, sub: h.place ? `${h.place}${h.placeNote ? `（${h.placeNote}）` : ''}` : '', extra: '', progress: h.progress, left: h.progressLabel, since: null, mid: '', target: h.target, right: '', playing: false, url: h.url, tab: h.tab };
  const timed = /^\d{1,2}:\d{2}$/.test(h.big);
  if (!h.target) t.right = h.unit ? `剩 ${h.big} ${h.unit}` : h.day;
  if (h.kind === 'now' || h.verb === '後結束') {
    // Where the class or exam began, from how far along it is.
    const p = Math.min(0.999, h.progress);
    t.playing = true;
    t.since = new Date((env.now.getTime() - p * h.target.getTime()) / (1 - p));
    t.kicker = `正在播放・${h.label}`;
    t.mid = `${h.big} ${h.kind === 'now' ? '下課' : '結束'}`;
    t.extra = h.course && h.course.teacher ? h.course.teacher : '';
  } else if (h.kind === 'term') {
    const nth = /第 \d+ 天/.exec(h.label);
    Object.assign(t, { playing: true, kicker: '正在播放', name: '寒假', sub: nth ? nth[0] : h.label, extra: h.name === '開學' ? `${h.when} 開學` : h.name });
  } else if (h.kind === 'free') {
    const min = T.parts(env.now).minutes;
    Object.assign(t, { kicker: `${h.label}・${h.when}`, playing: true, progress: min / 1440, left: `今天過了 ${Math.round((min / 1440) * 100)}%`, right: '', sub: '想做什麼都可以' });
  } else if (h.kind === 'class') {
    t.kicker = `${h.label} ${h.big} 上課`;
    t.extra = h.course && h.course.teacher ? h.course.teacher : '';
  } else if (h.kind === 'deadline') t.kicker = timed ? `快截止了・${h.day} ${h.big}` : `快截止了・${h.day}`;
  else if (h.kind === 'todo') {
    t.kicker = timed ? `待辦・${h.day} ${h.big}` : `待辦・${h.day}`;
    if (h.color === 'red' && !timed) t.sub = '已過期';
  } else if (timed) t.kicker = spaced(h.day, h.big, startWord(h.kind));
  else t.kicker = h.when.startsWith(h.day) ? h.when : `${h.day}・${h.when.replace(' ', '')}`;
  return t;
}

function itemTrack(i, env) {
  const left = i.at - env.now;
  const live = i.time && left > 0 && left < 36 * HOUR;
  const span = left <= 48 * HOUR ? [48 * HOUR, '48 小時倒數'] : i.days <= 7 ? [7 * T.DAY_MS, '一週倒數'] : i.days <= 30 ? [30 * T.DAY_MS, '30 天倒數'] : [62 * T.DAY_MS, '兩個月倒數'];
  const about = i.tentative ? '約 ' : '';
  const word = i.kind === 'deadline' || i.kind === 'notice' ? '截止' : i.time ? startWord(i.kind) : '';
  return {
    kicker: i.kind === 'todo' ? `待辦・${spaced(dayName(i), i.time)}` : `${about}${spaced(dayName(i), i.time, word)}`,
    name: i.title, type: '', sub: i.place ? `${i.place}${i.note === '平常教室' ? '（平常教室）' : ''}` : i.note || '', extra: '',
    progress: Math.max(0, 1 - left / span[0]), left: span[1], since: null, mid: '', target: live ? i.at : null,
    right: i.days <= 2 ? `${about}${dayName(i)}` : `${about}剩 ${i.days} 天`, playing: false, url: i.url, tab: i.tab,
  };
}

// ---------------------------------------------------------------- title that fits its box

// Lines a text needs at a size: CJK breaks anywhere, words and numbers stay whole.
function lineCount(text, width, size) {
  let lines = 1;
  let x = 0;
  for (const tok of String(text).match(/[A-Za-z0-9.:+#'’&-]+|\s|[^\s]/g) || []) {
    const w = estimate(tok, size, 'bold');
    if (x + w > width && x > 0) { lines += 1; x = tok === ' ' ? 0 : w; } else x += w;
  }
  return lines;
}

// Biggest size at which name and type fit in two lines (three for the longest ones).
function fitTitle(name, type, width) {
  const w = width - 3;
  const need = (size) => lineCount(name, w, size) + (type ? lineCount(type, w, size) : 0);
  const oneWord = Math.max(...(String(name).match(/[A-Za-z0-9.:+#'’&-]+/g) || ['']).map((s) => estimate(s, 1, 'bold')));
  for (const [size, lines] of [[24, 2], [22, 2], [20, 2], [18.5, 2], [17, 3], [15.5, 3]]) {
    if (need(size) <= lines && oneWord * size <= w) return { text: type ? `${name}\n${type}` : name, size, lines: need(size) };
  }
  return { text: type ? `${name}\n${type}` : name, size: 15, lines: 3 };
}

// ---------------------------------------------------------------- drawing

// The flat cover, straight from the shapes.
function paintCover(ui, cv, id, x, y, size) {
  const k = size / 120;
  const X = (n) => x + n * k;
  const Y = (n) => y + n * k;
  const move = (cmds) => cmds.map(([c, ...v]) => [c, ...v.map((n, i) => (i % 2 ? Y(n) : X(n)))]);
  COVERS[id].draw(kit({
    bg: (c) => cv.rect(x, y, size, size, ui.c(c)),
    rect: (a, b, w, h, c) => cv.rect(X(a), Y(b), w * k, h * k, ui.c(c)),
    circle: (a, b, r, c) => cv.circle(X(a), Y(b), r * k, ui.c(c)),
    ring: (a, b, r, w, c) => cv.circleLine(X(a), Y(b), r * k, ui.c(c), w * k),
    fill: (cmds, c) => cv.fill(move(cmds), ui.c(c)),
    stroke: (cmds, c, w) => cv.line(move(cmds), ui.c(c), w * k),
  }));
}
function coverImage(ui, id, size) {
  const cv = createCanvas(ui, size, size, { scale: 3, opaque: true });
  paintCover(ui, cv, id, 0, 0, size);
  return cv.done();
}

// A 12-inch in its square sleeve, the record a little way out.
function recordImage(ui, id, art) {
  const { c } = ui;
  const cv = createCanvas(ui, COVER + DISC, COVER, { scale: 3 });
  const R = COVER / 2 - 3;
  const x = COVER + DISC - R - 1;
  const y = COVER / 2;
  cv.circle(x, y, R, c('#0B0B0D'));
  for (let r = R - 3; r > 20; r -= 2.4) cv.circleLine(x, y, r, c('#FFFFFF', Math.round(r) % 3 ? 0.055 : 0.11), 0.7);
  // light on the grooves, towards the top right and bottom right
  for (const mid of [-38, 38]) for (const [spread, a] of [[15, 0.05], [9, 0.06], [4.5, 0.08]]) kit({ fill: (cmds, col) => cv.fill(cmds, col) }).band(x, y, 21, R - 1.5, mid - spread, mid + spread, c('#FFFFFF', a));
  for (const [w, a] of [[5, 0.10], [3, 0.16], [1.4, 0.22]]) cv.rect(COVER, 0, w, COVER, c('#000000', a));
  if (art) cv.image(art, 0, 0, COVER, COVER);
  else paintCover(ui, cv, id, 0, 0, COVER);
  return cv.done();
}

// Track, knob, track. One side has a fixed width and the other stretches, so the bar always spans the
// widget exactly and the knob is right wherever it matters (near both ends).
function scrubber(ui, parent, value) {
  const { c } = ui;
  const [H, h, K] = [16, 6, 7.5]; // row, bar, knob radius
  const on = c('#FFFFFF');
  const off = c('#FFFFFF', 0.28);
  const line = ui.row(parent, { h: H });
  const v = Math.min(1, Math.max(0, value));
  const span = CONTENT - 2 * K - 2;
  const cap = h / 2;
  const y0 = (H - h) / 2;
  const early = v < 0.5;
  // The fixed piece: [bar]knob[bar] in one picture.
  const fixed = Math.round((early ? v : 1 - v) * span);
  const w = fixed + 2 * K + 2;
  const cv = createCanvas(ui, w, H, { scale: 3 });
  const mid = early ? fixed + K + 1 : K + 1;
  const bar = (a, b, color, from, to) => {
    if (b <= a) return;
    const [l, r] = [from ? cap : 0, to ? cap : 0];
    cv.rect(a + l, y0, b - a - l - r, h, color);
    if (from) cv.fill([['M', a + cap, y0], ['C', a + cap - 4, y0, a + cap - 4, y0 + h, a + cap, y0 + h], ['Z']], color);
    if (to) cv.fill([['M', b - cap, y0], ['C', b - cap + 4, y0, b - cap + 4, y0 + h, b - cap, y0 + h], ['Z']], color);
  };
  bar(0, mid, on, early, false);
  bar(mid, w, off, false, !early);
  for (const [r, a] of [[K + 0.9, 0.12], [K + 0.45, 0.16]]) cv.circle(mid, H / 2 + 0.5, r, c('#000000', a));
  cv.circle(mid, H / 2, K - 0.4, on);
  const stretch = (color) => ui.fill(ui.row(line, { h, bg: color }));
  const capImage = (color, right) => {
    const k = createCanvas(ui, cap, h, { scale: 3 });
    k.fill(right ? [['M', 0, 0], ['C', 4, 0, 4, h, 0, h], ['Z']] : [['M', cap, 0], ['C', cap - 4, 0, cap - 4, h, cap, h], ['Z']], color);
    const i = line.addImage(k.done());
    i.imageSize = new ui.sc.Size(cap, h);
  };
  const piece = () => { const i = line.addImage(cv.done()); i.imageSize = new ui.sc.Size(w, H); };
  if (early) { piece(); stretch(off); capImage(off, true); } else { capImage(on, false); stretch(on); piece(); }
}

// ---------------------------------------------------------------- colour fields

const lin = (n) => (n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4);
const srgb = (n) => (n <= 0.0031308 ? n * 12.92 : 1.055 * n ** (1 / 2.4) - 0.055);
// The same hue, no brighter than `max`, so white text stays readable on it.
function hold(hex, max) {
  const v = [1, 3, 5].map((i) => lin(parseInt(hex.slice(i, i + 2), 16) / 255));
  const l = 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
  const k = l > max ? max / l : 1;
  return `#${v.map((n) => Math.round(srgb(n * k) * 255).toString(16).padStart(2, '0')).join('')}`;
}
function ramp(ui, [x0, y0, x1, y1], stops) {
  const g = new ui.sc.LinearGradient();
  g.colors = stops.map(([, color]) => color);
  g.locations = stops.map(([p]) => p);
  g.startPoint = new ui.sc.Point(x0, y0);
  g.endPoint = new ui.sc.Point(x1, y1);
  return g;
}
// Without the picture: three soft lights as gradients on nested full-size stacks.
function lights(ui, w, glow) {
  const { c } = ui;
  const [a, b, d, e] = [hold(glow[0], 0.2), hold(glow[1], 0.1), hold(glow[2], 0.1), hold(glow[3], 0.04)];
  const fade = (hex) => [[0, c(hex, 0.92)], [0.16, c(hex, 0.74)], [0.34, c(hex, 0.36)], [0.5, c(hex, 0.1)], [0.62, c(hex, 0)]];
  w.backgroundGradient = ramp(ui, [1, 0.1, 0, 0.95], [[0, c(b)], [0.45, c(hold(glow[1], 0.07))], [1, c(e)]]);
  w.setPadding(0, 0, 0, 0);
  const s1 = ui.col(w, { gradient: ramp(ui, [0.85, 1, 0.2, 0.1], fade(d)) });
  return ui.col(s1, { gradient: ramp(ui, [0, 0, 0.75, 0.9], fade(a)), pad: PAD });
}

const PAD = [15, 20, 12, 20];

// ---------------------------------------------------------------- style

function current(f, env) {
  const n = Math.max(0, Math.min((env.state && env.state.play && env.state.play.n) || 0, f.items.length));
  return { n, source: n ? f.items[n - 1] : f.hero };
}

const coursesOf = (env) => (env.ctx && env.ctx.courses && env.ctx.courses.courses) || [];

function art(f, env) {
  const id = coverOf(current(f, env).source, coursesOf(env));
  return [`play-${id}.jpg`, `play-bg-${id}.jpg`];
}

function skin(ui, env) {
  const { c } = ui;
  const f = env.ctx.focus;
  const { glow } = COVERS[coverOf(f.hero, coursesOf(env))];
  const gradient = ramp(ui, [0, 0, 0.8, 1], [[0, c(hold(glow[0], 0.11))], [0.5, c(hold(glow[1], 0.06))], [1, c(hold(glow[3], 0.022))]]);
  return { bg: c(hold(glow[3], 0.022)), gradient, card: c('#FFFFFF', 0.12), text: c('#FFFFFF'), sec: c('#FFFFFF', 0.76), ter: c('#FFFFFF', 0.5), accent: c('#FFFFFF'), bar: BAR };
}

const BAR = { bg: ['#FFFFFF', 0.17], fg: ['#FFFFFF', 0.94], onBg: '#FFFFFF', onFg: '#17131F' };

// Up to two rows after the current track: the queue, then a notice and the main stock so the player
// never has an empty half.
function queue(f, env, n) {
  const rows = f.items.slice(n, n + 2).map((i) => ({
    cover: coverOf(i, coursesOf(env)), title: i.title.length > 13 ? i.short : i.title,
    sub: spaced(i.days ? i.dateText : '今天', i.time, i.place) || i.dateText, right: i.time && i.days < 2 ? (i.days ? '明天' : i.time) : `${i.tentative ? '約 ' : ''}${i.days <= 2 ? dayName(i) : `${i.days} 天後`}`, url: i.url || env.link(i.tab),
  }));
  if (rows.length < 2 && f.notice) rows.push({ cover: 'notice', title: f.notice.short, sub: f.notice.group || '公告', right: `${f.noticeCount} 則公告`, url: f.notice.url || env.link('agenda') });
  return rows;
}

function render(ui, f, env) {
  const { c } = ui;
  const { n, source } = current(f, env);
  const t = n ? itemTrack(source, env) : heroTrack(source, env);
  const id = coverOf(source, coursesOf(env));
  const white = (a) => c('#FFFFFF', a);
  const open = { url: t.url || env.link(t.tab) };
  const w = new ui.sc.ListWidget();
  let page = w;
  const field = env.art[`play-bg-${id}.jpg`];
  if (field) {
    w.backgroundImage = field;
    w.setPadding(...PAD);
  } else page = lights(ui, w, COVERS[id].glow);

  // Cover and title.
  const vinyl = env.day % 2 === 1;
  const top = ui.row(page, { h: COVER });
  const sleeve = ui.row(top, { h: COVER });
  ui.tap(sleeve, open, t.name);
  const picture = env.art[`play-${id}.jpg`];
  const img = sleeve.addImage(vinyl ? recordImage(ui, id, picture) : picture || coverImage(ui, id, COVER));
  img.imageSize = new ui.sc.Size(COVER + (vinyl ? DISC : 0), COVER);
  if (!vinyl) img.cornerRadius = 12;
  ui.space(top, 14);
  const words = ui.col(top, { h: COVER });
  ui.tap(words, open, t.name);
  const title = fitTitle(t.name, t.type, 329 - 40 - COVER - (vinyl ? DISC : 0) - 14);
  ui.fill(words);
  ui.text(words, t.kicker, 12, white(0.82), { weight: 'semibold', scale: 0.7 });
  ui.space(words, 3);
  ui.text(words, title.text, title.size, white(1), { weight: 'bold', lines: title.lines, scale: 0.75 });
  if (t.sub) { ui.space(words, 3); ui.text(words, t.sub, 14, white(0.86), { scale: 0.65 }); }
  if (t.extra && title.lines < 2) { ui.space(words, 1); ui.text(words, t.extra, 12, white(0.78), { scale: 0.7 }); }
  ui.fill(words);
  ui.fill(top);
  ui.fill(page);

  // Scrubber: elapsed (or what is being counted) on the left, the time left ticking on the right.
  scrubber(ui, page, t.progress);
  const times = ui.row(page, { h: 16 });
  if (t.since) ui.timer(times, t.since, env.now, 12, white(0.84), { w: ui.timerWidth(t.since, new Date(env.now.getTime() + 20 * 60000), 12) });
  else ui.text(times, t.left, 11.5, white(0.8), { scale: 0.7 });
  ui.fill(times);
  if (t.mid) { ui.text(times, t.mid, 11.5, white(0.84), { weight: 'medium' }); ui.fill(times); }
  if (t.target) {
    ui.text(times, '剩', 11.5, white(0.8));
    ui.space(times, 4);
    ui.timer(times, t.target, env.now, 12.5, white(1), { weight: 'semibold' });
  } else if (t.right) ui.text(times, t.right, 12, white(1), { weight: 'semibold' });

  // Transport: real buttons.
  const keys = ui.row(page, { h: 34, gap: 8 });
  ui.fill(keys);
  const key = (what, label, symbol, size, a) => {
    const s = ui.row(keys, { w: 76, h: 34 });
    ui.tap(s, what, label, env.link('agenda'));
    ui.fill(s);
    ui.icon(s, symbol, size, white(a));
    ui.fill(s);
  };
  key({ id: 'play:prev' }, '上一首', 'backward.fill', 31, n ? 1 : 0.4);
  key(open, `打開${t.name}`, t.playing ? 'pause.fill' : 'play.fill', 31, 1);
  key({ id: 'play:next' }, '下一首', 'forward.fill', 31, n < f.items.length ? 1 : 0.4);
  ui.fill(keys);
  ui.fill(page);

  // Queue.
  const head = ui.row(page, { h: 16 });
  const rows = queue(f, env, n);
  ui.text(head, rows.length ? '接著播放' : '後面沒有了', 11.5, white(0.8), { weight: 'semibold' });
  ui.fill(head);
  if (f.weather) {
    const wx = f.weather;
    const r = ui.row(head, { gap: 4 });
    ui.tap(r, { url: env.link('weather') }, '天氣');
    ui.icon(r, wx.icon, 13, white(0.9));
    ui.text(r, `${wx.day} ${wx.range}`, 11.5, white(0.86), { weight: 'medium' });
    if (wx.umbrella) ui.text(r, wx.need ? `${wx.umbrella} ${wx.rain || ''}`.trim() : wx.umbrella, 11.5, white(wx.need ? 1 : 0.8), { weight: wx.need ? 'semibold' : 'regular', scale: 0.8 });
  }
  ui.space(page, 4);
  rows.forEach((q, i) => {
    if (i) ui.space(page, 5);
    const r = ui.row(page, { gap: 10 });
    ui.tap(r, { url: q.url }, q.title);
    const m = r.addImage(coverImage(ui, q.cover, 34));
    m.imageSize = new ui.sc.Size(34, 34);
    m.cornerRadius = 6;
    const s = ui.col(r);
    ui.text(s, q.title, 14, white(1), { weight: 'semibold', scale: 0.8 });
    ui.text(s, q.sub, 11, white(0.78), { scale: 0.8 });
    ui.fill(r);
    ui.text(r, q.right, 13, white(0.9), { weight: 'medium', design: 'Rounded', scale: 0.8 });
  });
  ui.fill(page);
  env.bar(page, BAR);
  return w;
}

module.exports = { art, skin, render, coverOf, fitTitle, heroTrack, itemTrack };
