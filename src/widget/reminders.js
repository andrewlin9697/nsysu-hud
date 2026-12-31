'use strict';
// Local notifications planned on the phone, shown on Apple Watch too: 該出門了 for the first class or
// exam of the day, 10 minutes before the others, 21:00 the evening before an exam, course selection
// (10 minutes before it opens, an hour before it closes), a sunset worth seeing, and one line about
// tomorrow's weather when it is unusual. Pure: returns the full wanted set and main.js swaps it for
// whatever was scheduled before.

const T = require('../lib/time');
const S = require('./schedule');
const W = require('./weather');
const { describe, baseName } = require('./focus');
const { departures, takesOver } = require('./leave');
const { keyDates } = require('./semester');
const { sunsetNotes } = require('./sunset');
const { tomorrowWord } = require('./word');
const { busySpans, afterBusy } = require('./quiet');

const PREFIX = 'nsysu-hud-r-';
const MAX_PLANNED = 40; // iOS keeps at most 64 pending notifications per app
const CLASS_DAYS = 7;
const EXAM_DAYS = 30;

function courseTitle(c) {
  const n = baseName(c.name);
  return n.length <= 10 ? n : c.short || n;
}

// opts: { classLeadMinutes: 10 | 0 = off, examEveAt: '21:00' | null = off }
function reminderPlan(ctx, opts = {}) {
  const lead = opts.classLeadMinutes == null ? 10 : opts.classLeadMinutes;
  const eveAt = opts.examEveAt === undefined ? '21:00' : opts.examEveAt;
  const { now, courses } = ctx;
  const sem = ctx.cfg.semester || {};
  const plan = [];
  const exams = ctx.countdown.items
    .filter((e) => e.kind === 'exam' && !ctx.done[`cal:${e.title}|${e.startKey}`])
    .map((e) => ({ e, d: describe(e, courses) }));

  const off = (ctx.settings && ctx.settings.off) || {};
  const walks = off.leave ? [] : departures(ctx, exams, CLASS_DAYS);
  const walked = new Set(walks.map((x) => +x.startAt)); // these get 該出門了 instead of the 10-minute one
  const spans = busySpans(ctx);
  // Rain from the moment you leave until the last class of the day is over: nobody goes back for an umbrella.
  const rain = (x) => {
    const key = T.dateKey(x.at);
    if (!ctx.weather.wx || key > ctx.tomorrow) return '';
    const last = Math.max(+x.endAt, ...spans.filter((s) => T.dateKey(s.to) === key).map((s) => +s.to));
    const u = W.umbrellaCheck(W.hoursBetween(ctx.weather.wx, x.at, new Date(last + 20 * 60000)));
    if (!u || !u.need) return '';
    return u.range.start - x.at <= 60 * 60000 ? '　記得帶傘' : `　${T.parts(u.range.start).hh} 點後會下雨，記得帶傘`;
  };
  for (const x of walks) {
    const at = new Date(Math.min(+x.at, +T.addMinutes(x.startAt, -lead)));
    plan.push({ id: `${PREFIX}leave-${x.key}-${x.start.replace(':', '')}`, at, title: `該出門了：${x.start} ${x.title}`, body: `走到${x.to.name} ${x.minutes} 分鐘　${x.room}${x.usualRoom ? '（平常教室）' : ''}${rain(x)}`, tab: x.kind === 'exam' ? 'agenda' : 'class' });
  }

  if (lead > 0) {
    for (let i = 0; i < CLASS_DAYS; i++) {
      const key = T.addDays(ctx.today, i);
      for (const b of S.blocksForDate(key, courses, sem)) {
        const start = T.at(key, b.startMin);
        // An exam in that slot gets its own reminder instead of "上課".
        const slot = { course: b.course, startAt: start, endAt: T.at(key, b.endMin) };
        if (exams.some((x) => takesOver(x, slot)) || walked.has(+start)) continue;
        plan.push({ id: `${PREFIX}class-${key}-${b.start.replace(':', '')}`, at: T.addMinutes(start, -lead), title: `${lead} 分鐘後上課：${courseTitle(b.course)}`, body: `${b.start}　${b.course.room || ''}${b.course.roomChanged ? '（教室有改）' : ''}`.trim(), tab: 'class' });
      }
    }
    for (const { e, d } of exams) {
      if (e.allDay || e.uncertain || walked.has(+e.start) || T.diffDays(ctx.today, e.startKey) >= CLASS_DAYS) continue;
      plan.push({ id: `${PREFIX}exam-${e.startKey}-${T.hm(e.start).replace(':', '')}`, at: T.addMinutes(e.start, -lead), title: `${lead} 分鐘後考試：${d.title}`, body: `${T.hm(e.start)}${d.place ? `　${d.place}${d.usualRoom ? '（平常教室）' : ''}` : ''}`, tab: 'agenda' });
    }
  }

  if (eveAt) {
    const byDay = new Map();
    for (const x of exams) {
      const days = T.diffDays(ctx.today, x.e.startKey);
      if (days < 1 || days > EXAM_DAYS) continue;
      if (!byDay.has(x.e.startKey)) byDay.set(x.e.startKey, []);
      if (!byDay.get(x.e.startKey).some((y) => +y.e.start === +x.e.start && y.d.title === x.d.title)) byDay.get(x.e.startKey).push(x);
    }
    for (const [key, list] of byDay) {
      const sure = list.filter((x) => !x.e.uncertain);
      const line = ({ e, d }) => `${e.allDay ? '時間看行事曆' : T.hm(e.start)}${d.place ? `　${d.place}${d.usualRoom ? '（平常教室）' : ''}` : ''}${e.uncertain ? '　日期還沒確定' : ''}`;
      plan.push({
        id: `${PREFIX}eve-${key}`,
        at: T.at(T.addDays(key, -1), eveAt),
        title: list.length > 1 ? `明天${sure.length ? '' : '可能'}考 ${list.length} 科` : `明天${sure.length ? '' : '可能'}考：${list[0].d.title}`,
        body: list.length > 1 ? list.map((x) => `${x.d.title}　${line(x)}`).join('\n') : line(list[0]),
        tab: 'agenda',
      });
    }
  }
  // Dates not to miss: course selection, tickets on sale, a bill. Ticked off means done with it.
  if (!off.select) {
    for (const d of keyDates(ctx.today, sem)) {
      if (!d.remind || ctx.done[d.id]) continue;
      const name = d.name.replace(/^選課\s*/, '').replace(/開賣$/, '');
      const id = `${d.startKey}${d.time || ''}`.replace(/\D/g, ''); // two things can open on one day
      const add = (part, at, title, body) => plan.push({ id: `${PREFIX}select-${id}-${part}`, at, title, body: `${body}，按一下直接${/開賣$/.test(d.name) ? '開訂票網站，先登入好' : /^選課/.test(d.name) ? '開選課系統' : '開網頁'}`, url: d.url, tab: 'agenda' });
      if (/開賣$/.test(d.name) && d.time) add('open', T.addMinutes(T.at(d.startKey, d.time), -10), `10 分鐘後開搶：${name}`, `${d.time} 開賣`);
      else if (d.time) {
        add('open', T.addMinutes(T.at(d.startKey, d.time), -10), `10 分鐘後開始選課：${name}`, `${d.time} 開始，到 ${T.mdw(d.endKey)}${d.endTime || ''}`);
        if (d.endTime) add('close', T.addMinutes(T.at(d.endKey, d.endTime), -60), `${name} 1 小時後截止`, `今天 ${d.endTime} 截止`);
      } else if (d.endKey > d.startKey) {
        // A whole period to do it in: three days before it is over, and once more on the last morning.
        add('soon', T.at(T.addDays(d.endKey, -3), '10:00'), `${name}剩 3 天`, `到 ${T.mdw(d.endKey)}`);
        add('last', T.at(d.endKey, '10:00'), `${name}今天截止`, '還沒弄的話');
      }
    }
  }
  // At home for the holidays the sunset at school is of no interest.
  const atSchool = !ctx.place && (!ctx.todayInfo.winterBreak || ctx.located);
  // These can wait until a class or an exam is over.
  const free = (at) => afterBusy(at, spans);
  if (!off.sunset && atSchool) for (const n of sunsetNotes(ctx.sunset, ctx.today, free)) plan.push({ ...n, id: `${PREFIX}${n.id}` });
  const word = off.word ? null : tomorrowWord(ctx, ctx.air);
  if (word) plan.push({ ...word, at: free(word.at), id: `${PREFIX}${word.id}` });
  const seen = new Set();
  return plan
    .filter((n) => n.at > now && !seen.has(n.id) && seen.add(n.id))
    .sort((a, b) => a.at - b.at || a.id.localeCompare(b.id))
    .slice(0, MAX_PLANNED)
    .map((n) => ({ ...n, sound: 'default' }));
}

// Changes only when something the user would see changes, so unchanged plans aren't rescheduled.
function planSignature(plan) {
  return plan.map((n) => `${n.id}|${n.at.toISOString()}|${n.title}|${n.body}|${n.sound || ''}`).join('\n');
}

module.exports = { PREFIX, reminderPlan, planSignature };
