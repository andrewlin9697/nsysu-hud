'use strict';
// Everything the in-app dashboard shows, worked out from the widget's context as plain JSON: texts are
// final, moments are epoch milliseconds. A part that fails is null and only blanks itself. Pure.

const T = require('../../lib/time');
const M = require('../../lib/macro');
const S = require('../schedule');
const W = require('../weather');
const K = require('../stocks');
const F = require('../feeds');
const A = require('../activities-view');
const C = require('../countdown');
const { describe, baseName } = require('../focus');
const { shortTitle } = require('../notice-view');
const { buildingOf, dormOf, walkMinutes } = require('../leave');
const { NAMES, rotationOf, styleFor } = require('../rotation');
const { correction } = require('../exam-title');
const { hueOf } = require('../pages/look');
const TT = require('../pages/timetable-model');
const { stocksModel, lastCloses } = require('../pages/stocks-model');
const { nowOf, umbrellaAdvice, popOf } = require('../pages/weather-model');
const { neededArt } = require('../large');
const HIDDEN = require('../hidden');

const safe = (fn) => { try { return fn(); } catch (e) { return null; } };
const ms = (d) => (d instanceof Date && !isNaN(d.getTime()) ? d.getTime() : null);
const join = (list, by = '・') => list.filter(Boolean).join(by);
const isWeb = (url) => (/^https?:\/\//i.test(String(url || '')) ? String(url) : null);
const isKey = (k) => /^\d{4}-\d{2}-\d{2}$/.test(String(k || ''));

const ICONS = { exam: 'cap', now: 'book', class: 'book', deadline: 'clock', opening: 'bell', event: 'today', todo: 'tick', ride: 'tram', activity: 'people', review: 'doc', date: 'flag', term: 'flag', notice: 'mega', market: 'chart', macro: 'chart', free: 'leaf' };
const iconOf = (kind) => ICONS[kind] || 'today';
const heroIcon = (h) => (h.rest ? 'leaf' : h.id === 'done:exams' ? 'check' : iconOf(h.kind));
const toneOf = (color) => (['red', 'orange', 'blue', 'gray'].includes(color) ? color : 'sec');

// ---------------------------------------------------------------- today's style and its picture

// How a style's picture sits behind the big card: turn = upside down (the star of 星球軌道 goes to the
// top right), pixel = keep hard edges, x = which part of it across (%), up = moved up by so many points,
// fit = smaller, so that the lettering in the festival pictures stays above the big number.
const FEST = { fit: true };
const SET = { orbit: { turn: true }, rpg: { pixel: true, x: 100, up: 56 }, xmas: FEST, fire: FEST, spring: FEST, school: FEST };
// 雨夜霓虹: so large that the one with the umbrella walks on the right, between the title and the number.
// Two are mirrored, or their signs, empty here, would hang behind the title.
const WALK = {
  'neon-alley-1.jpg': { tall: 1000, left: -150, up: 517 },
  'neon-harbour-1.jpg': { tall: 1000, left: -205, up: 520, flip: true },
  'neon-roof-1.jpg': { tall: 1000, left: -209, up: 545, flip: true },
};

// The variant counter isn't passed on by main.js, but rotation.js tells which tap gives this style.
function dayOf(name, ctx) {
  const n = rotationOf(ctx.cfg.styles).length;
  for (let i = 0; i < n; i++) {
    const s = styleFor(ctx.today, ctx.cfg.styles, { style: { date: ctx.today, n: i } });
    if (s.name === name) return s.day;
  }
  return Math.abs(T.diffDays('2026-12-23', ctx.today));
}

function artOf(name, ctx) {
  const files = safe(() => neededArt(ctx, { name, day: dayOf(name, ctx) }, 'main', { done: {} })) || [];
  const back = files.find((f) => /-(?:bg|sky)-/.test(f)) || files.find((f) => /\.jpg$/.test(f)) || null;
  const front = name === 'play' ? files.find((f) => f !== back && /\.jpg$/.test(f)) : name === 'rpg' ? files.find((f) => f !== back && /\.png$/.test(f)) : null;
  return { back, front: front || null, ...(SET[name] || {}), ...(WALK[back] || {}) };
}

function styleModel(ctx, x) {
  const id = x.styleName || 'bento';
  let look = id;
  let art = artOf(id, ctx);
  // Time to go and the ticket have a card of their own here: behind it stays the picture of the day.
  if (id === 'leave' || id === 'ticket') { look = styleFor(ctx.today, ctx.cfg.styles, {}).name; art = artOf(look, ctx); }
  const extra = ['night', 'xmas', 'fire', 'spring', 'school', ...(ctx.leave ? ['leave'] : []), ...(ctx.ticket ? ['ticket'] : [])];
  return {
    id, name: NAMES[id] || '原本的版面', reason: x.styleReason || null, look, art,
    list: rotationOf(ctx.cfg.styles).map((k) => ({ id: k, name: NAMES[k] })), extra: extra.filter((k) => NAMES[k] && !HIDDEN.has(k)).map((k) => ({ id: k, name: NAMES[k] })),
  };
}

// ---------------------------------------------------------------- 重點

const NO_TICK = new Set(['exam', 'class', 'now', 'term', 'opening', 'free', 'macro', 'market', 'activity']);
const FIXED = new Set(['date:term', 'date:break', 'setup:term']);

// The calendar entry behind a list item: exact time, calendar and notes for the details.
function entries(ctx) {
  const map = new Map();
  for (const e of [...ctx.agenda.tomorrow, ...ctx.agenda.today, ...ctx.countdown.items]) map.set(`cal:${e.title}|${e.startKey}`, e);
  return map;
}

function rangeOf(e) {
  if (e.allDay) return `${T.mdw(e.startKey)}${e.lastKey !== e.startKey ? `–${T.mdw(e.lastKey)}` : ''} 全天`;
  const end = T.dateKey(e.end) === e.startKey ? T.hm(e.end) : `${T.mdw(T.dateKey(e.end))}${T.hm(e.end)}`;
  return `${T.mdw(e.startKey)}${T.hm(e.start)}${e.end > e.start ? `–${end}` : ''}`;
}

const placeText = (place, note) => (place ? `${place}${note === '平常教室' ? '（平常上課的教室）' : note === '教室有改' ? '（教室有改）' : ''}` : null);
const notesOf = (e) => (e && e.notes ? String(e.notes).slice(0, 1500) : null);

function itemOf(i, ctx, raw) {
  const e = raw.get(i.id);
  const group = i.overdue ? 'late' : i.days <= 0 ? 'today' : i.days === 1 ? 'tomorrow' : 'later';
  const usual = i.note === '平常教室';
  const running = i.until && i.until !== '現在';
  let main = i.time || '全天';
  if (i.overdue) main = String(i.note || '').replace(/ 到期$/, '') || '過期';
  else if (i.until) main = i.until;
  else if (i.from) main = i.from;
  else if (group === 'later') main = `${i.tentative ? '約 ' : ''}${i.days} 天`;
  else if (i.tentative) main = '未定';
  else if (!i.time && i.kind === 'notice') main = '截止';
  else if (!i.time && (i.kind === 'todo' || i.kind === 'deadline')) main = group === 'today' ? '今天內' : '明天內';
  const date = i.dateText || T.mdw(i.key);
  const when = group === 'later' && !running ? `${date}${i.time || ''}` : null;
  return {
    id: i.id, kind: i.kind, icon: iconOf(i.kind), tone: toneOf(i.color), title: i.title || '沒有標題', group,
    sub: join([when, i.place, usual ? '平常教室' : i.overdue ? null : i.note, i.tentative && group !== 'later' ? '日期還沒確定' : null]),
    main, at: !i.overdue && !i.tentative && i.time && i.at > ctx.now && i.at - ctx.now < 24 * 3600000 ? ms(i.at) : null,
    tick: !!i.canDone, url: isWeb(i.url), go: i.tab === 'class' ? 'class' : i.tab === 'stocks' ? 'stocks' : null,
    course: i.kind === 'class' ? i.id.split(':').slice(2).join(':') : null, fix: e ? correction(e) : null,
    rows: [
      ['時間', e ? rangeOf(e) : running ? i.until : i.overdue ? null : `${date}${i.time || ''}`],
      ['地點', placeText(i.place, i.note)],
      ['補充', usual ? null : i.note],
      ['行事曆', e && e.calendar],
      ['原本寫的', e && e.title.trim() !== i.title ? e.title.trim() : null],
      ['狀態', i.tentative ? '日期還沒確定' : i.overdue ? '已經過期' : null],
    ].filter((r) => r[1]),
    notes: notesOf(e),
  };
}

function heroModel(ctx, raw) {
  const h = ctx.focus.hero;
  const at = ms(h.target);
  const now = ctx.now.getTime();
  const p = Math.min(1, Math.max(0, Number(h.progress) || 0));
  const e = raw.get(h.id);
  const day = T.addDays(ctx.today, h.days || 0);
  const inClass = h.kind === 'now' || h.kind === 'class';
  return {
    kind: h.kind, id: h.id, icon: heroIcon(h), label: h.label, title: h.course && inClass ? h.course.name : h.title || h.name, big: h.big, unit: h.unit, tone: toneOf(h.color), place: h.place, note: h.placeNote,
    when: h.rest || h.id === 'done:exams' ? h.when : h.kind === 'now' || h.kind === 'free' ? null : T.mdw(day),
    at, verb: h.verb, from: at && p < 1 ? Math.round(at - (at - now) / (1 - p)) : null, p, bar: at || h.kind !== 'exam' ? h.progressLabel || '' : h.days > 0 ? `還有 ${h.days} 天` : '就是今天',
    tick: !!h.id && !NO_TICK.has(h.kind) && !FIXED.has(h.id), url: isWeb(h.url), course: h.course && inClass ? h.course.id : null, fix: e ? correction(e) : null,
    rows: [['時間', e ? rangeOf(e) : `${T.mdw(day)}${/^\d{1,2}:\d{2}$/.test(h.big) ? h.big : ''}`], ['地點', placeText(h.place, h.placeNote)], ['行事曆', e && e.calendar]].filter((r) => r[1]),
    notes: notesOf(e),
  };
}

function todayModel(ctx) {
  const raw = entries(ctx);
  const all = [...ctx.focus.items, ...(ctx.focus.overdue || [])].map((i) => ({ i, m: itemOf(i, ctx, raw) }));
  const by = (g) => all.filter((o) => o.m.group === g).sort((a, b) => (a.i.late || 0) - (b.i.late || 0) || a.i.at - b.i.at).slice(0, 60).map((o) => o.m);
  const w = ctx.focus.weather;
  return {
    hero: heroModel(ctx, raw),
    line: join([ctx.focus.date, ctx.focus.tag]),
    glance: w ? { icon: ctx.focus.tempIcon || w.icon, temp: ctx.focus.temp || w.range, text: w.umbrella ? `${w.day === '明天' ? '明天' : ''}${w.umbrella}` : w.text } : null,
    error: ctx.countdown.error ? String(ctx.countdown.error) : null,
    groups: [
      { key: 'today', name: '今天', date: T.mdw(ctx.today), items: by('today') },
      { key: 'tomorrow', name: '明天', date: T.mdw(ctx.tomorrow), items: by('tomorrow') },
      { key: 'later', name: '接下來', date: null, items: by('later') },
      { key: 'late', name: '過期', date: null, items: by('late') },
    ],
  };
}

function leaveModel(ctx) {
  const l = ctx.leave;
  if (!l || !l.active) return null;
  return { at: ms(l.at), start: ms(l.startAt), time: T.hm(l.at), minutes: l.minutes, to: l.to.name, from: l.from.short, what: l.title, room: l.room || '', begins: l.start, exam: l.kind === 'exam', late: !!l.late };
}

function ticketModel(ctx) {
  const t = ctx.ticket;
  if (!t || !t.active) return null;
  return { id: t.id, train: t.train, from: t.from, to: t.to, depart: t.time, arrive: t.arriveAt ? T.hm(t.arriveAt) : null, car: t.car, seat: t.seat, date: T.mdw(t.key), day: T.relDayLabel(ctx.today, t.key), at: ms(t.departAt), gone: !!t.gone };
}

// ---------------------------------------------------------------- 課表

function walkOf(room, ctx, settings) {
  const campus = ctx.cfg.campus;
  const dorm = dormOf(campus, settings);
  const id = dorm && buildingOf(room, campus);
  const minutes = id ? walkMinutes(id, dorm, campus, settings) : null;
  return minutes == null ? null : { minutes, to: campus.buildings[id].name, from: dorm.short };
}

const periodText = (p) => { const s = String(p || ''); return s.length > 1 ? `第 ${s[0]}–${s[s.length - 1]} 節` : s ? `第 ${s} 節` : ''; };

// The following term's timetable is attached to this one's until its first day.
const nextTerm = (ctx) => ((ctx.cfg.semester || {}).next && ctx.courses.next && (ctx.courses.next.courses || []).length ? ctx.courses.next : null);

function courseMap(ctx, settings) {
  const out = {};
  const table = S.periodTable(ctx.courses.periods);
  const exams = ctx.countdown.items.filter((e) => e.kind === 'exam').map((e) => ({ e, d: describe(e, ctx.courses) }));
  const next = nextTerm(ctx);
  for (const [c, list] of [...(next ? next.courses.map((x) => [x, next]) : []), ...(ctx.courses.courses || []).map((x) => [x, ctx.courses])]) {
    const blocks = S.courseBlocks(c, table);
    out[c.id] = {
      id: c.id, name: c.name, short: c.short || baseName(c.name), en: c.nameEn || null, teacher: c.teacher || null, room: c.room || null, was: c.roomChanged ? c.configRoom : null, hue: hueOf(c, list),
      wd: c.weekday % 7, start: blocks[0] ? blocks[0].start : null, end: blocks[0] ? blocks[0].end : null,
      when: blocks.map((b) => `週${T.WEEKDAY_NAMES[c.weekday % 7]} ${b.start}–${b.end}`).join('、') || null, periods: blocks.map((b) => periodText(b.periods)).join('、'),
      walk: safe(() => walkOf(c.room, ctx, settings)),
      exams: exams.filter(({ d }) => d.course && d.course.id === c.id).slice(0, 4).map(({ e, d }) => ({ title: d.title, when: `${T.mdw(e.startKey)}${e.allDay ? '' : T.hm(e.start)}`, left: e.days <= 0 ? '今天' : e.days === 1 ? '明天' : `${e.days} 天` })),
    };
  }
  return out;
}

const examOf = (x) => (x ? { type: x.type || '考試', name: x.name || '', start: T.hm(x.start), end: T.hm(x.end), own: !!x.own } : null);

function weekOf(now, key, label) {
  const n = (now.cfg.semester || {}).next;
  const ctx = n && T.addDays(T.weekStart(key), 4) >= n.classesStart ? { ...now, courses: now.courses.next || { ...now.courses, courses: [] }, cfg: { ...now.cfg, semester: n } } : now;
  const m = TT.weekModel(ctx, key);
  return {
    label, range: `${T.md(m.monday)}–${T.md(T.addDays(m.monday, 4))}`, exam: m.examWeek,
    days: m.days.map((d) => ({
      key: d.key, name: d.name, date: Number(d.key.slice(8)), today: d.today, past: d.past, off: d.off, mark: d.mark,
      blocks: d.cells.flat().map((b) => ({ id: b.course.id, name: TT.shortOf(b.course), room: TT.roomShort(b.course.room), s: b.startMin, e: b.endMin, from: ms(b.startAt), to: ms(b.endAt), hue: hueOf(b.course, ctx.courses), changed: !!b.course.roomChanged, exam: examOf(b.exam) })),
    })),
  };
}

// The class (or exam) of this moment, or the next one.
function topClass(ctx, settings) {
  const { now } = ctx;
  const day = safe(() => TT.timelineDay(ctx));
  const b = day && day.blocks.find((x) => x.endAt > now);
  if (!b) return null;
  const x = b.exam;
  const from = x ? x.start : b.startAt;
  const to = x ? x.end : b.endAt;
  const on = from <= now;
  const first = !day.blocks.some((y) => y.endAt <= now);
  const place = x ? x.place || (x.own ? b.course.room : null) : b.course.room;
  return {
    on, id: b.course.id || null, hue: b.course.id ? hueOf(b.course, nextTerm(ctx) && nextTerm(ctx).courses.some((c) => c.id === b.course.id) ? nextTerm(ctx) : ctx.courses) : '#FF453A', exam: x ? x.type : null,
    label: on ? (x ? '考試中' : '上課中') : day.today ? (x ? '等一下考試' : first ? '第一堂' : '下一堂') : `${T.relDayLabel(ctx.today, day.key)}${x ? '的考試' : '第一堂'}`,
    name: x && !x.own ? x.name : b.course.name, place, changed: !!b.course.roomChanged && !x, teacher: x ? null : b.course.teacher || null,
    start: T.hm(from), end: T.hm(to), from: ms(from), to: ms(to), verb: on ? (x ? '後考完' : '後下課') : x ? '後開始' : '後上課', live: on || from - now < 12 * 3600000,
    walk: on ? null : safe(() => walkOf(place, ctx, settings)),
  };
}

function classModel(ctx, settings) {
  const info = ctx.todayInfo;
  const monday = T.weekStart(ctx.today);
  const weekend = T.weekdayOf(ctx.today) % 6 === 0;
  let weeks = [weekOf(ctx, monday, '這週'), weekOf(ctx, T.addDays(monday, 7), '下週')];
  if (!weeks.some((w) => w.days.some((d) => d.blocks.length))) weeks = ctx.status.next ? [weekOf(ctx, ctx.status.next.dateKey, `${T.md(T.weekStart(ctx.status.next.dateKey))} 那週`)] : [];
  const blocks = weeks.flatMap((w) => w.days.flatMap((d) => d.blocks));
  const brk = safe(() => TT.breakModel(ctx));
  const term = safe(() => TT.termOf(ctx));
  const raw = entries(ctx);
  const starts = (ctx.cfg.semester || {}).classesStart;
  // Exams of the week shown, also those outside class hours (Saturdays, evenings).
  const exams = weeks.length ? C.examsInWeek(ctx.countdown.items, weekend ? T.addDays(monday, 7) : monday) : [];
  return {
    top: topClass(ctx, settings), weeks, pick: weekend && weeks.length > 1 ? 1 : 0,
    from: blocks.length ? Math.floor(Math.min(...blocks.map((y) => y.s)) / 60) : 9, to: blocks.length ? Math.ceil(Math.max(...blocks.map((y) => y.e)) / 60) : 16,
    line: brk ? `${ctx.breakName || '寒假'}第 ${brk.day} 天` : term ? (term.week ? `第 ${term.week} 週${info.exam ? `・${info.exam.label}` : term.text ? `・${term.text}` : ''}` : term.start) : info.offLabel || '',
    term: term && term.week ? { week: term.week, total: term.total, exams: term.exams } : null,
    wait: brk ? { days: brk.days, label: `${ctx.breakName || '寒假'}第 ${brk.day} 天`, title: brk.days > 7 ? `${ctx.breakName || '寒假'}還有 ${brk.days} 天` : brk.days === 1 ? '明天開學' : `${brk.days} 天後開學`, when: `${brk.when}開學`, week: brk.term.week, total: brk.term.total }
      : info.beforeStart && term ? { days: T.diffDays(ctx.today, starts), label: '還沒開學', title: `還有 ${T.diffDays(ctx.today, starts)} 天開學`, when: T.mdw(starts), week: 0, total: 0 } : null,
    unset: !!info.afterTerm,
    dates: brk || !weeks.length ? TT.comingDates(ctx, 8).map((i) => itemOf({ ...i, days: i.days || 0 }, ctx, raw)) : [],
    exams: exams.map((e) => { const d = describe(e, ctx.courses); return { title: d.title, md: T.md(e.startKey), wd: T.weekdayName(e.startKey), when: e.allDay ? '全天' : `${T.hm(e.start)}–${T.hm(e.end)}`, place: d.place || null, hue: d.course ? hueOf(d.course, ctx.courses) : '#FF453A', tentative: !!e.uncertain }; }),
    changes: ((ctx.courseState && ctx.courseState.changes) || []).slice(0, 5).map((c) => { const at = T.parseTime(c.at); return { text: String(c.message || ''), when: at ? `${T.mdw(T.dateKey(at))} 發現` : '' }; }).filter((c) => c.text),
  };
}

// ---------------------------------------------------------------- 台股

// Closes the phone has collected, with their dates, ending with the price on the tile.
function closesOf(history, q) {
  if (!q || !Number.isFinite(q.price)) return [];
  const by = {};
  for (const [key, day] of Object.entries(history || {})) {
    const v = day && day[q.code] && day[q.code].close;
    if (isKey(key) && (!q.dateKey || key <= q.dateKey) && Number.isFinite(v) && v > 0) by[key] = v;
  }
  if (q.dateKey) by[q.dateKey] = q.price;
  const keys = Object.keys(by).sort();
  return keys.length < 3 ? [] : keys.map((k) => [T.mdw(k), by[k]]);
}

function quoteOf(q, name, s, waiting) {
  if (!q || !Number.isFinite(q.price)) return null;
  const pct = waiting ? null : q.changePct;
  const c = waiting ? null : q.change;
  const money = (n) => (Number.isFinite(n) && n > 0 ? K.formatPrice(n) : null);
  const inDay = [q.low, q.high].every((n) => Number.isFinite(n) && n > 0) && q.high > q.low;
  return {
    code: q.code, name: name || q.name || q.code, price: K.formatPrice(q.price), pct: Number.isFinite(pct) ? K.formatPct(pct) : '—', dir: { up: 'up', down: 'down' }[K.trendColor(Number.isFinite(pct) ? pct : null)] || 'flat',
    chg: Number.isFinite(c) ? `${c > 0 ? '+' : c < 0 ? '−' : ''}${K.formatPrice(Math.round(Math.abs(c) * 100) / 100)}` : null,
    lim: K.limitText(q.limit), src: { bid: '買一價', ask: '賣一價', prev: '昨收價' }[q.priceSource] || null,
    open: money(q.open), high: money(q.high), low: money(q.low), prev: money(q.prev), vol: q.code === 't00' || !(q.volume > 0) ? null : K.formatVolume(q.volume),
    week: s.weekly && Number.isFinite(s.weekly[q.code]) ? K.formatPct(s.weekly[q.code]) : null, at: inDay ? Math.min(1, Math.max(0, (q.price - q.low) / (q.high - q.low))) : null, pts: closesOf(s.history, q),
  };
}

function stockModel(ctx) {
  const s = ctx.stocks;
  const list = ctx.cfg.watchlist || {};
  const m = stocksModel(ctx);
  const before = s.ok ? lastCloses(s, ctx.today, ctx.p.minutes) : null;
  const raw = before ? before.quotes : s.quotes || {};
  const quotes = {};
  for (const x of K.symbolsOf(list)) { const q = quoteOf(raw[x.code], x.name, s, m.waiting); if (q) quotes[x.code] = q; }
  const index = list.index && list.index.code;
  const dates = [
    ...((ctx.market && ctx.market.events) || []).map((e) => ({ key: e.key, title: e.title, note: e.note === T.mdw(e.key) ? null : e.note, us: false })),
    ...M.upcoming(ctx.cfg.macro, ctx.now).slice(0, 6).map((e) => ({ key: T.dateKey(e.time), title: e.title, note: `${T.hm(e.time)}${e.confirmed === false ? '・預估，還沒公布' : ''}`, us: true })),
  ].sort((a, b) => a.key.localeCompare(b.key)).slice(0, 14);
  return {
    ok: s.ok, error: s.error ? String(s.error) : null, status: m.status, waiting: m.waiting, quotes,
    tiles: m.tiles.map((t) => t.code).filter((c) => quotes[c]).sort((a, b) => Number(b === index) - Number(a === index)),
    themes: (s.ok ? m.themes : []).map((t, i) => { const th = (list.themes || [])[i] || {}; return { name: th.name || t.name, pct: m.waiting || t.pct == null ? '—' : K.formatPct(t.pct), dir: m.waiting ? 'flat' : t.dir, k: m.waiting ? 0 : t.depth, lead: m.waiting || !t.lead ? null : t.lead.name, stocks: (th.stocks || []).map((x) => ({ code: x.code, name: x.name })) }; }),
    up: m.waiting ? [] : m.movers.up.map((x) => x.code), down: m.waiting ? [] : m.movers.down.map((x) => x.code),
    dates: dates.map((d) => ({ md: T.md(d.key), wd: T.weekdayName(d.key), title: d.title, note: d.note, us: d.us, left: d.key <= ctx.today ? '今天' : d.key === ctx.tomorrow ? '明天' : `${T.diffDays(ctx.today, d.key)} 天` })),
  };
}

// ---------------------------------------------------------------- 天氣

const moodOf = (code) => (code == null ? 'cloudy' : code >= 95 ? 'storm' : code >= 51 ? 'rain' : code >= 45 ? 'fog' : code === 3 ? 'overcast' : code === 2 ? 'cloudy' : 'clear');

function skyOf(ctx, code) {
  const s = ctx.sun;
  const h = T.parts(ctx.now).hh;
  let time = h >= 6 && h < 18 ? 'day' : 'night';
  if (s) {
    const near = (d) => Math.abs(ctx.now - d) < 40 * 60000;
    time = near(s.sunset) ? 'dusk' : near(s.sunrise) ? 'dawn' : s.isUp ? 'day' : 'night';
  }
  return { time, mood: moodOf(code) };
}

function sunsetModel(ctx) {
  const s = ctx.sunset;
  if (!s || !Number.isFinite(s.score)) return null;
  const time = (d) => { const t = T.parseTime(d); return t ? T.hm(t) : null; };
  const at = T.parseTime(s.at);
  const key = s.key || (at ? T.dateKey(at) : ctx.today);
  const word = (k) => (k === ctx.today ? '今天' : k === ctx.tomorrow ? '明天' : null);
  const score = (n) => Math.round(Math.min(100, Math.max(0, Number(n) || 0)));
  return {
    score: score(s.score), time: at ? T.hm(at) : null, at: ms(at), day: word(key) || T.mdw(key), label: s.label || '', reason: s.reason || '',
    days: (Array.isArray(s.days) ? s.days : []).filter((d) => d && Number.isFinite(d.score)).slice(0, 5).map((d) => ({ name: word(d.key) || (isKey(d.key) ? `週${T.weekdayName(d.key)}` : String(d.wd || '')), score: score(d.score), time: time(d.at), label: d.label || '', reason: d.reason || '' })),
  };
}

function weatherModel(ctx) {
  const w = ctx.weather;
  const span = (d) => (d && d.min != null && d.max != null ? { hi: Math.round(d.max), lo: Math.round(d.min) } : null);
  const hours = !w.ok ? [] : W.hoursBetween(w.wx, ctx.now, new Date(ctx.now.getTime() + 24 * 3600000)).filter((h) => h.temp != null).slice(0, 25).map((h) => {
    const d = W.describeCode(h.code, h.isDay);
    return { h: h.hour, day: h.key === ctx.today ? '今天' : '明天', t: Math.round(h.temp * 10) / 10, pop: Math.round(popOf(h)), mm: h.precip, uv: h.uv == null ? null : Math.round(h.uv), icon: d.symbol, text: d.text === '—' ? '' : d.text, wet: W.isWet(h) };
  });
  const a = ctx.airNow;
  const s = ctx.sun;
  const t = w.tomorrow;
  return {
    ok: w.ok, error: w.error ? String(w.error) : null, place: ctx.place && ctx.place.name ? ctx.place.name : '西子灣', here: !!(ctx.place && ctx.place.name),
    updated: w.fetchedAt ? `${T.dateKey(w.fetchedAt) === ctx.today ? '' : `${T.md(T.dateKey(w.fetchedAt))} `}${T.hm(w.fetchedAt)} 更新` : '', stale: !!w.stale,
    now: safe(() => nowOf(w.wx, ctx.now)), span: span(w.today), umbrella: safe(() => umbrellaAdvice(ctx)), hours, sky: skyOf(ctx, w.current ? w.current.code : null), sunshine: w.sun ? { text: w.sun.text, strong: w.sun.kind === 'strong' } : null,
    tomorrow: t ? { ...(span(t) || {}), text: t.text === '—' ? '' : t.text, icon: t.symbol, pop: t.popMax == null ? null : Math.round(t.popMax), uv: t.uvMax == null ? null : Math.round(t.uvMax), date: T.mdw(ctx.tomorrow), need: !!(w.umbrellaTomorrow && w.umbrellaTomorrow.need) } : null,
    air: a && a.level ? { aqi: a.aqi, pm: a.pm25 == null ? null : Math.round(a.pm25), label: a.level.label, color: a.level.color, peak: a.peak && a.peak.aqi > a.aqi + 5 ? `今天最高 ${a.peak.aqi}（${a.peak.hour} 點）` : null } : null,
    sun: s ? { rise: T.hm(s.sunrise), set: T.hm(s.sunset), up: s.isUp, from: ms(s.sunrise), to: ms(s.sunset), next: s.next === 'sunset' ? '日落' : '日出', nextAt: ms(s.nextAt), cloud: s.cloud } : null,
    sunset: safe(() => sunsetModel(ctx)),
    days: safe(() => w.wx.days.filter((d) => d.key >= ctx.today).map((d) => ({ d: W.daySummary(w.wx, d.key), key: d.key })).filter(({ d }) => span(d)).slice(0, 6).map(({ d, key }) => ({ name: key === ctx.today ? '今天' : key === ctx.tomorrow ? '明天' : `週${T.weekdayName(key)}`, ...span(d), icon: d.symbol, pop: Math.round(d.popMax || 0) }))) || [],
    plan: W.umbrellaNote(w.notification),
  };
}

// ---------------------------------------------------------------- 公告, 活動, 單車

function noticeModel(ctx) {
  const n = ctx.notices;
  const every = F.sortedNotices(n.feed);
  const fresh = new Set((n.recent || []).map((x) => x.id));
  const row = (x) => ({ id: String(x.id || x.url), title: shortTitle(x.title), full: String(x.title), from: join([x.group, x.unit]), date: isKey(x.date) ? T.md(x.date) : '', url: isWeb(x.url), fresh: fresh.has(x.id), due: isKey(x.deadline) && x.deadline >= ctx.today ? T.md(x.deadline) : null });
  return {
    ok: !!n.feed, text: n.feed ? null : n.missing ? '公告還沒準備好，晚點再看' : '公告暫時抓不到', checked: n.checkedAt ? `${T.dateKey(n.checkedAt) === ctx.today ? '' : `${T.md(T.dateKey(n.checkedAt))} `}${T.hm(n.checkedAt)} 檢查過` : '', fresh: fresh.size,
    errors: ((n.feed && n.feed.errors) || []).map((e) => `${e.name || e.source || '某個來源'}：${e.message || '抓不到'}`),
    due: (n.deadlines || []).slice(0, 10).map((x) => ({ ...row(x), title: x.short, md: T.md(x.deadline), wd: T.weekdayName(x.deadline), left: x.deadline === ctx.today ? '今天' : x.deadline === ctx.tomorrow ? '明天' : `${T.diffDays(ctx.today, x.deadline)} 天`, hot: T.diffDays(ctx.today, x.deadline) <= 2 })),
    list: every.filter((x) => !x.hidden).slice(0, 200).map(row), hidden: every.filter((x) => x.hidden).slice(0, 60).map(row),
  };
}

function activityModel(ctx) {
  const a = ctx.activities;
  const o = a.opening;
  return {
    ok: !!a.feed, url: isWeb(a.booking), opening: o ? { name: o.name, at: ms(o.openAt), when: `${T.mdw(T.dateKey(o.openAt))}${T.hm(o.openAt)}`, slot: `${T.mdw(o.dateKey)}${o.start}` } : null,
    list: (a.upcoming || []).slice(0, 60).map((s) => {
      const opened = !s.openAt || s.openAt <= ctx.now;
      return { name: s.name, no: !!s.declined, key: s.dateKey, day: s.dateKey === ctx.today ? '今天' : s.dateKey === ctx.tomorrow ? '明天' : null, md: T.md(s.dateKey), wd: T.weekdayName(s.dateKey), start: s.start, end: s.end || '', place: s.location || '', clash: s.conflict || null, spots: opened ? A.spotsText(s) || null : null, full: s.avail === 0, few: s.avail != null && s.avail > 0 && s.avail <= 3, opens: opened ? null : `${T.mdw(T.dateKey(s.openAt))}${T.hm(s.openAt)} 開放預約` };
    }),
  };
}

/** What deps.loadLiveYoubike() gave → rows for the page. */
function bikeModel(live, now) {
  const list = live && Array.isArray(live.stations) ? live.stations : [];
  const at = live && live.updatedAt ? T.parseTime(live.updatedAt) : null;
  const num = (n) => (Number.isFinite(n) && n >= 0 ? n : null);
  return {
    error: live && live.error ? String(live.error) : null, updated: at ? `${T.hm(at)} 更新` : '',
    list: list.slice().sort((a, b) => Number(!!b.favorite) - Number(!!a.favorite)).map((s) => {
      const upd = F.stationUpdatedAt(s, live);
      return { name: F.shortStationName(s.name), star: !!s.favorite, bikes: num(s.bikes), docks: num(s.docks), total: num(s.total), stale: F.isStationStale(s, live, now), closed: s.status != null && s.status !== 1, time: upd && !(at && T.hm(upd) === T.hm(at)) ? `${T.hm(upd)} 的資料` : '' }; // the page says when, once
    }),
  };
}

// ---------------------------------------------------------------- 工具, 設定, 新增

function toolsModel(ctx, settings) {
  const s = ctx.study || {};
  const g = ctx.game || {};
  const f = ctx.food || {};
  const week = (s.week || []).map((d) => ({ day: d.day, min: d.minutes || 0, today: d.key === ctx.today }));
  const chest = g.chest;
  return {
    study: { on: !!s.running, from: ms(s.startedAt), to: ms(s.endsAt), min: s.minutes || null, today: s.today || 0, week, sum: week.reduce((a, d) => a + d.min, 0), lengths: s.lengths || [25, 50] },
    food: { pick: f.pick || null, n: f.count || 0, list: f.list || [], meal: f.meal || '今晚', own: !!(settings.foods && settings.foods.length) },
    game: { level: g.level || 1, have: g.have || 0, need: g.need || 200, streak: g.streak || 0, alive: !!g.alive, best: g.best || 0, chest: chest ? { name: chest.name, left: chest.days <= 0 ? '今天' : chest.days === 1 ? '明天' : `${chest.days} 天後` } : null, loot: (g.loot || []).slice(0, 40).map((l) => ({ item: l.item, label: l.label || '寶物', name: l.name || '', md: isKey(l.key) ? T.md(l.key) : '' })) },
  };
}

const SWITCHES = [
  ['leave', '該出門了', '每天第一堂或考試，算好走路時間'], ['sunset', '夕陽', '70 分以上，日落前 40 分鐘'], ['close', '收盤小卡', '收盤後第一次更新時傳一則'],
  ['word', '天氣一句話', '前一晚 20:30，會變天才說'], ['select', '選課、搶票、繳費', '開始前 10 分鐘，快截止時再一次'],
];

function statusOf(ctx, last) {
  const r = last && last.json;
  const at = last && T.parseTime(last.savedAt);
  if (!r || !at) return { title: '還沒在主畫面上畫過', sub: '把大尺寸小工具放到主畫面，這裡就會有紀錄', bad: false };
  const day = T.dateKey(at) === ctx.today ? '' : `${T.md(T.dateKey(at))} `;
  return {
    title: r.problem ? '上次有問題，請截圖給 Claude' : `${day}${T.hm(at)} 更新正常`, bad: !!r.problem,
    sub: join([r.problem, NAMES[r.style] || (r.family && r.family !== 'large' ? '中、小尺寸' : '沒有畫出來'), r.missingArt ? `少 ${r.missingArt} 張背景圖，下次再下載` : null, Number.isFinite(r.ms) ? `${(r.ms / 1000).toFixed(1)} 秒` : null]),
  };
}

function settingsModel(ctx, x, settings) {
  const campus = ctx.cfg.campus || {};
  const dorm = dormOf(campus, settings);
  const mine = new Set((ctx.courses.courses || []).map((c) => buildingOf(c.room, campus)).filter(Boolean));
  const f = x.flags || {};
  const off = settings.off || {};
  const src = ctx.cfg._sources || {};
  const builtin = Object.keys(src).filter((k) => src[k] === 'builtin');
  return {
    dorm: dorm ? { id: dorm.id, chosen: dorm.chosen, ask: !dorm.chosen && !(ctx.focus.hero.rest && ctx.todayInfo.winterBreak), list: Object.entries(campus.dorms || {}).map(([id, name]) => ({ id, name })) } : null,
    walk: Object.entries(campus.buildings || {}).map(([id, b]) => ({ id, name: b.name, code: (b.codes || [])[0] || id, min: walkMinutes(id, dorm, campus, settings), mine: mine.has(id) })).filter((b) => b.min != null).sort((a, b) => Number(b.mine) - Number(a.mine)),
    own: settings.walk || {}, off, switches: SWITCHES.map(([key, name, sub]) => ({ key, name, sub, on: off[key] !== true })),
    auto: off.autoStyle !== true, ticket: off.ticket !== true,
    flags: Object.fromEntries(['remindersOn', 'locationOn', 'tapOpensApp', 'classicLarge', 'classicApp'].map((k) => [k, !!f[k]])), muted: !!f.notifyFailed,
    done: Object.keys(ctx.done || {}).length, status: statusOf(ctx, x.lastRun), version: x.version || '', builtin: builtin.length ? `設定檔用內建版本：${builtin.join('、')}` : null,
  };
}

// For the 新增 form: the days ahead, and per course which of them it is held on.
function addModel(ctx) {
  const sem = ctx.cfg.semester || {};
  const held = {};
  for (let i = 0; i < 60; i++) {
    const key = T.addDays(ctx.today, i);
    for (const b of S.blocksForDate(key, ctx.courses, sem)) if (T.at(key, b.startMin) > ctx.now) (held[b.course.id] = held[b.course.id] || []).push(key);
  }
  return { days: Array.from({ length: 17 }, (_, i) => T.addDays(ctx.today, i)), order: ((ctx.todayInfo.winterBreak && nextTerm(ctx)) || ctx.courses).courses.map((c) => c.id), held };
}

/**
 * ctx → everything the page draws. x: { version, styleName, styleReason, flags, settings, lastRun }
 */
function appModel(ctx, x = {}) {
  const settings = { walk: {}, foods: null, off: {}, dorm: null, ...(x.settings || ctx.settings || {}) };
  return {
    now: ms(ctx.now), today: ctx.today, style: safe(() => styleModel(ctx, x)) || { id: 'bento', name: '', reason: null, look: 'bento', art: {}, list: [], extra: [] },
    main: safe(() => todayModel(ctx)), leave: safe(() => leaveModel(ctx)), ticket: safe(() => ticketModel(ctx)), courses: safe(() => courseMap(ctx, settings)) || {},
    classes: safe(() => classModel(ctx, settings)), stocks: safe(() => stockModel(ctx)), weather: safe(() => weatherModel(ctx)), notices: safe(() => noticeModel(ctx)), activities: safe(() => activityModel(ctx)),
    tools: safe(() => toolsModel(ctx, settings)), settings: safe(() => settingsModel(ctx, x, settings)), add: safe(() => addModel(ctx)) || { days: [], order: [], held: {} },
  };
}

module.exports = { appModel, bikeModel };
