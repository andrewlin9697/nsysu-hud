'use strict';
// What matters right now: one "hero" plus a ranked list of what comes next.
// Every style, page and lock-screen widget draws this model, so they always agree. Pure.

const T = require('../lib/time');
const M = require('../lib/macro');
const S = require('./schedule');
const A = require('./activities-view');
const W = require('./weather');
const { keyDates } = require('./semester');
const C = require('./countdown');
const { takesOver } = require('./leave');
const { breakInfo, daySaid } = require('./rest');

const HOUR = 3600000;
const EXAM_HOURS = 48;

// ---------------------------------------------------------------- titles and places

const TYPE_RE = /期中考試|期末考試|期中考|期末考|複習考|小考\s*\d*|考試|\bMidterm(?: Exam)?\b|\bFinal(?: Exam)?\b|\bQuiz\s*\d*\b|\bExam\b/i;
const CODE_RE = /\b(?:[A-Z]{3,5}\d{3,4}[A-Z]?|[A-Z]{2}\d{4}[A-Z])\b/g;
const ROOM_RE = /[工理管西醫社海文]?\b[A-Z]{2} ?\d{4}\b/;
const SYMBOLS_RE = /[\u2190\u2191\u2193-\u21FF\u2300-\u27BF\u2B00-\u2BFF\uFE0F]|[\uD83C-\uD83E][\uDC00-\uDFFF]/g;

function tidy(text) {
  return String(text || '')
    .replace(SYMBOLS_RE, '')
    .replace(CODE_RE, '')
    .replace(/【[^】]*】/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^[\s:：\-–—·・,，、/+＋→]+|(?:[\s:：\-–—·・,，、/＋→]|(?<![A-Za-z+])\+)+$/g, '')
    .trim();
}

// "微積分（一）" → "微積分"
function baseName(name) {
  return String(name || '').replace(/[（(][一二三四五六七八九十IVX\d]+[）)]\s*$/, '').trim();
}

// Long titles lose their bracketed asides first; the full text is still in the list and the app.
function compact(name, max = 12) {
  const s = String(name || '');
  if (s.length <= max) return s;
  const t = tidy(s.replace(/[（(][^（()）]*[）)]/g, ' '));
  return t && t.length < s.length ? t : s;
}

// Courses a title clearly talks about. Longer matches win, so "計算機程式" doesn't also match "計概".
function matchCourses(title, courses) {
  const text = String(title || '');
  const hits = [];
  for (const c of courses || []) {
    const keys = [c.id, c.name, baseName(c.name), c.short].filter((k) => k && String(k).length >= 2);
    const hit = keys.filter((k) => text.includes(k)).sort((a, b) => b.length - a.length)[0];
    if (hit) hits.push({ course: c, len: hit.length });
  }
  const full = hits.filter((h) => h.len >= 3);
  return (full.length ? full : hits).map((h) => h.course);
}

// { name, type, title, course, place, usualRoom } for an exam / deadline / review from the calendar.
function describe(item, coursesCfg) {
  const courses = (coursesCfg && coursesCfg.courses) || [];
  const weekday = T.weekdayOf(item.startKey);
  const cands = matchCourses(item.display, courses);
  const course = cands.length === 1 ? cands[0] : cands.find((c) => c.weekday === weekday) || null;
  // "（暫定）" stays visible, but after the exam name instead of in front of it.
  const tentative = /[（(]\s*暫定\s*[）)]/.test(item.display);
  const typed = item.location ? null : (ROOM_RE.exec(item.display) || [])[0];
  const plain = tidy(String(item.display).replace(typed || '\u0000', ' ').replace(/[（(]\s*[）)]|@/g, ' ').replace(/[（(]\s*(?:暫定|第\s*\d+\s*週)\s*[）)]/g, ' ')) || item.display;
  // "考：機車路考", "考 C++": the label already says it is an exam.
  const clean = item.kind === 'exam' ? plain.replace(/^考\s*[:：\s]\s*(?=\S)/, '') : plain;
  const m = TYPE_RE.exec(clean);
  const type = m && item.kind === 'exam' ? m[0].replace(/\s+/g, '') : '';
  let name = clean;
  let exact = false;
  if (type) {
    const rest = tidy(clean.replace(m[0], ' '));
    const base = course ? baseName(course.name) : '';
    // Use the plain course name when the title adds nothing else ("計算機程式 期末考").
    const extra = course ? tidy(rest.replace(course.name, ' ').replace(base, ' ').replace(course.short || '\u0000', ' ')) : rest;
    exact = !!course && extra.length <= 2;
    name = exact ? base : rest || clean;
  }
  const mark = tentative ? '（暫定）' : '';
  let place = item.location ? String(item.location).split(/[\n]/)[0].trim() : typed || null;
  let usualRoom = false;
  if (!place && course && item.kind === 'exam' && course.weekday === weekday) {
    // Same weekday and inside the usual class time: most likely the usual room, and labelled as such.
    const blocks = S.courseBlocks(course, S.periodTable(coursesCfg.periods));
    const min = T.parts(item.start).minutes;
    if (item.allDay || blocks.some((b) => min >= b.startMin - 15 && min < b.endMin)) {
      place = course.room || null;
      usualRoom = !!place;
    }
  }
  return { name, type: type && `${type}${mark}`, title: `${exact ? `${name} ${type}` : clean.replace(/^考試\s*[:：]\s*/, '')}${mark}`, course, place, usualRoom };
}

// ---------------------------------------------------------------- labels

// Midnight to 05:00 still belongs to the evening before: tickets go on sale 今晚 00:00, not 明天 00:00.
const isTonight = (days, time) => days === 1 && /^0[0-4]:/.test(time || '');

// "今天 14:00" / "明天" / "今晚 00:00" / "5 天後"
function whenText(key, time, today, tentative) {
  const days = T.diffDays(today, key);
  const pre = tentative ? '約 ' : '';
  if (days <= 0) return `${pre}今天${time ? ` ${time}` : ''}`;
  if (days === 1) return `${pre}${isTonight(days, time) ? '今晚' : '明天'}${time ? ` ${time}` : ''}`;
  return `${pre}${days} 天後`;
}

function dayWord(days) {
  return days <= 0 ? '今天' : days === 1 ? '明天' : days === 2 ? '後天' : `${days} 天後`;
}

const RANK = { exam: 0, deadline: 0, class: 0, opening: 0, event: 0.2, todo: 0.2, ride: 0, activity: 0.3, review: 0.2, date: 0.5, notice: 4, market: 4, macro: 6 };
const ICONS = {
  exam: 'graduationcap.fill', deadline: 'clock.fill', class: 'book.fill', opening: 'bell.fill', event: 'calendar', todo: 'checkmark.circle',
  ride: 'tram.fill', activity: 'person.2.fill', review: 'doc.text.fill', date: 'flag.fill', notice: 'megaphone.fill', market: 'chart.bar.fill', macro: 'chart.bar.fill',
};

// o: { id, kind, title, short, key, time, at, place, color, url, tab, tentative, done, icon, note }
function makeItem(o, ctx) {
  const days = Math.max(0, T.diffDays(ctx.today, o.key));
  const at = o.at || T.at(o.key, o.time || '23:59');
  const color = o.color || (days <= 1 ? 'orange' : 'secondary');
  return {
    id: o.id, kind: o.kind, icon: o.icon || ICONS[o.kind] || 'circle.fill', title: o.title, short: o.short || o.title, key: o.key, time: o.time || null, at, days,
    when: o.late ? '已過期' : o.until ? o.until : whenText(o.key, o.time, ctx.today, o.tentative), dateText: T.mdw(o.key), md: T.md(o.key), place: o.place || null, note: o.note || null,
    color, url: o.url || null, tab: o.tab || 'agenda', tentative: !!o.tentative, canDone: !!o.done, overdue: !!o.late, late: o.late || 0, opened: o.opened || null, end: o.end || null, tonight: isTonight(days, o.time), until: o.until || null, // "到 2/1", "現在": instead of a day
    // An exam within 48 hours always comes first, whatever else is on today.
    rank: o.kind === 'exam' && !o.tentative && at - ctx.now <= 72 * HOUR && days <= 2 ? -10 + days : (at - ctx.now) / T.DAY_MS + (RANK[o.kind] || 0),
  };
}

// ---------------------------------------------------------------- list

// Going on right now: "到 13:00", or "到 2/1" when it ends on a later day.
function untilOf(e, ctx, key) {
  if (e.allDay ? e.startKey > key || e.lastKey <= key : e.start > ctx.now) return null;
  return `到 ${e.lastKey > key ? T.md(e.lastKey) : T.hm(e.end)}`;
}

function countdownEntries(ctx) {
  return ctx.countdown.items.map((x) => {
    const e = { ...x, due: x.kind === 'deadline' && x.allDay ? x.lastKey : x.startKey < ctx.today ? ctx.today : x.startKey };
    const d = describe(e, ctx.courses);
    const time = e.allDay ? null : T.hm(e.start);
    return {
      raw: e,
      info: d,
      item: makeItem({
        id: `cal:${e.title}|${e.startKey}`, kind: e.kind, title: d.title, short: d.course && d.type ? `${d.course.short || d.name} ${d.type}` : d.name, key: e.due,
        time, at: e.allDay ? T.at(e.due, '23:59') : e.start, place: d.place, color: e.color, tentative: e.uncertain, end: e.allDay ? null : e.end, until: e.kind === 'review' ? untilOf(e, ctx, ctx.today) : null, done: e.kind !== 'exam', note: d.usualRoom ? '平常教室' : null,
      }, ctx),
    };
  });
}

function listItems(ctx, counted) {
  const out = counted.map((c) => c.item);
  const sem = ctx.cfg.semester || {};
  for (const d of keyDates(ctx.today, sem)) {
    if (T.diffDays(ctx.today, d.startKey) > 62 || (d.id === 'date:break' && d.startKey <= ctx.today)) continue;
    const long = d.endKey > d.startKey;
    const startAt = d.time ? T.at(d.startKey, d.time) : null;
    const endAt = long && d.endTime ? T.at(d.endKey, d.endTime) : null;
    // Tickets on sale, course selection open: for the first hour that is the news, link included.
    const opened = !!startAt && startAt <= ctx.now && ctx.now - startAt < HOUR;
    const open = !long && !!startAt && startAt <= ctx.now;
    if (endAt ? endAt <= ctx.now : open && !opened) continue; // over
    const running = long && (startAt ? startAt <= ctx.now : d.startKey <= ctx.today);
    const lastDay = running && d.endKey === ctx.today;
    const time = lastDay ? d.endTime : running || open ? null : d.time;
    out.push(makeItem({
      id: d.id, kind: lastDay ? 'deadline' : 'date', short: lastDay ? `${d.name}截止` : d.name, key: running ? ctx.today : d.startKey, time,
      title: lastDay ? `${d.name}截止` : d.name,
      until: open ? '現在' : running && !lastDay ? `到 ${T.md(d.endKey)}` : null, color: open || opened ? 'orange' : undefined, opened: opened ? d.time : null, at: running ? endAt || T.at(d.endKey, '23:59') : open ? new Date(startAt.getTime() + HOUR) : startAt || T.at(d.startKey, '23:59'),
      tentative: d.tentative, url: d.url, note: lastDay ? null : running ? (d.endTime ? `${T.md(d.endKey)} ${d.endTime} 截止` : null) : d.note || (long ? `到 ${T.md(d.endKey)}` : null), done: d.id !== 'date:term' && d.id !== 'date:break',
    }, ctx));
  }
  if (ctx.todayInfo.afterTerm) out.push(makeItem({ id: 'setup:term', kind: 'todo', title: '新學期課表還沒設定', key: ctx.today, at: ctx.now, color: 'orange', note: '選完課把課號給 Claude' }, ctx));
  const counting = new Set(counted.map((c) => `${c.raw.title}|${c.raw.startKey}`));
  const tk = ctx.ticket;
  if (tk && !tk.gone) {
    counting.add(tk.id.replace(/^cal:/, ''));
    const seat = [tk.car && `${tk.car} 車`, tk.seat].filter(Boolean).join(' ');
    out.push(makeItem({ id: tk.id, kind: 'ride', title: `高鐵 ${[tk.train, [tk.from, tk.to].filter(Boolean).join('→')].filter(Boolean).join(' ')}`, short: `高鐵${tk.train ? ` ${tk.train}` : ''}`, key: tk.key, time: tk.time, at: tk.departAt, place: seat || null, color: T.diffDays(ctx.today, tk.key) <= 1 ? 'orange' : 'secondary', done: true }, ctx));
  }
  for (const [key, list] of [[ctx.today, ctx.agenda.today], [ctx.tomorrow, ctx.agenda.tomorrow]]) {
    for (const e of list) {
      if (counting.has(`${e.title}|${e.startKey}`) || C.examOver(e, ctx.now)) continue;
      if (key === ctx.tomorrow && e.startKey <= ctx.today) continue; // a multi-day event already listed today
      out.push(makeItem({
        id: out.some((x) => x.id === `cal:${e.title}|${e.startKey}`) ? `cal:${e.title}|${e.startKey}|${T.hm(e.start)}` : `cal:${e.title}|${e.startKey}`, kind: 'event', title: tidy(e.display) || e.display, key, until: key === ctx.today ? untilOf(e, ctx, key) : null, end: e.allDay ? null : e.end, time: e.allDay || e.startKey < key ? null : T.hm(e.start), at: e.allDay ? T.at(key, '20:00') : e.start, place: e.place, color: e.ongoing && !e.allDay ? 'blue' : 'secondary', done: true,
      }, ctx));
    }
  }
  for (const r of ctx.agenda.reminders) {
    const key = r.dateKey < ctx.today ? ctx.today : r.dateKey;
    const late = r.overdue ? Math.max(1, T.diffDays(r.dateKey, ctx.today)) : 0; // days past due, at least 1
    out.push(makeItem({ id: `rem:${r.id}`, kind: 'todo', title: r.title, key, time: r.hasTime && !r.overdue ? T.hm(r.due) : null, at: r.overdue ? ctx.now : r.hasTime ? r.due : T.at(key, '21:00'), color: 'secondary', done: true, late, note: late ? `${T.md(r.dateKey)} 到期` : null }, ctx));
  }
  const booking = ctx.activities.booking;
  const o = ctx.activities.opening;
  if (o) out.push(makeItem({ id: `open:${o.id}`, kind: 'opening', title: `${o.name} 開放預約`, short: `${o.name} 預約`, key: T.dateKey(o.openAt), time: T.hm(o.openAt), at: o.openAt, color: 'orange', url: booking, note: `${T.mdw(o.dateKey)}${o.start}` }, ctx));
  for (const s of [ctx.activities.today, ctx.activities.tomorrow]) {
    if (s && !(o && o.id === s.id)) out.push(makeItem({ id: `act:${s.id}`, kind: 'activity', title: s.name, key: s.dateKey, time: s.start, at: s.startAt, place: s.location, color: 'secondary', url: booking, note: A.spotsText(s) || null }, ctx));
  }
  for (const n of ctx.notices.deadlines || []) {
    if ((n.same || []).some((id) => ctx.done[`notice:${id}`])) continue; // ticked off as the other office's post
    out.push(makeItem({ id: `notice:${n.id}`, kind: 'notice', title: n.short, key: n.deadline, at: T.at(n.deadline, '23:59'), url: n.url, note: n.group, done: true, color: T.diffDays(ctx.today, n.deadline) <= 2 ? 'orange' : 'secondary' }, ctx));
  }
  const nc = ctx.status.next;
  if (nc && T.diffDays(ctx.today, nc.dateKey) <= 4 && !counted.some((c) => takesOver({ e: c.raw, d: c.info }, nc))) out.push(makeItem({ id: `class:${nc.dateKey}:${nc.course.id}`, kind: 'class', title: nc.course.short || nc.course.name, key: nc.dateKey, time: nc.start, at: nc.startAt, place: nc.course.room, color: 'secondary', tab: 'class' }, ctx));
  for (const e of M.upcoming(ctx.cfg.macro, ctx.now).slice(0, 2)) {
    if (e.time - ctx.now > 45 * T.DAY_MS) continue;
    out.push(makeItem({ id: `macro:${e.at}`, kind: 'macro', title: e.title, key: T.dateKey(e.time), time: T.hm(e.time), at: e.time, color: e.time - ctx.now < 12 * HOUR ? 'orange' : 'secondary', tab: 'stocks', note: e.confirmed === false ? '預估' : null }, ctx));
  }
  for (const e of (ctx.market && ctx.market.events) || []) {
    if (T.diffDays(ctx.today, e.key) > 14) continue;
    out.push(makeItem({ id: `market:${e.key}:${e.title}`, kind: 'market', title: e.title, key: e.key, color: 'secondary', tab: 'stocks', note: e.note === T.mdw(e.key) ? null : e.note }, ctx));
  }
  const seen = new Set();
  return out
    .filter((i) => !ctx.done[i.id] && !seen.has(i.id) && seen.add(i.id))
    .sort((a, b) => a.rank - b.rank || a.at - b.at || a.title.localeCompare(b.title));
}

// ---------------------------------------------------------------- hero

function ratio(now, from, to) {
  const total = to - from;
  return total > 0 ? Math.min(1, Math.max(0, (now - from) / total)) : 0;
}

function hero(o, ctx) {
  const from = o.from || (o.target ? new Date(o.target.getTime() - EXAM_HOURS * HOUR) : null);
  return {
    kind: o.kind, id: o.id || null, label: o.label, name: o.name, type: o.type || '', title: o.title || (o.type ? `${o.name} ${o.type}` : o.name), place: o.place || null, placeNote: o.placeNote || null,
    big: o.big, unit: o.unit || '', day: o.day || '', when: o.when || '', target: o.target || null, verb: o.verb || '', color: o.color || 'blue', icon: o.icon || ICONS[o.kind] || 'calendar', url: o.url || null, tab: o.tab || 'agenda',
    course: o.course || null, progress: o.progress != null ? o.progress : from && o.target ? ratio(ctx.now, from, o.target) : 0, progressLabel: o.progressLabel || '', days: o.days == null ? 0 : o.days,
    rest: !!o.rest, nth: o.nth || 0, // the long break: still enjoying it (not its last week), and which day of it
  };
}

function classHero(b, ctx, opts = {}) {
  const c = b.course;
  const today = b.dateKey === ctx.today;
  const days = T.diffDays(ctx.today, b.dateKey);
  const first = !ctx.status.blocks.some((x) => x.endAt <= ctx.now);
  const prevEnd = today ? ctx.status.blocks.filter((x) => x.endAt <= ctx.now).map((x) => x.endAt).pop() : null;
  return hero({
    kind: 'class', icon: 'book.fill', id: `class:${b.dateKey}:${c.id}`, label: today ? (first ? '第一堂' : '下一堂') : `${T.relDayLabel(ctx.today, b.dateKey)}第一堂`, name: baseName(c.name).length <= 7 ? baseName(c.name) : c.short || baseName(c.name),
    place: c.room, placeNote: c.roomChanged ? '教室有改' : null, big: b.start, day: today ? '今天' : T.relDayLabel(ctx.today, b.dateKey), when: `${today ? '' : `${T.relDayLabel(ctx.today, b.dateKey)} `}${b.start}–${b.end}`,
    target: b.startAt - ctx.now < 36 * HOUR ? b.startAt : null, verb: '後上課', color: 'blue', tab: 'class', course: c, days, from: prevEnd || new Date(b.startAt.getTime() - (today ? 3 : 14) * HOUR), progressLabel: today && !first ? '下課空檔' : '離上課', ...opts,
  }, ctx);
}

function examHero(entry, ctx) {
  const e = entry.raw;
  const d = entry.info;
  const running = e.start <= ctx.now && ctx.now < e.end && !e.allDay;
  const days = Math.max(0, T.diffDays(ctx.today, e.startKey));
  const base = { kind: 'exam', id: entry.item.id, name: compact(d.name), type: d.type, title: d.title, place: d.place, placeNote: d.usualRoom ? '平常教室' : null, color: 'red', icon: ICONS.exam, course: d.course, days, day: dayWord(days), progressLabel: '48 小時倒數' };
  if (running) return hero({ ...base, label: '考試中', big: T.hm(e.end), when: `到 ${T.hm(e.end)}`, target: e.end, verb: '後結束', from: e.start, progressLabel: '考試時間' }, ctx);
  if (e.allDay) return hero({ ...base, label: `${dayWord(days)}的考試`, big: days <= 2 ? dayWord(days) : String(days), unit: days <= 2 ? '' : '天', when: `${T.mdw(e.startKey)} 全天`, progress: Math.max(0, 1 - days / 2) }, ctx);
  return hero({ ...base, label: `${dayWord(days)}的考試`, big: T.hm(e.start), when: `${dayWord(days)} ${T.hm(e.start)}`, target: e.start, verb: '後開始' }, ctx);
}

// Hero from a list item (deadline, calendar event, key date, booking).
function itemHero(i, ctx, label) {
  if (i.id === 'date:term' && i.days === 0) label = '新學期第一天';
  const soon = i.time && i.at - ctx.now < 36 * HOUR && i.at > ctx.now;
  const day = i.tonight ? '今晚' : dayWord(i.days);
  if (i.id === 'setup:term') return hero({ kind: 'todo', id: i.id, label: '新學期', name: '課表還沒設定', title: i.title, big: T.md(ctx.today), day: '今天', when: i.note, color: 'orange', icon: i.icon, tab: 'class', progress: 1 }, ctx);
  if (i.opened) return hero({ kind: i.kind, id: i.id, label: '開始了', name: compact(i.title), title: i.title, big: '現在', day: '現在', when: `今天 ${i.opened} 開始`, color: 'orange', icon: i.icon, url: i.url, tab: i.tab, progress: 1, progressLabel: '已經開始' }, ctx);
  if (i.time && i.end && i.at <= ctx.now && ctx.now < i.end) return hero({ kind: i.kind, id: i.id, label: '進行中', name: compact(i.title), title: i.title, place: i.place, big: T.dateKey(i.end) === ctx.today ? T.hm(i.end) : T.md(T.dateKey(i.end)), day: '今天', when: `${i.time} 開始`, target: i.end, verb: '後結束', from: i.at, color: 'blue', icon: i.icon, url: i.url, tab: i.tab, days: 0, progressLabel: '進行中' }, ctx);
  return hero({
    kind: i.kind, id: i.id, label: label || (i.kind === 'opening' ? `${i.when.replace(` ${i.time}`, '')}開放預約` : i.kind === 'ride' ? `${day}的高鐵` : i.kind === 'event' || (i.kind === 'review' && i.time) ? (i.until ? '進行中' : `${day}行程`) : i.kind === 'deadline' ? '快截止了' : i.kind === 'date' && i.time && i.days <= 1 ? `${day}${i.time === '00:00' ? ' 12 點' : ''}` : '接下來'),
    name: i.kind === 'opening' ? i.title.replace(/ 開放預約$/, '') : compact(i.title), title: i.title, place: i.place || (i.kind === 'opening' ? `${i.note} 場次` : null), big: i.time || (i.days <= 2 ? dayWord(i.days) : String(i.days)), unit: i.time || i.days <= 2 ? '' : '天',
    day, when: i.time ? `${day} ${i.time}` : i.until || i.dateText, target: soon ? i.at : null, verb: i.kind === 'opening' ? '後開放' : i.kind === 'ride' ? '後開車' : i.kind === 'deadline' || i.kind === 'todo' ? '後到' : /開賣$/.test(i.title) ? '後開賣' : '後開始',
    color: i.color === 'secondary' ? 'blue' : i.color, icon: i.icon, url: i.url, tab: i.tab, days: i.days, progress: soon ? null : Math.max(0, 1 - i.days / 30), progressLabel: soon ? '倒數' : i.days ? `還有 ${i.days} 天` : i.kind === 'todo' || i.kind === 'deadline' ? '今天到期' : '就是今天',
  }, ctx);
}

// The long break. Until its last week it says how much holiday is left; then school comes into view.
function termHero(ctx, items) {
  const b = breakInfo(ctx.today, ctx.cfg.semester);
  if (!b) return null;
  const base = { kind: 'term', id: 'date:term', color: 'blue', icon: 'flag.fill', days: b.days, tab: 'agenda', progress: b.progress, progressLabel: b.stage, nth: b.gone + 1 };
  if (b.last) {
    const one = b.days === 1;
    return hero({ ...base, label: `${ctx.breakName}最後${one ? '一天' : '一週'}`, name: '開學', big: one ? '明天' : String(b.days), unit: one ? '' : '天', day: dayWord(b.days), when: T.mdw(T.addDays(b.lastDay, 1)) }, ctx);
  }
  return hero({ ...base, label: `${ctx.breakName}還有`, name: daySaid(ctx, items), big: String(b.days), unit: '天', day: '放假中', when: `放到 ${T.mdw(b.lastDay)}`, icon: 'sun.max.fill', rest: true }, ctx);
}

function pickHero(ctx, counted, items) {
  const { now, status } = ctx;
  const exams = counted.filter((c) => c.raw.kind === 'exam' && !c.raw.uncertain && c.raw.end > now);
  const nearExam = exams.filter((c) => c.raw.start - now <= EXAM_HOURS * HOUR).sort((a, b) => a.raw.startKey.localeCompare(b.raw.startKey) || Number(a.raw.allDay) - Number(b.raw.allDay) || a.raw.start - b.raw.start)[0];
  const sitting = exams.find((c) => !c.raw.allDay && c.raw.start <= now && now < c.raw.end);
  if (sitting) return examHero(sitting, ctx);
  const nt = status.nextToday;
  if (nearExam && !nearExam.raw.allDay && nearExam.raw.start - now <= 3 * HOUR && !(nt && nt.endAt > nearExam.raw.start && nt.startAt < nearExam.raw.start)) return examHero(nearExam, ctx);
  if (status.current) {
    const b = status.current;
    return hero({
      kind: 'now', icon: 'book.fill', id: `class:${b.dateKey}:${b.course.id}`, label: '上課中', name: baseName(b.course.name).length <= 7 ? baseName(b.course.name) : b.course.short || baseName(b.course.name), place: b.course.room, placeNote: b.course.roomChanged ? '教室有改' : null,
      big: b.end, day: '今天', when: `${b.start}–${b.end}`, target: b.endAt, verb: '後下課', from: b.startAt, color: 'blue', tab: 'class', course: b.course, progressLabel: '上課進度',
    }, ctx);
  }
  // The class you're about to walk to beats an exam on another day (the exam still tops the list).
  if (nt && (!nearExam || nearExam.raw.startKey > ctx.today || (!nearExam.raw.allDay && nt.startAt < nearExam.raw.start && nt.endAt > nearExam.raw.start)) && (nt.minutesUntil <= 240 || T.parts(now).minutes < 6 * 60)) return classHero(nt, ctx);
  if (nearExam) return examHero(nearExam, ctx);
  // Things with a time go by the clock, not by how much they matter: at 14:30 the 15:00 one is it.
  const TIMED = ['opening', 'event', 'review', 'ride', 'deadline', 'date', 'todo'];
  const first = (ok) => items.filter((i) => i.time && i.at > now && !i.tentative && TIMED.includes(i.kind) && ok(i)).sort((a, b) => a.at - b.at)[0];
  const soon = first((i) => i.at - now <= HOUR);
  if (soon) return itemHero(soon, ctx);
  if (nt) return classHero(nt, ctx);
  const opened = items.find((i) => i.opened);
  if (opened) return itemHero(opened, ctx);
  const running = items.filter((i) => i.time && i.end && i.at <= now && now < i.end && ['event', 'review'].includes(i.kind)).sort((a, b) => a.end - b.end)[0];
  if (running) return itemHero(running, ctx);
  const info = ctx.todayInfo;
  const next = status.next;
  const nextDays = next ? T.diffDays(ctx.today, next.dateKey) : 99;
  if (info.winterBreak) {
    // Nothing else competes on a day off, so what is planned shows early: anything today, from 18:00
    // anything tomorrow, and a sale at midnight all day long.
    const evening = T.parts(now).minutes >= 18 * 60;
    const near = (i) => i.days === 0 || (i.days === 1 && (evening || i.tonight));
    const plan = first(near) || items.find((i) => !i.time && !i.until && !i.tentative && near(i) && ['event', 'review', 'deadline', 'todo'].includes(i.kind));
    const t = plan ? itemHero(plan, ctx) : termHero(ctx, items);
    if (t) return t;
  }
  const event = first((i) => i.kind !== 'todo' && (i.days === 0 || (i.days === 1 && nextDays > 1)));
  if (event) return itemHero(event, ctx);
  // The last day of something without a time: before tomorrow's first class, and before a hint.
  const due = items.find((i) => i.kind === 'deadline' && i.days === 0 && !i.tentative);
  if (due) return itemHero(due, ctx);
  if (next && nextDays <= 1) return classHero(next, ctx);
  const near = items.find((i) => i.days <= 14 && ['exam', 'deadline', 'review', 'date', 'event', 'ride', 'todo'].includes(i.kind) && !i.tentative && !(next && nextDays <= 3 && i.days > nextDays));
  if (near && near.kind === 'exam') {
    const c = counted.find((x) => x.item.id === near.id);
    if (c) return hero({ ...examHero(c, ctx), big: near.days <= 2 ? dayWord(near.days) : String(near.days), unit: near.days <= 2 ? '' : '天', target: null, progress: Math.max(0, 1 - near.days / 14), progressLabel: `還有 ${near.days} 天`, label: '下一場考試', when: near.dateText + (near.time ? ` ${near.time}` : '') }, ctx);
  }
  if (near) return itemHero(near, ctx);
  if (next && nextDays <= 14) return classHero(next, ctx);
  const any = items.find((i) => i.days <= 45 && i.kind !== 'macro' && i.kind !== 'market');
  if (any) return itemHero(any, ctx);
  return termHero(ctx, items) || hero({ kind: 'free', icon: 'sun.max.fill', label: info.offLabel || '今天', name: '沒有安排', big: T.md(ctx.today), when: T.mdw(ctx.today), color: 'blue', progress: 0 }, ctx);
}

// ---------------------------------------------------------------- weather in one line

function weatherLine(ctx) {
  const w = ctx.weather;
  if (!w.ok) return null;
  const evening = T.parts(ctx.now).minutes >= 18 * 60;
  const d = evening ? w.tomorrow : w.today;
  if (!d || d.min == null || d.max == null) return null;
  const u = evening ? w.umbrellaTomorrow : T.parts(ctx.now).hh < 6 ? W.umbrellaForDay(w.wx, ctx.today) : w.umbrellaToday;
  const lo = Math.round(d.min);
  const hi = Math.round(d.max);
  return {
    day: evening ? '明天' : '今天', lo, hi, range: `${lo}–${hi}°`, text: d.text, icon: d.symbol, need: !!(u && u.need), stale: w.stale,
    umbrella: u ? (u.need ? '要帶傘' : '不用帶傘') : '', rain: u && u.need ? W.rangeText(u.range) : null, pop: u ? u.maxPop : null,
  };
}

function buildFocus(ctx) {
  const counted = countdownEntries(ctx).filter((c) => !ctx.done[c.item.id]);
  // What is overdue only shows as one line on the 行程 page and in the app (f.overdue), never by itself.
  const listed = listItems(ctx, counted);
  const all = listed.filter((i) => !i.overdue);
  const h = pickHero(ctx, counted, all);
  const items = all.filter((i) => i.id !== h.id && !(h.kind === 'exam' && i.kind === 'class' && h.course && i.title === (h.course.short || h.course.name) && h.days === i.days));
  const cur = ctx.weather.current;
  return {
    hero: h,
    items,
    overdue: listed.filter((i) => i.overdue).sort((a, b) => a.late - b.late || a.title.localeCompare(b.title)),
    date: T.mdw(ctx.today), md: T.md(ctx.today), weekday: T.weekdayName(ctx.today), time: T.hm(ctx.now),
    tag: ctx.todayInfo.exam ? ctx.todayInfo.exam.label : ctx.todayInfo.offLabel && !ctx.todayInfo.weekend ? ctx.todayInfo.offLabel.replace(/（.*）$/, '') : ctx.mode.title,
    temp: cur && cur.temp != null ? `${Math.round(cur.temp)}°` : null, tempIcon: cur ? cur.symbol : null,
    weather: weatherLine(ctx),
    noticeCount: ctx.notices.recent.length,
    notice: ctx.notices.recent[0] || null,
    night: T.parts(ctx.now).minutes < 6 * 60,
  };
}

module.exports = { buildFocus, describe, matchCourses, baseName, tidy, compact, whenText, dayWord, ICONS };
