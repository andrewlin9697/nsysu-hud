'use strict';
// Days off, the way a person would put it: how much of the weekend or the holidays is left, whether
// anything is planned, and roughly how far along it is. School only comes into view when it is close:
// in the last week of the long break, and from 17:00 on the last evening of a weekend. Pure.

const T = require('../lib/time');
const { dayInfo, breakNameOf, festivalOf } = require('./semester');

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

// The same for a weekend or a few days in a row.
function shortStage(gone, total, left) {
  if (total === 1) return '今天放假';
  if (left === 1) return '最後一天';
  return gone < 1 ? '才剛開始' : gone / total >= 0.5 ? '放一半了' : '還有得玩';
}

// "中秋節放假" → "中秋節", "國慶紀念日補假" → "補假"
const holidayName = (name) => (/補假$/.test(name || '') ? '補假' : String(name || '').replace(/放假$/, ''));

const isOff = (key, sem) => { const d = dayInfo(key, sem); return !d.classDay && !d.afterTerm && !d.beforeStart; };

/**
 * The days off that `key` belongs to, or null on a school day:
 * { name: '寒假' | '連假' | '週末' | a single holiday's name, long: the break, from, to, days: left with today,
 *   gone, total, progress 0–1, stage, last: the final week of the break }
 * now: for a few days off the progress goes by the hour.
 */
function restInfo(key, sem, now = T.at(key)) {
  const s = sem || {};
  if (!isOff(key, s)) return null;
  let to = key;
  let from = key;
  const inBreak = (k) => dayInfo(k, s).winterBreak;
  while (!inBreak(to) && isOff(T.addDays(to, 1), s) && T.diffDays(key, to) < 30) to = T.addDays(to, 1);
  while (!inBreak(from) && isOff(T.addDays(from, -1), s) && T.diffDays(from, key) < 30) from = T.addDays(from, -1);
  // Days off that lead straight into the long break are already part of it.
  if (inBreak(to) && s.nextSemesterStart) {
    const start = inBreak(key) && s.winterBreakStart ? s.winterBreakStart : key;
    const gone = T.diffDays(start, key);
    const total = T.diffDays(start, s.nextSemesterStart);
    const days = T.diffDays(key, s.nextSemesterStart);
    return { name: breakNameOf(s), long: true, from: start, to: T.addDays(s.nextSemesterStart, -1), days, gone, total, progress: gone / Math.max(1, total), stage: stageOf(gone, total, days), last: days <= LAST_WEEK };
  }
  const total = T.diffDays(from, to) + 1;
  const days = T.diffDays(key, to) + 1;
  const gone = total - days;
  const name = total >= 3 ? '連假' : total === 2 ? '週末' : holidayName(dayInfo(key, s).holiday) || '週末';
  const progress = Math.min(1, Math.max(0, (now - T.at(from)) / (total * T.DAY_MS)));
  return { name, long: false, from, to, days, gone, total, progress, stage: shortStage(gone, total, days), last: false };
}

// Kinds that make a day "not free". Notices, the markets and the timetable's own dates don't.
const PLANS = new Set(['exam', 'deadline', 'review', 'event', 'ride', 'todo', 'opening', 'activity']);

// A long break has weeks with nothing on. Saying so in the same words every day gets dull.
const FREE_DAY = ['今天沒事', '睡飽一點', '慢慢來就好', '做點喜歡的事', '今天沒事', '好好放空', '休息也是正事'];
const FREE_NIGHT = ['明天也沒事', '明天不用早起', '明天睡到自然醒'];
function freeWords(ctx, evening) {
  const n = Math.abs(T.diffDays('2026-12-28', ctx.today));
  if (evening) return FREE_NIGHT[n % FREE_NIGHT.length];
  const w = ctx.weather || {};
  // Only where the forecast is for the place the user is at, not for the campus while they are at home.
  if ((ctx.place || ctx.located) && w.ok && !w.stale && w.umbrellaToday && w.today) {
    if (w.umbrellaToday.need) return '下雨天，待在家';
    if (n % 3 === 1 && w.today.max >= 18 && w.today.max <= 31 && w.today.popMax <= 20) return '天氣不錯，出去走走';
  }
  return FREE_DAY[n % FREE_DAY.length];
}

/** What today (from 18:00: tomorrow) looks like, in one short sentence. items: the ranked list. */
function daySaid(ctx, items) {
  if (ctx.countdown.error) return '放假中'; // the calendar can't be read: don't claim the day is free
  const sem = ctx.cfg.semester || {};
  const busy = (d) => items.some((i) => i.days === d && PLANS.has(i.kind) && !i.tentative && !(i.time && i.at <= ctx.now));
  const evening = T.parts(ctx.now).minutes >= 18 * 60;
  const hadClass = ctx.status.blocks.length > 0;
  if (!evening && hadClass) return '今天沒課了';
  const [n, word, key] = evening ? [1, '明天', ctx.tomorrow] : [0, '今天', ctx.today];
  if (busy(n)) return `${word}有安排`;
  const holiday = festivalOf(key, sem) || holidayName(dayInfo(key, sem).holiday);
  if (holiday) return `${word}${holiday}`;
  if (evening && (hadClass || busy(0))) return '明天沒事';
  if (dayInfo(key, sem).winterBreak) return freeWords(ctx, evening);
  return evening ? '明天也沒事' : '今天沒事';
}

module.exports = { LAST_WEEK, stageOf, restInfo, daySaid, holidayName };
