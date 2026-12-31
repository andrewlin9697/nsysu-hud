'use strict';
// Turns raw inputs (configs + fetched data) into everything the layouts need. Pure.

const T = require('../lib/time');
const M = require('../lib/macro');
const { dayInfo, termProgress, breakNameOf } = require('./semester');
const S = require('./schedule');
const C = require('./countdown');
const W = require('./weather');
const K = require('./stocks');
const F = require('./feeds');
const { selectMode } = require('./mode');
const A = require('./activities-view');
const G = require('./agenda');
const N = require('./notice-view');
const Q = require('./air');
const D = require('./market');
const { buildFocus, describe } = require('./focus');
const { leaveInfo, takesOver } = require('./leave');
const { ticketInfo } = require('./ticket');
const { gameView } = require('./game');
const { sunsetInfo } = require('./sunset');
const { studyView, foodView, foodsOf } = require('./tools');

const WEATHER_STALE_MIN = 180;
const STOCK_STALE_MIN = 20;

function ageMin(t, now) {
  const d = T.parseTime(t);
  return d ? Math.round((now - d) / 60000) : null;
}

function noticesStale(feed, now) {
  const age = ageMin(feed && (feed.checkedAt || feed.updatedAt), now);
  if (age == null) return true;
  const m = T.parts(now).minutes;
  return m >= 7 * 60 + 30 ? age > 90 : age > 8 * 60;
}

// The umbrella reminder: 07:30 on a school day; on a day off 09:30, or an hour before the first thing
// planned. At home for the long break only when something is planned: nobody needs it to stay in.
function umbrellaTime(key, sem, events) {
  const info = dayInfo(key, sem);
  if (info.classDay) return '07:30';
  const first = events.filter((e) => e && !e.allDay && e.startKey === key).map((e) => T.parts(e.start).minutes).sort((a, b) => a - b)[0];
  if (info.winterBreak && first == null) return null;
  return T.minutesToHm(Math.max(7 * 60 + 30, Math.min(9 * 60 + 30, first == null ? Infinity : first - 60)));
}

function buildWeather(src, now, blocks, timeOf) {
  const wx = src && src.json ? W.parseForecast(src.json) : null;
  const today = T.dateKey(now);
  const tomorrow = T.addDays(today, 1);
  const age = src ? ageMin(src.fetchedAt, now) : null;
  return {
    wx,
    ok: !!wx,
    error: src && src.error,
    fetchedAt: src && src.fetchedAt ? T.parseTime(src.fetchedAt) : null,
    stale: !wx || age == null || age > WEATHER_STALE_MIN,
    current: W.currentConditions(wx, now),
    today: W.daySummary(wx, today),
    tomorrow: W.daySummary(wx, tomorrow),
    umbrellaToday: wx ? W.umbrellaToday(wx, now) : null,
    umbrellaTomorrow: wx ? W.umbrellaForDay(wx, tomorrow) : null,
    eveningRain: wx ? W.eveningRain(wx, now) : null,
    sun: wx ? W.sunWindow(wx, today, blocks, now) : null,
    notification: W.notificationPlan(wx, now, timeOf),
  };
}

function buildStocks(src, watchlist, history, now) {
  const raw = src && src.json ? K.parseMis(src.json) : {};
  const quotes = K.withNames(watchlist, raw);
  const status = K.marketStatus(now, quotes);
  const age = src ? ageMin(src.fetchedAt, now) : null;
  const ok = Object.keys(quotes).length > 0;
  const refKey = status.dateKey || T.dateKey(now);
  const weekly = {};
  for (const s of K.symbolsOf(watchlist)) {
    const w = K.weeklyChange(history, s.code, refKey);
    if (w != null) weekly[s.code] = w;
  }
  const themes = (watchlist.themes || []).map((t) => K.themeSummary(t, quotes));
  const weeklyThemes = (watchlist.themes || []).map((t) =>
    K.themeSummary(t, quotes, (q) => (weekly[q.code] == null ? null : weekly[q.code])));
  return {
    ok,
    error: src && src.error,
    fetchedAt: src && src.fetchedAt ? T.parseTime(src.fetchedAt) : null,
    stale: !ok || (status.open && (age == null || age > STOCK_STALE_MIN)),
    quotes,
    status,
    pinned: (watchlist.pinned || []).map((s) => quotes[s.code]).filter(Boolean),
    index: watchlist.index ? quotes[watchlist.index.code] || null : null,
    themes,
    weekly,
    weeklyThemes,
    hasWeekly: Object.keys(weekly).length > 0,
  };
}

// One bad feed must only blank its own part of the widget, never the whole thing.
function safe(fn, fallback) {
  try {
    return fn();
  } catch (e) {
    return typeof fallback === 'function' ? fallback(e) : fallback;
  }
}

function buildActivities(feed, now, today, tomorrow) {
  if (!feed) return { feed: null, booking: null, upcoming: [], today: null, tomorrow: null, opening: null };
  return {
    feed,
    booking: feed.source ? String(feed.source).replace(/\/api\/?$/, '/events') : null,
    upcoming: A.upcomingSessions(feed, now, 14),
    today: A.sessionOn(feed, now, today),
    tomorrow: A.sessionOn(feed, now, tomorrow),
    opening: A.nextOpening(feed, now, 24),
  };
}

// { aqi, pm25, level, index, peak } for the current hour, or null. A model estimate, not a station.
function airInfo(air, now) {
  const cur = air && Q.airNow(air, now);
  return cur ? { ...cur, peak: Q.airPeak(air, now) } : null;
}

// Ex-dividend days, revenue deadlines and market holidays for the next two weeks. Dates only.
function marketDates(src, watchlist, now) {
  const m = src || {};
  return D.marketEvents({ ex: D.parseEx(m.twseEx, m.tpexEx, watchlist), holidays: D.parseHolidays(...(m.holidays || [])), revenueSpecial: (watchlist.calendar || {}).revenueSpecial }, now, 14);
}

function buildContext(now, cfg, data = {}) {
  const p = T.parts(now);
  const today = p.dateKey;
  const tomorrow = T.addDays(today, 1);
  const sem = cfg.semester || {};
  const courseState = data.courseState && data.courseState.json;
  const courses = S.applyCourseState(cfg.courses || { periods: {}, courses: [] }, courseState);
  const mode = selectMode(now, courses, sem);
  const status = S.classStatus(now, courses, sem);

  const calendar = data.calendar || {};
  const kinds = ((data.state && data.state.settings) || {}).kinds;
  // Today's exams, finished ones too: nobody is "上課中" in a slot where the final was.
  const entries = safe(() => (calendar.events || []).filter((e) => e && !C.isSkippedCalendar(e.calendar)).map((e) => C.normalizeEvent(e, kinds)).filter(Boolean), []);
  const sat = safe(() => entries.filter((e) => e.kind === 'exam' && e.startKey === today).map((e) => ({ e, d: describe(e, courses) })), []);
  for (const k of ['current', 'nextToday']) if (status[k] && sat.some((x) => takesOver(x, status[k]))) status[k] = null;
  const items = safe(() => C.countdownItems(Array.isArray(calendar.events) ? calendar.events : [], now, { kinds }), []);
  const alerts = C.examAlerts(items, now);

  const todayInfo = dayInfo(today, sem);
  const tomorrowInfo = dayInfo(tomorrow, sem);
  const nextInfo = status.next ? dayInfo(status.next.dateKey, sem) : null;

  const noticesFeed = data.notices && data.notices.json;

  const tomorrowBlocks = S.blocksForDate(tomorrow, courses, sem).map((b) => ({ ...b, dateKey: tomorrow, startAt: T.at(tomorrow, b.startMin), endAt: T.at(tomorrow, b.endMin) }));
  const events = Array.isArray(calendar.events) ? calendar.events : [];
  const air = safe(() => (data.air && data.air.json ? Q.parseAir(data.air.json) : null), null);
  // Copies of the timetable are copies on days off too (holidays, winter break).
  const usual = (key) => (dayInfo(key, sem).afterTerm ? [] : S.blocksForWeekday(courses, T.weekdayOf(key)).map((b) => ({ ...b, startAt: T.at(key, b.startMin) })));

  const ctx = {
    now,
    p,
    today,
    tomorrow,
    mode,
    cfg,
    courses,
    status,
    todayInfo,
    breakName: breakNameOf(sem),
    tomorrowInfo,
    nextInfo,
    countdown: { items, alerts, error: calendar.error || null },
    exams: {
      today: todayInfo.exam,
      todayWeek: todayInfo.exam ? C.examsInWeek(items, today) : null,
      next: nextInfo && nextInfo.exam ? C.examsInWeek(items, status.next.dateKey) : null,
    },
    weather: safe(() => buildWeather(data.weather, now, status.blocks, (key) => umbrellaTime(key, sem, entries)), (e) => buildWeather({ error: e.message }, now, status.blocks)),
    stocks: safe(() => buildStocks(data.stocks, cfg.watchlist || {}, data.stockHistory, now), (e) => buildStocks({ error: e.message }, cfg.watchlist || {}, null, now)),
    macro: { tonight: M.tonight(cfg.macro, now), next: M.upcoming(cfg.macro, now)[0] || null },
    notices: {
      feed: noticesFeed || null,
      missing: !!(data.notices && data.notices.missing),
      error: data.notices && data.notices.error,
      recent: safe(() => N.recentVisible(noticesFeed, now), []),
      deadlines: safe(() => N.deadlines(noticesFeed, today), []),
      stale: noticesFeed ? noticesStale(noticesFeed, now) : true,
      checkedAt: noticesFeed ? T.parseTime(noticesFeed.checkedAt || noticesFeed.updatedAt) : null,
    },
    courseState: courseState || null,
    activities: safe(() => buildActivities(data.activities && data.activities.json, now, today, tomorrow), () => buildActivities(null)),
    agenda: {
      today: safe(() => G.eventsOn(events, today, now, usual(today), kinds), []),
      tomorrow: safe(() => G.eventsOn(events, tomorrow, now, usual(tomorrow), kinds), []),
      reminders: safe(() => G.dueReminders(data.reminders, now), []),
    },
    tomorrowBlocks,
    sat,
    term: safe(() => termProgress(today, sem), null),
    done: (data.state && data.state.done) || {},
    settings: (data.state && data.state.settings) || {},
    located: !!(data.state && data.state.locationOn),
    air,
    airNow: safe(() => airInfo(air, now), null),
    sunset: null,
    sun: null,
    market: { events: safe(() => marketDates(data.market, cfg.watchlist || {}, now), []) },
    place: data.place || null,
  };
  ctx.sun = safe(() => W.sunTimes(ctx.weather.wx, now), null);
  ctx.sunset = safe(() => (ctx.place ? null : sunsetInfo(ctx.weather.wx, air, now)), null); // 西子灣 only
  ctx.stocks.history = data.stockHistory && typeof data.stockHistory === 'object' ? data.stockHistory : {};
  ctx.examList = safe(() => items.filter((e) => e.kind === 'exam').map((e) => ({ e, d: describe(e, courses) })), []);
  ctx.leave = safe(() => leaveInfo(ctx, ctx.examList), null);
  ctx.ticket = safe(() => ticketInfo(events, now, items), null);
  ctx.study = studyView(data.state, now);
  ctx.food = foodView(data.state, foodsOf(cfg, ctx.settings), now);
  const nextExam = ctx.examList.find(({ e }) => !e.uncertain && e.end > now);
  ctx.game = safe(() => gameView(data.state && data.state.game, now, nextExam && { id: `cal:${nextExam.e.title}|${nextExam.e.startKey}`, name: nextExam.d.title, key: nextExam.e.startKey, days: T.diffDays(today, nextExam.e.startKey) }), gameView(null, now, null));
  ctx.focus = buildFocus(ctx);
  return ctx;
}

module.exports = { buildContext, ageMin, noticesStale };
