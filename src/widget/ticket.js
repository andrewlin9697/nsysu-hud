'use strict';
// 高鐵車票: one calendar line, "高鐵 0653 左營 14:55　7車12A", becomes a ticket on the widget. Pure.

const T = require('../lib/time');
const C = require('./countdown');

const STATIONS = ['南港', '台北', '板橋', '桃園', '新竹', '苗栗', '台中', '彰化', '雲林', '嘉義', '台南', '左營'];
const STATION_RE = new RegExp(STATIONS.join('|'), 'g');
const NOT_A_RIDE_RE = /開賣|搶票|訂票|買票|購票|取票|付款|退票|改票|開搶|預購/;
const SHOW_BEFORE_MS = 24 * 3600000;
const AFTER_MS = 10 * 60000; // stays this long after departure (the doors, the wrong platform…)

function parseRide(text) {
  const s = String(text || '').replace(/臺/g, '台').replace(/[：]/g, ':').replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0)).replace(/　/g, ' ');
  const times = [...s.matchAll(/(?<!\d)([01]?\d|2[0-3]):([0-5]\d)(?!\d)/g)].map((m) => `${T.pad2(Number(m[1]))}:${m[2]}`);
  const seat = /(?:第)?\s*(\d{1,2})\s*(?:號)?\s*車(?:廂)?\s*[-－,，、]?\s*(\d{1,2})\s*(?:排|[-－])?\s*([A-Ea-e])(?![a-z])/.exec(s) || /車廂\s*[:]?\s*(\d{1,2})\s*[,，、\/]?\s*(?:座位|位子)?\s*[:]?\s*(\d{1,2})\s*(?:排|[-－])?\s*([A-Ea-e])(?![a-z])/.exec(s);
  const rest = s.replace(seat ? seat[0] : '\u0000', ' ').replace(/\d{1,2}:\d{2}/g, ' ').replace(/\d{1,4}[\/.]\d{1,2}(?:[\/.]\d{1,2})?/g, ' ');
  const train = /(?<![\dA-Za-z])(\d{3,4})(?!\d)\s*(?:車?次)?/.exec(rest);
  const stops = [...new Set(rest.match(STATION_RE) || [])];
  return { train: train ? train[1] : null, from: stops[0] || null, to: stops[1] || null, times, car: seat ? String(Number(seat[1])) : null, seat: seat ? `${Number(seat[2])}${seat[3].toUpperCase()}` : null };
}

// One calendar event (normalized) → ride, or null when it isn't one.
function rideOf(e) {
  const title = String(e.title || '').replace(/臺/g, '台');
  if (!/高鐵|\bTHSR\b/i.test(title) || NOT_A_RIDE_RE.test(title)) return null;
  const a = parseRide(title);
  const b = parseRide([e.location, e.notes].filter(Boolean).join(' '));
  const times = a.times.length ? a.times : e.allDay ? b.times : [];
  const x = { train: a.train || b.train, from: a.from || b.from, to: a.from ? a.to : b.to, car: a.car || b.car, seat: a.seat || b.seat };
  if (!x.train && !(x.from && (times.length || !e.allDay))) return null;
  const departAt = times[0] ? T.at(e.startKey, times[0]) : e.allDay ? null : e.start;
  if (!departAt) return null;
  let arriveAt = times[1] ? T.at(e.startKey, times[1]) : !e.allDay && !times[0] && e.end > e.start ? e.end : null;
  if (arriveAt && (arriveAt <= departAt || arriveAt - departAt > 3 * 3600000)) arriveAt = null;
  return { id: `cal:${e.title}|${e.startKey}`, ...x, key: e.startKey, departAt, arriveAt, time: T.hm(departAt) };
}

/** The next ride, with `active` while the widget should be the ticket; null without one. */
function ticketInfo(events, now, exams = []) {
  const rides = (Array.isArray(events) ? events : []).map((e) => e && C.normalizeEvent(e)).filter(Boolean).map(rideOf)
    .filter((r) => r && r.departAt.getTime() + AFTER_MS > now.getTime()).sort((a, b) => a.departAt - b.departAt);
  const r = rides[0];
  if (!r) return null;
  // An exam before the train matters more until it is over.
  const examFirst = exams.some((e) => e.kind === 'exam' && !e.uncertain && e.end > now && e.start < r.departAt);
  return { ...r, gone: r.departAt <= now, active: !examFirst && r.departAt - now <= SHOW_BEFORE_MS };
}

module.exports = { parseRide, rideOf, ticketInfo };
