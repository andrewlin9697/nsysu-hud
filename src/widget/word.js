'use strict';
// 天氣一句話: one message the evening before, and only when tomorrow is different: much colder, rain
// during a class, or really bad air. Otherwise nothing. Pure.

const T = require('../lib/time');
const W = require('./weather');
const Q = require('./air');

const SEND_AT = '20:30';
const COLDER = 5; // degrees
const BAD_AIR = 151;

// busy: tomorrow's classes and exams [{ title, start: '09:10', startAt, endAt }]
function tomorrowWord(ctx, air) {
  const wx = ctx.weather.wx;
  const { today, tomorrow } = ctx;
  const a = ctx.weather.today;
  const b = ctx.weather.tomorrow;
  if (!wx || !a || !b) return null;
  const exams = (ctx.examList || []).filter(({ e }) => !e.allDay && !e.uncertain && e.startKey === tomorrow).map(({ e, d }) => ({ title: d.title, start: T.hm(e.start), startAt: e.start, endAt: e.end }));
  const busy = [...exams, ...ctx.tomorrowBlocks.filter((x) => !exams.some((y) => y.startAt < x.endAt && y.endAt > x.startAt)).map((x) => ({ title: x.course.short || x.course.name, start: x.start, startAt: x.startAt, endAt: x.endAt }))].sort((x, y) => x.startAt - y.startAt);
  const first = busy[0] || null;
  const parts = [];

  const drop = (p, q) => (p == null || q == null ? 0 : Math.round(p) - Math.round(q));
  const hi = drop(a.max, b.max);
  const lo = drop(a.min, b.min);
  if (Math.max(hi, lo) >= COLDER) {
    const high = hi >= lo;
    parts.push({ title: `明天最${high ? '高' : '低'} ${Math.round(high ? b.max : b.min)}°，比今天低 ${Math.max(hi, lo)}°`, body: first ? `${first.start} 有課，多帶一件外套` : '出門多帶一件外套' });
  }

  const wetClass = busy.map((x) => ({ ...x, u: W.umbrellaCheck(W.hoursBetween(wx, T.addMinutes(x.startAt, -30), new Date(x.endAt.getTime() - 60000))) })).find((x) => x.u && x.u.need);
  if (wetClass) parts.push({ title: `明天 ${wetClass.start} ${wetClass.title}的時候可能下雨`, body: `${W.rangeText(wetClass.u.range)} 降雨機率 ${wetClass.u.maxPop}%，記得帶傘` });

  const worst = air ? air.hours.filter((h) => h.key === tomorrow && h.hour >= 8 && h.hour <= 18).sort((x, y) => y.aqi - x.aqi)[0] : null;
  if (worst && worst.aqi >= BAD_AIR) parts.push({ title: `明天空氣很差，AQI 大約 ${worst.aqi}`, body: `最差是 ${T.pad2(worst.hour)}:00 前後，${Q.levelOf(worst.aqi).label}` });

  if (!parts.length) return null;
  const [main, ...rest] = parts;
  return { id: `word-${today}`, at: T.at(today, SEND_AT), title: main.title, body: [main.body, ...rest.map((p) => p.title.replace(/^明天\s*/, '也留意：'))].join('\n'), tab: 'weather' };
}

module.exports = { SEND_AT, tomorrowWord };
