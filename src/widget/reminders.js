'use strict';
// Local notifications planned on the phone: 10 minutes before each class, and at 21:00 the evening
// before an exam. The iPhone shows them on Apple Watch too. Pure: returns the full wanted set and
// main.js swaps it for whatever was scheduled before.

const T = require('../lib/time');
const S = require('./schedule');
const { describe, baseName } = require('./focus');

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

  if (lead > 0) {
    for (let i = 0; i < CLASS_DAYS; i++) {
      const key = T.addDays(ctx.today, i);
      for (const b of S.blocksForDate(key, courses, sem)) {
        const start = T.at(key, b.startMin);
        // An exam in that slot gets its own reminder instead of "上課".
        const exam = exams.find((x) => !x.e.allDay && x.e.start <= T.addMinutes(start, lead) && x.e.end > start);
        if (exam) continue;
        plan.push({ id: `${PREFIX}class-${key}-${b.start.replace(':', '')}`, at: T.addMinutes(start, -lead), title: `${lead} 分鐘後上課：${courseTitle(b.course)}`, body: `${b.start}　${b.course.room || ''}${b.course.roomChanged ? '（教室有改）' : ''}`.trim(), tab: 'class' });
      }
    }
    for (const { e, d } of exams) {
      if (e.allDay || T.diffDays(ctx.today, e.startKey) >= CLASS_DAYS) continue;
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
