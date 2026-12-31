'use strict';
// Loads configs and live data through the adapter, with a local cache and offline fallbacks.
// adapter: { fetch(url, opts) → { status, body }, readCache(key), writeCache(key, value),
//            calendarEvents(start, end), log(msg) } — see adapter-scriptable.js and dev/fake-adapter.js

const T = require('../lib/time');
const K = require('./stocks');
const F = require('./feeds');
const C = require('./constants');
const DEFAULTS = require('./config-defaults');
const { terms } = require('../lib/term');
const { dayInfo } = require('./semester');

function ageMinutes(entry, now) {
  const t = entry && T.parseTime(entry.savedAt);
  return t ? (now - t) / 60000 : Infinity;
}

const RETRY_MIN = 10; // a host that didn't answer is left alone this long

/**
 * Cached JSON GET. → { json, fetchedAt, fromCache, missing, error }
 * opts: { ttl (minutes), allow404, validate(json) → true | error text, timeout,
 *         cacheOnly: anything cached will do, quick: don't wait long when there is something cached }
 */
async function cachedJson(adapter, key, url, opts = {}) {
  const now = adapter.now();
  const entry = adapter.readCache(key);
  const ttl = opts.ttl == null ? 10 : opts.ttl;
  const cached = (why) => ({ json: entry.json || null, missing: !!entry.missing, fetchedAt: entry.savedAt, fromCache: true, error: why });
  if (entry && !opts.forceRefresh) {
    if (opts.cacheOnly || ageMinutes(entry, now) < ttl) return cached(null);
    const failed = T.parseTime(entry.failedAt);
    if (failed && now - failed >= 0 && now - failed < RETRY_MIN * 60000) return cached(entry.failure || '剛剛抓不到');
  }
  let error = null;
  try {
    const timeout = opts.timeout || (entry && opts.quick ? 5 : 12);
    let res = await adapter.fetch(url, { timeout });
    // The stock exchange answers 502 now and then; asking again usually works.
    if (res.status >= 500) res = await adapter.fetch(url, { timeout });
    if (res.status === 404 && opts.allow404) {
      const saved = { savedAt: now.toISOString(), json: null, missing: true };
      adapter.writeCache(key, saved);
      return { json: null, missing: true, fetchedAt: saved.savedAt, fromCache: false, error: null };
    }
    if (res.status && (res.status < 200 || res.status >= 300)) throw new Error(`HTTP ${res.status}`);
    const json = JSON.parse(res.body);
    const ok = opts.validate ? opts.validate(json) : true;
    if (ok !== true) throw new Error(typeof ok === 'string' ? ok : '資料格式不對');
    const saved = { savedAt: now.toISOString(), json };
    adapter.writeCache(key, saved);
    return { json, missing: false, fetchedAt: saved.savedAt, fromCache: false, error: null };
  } catch (e) {
    error = (e && e.message) || String(e);
    if (adapter.log) adapter.log(`${key} 抓取失敗：${error}`);
  }
  if (entry) {
    adapter.writeCache(key, { ...entry, failedAt: now.toISOString(), failure: error });
    return cached(error);
  }
  return { json: null, missing: false, fetchedAt: null, fromCache: false, error };
}

async function loadConfig(adapter, opts = {}) {
  const cfg = {};
  const sources = {};
  await Promise.all(C.CONFIG_NAMES.map(async (name) => {
    const r = await cachedJson(adapter, `config-${name}`, `${C.RAW_BASE}/config/${name}.json`, {
      ttl: C.CONFIG_TTL_MIN,
      forceRefresh: !!opts.forceRefresh,
      cacheOnly: !!opts.cacheOnly,
      quick: !!opts.quick,
      validate: (j) => (j && typeof j === 'object' && !Array.isArray(j)) || '設定檔格式不對',
    });
    cfg[name] = r.json || DEFAULTS[name];
    sources[name] = r.json ? (r.fromCache ? 'cache' : 'network') : 'builtin';
  }));
  return {
    ...terms({ courses: cfg.courses, semester: cfg.semester, nextCourses: cfg['courses-next'], nextSemester: cfg['semester-next'] }, T.dateKey(adapter.now())),
    location: cfg.location,
    watchlist: cfg.watchlist,
    macro: cfg['macro-events'],
    youbike: cfg.youbike,
    styles: cfg.styles,
    campus: cfg.campus,
    foods: cfg.foods,
    _sources: sources,
  };
}

// Stock quotes barely change outside trading hours, so cache them much longer then.
function stockTtl(now) {
  const p = T.parts(now);
  const weekday = p.weekday >= 1 && p.weekday <= 5;
  return weekday && p.minutes >= 8 * 60 + 55 && p.minutes <= 13 * 60 + 40 ? 2 : 30;
}

async function loadCalendar(adapter, now) {
  try {
    // From midnight: an exam that is over still means its class wasn't held.
    const events = await adapter.calendarEvents(T.startOfDay(now), new Date(now.getTime() + 45 * T.DAY_MS));
    return { events: events || [], error: null };
  } catch (e) {
    return { events: [], error: '讀不到行事曆（請在 App 裡執行一次並允許取用行事曆）' };
  }
}

// iPhone reminders are read only after the user allowed it once inside the app (state.remindersOn).
async function loadReminders(adapter, now, state) {
  if (!state.remindersOn || !adapter.reminders) return [];
  try {
    const day = T.startOfDay(now);
    return await adapter.reminders(new Date(day.getTime() - 30 * T.DAY_MS), new Date(day.getTime() + 2 * T.DAY_MS));
  } catch (e) {
    if (adapter.log) adapter.log(`提醒事項讀不到：${e.message}`);
    return [];
  }
}

// During the winter break the weather follows the phone (state.locationOn), otherwise the campus.
async function loadPlace(adapter, cfg, now, state) {
  if (!state.locationOn || !adapter.location || !dayInfo(T.dateKey(now), cfg.semester || {}).winterBreak) return null;
  const entry = adapter.readCache('place');
  let here = entry && ageMinutes(entry, now) < 180 ? entry.json : null;
  if (!here) {
    try {
      here = await adapter.location();
      adapter.writeCache('place', { savedAt: now.toISOString(), json: here });
    } catch (e) {
      here = entry && ageMinutes(entry, now) < 24 * 60 ? entry.json : null;
    }
  }
  const home = cfg.location || {};
  // Still around campus: keep the usual forecast (and its cache).
  if (!here || !Number.isFinite(here.lat) || (Math.abs(here.lat - home.lat) < 0.05 && Math.abs(here.lng - home.lng) < 0.05)) return null;
  return here;
}

const moveUrl = (url, place) => (place ? url.replace(/latitude=[-\d.]+/, `latitude=${place.lat}`).replace(/longitude=[-\d.]+/, `longitude=${place.lng}`) : url);

async function loadWidgetData(adapter, cfg, opts = {}) {
  const now = adapter.now();
  const state = opts.state || {};
  const place = await loadPlace(adapter, cfg, now, state);
  const at = place ? `-${place.lat}_${place.lng}` : '';
  const cal = (cfg.watchlist && cfg.watchlist.calendar) || {};
  const year = T.dateKey(now).slice(0, 4);
  const none = Promise.resolve({ json: null });
  const pages = (f) => `${C.PAGES_BASE}/data/${f}?v=${Math.floor(now.getTime() / 300000)}`;
  const how = { forceRefresh: !!opts.forceRefresh, cacheOnly: !!opts.cacheOnly, quick: !!opts.quick };
  const [calendar, weather, stocks, notices, courseState, activities, reminders, air, twseEx, tpexEx, holidays, holidaysNow] = await Promise.all([
    loadCalendar(adapter, now),
    cachedJson(adapter, `weather${at}`, moveUrl(cfg.location.weather.forecastUrl, place), {
      ttl: 30,
      ...how,
      validate: (j) => (j && j.hourly && Array.isArray(j.hourly.time)) || (j && j.reason) || '天氣資料格式不對',
    }),
    cachedJson(adapter, 'twse', K.misUrl(cfg.watchlist, now.getTime()), {
      ttl: stockTtl(now),
      ...how,
      validate: (j) => (j && Array.isArray(j.msgArray) && j.msgArray.length > 0) || '證交所沒有回傳資料',
    }),
    cachedJson(adapter, 'notices', pages('notices.json'), { ttl: 10, allow404: true, ...how }),
    cachedJson(adapter, 'course-state', pages('course-state.json'), { ttl: 60, allow404: true, ...how }),
    cachedJson(adapter, 'activities', pages('activities.json'), { ttl: 30, allow404: true, ...how }),
    loadReminders(adapter, now, state),
    cfg.location.air ? cachedJson(adapter, `air${at}`, moveUrl(cfg.location.air.url, place), { ttl: 60, ...how, validate: (j) => !!(j && (j.hourly || j.current)) || '空品資料格式不對' }) : none,
    ...[['twse-ex', cal.twseExUrl], ['tpex-ex', cal.tpexExUrl], ['twse-holidays', cal.holidayUrl], [`twse-holidays-${year}`, cal.holidayYearUrl && cal.holidayYearUrl.replace('{year}', year)]].map(([key, url]) => (url ? cachedJson(adapter, key, url, { ttl: 24 * 60, ...how, forceRefresh: false, quick: false, validate: (j) => Array.isArray(j) || Array.isArray(j && j.data) || '台股日程格式不對' }) : none)),
  ]);
  let stockHistory = null;
  try {
    const prev = adapter.readCache('stock-history');
    stockHistory = stocks.json ? K.updateHistory(prev && prev.json, K.parseMis(stocks.json)) : prev && prev.json;
    if (stocks.json && !stocks.fromCache) adapter.writeCache('stock-history', { savedAt: now.toISOString(), json: stockHistory });
  } catch (e) {
    stockHistory = null;
  }
  return { calendar, weather, stocks, stockHistory, notices, courseState, activities, reminders, air, market: { twseEx: twseEx.json, tpexEx: tpexEx.json, holidays: [holidays.json, holidaysNow.json] }, place, state };
}

// Live YouBike for the in-app dashboard: the full ~6 MB feed, only on demand, cached 2 minutes
// (the cache keeps just the configured stations).
async function loadLiveYoubike(adapter, cfg, opts = {}) {
  const now = adapter.now();
  const entry = adapter.readCache('youbike-live');
  if (entry && ageMinutes(entry, now) < 2 && !opts.forceRefresh) return { ...entry.json, fromCache: true, error: null };
  try {
    const res = await adapter.fetch(cfg.youbike.feedUrl, { timeout: 30 });
    if (res.status && res.status !== 200) throw new Error(`HTTP ${res.status}`);
    const { stations, missing } = F.pickStations(JSON.parse(res.body), cfg.youbike.stations);
    const json = { updatedAt: now.toISOString(), stations, missing };
    adapter.writeCache('youbike-live', { savedAt: now.toISOString(), json });
    return { ...json, fromCache: false, error: null };
  } catch (e) {
    if (entry) return { ...entry.json, fromCache: true, error: e.message };
    return { updatedAt: null, stations: [], missing: [], fromCache: false, error: (e && e.message) || String(e) };
  }
}

module.exports = { cachedJson, loadConfig, loadWidgetData, loadLiveYoubike, loadCalendar, stockTtl };
