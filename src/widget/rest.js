'use strict';
// The long break, the way a person would put it: how much holiday is left, whether anything is planned,
// and roughly how far along it is. Not a countdown to school every single day; that starts in its last
// week. Pure.

const T = require('../lib/time');

const LAST_WEEK = 7;

// 0-based days gone, days of the whole break, days left (today included) → a few words.
function stageOf(gone, total, left) {
  if (left <= LAST_WEEK) return '最後一週';
  if (gone < 1) return '開始放假了';
  const r = gone / Math.max(1, total);
  if (r < 0.2) return '才剛開始';
  if (r < 0.43) return '還早得很';
  if (r < 0.5) return '快放一半了';
  if (r < 0.58) return '放一半了';
  if (left > 14) return '過一半了';
  return left === 14 ? '剩兩個禮拜' : '剩不到兩個禮拜';
}

/** → { days, gone, total, progress, stage, lastDay, last: the final week } of the break `key` is in, or null. */
function breakInfo(key, sem) {
  const s = sem || {};
  if (!s.nextSemesterStart || key >= s.nextSemesterStart) return null;
  const days = T.diffDays(key, s.nextSemesterStart);
  const gone = s.winterBreakStart ? Math.max(0, T.diffDays(s.winterBreakStart, key)) : 0;
  const total = s.winterBreakStart ? T.diffDays(s.winterBreakStart, s.nextSemesterStart) : 56;
  return { days, gone, total, progress: Math.min(1, gone / Math.max(1, total)), stage: stageOf(gone, total, days), lastDay: T.addDays(s.nextSemesterStart, -1), last: days <= LAST_WEEK };
}

// Kinds that make a day "not free". Notices, the markets and the timetable's own dates don't.
const PLANS = new Set(['exam', 'deadline', 'review', 'event', 'ride', 'todo', 'opening', 'activity']);

/** What today (from 18:00: tomorrow too) looks like in one short sentence. items: the ranked list. */
function daySaid(ctx, items) {
  if (ctx.countdown.error) return '放假中'; // the calendar can't be read: don't claim the day is free
  const busy = (d) => items.some((i) => i.days === d && PLANS.has(i.kind) && !i.tentative && !(i.time && i.at <= ctx.now));
  const evening = T.parts(ctx.now).minutes >= 18 * 60;
  if (!evening) return busy(0) ? '今天有安排' : '今天沒事';
  return busy(1) ? '明天有安排' : '明天也沒事';
}

module.exports = { LAST_WEEK, stageOf, breakInfo, daySaid };
