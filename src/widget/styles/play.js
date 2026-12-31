'use strict';
// 正在播放: a music player. The hero is the track, its album cover is the course (or the kind of
// thing it is), the scrubber is the time passing, and the queue is what comes next. ⏮ ⏭ step through
// the queue (state.play.n). Three looks take turns: the cover, the record leaving its sleeve, and the
// cover printed on the record itself.

const T = require('../../lib/time');
const { createCanvas, estimate, clip } = require('../draw');
const { matchCourses, compact } = require('../focus');
const { dayOf } = require('./shorten');
const { formatPrice, formatPct } = require('../stocks');
const { COVERS, kit } = require('./play-covers');

const HOUR = 3600000;
const COVER = 108;
const DISC = 26; // how far the record sticks out of its sleeve
const PAD = [15, 20, 12, 20];
const CONTENT = 312; // between the margins on the user's phone
const TITLE = 338 - 40 - COVER - 14 - 3; // room for the title on the narrower iPhones

// ---------------------------------------------------------------- which cover

const COURSE = { EE1301B: 'cpp', EE1003B: 'calc', EE1700B: 'digital', CHEM115: 'chem', GENL0001J: 'chinese', GESP408: 'business', EE1300B: 'computer', PHY102E: 'physics' };
// Next term's courses find a cover by name; the rest get one of the patterns, always the same one.
const SUBJECTS = [
  [/微積分|calculus/i, 'calc'], [/物理|physics/i, 'physics'], [/化學|chem/i, 'chem'], [/數位|邏輯|digital|logic/i, 'digital'], [/程式|C\+\+|programming/i, 'cpp'],
  [/計算機|計概|computer/i, 'computer'], [/商務|business/i, 'business'], [/中文|國文|chinese/i, 'chinese'], [/英文|英語|english/i, 'table'],
];
const THINGS = [[/高鐵|[台臺]鐵|火車|車票/, 'train'], [/吃飯|聚餐|咖啡|[早午晚]餐/, 'free'], [/寒假|暑假|放假|連假|春節|過年/, 'break'], [/English|Job Talk/i, 'table']];
const KINDS = { exam: 'exam', review: 'exam', deadline: 'deadline', opening: 'table', activity: 'table', todo: 'todo', notice: 'notice', market: 'market', macro: 'market', term: 'break', date: 'school', free: 'free' };

// FNV-1a: the same words always give the same one of the four patterns.
const pattern = (s) => `mix${([...String(s)].reduce((h, ch) => Math.imul(h ^ ch.codePointAt(0), 16777619), 2166136261) >>> 13) % 4}`;
const byName = (list, s) => (list.find(([re]) => re.test(s)) || [])[1];
const courseCover = (c) => COURSE[c.id] || byName(SUBJECTS, `${c.name} ${c.nameEn || ''}`) || pattern(c.id);

// o: a hero or a list item. A course wins ("微積分 閱卷" gets the calculus cover), then what the title
// says ("高鐵…"), then the kind.
function coverOf(o, courses) {
  const title = String(o.title || o.name || '');
  if (o.id === 'setup:term') return 'school';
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
const coursesOf = (env) => (env.ctx && env.ctx.courses && env.ctx.courses.courses) || [];

// ---------------------------------------------------------------- the track

const dayName = (i) => (i.days <= 1 ? dayOf(i) : i.days === 2 ? '後天' : i.dateText);
const isTime = (s) => /^\d{1,2}:\d{2}$/.test(s);
const spaced = (...parts) => parts.filter(Boolean).join(' ');
const START = { exam: '開演', class: '上課', opening: '開放預約', macro: '公布', event: '開始', activity: '開始', review: '開始', date: '開始' };

/**
 * What the player shows for one thing:
 * kicker / name / type / sub / extra — the words next to the cover
 * progress, left | since (a Date: elapsed time, ticking), mid, target (Date: time left, ticking) | right
 * playing — it is going on right now; url, tab — where a tap leads
 */
function heroTrack(h, env) {
  const t = { name: h.name, type: h.type, sub: h.place ? `${h.place}${h.placeNote ? `（${h.placeNote}）` : ''}` : '', extra: '', progress: h.progress, left: h.progressLabel, since: null, mid: '', target: h.target, right: '', playing: false, url: h.url, tab: h.tab };
  const teacher = (h.course && h.course.teacher) || '';
  if (!h.target) t.right = h.unit ? `剩 ${h.big} ${h.unit}` : h.day;
  // Days away: name what the whole bar stands for, the number of days is on the right already.
  if (!h.target && /^還有 \d/.test(h.progressLabel)) t.left = h.kind === 'exam' ? '兩週倒數' : '30 天倒數';

  if (h.target && (h.kind === 'now' || h.verb === '後結束')) {
    // When it began, worked out from how far along it is.
    const p = Math.min(0.999, h.progress);
    Object.assign(t, { playing: true, kicker: `正在播放・${h.label}`, since: new Date((env.now.getTime() - p * h.target.getTime()) / (1 - p)), mid: `${h.big} ${h.kind === 'now' ? '下課' : '結束'}`, extra: teacher });
  } else if (h.kind === 'term') {
    Object.assign(t, { playing: true, kicker: '正在播放', name: h.restName, sub: h.nth ? `第 ${h.nth} 天` : '前一晚', extra: h.rest ? h.name : `${h.when} 開學` });
  } else if (h.id === 'done:exams') Object.assign(t, { playing: true, kicker: `${h.label}${h.big}${h.unit}`, sub: h.when, extra: '想做什麼都可以', left: h.progressLabel, right: '' });
  else if (h.kind === 'free') {
    const day = T.parts(env.now).minutes / 1440;
    Object.assign(t, { playing: true, kicker: `${h.label}・${h.when}`, sub: '想做什麼都可以', progress: day, left: `今天過了 ${Math.round(day * 100)}%`, right: '' });
  } else if (h.id === 'setup:term') Object.assign(t, { kicker: `${h.label}・${h.big}`, sub: h.when, left: '歌單還是空的', right: '' });
  else if (h.big === '過期') Object.assign(t, { kicker: `${h.label}・已過期`, sub: h.when, left: '時間到了', right: '' });
  else if (h.kind === 'class') Object.assign(t, { kicker: `${h.label} ${h.big} 上課`, extra: teacher });
  else if (h.kind === 'deadline' || h.kind === 'todo') t.kicker = `${h.kind === 'todo' ? '待辦' : '快截止了'}・${spaced(h.day, isTime(h.big) && h.big)}`;
  else if (isTime(h.big)) t.kicker = spaced(h.day, h.big, START[h.kind]);
  else t.kicker = h.when.startsWith(h.day) ? h.when : `${h.day}・${h.when.replace(' ', '')}`;
  if (t.left === '倒數') t.left = '48 小時倒數';
  if (/今天$/.test(t.left)) t.right = '';
  return t;
}

const SPANS = [[2, '48 小時倒數'], [7, '一週倒數'], [30, '30 天倒數'], [62, '兩個月倒數']];

function itemTrack(i, env) {
  const wait = i.at - env.now;
  const live = !!i.time && wait > 0 && wait < 12 * HOUR;
  const [days, label] = SPANS.find(([n]) => wait <= n * T.DAY_MS) || SPANS[SPANS.length - 1];
  // A calendar entry about a deadline may only be the reminder for it; a notice's date is the deadline.
  const verb = i.kind === 'notice' ? '截止' : i.time ? START[i.kind] : '';
  const opening = i.kind === 'opening';
  // Without a time the day is on the right already, so the kicker gives the date.
  const when = i.time ? spaced(dayName(i), i.time, verb) : spaced(i.dateText, verb);
  const t = {
    kicker: i.kind === 'todo' ? `待辦・${when}` : `${i.tentative ? '可能是 ' : ''}${when}`, name: opening ? i.title.replace(/ 開放預約$/, '') : compact(i.title, 14), type: '',
    sub: i.place ? `${i.place}${i.note === '平常教室' ? '（平常教室）' : ''}` : i.note ? `${i.note}${opening ? ' 場次' : ''}` : '', extra: '',
    progress: 1 - wait / (days * T.DAY_MS), left: label, since: null, mid: '', target: live ? i.at : null,
    right: i.until ? i.until : i.days <= 2 ? `${i.tentative ? '可能' : ''}${dayName(i)}` : `${i.tentative ? '約' : '剩'} ${i.days} 天`, playing: false, url: i.url, tab: i.tab,
  };
  if (i.overdue) Object.assign(t, { kicker: '還沒完成・已過期', left: '時間到了', right: '', progress: 1 });
  return t;
}

// ---------------------------------------------------------------- titles

const LATIN = /[A-Za-z0-9.:+#'’&%-]/;
const wide = (s, size) => estimate(s, size, 'bold');

// Cost of starting a new line before s[i]; null inside a word or number.
function breakCost(s, i) {
  const [a, b] = [s[i - 1], s[i]];
  if (b === ' ' || /[）)」』】，、。！？：；]/.test(b)) return null;
  if (/[（(「『【]/.test(b)) return -0.4; // an aside on its own line
  if (a === ' ') return /[0-9]/.test(s[i - 2] || '') && !LATIN.test(b) ? 0.9 : 0; // "116 學測" belongs together
  if (/[／/、，：；）)」』】]/.test(a)) return 0.4;
  if (/[（(「『【]/.test(a) || (LATIN.test(a) && LATIN.test(b))) return null;
  return LATIN.test(a) !== LATIN.test(b) ? 1 : 2.2;
}

// Splits into at most `max` lines of about the same length, preferably between words. → { lines, cost } | null
function wrap(s, max, width, size) {
  const text = s.trim();
  if (wide(text, size) <= width) return { lines: [text], cost: 0 };
  if (max < 2) return null;
  let best = null;
  for (let i = 1; i < text.length; i++) {
    const c = breakCost(text, i);
    if (c == null) continue;
    const head = text.slice(0, i).trim();
    if (wide(head, size) > width) break;
    const rest = wrap(text.slice(i), max - 1, width, size);
    if (!rest) continue;
    const short = Math.min(...[head, ...rest.lines].map((l) => wide(l, 1)));
    const cost = c + rest.cost + (wide(head, 1) - wide(rest.lines[0], 1)) ** 2 * 0.02 + (short < 1.9 ? 6 : 0);
    if (!best || cost < best.cost) best = { lines: [head, ...rest.lines], cost };
  }
  return best;
}

// The biggest title that fits next to the cover, broken where a person would. `height` in points;
// Chinese lines are 1.4 em high on the phone. [lines, largest, smallest size, highest break cost]
const FITS = [[1, 26, 19, 0], [2, 24, 17, 2], [1, 18, 17, 0], [2, 24, 17, 99], [3, 20, 14, 2], [3, 18, 14, 99]];
function fitTitle(name, type, width, height) {
  const extra = type ? [type] : [];
  for (const [lines, from, to, cost] of FITS) {
    if (lines <= extra.length) continue;
    for (let size = from; size >= to; size -= 1) {
      if (lines * size * 1.4 > height || extra.some((x) => wide(x, size) > width)) continue;
      const w = wrap(name, lines - extra.length, width, size);
      if (w && w.cost <= cost) return { text: [...w.lines, ...extra].join('\n'), size, lines: w.lines.length + extra.length };
    }
  }
  const lines = Math.max(1, Math.floor(height / (14 * 1.4)) - extra.length);
  return { text: [clip(name, width * lines * 0.94, 14, 'bold'), ...extra].join('\n'), size: 14, lines: lines + extra.length };
}

// ---------------------------------------------------------------- pictures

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

// Grooves and the light that runs across them.
function grooves(ui, cv, x, y, from, to, k) {
  const { c } = ui;
  const { band } = kit({ fill: (cmds, color) => cv.fill(cmds, color) });
  for (let r = to - 2.5, i = 0; r > from; r -= 2.4, i += 1) cv.circleLine(x, y, r, c('#FFFFFF', (i % 3 ? 0.055 : 0.11) * k), 0.7);
  for (const mid of [-38, 142]) for (const [spread, a] of [[17, 0.05], [10, 0.06], [5, 0.08]]) band(x, y, from, to - 1, mid - spread, mid + spread, c('#FFFFFF', a * k));
}

// A 12-inch in its square sleeve, the record a little way out.
function recordImage(ui, id, art) {
  const { c } = ui;
  const cv = createCanvas(ui, COVER + DISC, COVER, { scale: 3 });
  const R = COVER / 2 - 3;
  const x = COVER + DISC - R - 1;
  const y = COVER / 2;
  cv.circle(x, y, R, c('#0B0B0D'));
  grooves(ui, cv, x, y, 20, R, 1);
  // The sleeve's shadow, only where it falls on the record.
  for (const [w, a] of [[5.5, 0.12], [3.4, 0.18], [1.6, 0.26]]) { const h = Math.sqrt(R * R - (COVER + w - x) ** 2) * 2; cv.rect(COVER, y - h / 2, w, h, c('#000000', a)); }
  if (art) cv.image(art, 0, 0, COVER, COVER);
  else paintCover(ui, cv, id, 0, 0, COVER);
  return cv.done();
}

// The cover printed on the record. Cropped to a circle by the image's corner radius.
function pictureDisc(ui, id, art) {
  const { c } = ui;
  const cv = createCanvas(ui, COVER, COVER, { scale: 3, opaque: true });
  const m = COVER / 2;
  if (art) cv.image(art, 0, 0, COVER, COVER);
  else paintCover(ui, cv, id, 0, 0, COVER);
  grooves(ui, cv, m, m, 17, m, 1.5);
  cv.circleLine(m, m, m - 1.2, c('#000000', 0.28), 2.4);
  cv.circle(m, m, 16, c('#FFFFFF', 0.13));
  cv.circleLine(m, m, 16, c('#FFFFFF', 0.4), 0.8);
  cv.circle(m, m, 3.4, c('#0B0B0D'));
  cv.circleLine(m, m, 3.7, c('#FFFFFF', 0.6), 0.8);
  return cv.done();
}

// Bar, knob, bar. One side has a fixed width and the other stretches, so it always spans the widget
// and the knob is exact near both ends, where it matters.
function scrubber(ui, parent, value) {
  const { c } = ui;
  const [H, h, K] = [16, 6, 8]; // row, bar, room for half a knob
  const on = c('#FFFFFF');
  const off = c('#FFFFFF', 0.28);
  const y0 = (H - h) / 2;
  const cap = h / 2;
  const v = Math.min(1, Math.max(0, value || 0));
  const early = v < 0.5;
  const fixed = Math.round((early ? v : 1 - v) * (CONTENT - 2 * K));
  const w = fixed + 2 * K;
  const mid = early ? fixed + K : K;
  // Rounded end of a bar: a half disc at x, opening to the left (dir -1) or right (1).
  const end = (cv, x, y, dir, color) => cv.fill([['M', x, y], ['C', x + dir * 4, y, x + dir * 4, y + h, x, y + h], ['Z']], color);

  const cv = createCanvas(ui, w, H, { scale: 3 });
  const from = early ? cap : 0;
  const to = early ? w : w - cap;
  if (early) end(cv, cap, y0, -1, on);
  if (mid > from) cv.rect(from, y0, mid - from, h, on);
  if (to > mid) cv.rect(mid, y0, to - mid, h, off);
  if (!early) end(cv, w - cap, y0, 1, off);
  for (const [r, a] of [[K - 0.2, 0.07], [K - 0.5, 0.1]]) cv.circle(mid, H / 2 + 0.6, r - 0.4, c('#000000', a));
  cv.circle(mid, H / 2, 7, on);

  const line = ui.row(parent, { h: H });
  const add = (img, iw, ih) => { const i = line.addImage(img); i.imageSize = new ui.sc.Size(iw, ih); };
  const tip = (dir, color) => { const k = createCanvas(ui, cap, h, { scale: 3 }); end(k, dir < 0 ? cap : 0, 0, dir, color); add(k.done(), cap, h); };
  const stretch = (color) => ui.fill(ui.row(line, { h, bg: color }));
  if (early) { add(cv.done(), w, H); stretch(off); tip(1, off); } else { tip(-1, on); stretch(on); add(cv.done(), w, H); }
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
// Without the picture: three soft lights, as gradients on stacks that each fill the widget.
function lights(ui, w, glow) {
  const { c } = ui;
  const fade = (hex) => [[0, c(hex, 0.92)], [0.16, c(hex, 0.74)], [0.34, c(hex, 0.36)], [0.5, c(hex, 0.1)], [0.62, c(hex, 0)]];
  w.setPadding(0, 0, 0, 0);
  w.backgroundGradient = ramp(ui, [1, 0.1, 0, 0.95], [[0, c(hold(glow[1], 0.1))], [0.45, c(hold(glow[1], 0.07))], [1, c(hold(glow[3], 0.04))]]);
  const low = ui.col(w, { gradient: ramp(ui, [0.85, 1, 0.2, 0.1], fade(hold(glow[2], 0.1))) });
  return ui.col(low, { gradient: ramp(ui, [0, 0, 0.75, 0.9], fade(hold(glow[0], 0.2))), pad: PAD });
}

// ---------------------------------------------------------------- style

const BAR = { bg: ['#FFFFFF', 0.17], fg: ['#FFFFFF', 0.94], onBg: '#FFFFFF', onFg: '#17131F' };

function current(f, env) {
  const n = Math.max(0, Math.min((env.state && env.state.play && env.state.play.n) || 0, f.items.length));
  return { n, source: n ? f.items[n - 1] : f.hero };
}

function art(f, env) {
  const id = coverOf(current(f, env).source, coursesOf(env));
  return look(env) === 2 ? [`play-${id}.jpg`] : [`play-${id}.jpg`, `play-bg-${id}.jpg`];
}
const look = (env) => (env.day || 0) % 3;

function skin(ui, env) {
  const { c } = ui;
  const { glow } = COVERS[coverOf(env.ctx.focus.hero, coursesOf(env))];
  const gradient = ramp(ui, [0, 0, 0.8, 1], [[0, c(hold(glow[0], 0.062))], [0.5, c(hold(glow[1], 0.048))], [1, c(hold(glow[3], 0.026))]]);
  return { bg: c(hold(glow[3], 0.022)), gradient, card: c('#000000', 0.28), text: c('#FFFFFF'), sec: c('#FFFFFF', 0.76), ter: c('#FFFFFF', 0.5), accent: c('#FFFFFF'), bar: BAR };
}

// Two rows after the current track. When the queue runs out, things worth knowing fill in: a notice,
// tonight's sunset, the main stock. → [{ cover, title, sub, right, url }]
function queue(f, env, n) {
  const { ctx } = env;
  const courses = coursesOf(env);
  const rows = f.items.slice(n, n + 2).map((i) => ({
    cover: coverOf(i, courses),
    title: compact(i.title, 15),
    sub: i.overdue || (i.until && i.note) ? i.note : i.until ? '進行中' : spaced(i.days || !i.time ? i.dateText : '今天', i.time, i.place),
    right: i.overdue ? '已過期' : i.until || i.from ? i.until || i.from : i.time && !i.days ? i.time : `${i.tentative ? (i.days <= 2 ? '可能' : '約 ') : ''}${i.days <= 2 ? dayName(i) : `${i.days} 天後`}`,
    url: i.url || env.link(i.tab),
  }));
  const spare = [];
  if (f.notice) spare.push({ cover: 'notice', title: compact(f.notice.short, 15), sub: f.notice.group || '學校公告', right: `${f.noticeCount} 則公告`, url: f.notice.url || env.link('agenda') });
  if (ctx.sun && ctx.sun.next === 'sunset' && ctx.sun.nextAt) spare.push({ cover: 'break', title: `${(ctx.place && ctx.place.name) || '西子灣'}日落`, sub: T.dateKey(ctx.sun.nextAt) === ctx.today ? '今天傍晚' : '明天傍晚', right: T.hm(ctx.sun.nextAt), url: env.link('weather') });
  const q = ctx.stocks && ctx.stocks.ok && ctx.stocks.pinned && ctx.stocks.pinned[0];
  if (q && q.price != null) spare.push({ cover: 'market', title: q.name, sub: (ctx.stocks.status && ctx.stocks.status.label) || '台股', right: spaced(formatPrice(q.price), q.changePct == null ? '' : formatPct(q.changePct)), url: env.link('stocks') });
  if (!rows.length && !spare.length) spare.push({ cover: 'free', title: '沒有其他安排', sub: '後面都空著', right: '', url: env.link('agenda') });
  return [...rows, ...spare].slice(0, 2);
}

function render(ui, f, env) {
  const { c } = ui;
  const white = (a) => c('#FFFFFF', a);
  const { n, source } = current(f, env);
  const t = n ? itemTrack(source, env) : heroTrack(source, env);
  const id = coverOf(source, coursesOf(env));
  const open = { url: t.url || env.link(t.tab) };
  const kind = look(env);
  const w = new ui.sc.ListWidget();
  let page = w;
  const field = kind === 2 ? null : env.art[`play-bg-${id}.jpg`];
  if (field) {
    w.backgroundImage = field;
    w.setPadding(...PAD);
  } else page = lights(ui, w, COVERS[id].glow);

  // Cover and words.
  const top = ui.row(page, { h: COVER });
  const width = COVER + (kind === 1 ? DISC : 0);
  const sleeve = ui.row(top, { w: width, h: COVER });
  ui.tap(sleeve, open, t.name);
  const picture = env.art[`play-${id}.jpg`];
  const img = sleeve.addImage(kind === 1 ? recordImage(ui, id, picture) : kind === 2 ? pictureDisc(ui, id, picture) : picture || coverImage(ui, id, COVER));
  img.imageSize = new ui.sc.Size(width, COVER);
  if (kind !== 1) img.cornerRadius = kind === 2 ? COVER / 2 : 12;
  ui.space(top, 14);
  // Centred by the row: a flexible spacer in here could take the room the title needs.
  const words = ui.col(top);
  ui.tap(words, open, t.name);
  const title = fitTitle(t.name, t.type, TITLE - (width - COVER), COVER - 20 - (t.sub ? 23 : 0));
  const kicker = ui.row(words, { gap: 5 });
  if (t.playing) ui.icon(kicker, 'waveform', 13, white(0.9));
  ui.text(kicker, t.kicker, 12, white(0.88), { weight: 'semibold', scale: 0.7 });
  ui.space(words, 3);
  ui.text(words, title.text, title.size, white(1), { weight: 'bold', lines: title.lines, scale: 0.75 });
  if (t.sub) { ui.space(words, 3); ui.text(words, t.sub, 14, white(0.88), { scale: 0.65 }); }
  if (t.extra && title.lines < 2) { ui.space(words, 1); ui.text(words, t.extra, 12, white(0.8), { scale: 0.7 }); }
  ui.fill(top);
  ui.fill(page);

  // Scrubber. Left: time gone (or what is being counted); right: time left, ticking.
  scrubber(ui, page, t.progress);
  const times = ui.row(page, { h: 16 });
  const side = t.mid ? { w: 96, h: 16 } : { h: 16 };
  const l = ui.row(times, side);
  if (t.since) ui.timer(l, t.since, env.now, 12, white(0.86), { w: ui.timerWidth(t.since, new Date(env.now.getTime() + 20 * 60000), 12) });
  else ui.text(l, t.left || '倒數', 11.5, white(0.82), { scale: 0.7 });
  if (t.mid) ui.fill(l);
  ui.fill(times);
  if (t.mid) { ui.text(times, t.mid, 11.5, white(0.86), { weight: 'medium' }); ui.fill(times); }
  const r = ui.row(times, side);
  if (t.mid) ui.fill(r);
  if (t.target) {
    ui.text(r, '剩', 11.5, white(0.82));
    ui.space(r, 4);
    // timerWidth leaves some air; a tighter box puts the last digit on the margin.
    ui.timer(r, t.target, env.now, 12.5, white(1), { weight: 'semibold', w: Math.ceil(ui.timerWidth(t.target, env.now, 12.5) * 0.98) });
  } else ui.text(r, t.right, 12, white(1), { weight: 'semibold' });

  // Transport: real buttons. A dimmed one has nowhere to go.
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
  key(open, `打開${t.name}`, t.playing ? 'pause.fill' : 'play.fill', 30, 1);
  key({ id: 'play:next' }, '下一首', 'forward.fill', 31, n < f.items.length ? 1 : 0.4);
  ui.fill(keys);
  ui.fill(page);

  // Queue, with the weather in its heading.
  const head = ui.row(page, { h: 16 });
  ui.text(head, n < f.items.length ? '接著播放' : '播到最後了', 11.5, white(0.84), { weight: 'semibold' });
  ui.fill(head);
  if (f.weather) {
    const wx = f.weather;
    const s = ui.row(head, { gap: 4 });
    ui.tap(s, { url: env.link('weather') }, '天氣');
    ui.icon(s, wx.icon, 13, white(0.92));
    ui.text(s, `${wx.day} ${wx.range}`, 11.5, white(0.88), { weight: 'medium' });
    if (wx.umbrella) ui.text(s, wx.need ? spaced(wx.umbrella, wx.rain) : wx.umbrella, 11.5, white(wx.need ? 1 : 0.84), { weight: wx.need ? 'semibold' : 'regular', scale: 0.8 });
  }
  ui.space(page, 4);
  queue(f, env, n).forEach((q, i) => {
    if (i) ui.space(page, 5);
    const s = ui.row(page);
    ui.tap(s, { url: q.url }, q.title);
    const m = s.addImage(coverImage(ui, q.cover, 34));
    m.imageSize = new ui.sc.Size(34, 34);
    m.cornerRadius = 6;
    ui.space(s, 10);
    // A fixed width, so that a long title shrinks or ends in "…" instead of pushing the date away.
    const room = Math.floor(329 - 40 - 34 - 10 - 8 - estimate(q.right, 13, 'medium') * 1.06);
    const about = ui.col(s, { w: room });
    ui.text(about, clip(q.title, room / 0.82, 14, 'semibold'), 14, white(1), { weight: 'semibold', scale: 0.8 });
    ui.text(about, clip(q.sub, room / 0.82, 11), 11, white(0.8), { scale: 0.8 });
    ui.fill(s);
    if (q.right) ui.text(s, q.right, 13, white(0.92), { weight: 'medium', design: 'Rounded', scale: 0.8 });
  });
  ui.fill(page);
  env.bar(page, BAR);
  return w;
}

module.exports = { art, skin, render, coverOf, fitTitle, heroTrack, itemTrack };
