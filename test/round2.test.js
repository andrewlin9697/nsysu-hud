'use strict';
// Leaving time, train ticket, sunset, one-line forecast, closing card, score, study timer, dinner,
// quick add, and which look the widget wears on special days.
const test = require('node:test');
const assert = require('node:assert/strict');
require('../src/widget/hidden').clear(); // the rules are tested with everything visible
const T = require('../src/lib/time');
const { buildContext } = require('../src/widget/context');
const { cleanState, applyAction } = require('../src/widget/state');
const { currentStyle } = require('../src/widget/large');
const { DEFAULT_ROTATION } = require('../src/widget/rotation');
const { parseAdd, makeAdd, toEvent } = require('../src/widget/quick-add');
const { rideOf } = require('../src/widget/ticket');
const { normalizeEvent, classifyTitle } = require('../src/widget/countdown');
const { judge, sunsetNotes } = require('../src/widget/sunset');
const { tomorrowWord } = require('../src/widget/word');
const { closeCard } = require('../src/widget/close-card');
const { buildingOf } = require('../src/widget/leave');
const G = require('../src/widget/game');
const { makeForecast } = require('../src/dev/weather-gen');
const { twseResponse } = require('../src/dev/scenario');
const { tp, readJson, configs } = require('./helpers');

const cfg = configs();
const ev = (title, start, end, more = {}) => ({ title, start: tp(start), end: tp(end), allDay: false, location: null, notes: null, calendar: '個人', ...more });
const ctxAt = (when, o = {}) => buildContext(tp(when), o.cfg || cfg, { calendar: { events: o.events || [] }, state: cleanState(o.state || {}, tp(when)), weather: o.weather && { json: o.weather, fetchedAt: tp(when).toISOString() }, air: o.air && { json: o.air }, stocks: o.stocks && { json: o.stocks, fetchedAt: tp(when).toISOString() } });

test('every classroom of the timetable has a building with walking times for both dorms', () => {
  for (const c of cfg.courses.courses) {
    const id = buildingOf(c.room, cfg.campus);
    assert.ok(id, c.room);
    for (const dorm of Object.keys(cfg.campus.dorms)) assert.ok(cfg.campus.buildings[id].walk[dorm] > 0, `${id} ${dorm}`);
  }
  assert.deepEqual(['工EC 3014', 'EC3014', '西SW 1007', '醫IL 3017', '管CM 1019', '左營站', null].map((r) => buildingOf(r, cfg.campus)), ['EC', 'EC', 'SW', 'IL', 'CM', null, null]);
});

test('time to go: first class of the day, 25 minutes ahead, gone when it starts; an exam replaces the class', () => {
  const at = (when, o) => ctxAt(when, o).leave;
  assert.deepEqual([at('2026-10-23 08:20').active, at('2026-10-23 08:33').active, at('2026-10-23 08:33').late, at('2026-10-23 08:58').late], [false, true, false, true]);
  assert.equal(T.hm(at('2026-10-23 08:20').at), '08:58');
  assert.equal(at('2026-10-23 09:10'), null); // the afternoon class starts from campus, tomorrow is Saturday
  const exam = at('2026-12-24 08:50', { events: [ev('計算機程式 期末考', '2026-12-24 09:10', '2026-12-24 12:00')] });
  assert.deepEqual([exam.kind, exam.title, exam.room, exam.to.name], ['exam', '計算機程式 期末考', '工EC 3014', '電資大樓']);
  const quiz = at('2026-10-23 08:20', { events: [ev('微積分 小考', '2026-10-23 11:10', '2026-10-23 12:00')] });
  assert.deepEqual([quiz.start, T.hm(quiz.at)], ['09:10', '08:58']); // the class it is part of begins at 09:10
  assert.equal(at('2026-12-28 08:00'), null); // winter break
  assert.equal(at('2026-10-23 08:20', { state: { settings: { walk: { EC: 20 } } } }).minutes, 20);
});

test('a calendar line about a train becomes a ticket; talk about tickets does not', () => {
  const ride = (title, more) => rideOf(normalizeEvent(ev(title, '2026-12-28 14:55', '2026-12-28 16:30', more)));
  const a = ride('高鐵 0653 左營 14:55　7車12A');
  assert.deepEqual([a.train, a.from, a.to, a.time, a.car, a.seat, a.arriveAt], ['0653', '左營', null, '14:55', '7', '12A', null]);
  const b = ride('高鐵 1322次 左營→臺中 18:10-19:05 3車5E');
  assert.deepEqual([b.train, b.from, b.to, b.time, T.hm(b.arriveAt), b.car, b.seat], ['1322', '左營', '台中', '18:10', '19:05', '3', '5E']);
  const c = ride('高鐵回家', { location: '左營到台北', notes: '車次 0848 車廂 7 座位 12A' });
  assert.deepEqual([c.train, c.from, c.to, c.car, c.seat, c.time], ['0848', '左營', '台北', '7', '12A', '14:55']);
  assert.equal(T.hm(c.arriveAt), '16:30'); // the event's own end
  for (const t of ['高鐵春節車票開賣', '高鐵搶票', '記得付款 高鐵 0653 左營 14:55', '看牙醫 左營']) assert.equal(ride(t), null, t);
  assert.equal(rideOf(normalizeEvent(ev('高鐵', '2026-12-28 00:00', '2026-12-29 00:00', { allDay: true }))), null);
});

test('the ticket view: from a day before until ten minutes after, never in front of an exam', () => {
  const ride = ev('高鐵 0653 左營 14:55 7車12A', '2026-12-28 14:55', '2026-12-28 16:30');
  const at = (when, more = []) => ctxAt(when, { events: [ride, ...more] });
  const view = (c, s = {}) => currentStyle(c, cleanState(s, c.now));
  assert.equal(at('2026-12-27 14:00').ticket.active, false);
  assert.equal(view(at('2026-12-27 15:00')).name, 'ticket');
  assert.equal(view(at('2026-12-28 15:03')).name, 'ticket');
  assert.equal(at('2026-12-28 15:06').ticket, null);
  assert.equal(view(at('2026-12-27 15:00', [ev('微積分 小考', '2026-12-28 09:10', '2026-12-28 10:00')])).name, 'rpg');
  assert.ok(at('2026-12-20 10:00').focus.items.some((i) => i.kind === 'ride' && i.title === '高鐵 0653 左營' && i.place === '7 車 12A'));
  assert.deepEqual([at('2026-12-28 14:30').focus.hero.kind, at('2026-12-28 14:30').focus.hero.verb], ['ride', '後開車']);
});

test('換風格 puts a special view away first and only then changes the style', () => {
  const c = ctxAt('2026-10-23 08:50');
  let s = cleanState({}, c.now);
  const v = currentStyle(c, s);
  assert.deepEqual([v.name, v.view], ['leave', 'leave:2026-10-23:09:10']);
  s = applyAction(s, { id: 'style:next' }, c.now, { view: v.view }).state;
  assert.equal(currentStyle(c, s).name, v.base);
  s = applyAction(s, { id: 'style:next' }, c.now, { view: null }).state;
  assert.notEqual(currentStyle(c, s).name, v.base);
  assert.equal(currentStyle(ctxAt('2026-10-23 08:50', { state: { settings: { off: { leave: true } } } }), s).view, undefined);
});

test('the look follows the day: festival, exam, rain, and the usual order otherwise', () => {
  const rain = (key) => makeForecast(key, { rain: { [key]: { from: 14, to: 17, pop: 80, mm: 2 } } });
  const name = (when, o) => { const c = ctxAt(when, o); return currentStyle(c, cleanState(o && o.state, c.now)); };
  assert.deepEqual([name('2026-12-31 10:00').name, name('2026-12-31 10:00').reason], ['fire', '節日']);
  assert.equal(name('2027-02-06 10:00').name, 'spring');
  assert.equal(name('2028-02-06 10:00').name === 'spring', false); // the lunar year moves
  const exam = [ev('微積分 小考', '2026-11-13 09:10', '2026-11-13 10:00')];
  assert.equal(name('2026-11-11 19:00', { events: exam }).reason, undefined);
  assert.deepEqual([name('2026-11-12 19:00', { events: exam }).name, name('2026-11-13 09:30', { events: exam }).name], ['rpg', 'rpg']);
  assert.equal(name('2026-11-13 11:00', { events: exam }).reason, undefined); // over
  assert.deepEqual([name('2026-11-14 12:00', { weather: rain('2026-11-14') }).name, name('2026-11-14 12:00', { weather: makeForecast('2026-11-14') }).reason], ['neon', undefined]);
  // Dry by the evening, but it was a rainy day.
  assert.equal(name('2026-11-14 21:00', { weather: makeForecast('2026-11-14'), state: { auto: { date: '2026-11-14', name: 'neon' } } }).name, 'neon');
  assert.equal(name('2026-11-14 12:00', { weather: rain('2026-11-14'), state: { settings: { off: { autoStyle: true } } } }).reason, undefined);
  // Every style can still be reached by tapping on.
  const seen = new Set();
  const c = ctxAt('2026-11-14 12:00', { weather: rain('2026-11-14') });
  for (let n = 0; n < DEFAULT_ROTATION.length; n++) seen.add(currentStyle(c, cleanState({ style: { date: '2026-11-14', n } }, c.now)).name);
  assert.deepEqual([...seen].sort(), [...DEFAULT_ROTATION].sort());
});

test('sunset: clouds high up are good, low ones over the sea are not', () => {
  const h = (low, mid, high, more = {}) => [{ cloud: 50, cloudLow: low, cloudMid: mid, cloudHigh: high, pop: 0, precip: 0, code: 1, ...more }];
  const s = (...a) => judge(h(...a), 60).score;
  assert.ok(s(5, 20, 45) >= 85 && s(0, 0, 0) < 70 && s(0, 0, 0) >= 50 && s(70, 20, 20) < 50 && s(5, 20, 45, { pop: 70 }) < 60 && s(30, 100, 100) < 40);
  assert.equal(judge([{ cloud: null, cloudLow: null, cloudMid: null, cloudHigh: null }], null), null);
  const c = ctxAt('2026-10-23 14:00', { weather: makeForecast('2026-10-23') });
  assert.equal(c.sunset.days.length, 5);
  assert.deepEqual(sunsetNotes(c.sunset, c.today).map((n) => [T.hm(n.at), n.title, n.body]), [['16:44', `40 分鐘後日落，今天 ${c.sunset.score} 分`, '西子灣 17:24 日落，高空有雲，雲量剛好']]);
  assert.equal(ctxAt('2026-10-23 14:00').sunset, null);
});

test('one line about tomorrow only when it is different', () => {
  const two = (a, b, rain) => { const x = makeForecast('2026-10-21', { baseTemp: a, rain }); x.daily.temperature_2m_max[1] = x.daily.temperature_2m_max[0] + b; x.daily.temperature_2m_min[1] = x.daily.temperature_2m_min[0] + b; return x; };
  const word = (weather, air) => { const c = ctxAt('2026-10-21 18:00', { weather, air }); return tomorrowWord(c, c.air); };
  assert.equal(word(two(23, 0)), null);
  assert.equal(word(two(23, -4)), null);
  const cold = word(two(23, -8));
  assert.deepEqual([T.hm(cold.at), cold.title, cold.body], ['20:30', '明天最高 21°，比今天低 8°', '09:10 有課，多帶一件外套']);
  const wet = word(two(23, 0, { '2026-10-22': { from: 10, to: 11, pop: 70, mm: 1 } }));
  assert.equal(wet.title, '明天 09:10 C++的時候可能下雨');
  assert.equal(word(two(23, 0, { '2026-10-22': { from: 15, to: 17, pop: 70, mm: 1 } })), null); // no class then
  const air = { hourly: { time: ['2026-10-22T14:00'], us_aqi: [170], pm2_5: [90] } };
  assert.match(word(two(23, 0), air).title, /^明天空氣很差，AQI 大約 170$/);
});

test('closing card: after 13:33 with today\'s closing prices, numbers only', () => {
  const at = (when) => closeCard(ctxAt(when, { stocks: twseResponse(tp(when), cfg.watchlist) }));
  const c = at('2026-10-22 13:41');
  assert.equal(c.title, '收盤　10/22（四）');
  assert.match(c.body, /^加權　[\d,]+　[▲▼][\d.]+%\n台積電　[\d,.]+　[▲▼][\d.]+%\n/);
  assert.ok(!/買|賣|建議|看好|看壞/.test(c.body));
  assert.equal(at('2026-10-22 13:20'), null);
  assert.equal(at('2026-10-22 17:00'), null);
  assert.equal(at('2026-10-24 13:41'), null); // Saturday
});

test('score: ticking off, undo, streak, and a treasure for every finished exam', () => {
  const now = tp('2026-12-23 20:00');
  let s = cleanState({}, now);
  s = applyAction(s, { id: 'done:rem:r1' }, now).state;
  assert.deepEqual([s.game.xp, s.game.streak], [20, 1]);
  s = applyAction(s, { id: 'done:rem:r1' }, now).state;
  assert.equal(s.game.xp, 20); // the same thing doesn't pay twice
  s = applyAction(s, { id: 'undo' }, now).state;
  assert.equal(s.game.xp, 0);
  const next = tp('2026-12-24 20:00');
  s = applyAction(cleanState(s, next), { id: 'done:cal:x|2026-12-24' }, next).state;
  assert.deepEqual([s.game.xp, s.game.streak], [30, 2]);
  assert.deepEqual([G.gameView(s.game, tp('2026-12-25 09:00'), null).streak, G.gameView(s.game, tp('2026-12-26 09:00'), null).streak], [2, 0]);
  assert.deepEqual([0, 199, 200, 449, 450].map((x) => G.levelOf(x).level), [1, 1, 2, 2, 3]);

  const exam = (id, name, end) => ({ id, name, end: tp(end) });
  const a = G.settle(G.emptyGame(), [exam('a', 'C++ 期末考', '2026-12-24 12:00')], now, [exam('m', '計概 期中考', '2026-10-28 12:00')]);
  assert.deepEqual(a.game.loot.map((x) => [x.item, x.name]), [['disk', '計概 期中考']]);
  assert.equal(G.settle(a.game, [exam('a', 'C++ 期末考', '2026-12-24 12:00')], now, null).game, a.game); // nothing new: nothing to save
  const b = G.settle(a.game, [], tp('2026-12-24 12:01'), null);
  assert.deepEqual(b.dropped.map((x) => x.item), ['mouse']);
  assert.equal(b.game.xp, 200);
  const moved = G.settle(a.game, [], tp('2026-12-24 08:00'), null); // deleted from the calendar beforehand
  assert.deepEqual([moved.dropped.length, Object.keys(moved.game.exams).length], [0, 0]);
  assert.deepEqual(Object.keys(G.settle(a.game, null, tp('2026-12-24 08:00'), null).game.exams), ['a']); // calendar unreadable
});

test('study timer and dinner', () => {
  const now = tp('2026-12-23 20:00');
  let r = applyAction({ ...cleanState({}, now), tab: 'tools', tabAt: now.toISOString() }, { id: 'study:25' }, now);
  assert.equal(T.hm(r.study), '20:25');
  const mid = cleanState(r.state, tp('2026-12-23 20:20'));
  assert.deepEqual([mid.study.minutes, mid.tab], [25, 'tools']); // the page stays while it runs
  const after = cleanState(r.state, tp('2026-12-23 20:26'));
  assert.deepEqual([after.study, after.studyLog, after.game.xp], [null, { '2026-12-23': 25 }, 25]);
  assert.deepEqual(cleanState(after, tp('2026-12-23 20:30')).studyLog, { '2026-12-23': 25 }); // counted once
  r = applyAction(mid, { id: 'study:stop' }, tp('2026-12-23 20:20'));
  assert.deepEqual([r.study, r.state.study, r.state.studyLog['2026-12-23']], [null, null, 20]);
  const foods = ['甲', '乙', '丙'];
  let s = cleanState({}, now);
  const picks = [];
  for (let i = 0; i < 12; i++) { const t = tp(`2026-12-23 18:0${i % 10}`); s = applyAction(s, { id: 'food:next' }, t, { foods }).state; picks.push(s.food.pick); }
  assert.ok(picks.every((x, i) => foods.includes(x) && x !== picks[i - 1]));
  assert.equal(s.food.n, 12);
  assert.equal(cleanState(s, tp('2026-12-24 08:00')).food, null);
  assert.equal(applyAction(s, { id: 'food:next' }, now, { foods: [] }).state.food, null);
});

test('settings survive nonsense', () => {
  const s = cleanState({ settings: { dorm: '<b>', walk: { EC: 12.4, xx: 3, CM: -1, IL: 'a' }, foods: [' 麵 ', '麵', '', null, 'x'.repeat(40)], off: { sunset: true, nope: true, close: 'yes' } } }, tp('2026-12-23 20:00')).settings;
  assert.deepEqual(s, { dorm: null, walk: { EC: 12 }, foods: ['麵', 'x'.repeat(20)], off: { sunset: true }, kinds: {} });
  assert.deepEqual(cleanState({ settings: 5 }, tp('2026-12-23 20:00')).settings, { dorm: null, walk: {}, foods: null, off: {}, kinds: {} });
});

test('quick add understands how people say it', () => {
  const now = tp('2026-10-22 12:00'); // a Thursday
  const say = (text) => { const d = parseAdd(text, now, cfg.courses); return d.ok ? `${d.key} ${d.time || '全天'} ${d.title}${d.place ? `｜${d.place}` : ''}` : `缺 ${d.missing}`; };
  const cases = {
    '微積分小考 下週五早上十點': '2026-10-30 10:00 微積分 小考｜工EC 2011',
    '明天普物期中考': '2026-10-23 13:10 普物 期中考｜工EC 3013',
    'C加加作業 11/5 晚上11點59分': '2026-11-05 23:59 C++ 作業繳交',
    '十一月十二號 計概期末考': '2026-11-12 全天 計概 期末考',
    '多益考試 1/10 早上九點': '2027-01-10 09:00 多益 考試',
    '下下週一 下午兩點半 英語化學 報告 在 西SW 1007': '2026-11-02 14:30 英語化學 報告｜西SW 1007',
    '星期三 數位設計 第2節 小考': '2026-10-28 09:10 數位設計 小考',
    '後天 14:00-15:30 商務英文 簡報': '2026-10-24 14:00 商務英文 簡報',
    '期中專題報告 十二月三十一號': '2026-12-31 全天 期中專題報告',
    '交 數位設計 作業五 下週一': '2026-10-26 全天 數位設計 作業五繳交',
    '考駕照 三天後 早上8點': '2026-10-25 08:00 考駕照',
    '晚上七點 社團 說明會': '2026-10-22 19:00 社團 說明會',
    '讀書會 今晚 8 點': '2026-10-22 20:00 讀書會',
    '2027/3/12 普物 期中考 晚上六點': '2027-03-12 18:00 普物 期中考',
    '亂講話': '缺 date',
    '': '缺 title,date',
  };
  for (const [text, want] of Object.entries(cases)) assert.equal(say(text), want, text);
  // What it writes is counted down to afterwards.
  for (const [text, kind] of [['微積分小考 下週五早上十點', 'exam'], ['交 數位設計 作業五 下週一', 'deadline'], ['英語化學 報告 下週一', 'review'], ['考駕照 三天後', 'exam']]) assert.equal(classifyTitle(parseAdd(text, now, cfg.courses).title).kind, kind, text);
});

test('the form gives the same drafts, and events with sensible times', () => {
  const d = makeAdd({ course: 'EE1003B', type: '小考', key: '2026-10-30' }, cfg.courses);
  assert.deepEqual([d.title, d.time, d.endTime, d.place], ['微積分 小考', '09:10', '12:00', '工EC 2011']);
  const e = toEvent(makeAdd({ name: '多益', type: '考試', key: '2027-01-10', time: '09:00' }, cfg.courses));
  assert.deepEqual([e.title, T.hm(e.start), T.hm(e.end), e.allDay], ['多益 考試', '09:00', '11:00', false]);
  const day = toEvent(makeAdd({ course: 'EE1300B', type: '作業', key: '2026-11-02' }, cfg.courses));
  assert.deepEqual([day.title, day.allDay, T.dateKey(day.end)], ['計概 作業繳交', true, '2026-11-03']);
  assert.deepEqual(makeAdd({ type: '考試', key: 'x' }, cfg.courses).missing, ['date']);
});
