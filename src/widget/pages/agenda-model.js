'use strict';
// What the 行程 page shows, worked out from the context: the same ranked list as the main view
// (ctx.focus), so nothing is missing or listed twice, in groups, and exactly as much as fits.
// Pure; drawing is in agenda.js.

const T = require('../../lib/time');
const { estimate } = require('../draw');
const { baseName, whenText } = require('../focus');
const { takesOver } = require('../leave');
const { hueOf } = require('./look');
const { SIZE, BODY, WIDTH } = require('./parts');

// Points: row = smallest row height (rows grow up to rowMax when there is room), pad = above and below
// a group's rows, side = left and right in a card, then the columns; top, term and note are cards.
const DIM = { row: 24, rowMax: 30, pad: 4, side: 11, label: 37, lead: 26, time: 45, top: 57, term: 54, note: 57, late: 22 };
const LISTED = new Set(['exam', 'opening', 'event', 'deadline', 'date', 'todo', 'review']);
const FIXED = new Set(['date:term', 'date:break', 'setup:term']);
const NOTED = new Set(['opening', 'activity', 'date', 'macro', 'market']); // kinds whose note adds something
const LABELS = { today: '今天', tomorrow: '明天', later: '之後', dates: '寒假', notices: '公告' };

const isTime = (s) => /^\d{1,2}:\d{2}$/.test(String(s || ''));
const shown = (title) => String(title || '').replace(/^(?:考試|小考)\s*[:：]\s*/, '').trim() || '沒有標題';

// "計算機概論/計算機程式 期中考" → "計概/C++ 期中考"
function brief(title, courses) {
  let s = shown(title);
  for (const c of (courses && courses.courses) || []) {
    const name = baseName(c.name);
    if (c.short && c.short.length < name.length && s.includes(name)) s = s.replace(name, c.short);
  }
  return s;
}
// The longest form of a title that fits `room` points (it may still shrink a little): in full, with
// short course names, without what is in brackets, or the short form from the list.
function fitTitle(i, room, size, courses) {
  const short = brief(i.title, courses);
  const forms = [shown(i.title), short, short.replace(/\s*[（(][^（()）]*[）)]/g, '').trim(), shown(i.short)].filter(Boolean);
  return forms.find((t) => estimate(t, size) <= room * 1.1) || forms.sort((a, b) => estimate(a, size) - estimate(b, size))[0] || '';
}

// ---------------------------------------------------------------- model

// The hero is left out of focus.items; this turns it back into a list item. Classes and the countdown
// to the new term are drawn differently, so they give null.
function heroItem(h, ctx) {
  if (!h || !LISTED.has(h.kind)) return null;
  const running = h.verb === '後結束';
  const setup = h.id === 'setup:term';
  const key = T.addDays(ctx.today, h.days);
  const time = isTime(h.big) && !running ? h.big : null;
  return {
    id: h.id, kind: h.kind, icon: setup ? 'pencil.circle.fill' : h.icon, title: h.title, short: h.name, key, days: h.days, time, at: h.at || T.at(key, time || '23:59'),
    place: h.place, note: h.placeNote, color: h.color, url: h.url, tab: h.tab, target: h.target, verb: h.verb, tentative: false,
    canDone: !!h.id && h.kind !== 'exam' && h.kind !== 'opening' && !FIXED.has(h.id),
    when: whenText(key, time, ctx.today, false),
    // The big card: what goes in the pill, and the second line when there is no place.
    pill: setup ? h.label : running ? `到 ${h.big}` : time ? `${h.day} ${time}` : h.unit ? `${h.big} ${h.unit}後` : h.big,
    line: h.kind === 'exam' || setup ? h.when : T.mdw(key),
  };
}

// An exam in the next two days that isn't the hero right now (you're in class) still gets the big card.
function topOf(ctx) {
  const f = ctx.focus;
  if (f.hero.kind === 'term') return { term: true, rest: f.hero.rest, days: f.hero.days, when: f.hero.when, label: f.hero.rest ? `${f.hero.restName}${f.hero.progressLabel}` : f.hero.label, name: f.hero.restName, progress: f.hero.progress, height: DIM.term };
  const own = heroItem(f.hero, ctx);
  if (own) return { ...own, height: DIM.top };
  const e = f.items.find((i) => i.kind === 'exam' && !i.tentative && i.days <= 2);
  if (!e) return null;
  const day = e.when.split(' ')[0];
  return { ...e, pill: e.time ? `${day} ${e.time}` : e.when, target: e.time && e.at > ctx.now ? e.at : null, verb: '後開始', line: e.time ? e.dateText : `${e.dateText} 全天`, height: DIM.top };
}

// Classes of a day that are not over, without the ones replaced by an exam.
function classLine(ctx, blocks) {
  return (blocks || [])
    .filter((b) => b.endAt > ctx.now && ![...(ctx.sat || []), ...(ctx.examList || [])].some((x) => takesOver(x, b)))
    .map((b) => ({ start: b.start, end: b.end, name: b.course.short || baseName(b.course.name), hue: hueOf(b.course, ctx.courses), on: b.startAt <= ctx.now }));
}

// Day by day: what lasts all day before what has a time.
const allDay = (i) => !i.time && ['event', 'exam', 'date', 'market', 'review'].includes(i.kind);
const byTime = (a, b) => a.key.localeCompare(b.key) || Number(allDay(b)) - Number(allDay(a)) || a.at - b.at;

const groupOf = (i, ctx) => (ctx.todayInfo.winterBreak && i.kind === 'date' ? 'dates' : i.key <= ctx.today ? 'today' : i.key === ctx.tomorrow ? 'tomorrow' : 'later');

// Said out loud instead of leaving a hole: the calendar can't be read, or nothing is planned.
function noteOf(ctx, top, classes, soon) {
  if (ctx.countdown.error) return { icon: 'exclamationmark.triangle.fill', tone: 'orange', title: '讀不到行事曆', text: '打開 App 執行一次，按「允許」就好' };
  if (top || soon.length) return null;
  const busy = classes.today.length || classes.tomorrow.length;
  return { icon: 'sun.max.fill', tone: 'yellow', title: busy ? '除了上課，沒有別的事' : '這兩天沒有安排', text: '行事曆和提醒事項的事會排在這裡' };
}

/**
 * → { top, note, groups: [{ key, label, date, classes, rows }], hidden, more, late, rowH, spare }: exactly
 * what fits. more = everything left out, hidden = what of it is within a week; late = how many reminders are overdue (one line at the bottom); spare = points left over.
 */
function agendaModel(ctx) {
  const top = topOf(ctx);
  const winter = ctx.todayInfo.winterBreak;
  const order = winter ? ['dates', 'today', 'tomorrow', 'later'] : ['today', 'tomorrow', 'later'];
  const groups = {};
  const classes = { today: classLine(ctx, ctx.status.blocks), tomorrow: classLine(ctx, ctx.tomorrowBlocks) };
  const late = (ctx.focus.overdue || []).length;
  let used = SIZE.gap + (top ? top.height + SIZE.gap : 0) + (late ? DIM.late + SIZE.gap : 0);
  let lines = 0;
  const open = (key) => {
    if (groups[key]) return;
    const day = { today: ctx.today, tomorrow: ctx.tomorrow }[key];
    groups[key] = { key, label: key === 'dates' ? ctx.breakName : LABELS[key], date: day ? T.md(day) : null, classes: [], rows: [] };
    used += 2 * DIM.pad + SIZE.gap;
  };
  const cost = (key) => DIM.row + (groups[key] ? 0 : 2 * DIM.pad + SIZE.gap);
  for (const key of ['today', 'tomorrow']) {
    if (!classes[key].length) continue;
    open(key);
    groups[key].classes = classes[key];
    used += DIM.row;
    lines += 1;
  }

  const covered = (i) => i.kind === 'class' && i.key <= ctx.tomorrow; // already in the class line
  const all = ctx.focus.items.filter((i) => !covered(i) && !(top && i.id === top.id) && !(top && top.term && i.id === 'date:term'));
  const note = noteOf(ctx, top, classes, all.filter((i) => i.days <= 1));
  if (note) used += DIM.note + SIZE.gap;
  // In the break the dates not to miss (course selection, train tickets) come first, but leave room
  // for what is on today and tomorrow.
  const dates = winter ? all.filter((i) => i.kind === 'date') : [];
  const soon = all.filter((i) => i.days <= 1 && !dates.includes(i));
  const need = soon.length * DIM.row + new Set(soon.map((i) => i.key)).size * (2 * DIM.pad + SIZE.gap);
  const spare = Math.floor((BODY - used - need - 2 * DIM.pad - SIZE.gap) / DIM.row);
  const first = dates.slice(0, Math.min(4, Math.max(2, spare)));
  const queue = [...first, ...all.filter((i) => !first.includes(i))];
  let hidden = 0;
  let soonHidden = 0; // only what is close counts as "還有 3 項": nobody has to know about next month
  for (const i of queue) {
    const key = groupOf(i, ctx);
    if (hidden || used + cost(key) > BODY) { hidden += 1; if (i.days <= 7) soonHidden += 1; continue; }
    open(key);
    used += DIM.row;
    lines += 1;
    groups[key].rows.push(i);
  }
  // A quiet week: the latest notices fill the space instead of a hole.
  if (!hidden) {
    const listed = new Set(ctx.focus.items.map((i) => i.id));
    for (const n of ctx.notices.recent) {
      if (listed.has(`notice:${n.id}`)) continue;
      if (used + cost('notices') > BODY) break;
      open('notices');
      used += DIM.row;
      lines += 1;
      groups.notices.rows.push({ id: `new:${n.id}`, kind: 'news', icon: 'megaphone.fill', title: n.short, key: ctx.today, at: ctx.now, group: n.group, url: n.url, color: 'secondary' });
    }
  }
  const list = [...order, 'notices'].filter((k) => groups[k]).map((k) => groups[k]);
  for (const g of list) if (g.key !== 'notices') g.rows.sort(byTime);
  const rowH = lines ? Math.min(DIM.rowMax, DIM.row + Math.floor(((BODY - used) / lines) * 2) / 2) : DIM.row;
  return { top, note, groups: list, hidden: soonHidden, more: hidden, late, rowH, spare: BODY - used - (rowH - DIM.row) * lines };
}

// What a row says: { time, title, sub, right, live, tone }. Short enough for one line.
function rowText(i, group, ctx) {
  if (group === 'notices') return { time: '', title: i.title, sub: '', right: i.group, live: null, tone: null };
  const near = group === 'today' || group === 'tomorrow';
  const tone = ['red', 'orange', 'blue', 'gray'].includes(i.color) ? i.color : null;
  const live = !i.tentative && i.time && i.at > ctx.now && i.at - ctx.now < 6 * 3600000 ? i.at : null; // further away the time in front says it all
  let time = T.md(i.key);
  let right = i.kind === 'notice' ? `剩 ${i.days} 天` : i.from ? '' : i.when.replace(/ \d{1,2}:\d{2}$/, '');
  if (near) {
    time = i.time || (i.kind === 'notice' ? '截止' : i.kind === 'todo' || i.kind === 'deadline' ? `${LABELS[group]}內` : '全天');
    right = i.until && i.until !== '現在' ? i.until : i.tentative ? '日期未定' : i.time && i.at <= ctx.now ? '進行中' : '';
  }
  if (i.until) time = i.until === '現在' ? '現在' : '進行中'; // running since an earlier day
  const room = WIDTH - 2 * DIM.side - DIM.label - DIM.lead - DIM.time - 12 - (live ? 50 : estimate(right, 12));
  const title = fitTitle(i, room, 14, ctx.courses);
  // Then whatever else fits: the time if the first column has the date, the place, "到 2/1".
  let sub = '';
  for (const x of [near ? null : i.time, i.place, NOTED.has(i.kind) ? i.note : null]) {
    if (x && estimate(title, 14) + estimate(`${sub} ${x}`, 12) + 6 <= room) sub = sub ? `${sub} ${x}` : x;
  }
  return { time, title, sub, right, live, tone };
}

module.exports = { DIM, agendaModel, heroItem, topOf, classLine, rowText, fitTitle, brief, isTime };
