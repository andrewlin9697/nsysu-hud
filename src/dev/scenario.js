'use strict';
// Realistic fake data for a given moment, built from fixtures/ (real samples) plus generated
// weather / quotes where no fixture exists. Used by `npm run preview` and the tests.

const fs = require('fs');
const path = require('path');
const T = require('../lib/time');
const R = require('../actions/rpage');
const N = require('../actions/notices');
const { makeForecast } = require('./weather-gen');
const { createFakeAdapter } = require('./fake-adapter');
const C = require('../widget/constants');

const ROOT = path.join(__dirname, '..', '..');
const readJson = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
const readText = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');

function loadConfigs() {
  return {
    courses: readJson('config/courses.json'),
    semester: readJson('config/semester.json'),
    location: readJson('config/location.json'),
    watchlist: readJson('config/watchlist.json'),
    macro: readJson('config/macro-events.json'),
    youbike: readJson('config/youbike.json'),
    notices: readJson('config/notices.json'),
    styles: readJson('config/styles.json'),
    campus: readJson('config/campus.json'),
    foods: readJson('config/foods.json'),
    'courses-next': readJson('config/courses-next.json'),
    'semester-next': readJson('config/semester-next.json'),
  };
}

// fixtures/calendar-events.json → raw events with Date times (like Scriptable's CalendarEvent)
function calendarEvents() {
  return readJson('fixtures/calendar-events.json').events.map((e) => ({
    title: e.title,
    start: T.parseTime(e.start),
    end: T.parseTime(e.end),
    allDay: e.allDay,
    location: e.location || null,
    notes: e.notes || null,
    calendar: '個人',
  }));
}

// Real TWSE MIS sample; missing watchlist codes get deterministic synthetic quotes so theme rows have data.
function twseResponse(now, watchlist, opts = {}) {
  const fixture = readJson('fixtures/twse-mis.json');
  const rows = fixture.msgArray.map((r) => ({ ...r }));
  const have = new Set(rows.map((r) => r.c));
  const all = [...(watchlist.pinned || []), ...(watchlist.themes || []).flatMap((t) => t.stocks)];
  for (const s of all) {
    if (have.has(s.code)) continue;
    have.add(s.code);
    const n = Number(s.code);
    const y = 20 + (n % 400);
    const pct = (((n * 37) % 90) - 45) / 10; // -4.5% … +4.4%
    rows.push({ c: s.code, n: s.name, z: (y * (1 + pct / 100)).toFixed(2), y: y.toFixed(2), o: y.toFixed(2), h: (y * 1.03).toFixed(2), l: (y * 0.97).toFixed(2), v: String(500 + (n % 9000)), d: '20261021', t: '13:30:00', ex: s.market, b: '-', a: '-' });
  }
  const p = T.parts(now);
  const trading = p.weekday >= 1 && p.weekday <= 5 && p.minutes >= 9 * 60 && !opts.keepDate;
  if (trading) {
    const d = p.dateKey.replace(/-/g, '');
    const t = p.minutes > 13 * 60 + 30 ? '13:30:00' : `${T.hm(now)}:00`;
    for (const r of rows) { r.d = d; r.t = t; }
  }
  if (opts.noTradeCode) {
    const r = rows.find((x) => x.c === opts.noTradeCode);
    if (r) r.z = '-';
  }
  return { msgArray: rows, rtcode: '0000', rtmessage: 'OK' };
}

const HTML_FIXTURES = {
  'ee-all': 'fixtures/rpage-403-ee.html',
  'oaa-course': 'fixtures/rpage-403-oaa.html',
  'main-activity': 'fixtures/rpage-422-main.html',
};

function parsedSources(noticesCfg) {
  return Object.entries(HTML_FIXTURES).map(([id, file]) => {
    const source = noticesCfg.sources.find((s) => s.id === id);
    return { source, items: R.parseList(readText(file), source.layout, source.url) };
  });
}

// notices.json as GitHub Actions would publish it: a baseline a day ago, then a few new posts.
function noticesFeed(now, noticesCfg) {
  const full = parsedSources(noticesCfg);
  const partial = full.map((r) => ({ ...r, items: r.source.layout === 'rpage-422' ? r.items.slice(1) : r.source.id === 'ee-all' ? r.items.slice(2) : r.items }));
  const base = N.mergeNotices(null, partial, new Date(now.getTime() - 26 * 3600 * 1000)).state;
  const next = N.mergeNotices(base, full, new Date(now.getTime() - 3 * 3600 * 1000)).state;
  // A later quiet round: nothing new, but checkedAt is recent like on the real site.
  return N.mergeNotices(next, full, new Date(now.getTime() - 12 * 60000)).state;
}

// youbike.json as published by Actions; ageMin makes the data look old.
function youbikeFeed(now, youbikeCfg, ageMin = 3) {
  const sample = readJson('fixtures/youbike-station-sample.json')[0];
  const updated = new Date(now.getTime() - ageMin * 60000);
  const iso = `${T.dateKey(updated)}T${T.hm(updated)}:00+08:00`;
  return {
    version: 1,
    updatedAt: updated.toISOString(),
    source: youbikeCfg.feedUrl,
    stations: youbikeCfg.stations.map((s) => {
      const n = Number(s.no.slice(-3));
      const bikes = s.no === sample.station_no ? sample.available_spaces : n % 13;
      const total = s.no === sample.station_no ? sample.parking_spaces : 20;
      return { no: s.no, name: s.name, bikes, docks: total - bikes, total, status: 1, updated: iso, favorite: !!s.favorite };
    }),
    errors: [],
  };
}

// activities.json as the Actions job publishes it, from the real EEARS fixtures.
function activitiesFeed(now, cfg) {
  const { planActivities } = require('../actions/activities');
  const actCfg = readJson('config/activities.json');
  const r = planActivities(null, readJson('fixtures/eears-event-types.json'), readJson('fixtures/eears-events.json'),
    { now: new Date(now.getTime() - 20 * 60000), cfg: actCfg, courses: cfg.courses, semester: cfg.semester });
  return r.state;
}

// The real air-quality sample, moved to the preview's day.
function airFeed(today) {
  const j = readJson('fixtures/open-meteo-air.json');
  const shift = T.diffDays(j.hourly.time[0].slice(0, 10), today);
  const move = (t) => `${T.addDays(t.slice(0, 10), shift)}${t.slice(10)}`;
  return { ...j, current: null, hourly: { ...j.hourly, time: j.hourly.time.map(move) } };
}

const DEFAULT_RAIN = (key) => ({ [key]: { from: 15, to: 17, pop: 70, mm: 1.2 } });

/**
 * Builds a fake adapter whose network looks like the real services at `now`.
 * opts: { weather: false | { rain, uvPeak }, stocks: false, youbikeAge, notices: false, calendar: 'deny' }
 */
function scenarioAdapter(now, opts = {}) {
  const cfg = loadConfigs();
  const today = T.dateKey(now);
  const routes = [];
  // Before the forecast route: its host name is part of this one.
  if (opts.air !== false) routes.push({ match: 'air-quality-api.open-meteo.com', json: airFeed(today) });
  routes.push({ match: 'TWT48U_ALL', json: readJson('fixtures/twse-exdividend.json') }, { match: 'tpex_exright_prepost', json: readJson('fixtures/tpex-exdividend.json') });
  routes.push({ match: 'openapi.twse.com.tw/v1/holidaySchedule', json: readJson('fixtures/twse-holidays.json') }, { match: 'www.twse.com.tw/rwd/zh/holidaySchedule', json: readJson('fixtures/twse-holidays-2026.json') });
  if (opts.weather !== false) {
    const w = opts.weather || {};
    routes.push({ match: 'api.open-meteo.com', json: makeForecast(today, { rain: w.rain || DEFAULT_RAIN(today), uvPeak: w.uvPeak, currentHour: T.parts(now).hh }) });
  }
  if (opts.stocks !== false) routes.push({ match: 'mis.twse.com.tw', json: twseResponse(now, cfg.watchlist, opts.stockOpts || {}) });
  if (opts.notices !== false) routes.push({ match: `${C.PAGES_BASE}/data/notices.json`, json: noticesFeed(now, cfg.notices) });
  else routes.push({ match: `${C.PAGES_BASE}/data/notices.json`, status: 404, body: 'Not Found' });
  routes.push({ match: `${C.PAGES_BASE}/data/youbike.json`, json: youbikeFeed(now, cfg.youbike, opts.youbikeAge == null ? 3 : opts.youbikeAge) });
  routes.push({ match: `${C.PAGES_BASE}/data/course-state.json`, status: 404, body: 'Not Found' });
  if (opts.activities !== false) routes.push({ match: `${C.PAGES_BASE}/data/activities.json`, json: activitiesFeed(now, cfg) });
  else routes.push({ match: `${C.PAGES_BASE}/data/activities.json`, status: 404, body: 'Not Found' });
  for (const name of C.CONFIG_NAMES) {
    routes.push({ match: `${C.RAW_BASE}/config/${name}.json`, json: cfg[name === 'macro-events' ? 'macro' : name] });
  }
  return createFakeAdapter({ now, routes, calendar: opts.calendar || calendarEvents(), cache: opts.cache });
}

// Made-up calendar entries and reminders for the picture previews (never used as parser fixtures).
const DEMO_EVENTS = [
  ['計算機程式 期末考', '2026-12-24T09:10', '2026-12-24T12:00'], ['微積分 期末考閱卷', '2026-12-29T14:00', '2026-12-29T15:00'],
  ['跟同學吃飯', '2026-12-28T14:00', '2026-12-28T16:00'], ['看牙醫', '2026-10-21T17:30', '2026-10-21T18:10', '左營'], ['社團', '2026-10-26T19:00', '2026-10-26T21:00', '活動中心'],
];
const DEMO_REMINDERS = [['r1', '交 C++ 作業 5', '2026-12-23T23:59', true], ['r2', '還圖書館的書', '2026-10-23T00:00', false], ['r3', '繳宿舍費', '2026-10-26T00:00', false], ['r4', '訂回家的車票', '2026-12-29T00:00', false]];

// The way home for the holidays, and one next to an exam.
const DEMO_RIDES = [['高鐵 0653 左營 14:55　7車12A', '2026-12-28T14:55', '2026-12-28T16:30'], ['高鐵 1322 左營→台中 18:10 3車5E', '2027-01-08T18:10', '2027-01-08T19:05']];

function demoAdapter(now, opts = {}) {
  const extra = [...DEMO_EVENTS, ...(opts.rides ? DEMO_RIDES : [])].map(([title, start, end, location]) => ({ title, start: T.parseTime(start), end: T.parseTime(end), allDay: false, location: location || null, notes: null, calendar: '個人' }));
  const a = scenarioAdapter(now, { ...opts, calendar: [...calendarEvents(), ...extra] });
  a.reminders = async (from, to) => DEMO_REMINDERS.map(([id, title, due, hasTime]) => ({ id, title, due: T.parseTime(due), hasTime, list: '提醒事項' })).filter((r) => r.due >= from && r.due < to);
  return a;
}

module.exports = { ROOT, demoAdapter, loadConfigs, calendarEvents, twseResponse, noticesFeed, youbikeFeed, activitiesFeed, scenarioAdapter, readJson, readText };
