'use strict';
// When the large widget doesn't simply wear today's style:
//  - special views take over for a while: time to go (leave), the train ticket
//  - the style itself follows the day: a festival, an exam (打王), rain (雨夜霓虹)
// 換風格 puts a special view away, and walks on from the style of the day. Pure.

const T = require('../lib/time');
const HIDDEN = require('./hidden');

const isDay = (d, today) => {
  const s = String(d || '');
  return s === today || s === today.slice(5);
};
// 跨年 goes on through New Year's Day: the moment it counts down to has to be there too.
const isOn = (x, today) => isDay(x.date, today) || (x.style === 'fire' && isDay(x.date, T.addDays(today, -1)));

// The first hours of the year: too late for the dim night view, people are still up.
const NEW_YEAR_UNTIL = 3 * 60;
const newYearNight = (now) => { const p = T.parts(now); return p.m === 1 && p.d === 1 && p.minutes < NEW_YEAR_UNTIL; };

// config/styles.json: { special: [{ date: '12-31' | '2027-02-06', style }], rules: { exam: 'rpg', rain: 'neon' } }
function autoStyle(ctx, state) {
  const cfg = ctx.cfg.styles || {};
  if (ctx.settings && ctx.settings.off && ctx.settings.off.autoStyle) return null;
  const fest = (Array.isArray(cfg.special) ? cfg.special : []).find((x) => x && x.style && isOn(x, ctx.today));
  if (fest) return { name: fest.style, reason: '節日' };
  const rules = cfg.rules || {};
  const exam = (ctx.examList || []).some(({ e }) => !e.uncertain && e.end > ctx.now && T.diffDays(ctx.today, e.startKey) <= 1);
  if (rules.exam && exam) return { name: rules.exam, reason: '考試' };
  const w = ctx.weather;
  // Once it was a rainy day it stays one until midnight, so the look doesn't flip back and forth.
  const wet = (state && state.auto && state.auto.name === rules.rain) || (w && w.ok && !w.stale && w.umbrellaToday && w.umbrellaToday.need);
  if (rules.rain && wet) return { name: rules.rain, reason: '下雨' };
  return null;
}

// → { name, id } of the view that should be on the screen now, or null.
function specialView(ctx, state) {
  const off = (ctx.settings && ctx.settings.off) || {};
  const hidden = state && state.hidden;
  const views = [];
  if (ctx.leave && ctx.leave.active && !off.leave) views.push({ name: 'leave', id: ctx.leave.id });
  // Put away the evening before, the ticket is back on the day of the ride.
  if (ctx.ticket && ctx.ticket.active && !off.ticket) views.push({ name: 'ticket', id: `ticket:${ctx.ticket.id}:${T.diffDays(ctx.today, ctx.ticket.key)}` });
  return views.find((v) => v.id !== hidden && !HIDDEN.has(v.name)) || null;
}

module.exports = { autoStyle, specialView, newYearNight, NEW_YEAR_UNTIL };
