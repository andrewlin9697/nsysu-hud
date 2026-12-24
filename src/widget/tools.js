'use strict';
// 讀書計時 and 今晚吃什麼, as the tools page and the app show them. Pure.

const T = require('../lib/time');

const STUDY_ID = 'nsysu-hud-study';
const LENGTHS = [25, 50];

// state.study = { startedAt, minutes }; state.studyLog = { 'YYYY-MM-DD': minutes }
function studyView(state, now) {
  const s = (state && state.study) || null;
  const log = (state && state.studyLog) || {};
  const today = T.dateKey(now);
  const start = s && T.parseTime(s.startedAt);
  const end = start && new Date(start.getTime() + s.minutes * 60000);
  const running = !!end && end > now;
  const week = Array.from({ length: 7 }, (_, i) => T.addDays(today, i - 6)).map((key) => ({ key, day: T.weekdayName(key), minutes: log[key] || 0 }));
  return {
    running, startedAt: running ? start : null, endsAt: running ? end : null, minutes: running ? s.minutes : null,
    progress: running ? Math.min(1, Math.max(0, (now - start) / (end - start))) : 0,
    today: log[today] || 0, week, lengths: LENGTHS,
  };
}

const foodsOf = (cfg, settings) => (settings && settings.foods && settings.foods.length ? settings.foods : ((cfg && cfg.foods && cfg.foods.list) || []));

// The pick stays until the next morning.
function foodView(state, foods, now) {
  const f = (state && state.food) || null;
  const pick = f && f.date === T.dateKey(now) && foods.includes(f.pick) ? f.pick : null;
  return { pick, count: pick ? f.n : 0, list: foods, meal: T.parts(now).minutes < 10 * 60 + 30 ? '早餐' : T.parts(now).minutes < 15 * 60 ? '中午' : '今晚' };
}

function pickFood(foods, before, now) {
  const rest = foods.filter((x) => x !== before);
  const from = rest.length ? rest : foods;
  if (!from.length) return null;
  // Good enough shuffling from the clock, and repeatable in tests.
  const x = Math.abs(Math.imul(Math.floor(now.getTime() / 1000) ^ 0x5bd1e995, 0x27d4eb2d)) >>> 3;
  return from[x % from.length];
}

module.exports = { STUDY_ID, LENGTHS, studyView, foodsOf, foodView, pickFood };
