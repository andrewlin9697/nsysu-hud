'use strict';
// Dates for the Taiwan stock watchlist: ex-dividend days, market closures, revenue deadlines.
// Sources are in config/watchlist.json → calendar (called from the phone).
// Information only: no buy/sell suggestions, signals or scores anywhere.

const T = require('../lib/time');
const { symbolsOf } = require('./stocks');

function isKey(v) {
  // The round trip also rejects dates that don't exist, such as 2027-02-30.
  return typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && T.dateKey(T.at(v)) === v;
}

// ROC date "1160107" → "2027-01-07" (year 1 = 1912), or null.
function rocDate(v) {
  const m = /^(\d{2,3})(\d{2})(\d{2})$/.exec(String(v == null ? '' : v).trim());
  const key = m && `${Number(m[1]) + 1911}-${m[2]}-${m[3]}`;
  return isKey(key) ? key : null;
}

function objects(v) {
  return Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : [];
}

// Array.sort is stable, so entries on the same day keep the order they were added in.
function byKey(a, b) {
  return a.key < b.key ? -1 : a.key > b.key ? 1 : 0;
}

// ------------------------------------------------------------ ex-dividend / ex-rights

// TWSE writes 息 / 權 / 權息, TPEx writes 除息 / 除權 / 除權息.
function exType(text) {
  const rights = /權/.test(text);
  const dividend = /息/.test(text);
  if (rights) return dividend ? '除權息' : '除權';
  return dividend ? '除息' : null;
}

// Rights issues carry "0" and undecided dividends "": both mean there is no amount to show.
function cashOf(v) {
  const n = parseFloat(String(v).replace(/,/g, ''));
  return isFinite(n) && n > 0 ? n : null;
}

// Pinned and theme stocks; a half-edited watchlist.json must not throw here.
function stocksOf(watchlist) {
  const w = watchlist || {};
  return symbolsOf({
    pinned: objects(w.pinned),
    themes: objects(w.themes).map((t) => ({ name: t.name, stocks: objects(t.stocks) })),
  });
}

// [{ code, name, key, type, cash }] for watchlist stocks, by date (same day: watchlist order).
// Both feeds keep days that are already over for a while; marketEvents drops those.
function parseEx(twseJson, tpexJson, watchlist) {
  const rows = [
    ...objects(twseJson).map((r) => ({ code: r.Code, name: r.Name, date: r.Date, type: r.Exdividend, cash: r.CashDividend })),
    // "ExRrights" is TPEx's own spelling.
    ...objects(tpexJson).map((r) => ({ code: r.SecuritiesCompanyCode, name: r.CompanyName, date: r.ExRrightsExDividendDate, type: r.ExRrightsExDividend, cash: r.CashDividend })),
  ];
  const out = [];
  for (const s of stocksOf(watchlist)) {
    const code = String(s.code);
    for (const r of rows) {
      const key = rocDate(r.date);
      const type = exType(r.type);
      if (!key || !type || String(r.code).trim() !== code) continue;
      const cash = cashOf(r.cash);
      const same = out.find((x) => x.code === code && x.key === key);
      if (!same) out.push({ code, name: s.name || r.name || code, key, type, cash });
      else {
        if (same.type !== type) same.type = '除權息'; // 除息 and 除權 listed as two rows
        if (same.cash == null) same.cash = cash;
      }
    }
  }
  return out.sort(byKey);
}

// ------------------------------------------------------------ market closures

function isWeekend(key) {
  const w = T.weekdayOf(key);
  return w === 0 || w === 6;
}

function nextWeekday(key) {
  let k = T.addDays(key, 1);
  while (isWeekend(k)) k = T.addDays(k, 1);
  return k;
}

// Everyday names for the long official ones; the rest are shown as published.
const SHORT_NAMES = [
  [/無交易/, null], // settlement-only days before 春節: closed, but not a holiday of their own
  [/春節/, '春節'],
  [/開國紀念日/, '元旦'],
  [/掃墓/, '清明節'],
  [/教師節/, '教師節'],
  [/光復/, '光復節'],
];

function holidayName(official) {
  const hit = SHORT_NAMES.find(([re]) => re.test(official));
  return hit ? hit[1] : official.trim();
}

// { key, name } per row, from either TWSE list: the open-data one (objects with ROC dates) or the
// website's per-year one ({ data: [[ISO date, name, description], …] }).
function holidayRows(json) {
  const rows = json && Array.isArray(json.data)
    ? json.data.filter(Array.isArray).map(([date, name]) => ({ key: isKey(date) ? date : null, name }))
    : objects(json).map((r) => ({ key: rocDate(r.Date), name: r.Name }));
  return rows.filter((r) => r.key && typeof r.name === 'string' && r.name.trim());
}

// [{ start, end, name, days }]: weekdays without trading, by date. A weekend inside a stretch
// belongs to it, one at either end doesn't (2/28 Sunday + 3/1 Monday off → just 3/1).
// days counts calendar days from start to end.
// The open-data list holds a single year and moves on to the next before the old one is over (on
// 2026-12-23 it had already lost 2026-12-25). The website's list for the current year can be
// passed along to fill that gap; days found in both count once.
function parseHolidays(...lists) {
  const closed = lists.flatMap(holidayRows)
    // The same lists also name trading days: 開始交易日, 最後交易日.
    .filter((r) => !/交易日/.test(r.name) && !isWeekend(r.key))
    .sort(byKey);
  const out = [];
  for (const r of closed) {
    const last = out[out.length - 1];
    const joins = last && r.key <= nextWeekday(last.end);
    const stretch = joins ? last : { start: r.key, names: [] };
    if (!joins) out.push(stretch);
    stretch.end = r.key;
    const name = holidayName(r.name);
    if (name && !stretch.names.includes(name)) stretch.names.push(name);
  }
  return out.map(({ start, end, names }) => ({ start, end, name: names.join('、') || null, days: T.diffDays(start, end) + 1 }));
}

// ------------------------------------------------------------ events

// Listed companies publish a month's revenue by the 10th of the next month. That is the statutory
// date only: a holiday moves it to the next working day, and for 春節 the regulator sets a later
// one (for January 2027: 2/15, not 2/10). None of the feeds carries that.
// → { key: the next 10th (today included), month: the month (1–12) whose revenue is due }, or
// null when todayKey isn't a date.
// The next revenue deadline: the 10th, moved to the next trading day when the market is closed that
// day. `special` holds dates the regulator moved, by month: { '2027-02': '2027-02-15' }.
function revenueDue(todayKey, closures = [], special = {}) {
  if (!isKey(todayKey)) return null;
  const closed = (key) => [0, 6].includes(T.weekdayOf(key)) || objects(closures).some((h) => isKey(h.start) && isKey(h.end) && h.start <= key && key <= h.end);
  let [y, m] = todayKey.split('-').map(Number);
  for (let i = 0; i < 3; i++) {
    const ym = `${y}-${T.pad2(m)}`;
    let key = isKey(special && special[ym]) ? special[ym] : `${ym}-10`;
    for (let n = 0; n < 20 && closed(key); n++) key = T.addDays(key, 1);
    if (key >= todayKey) return { key, month: m > 1 ? m - 1 : 12 };
    m += 1;
    if (m > 12) { m = 1; y += 1; }
  }
  return null;
}

// 24.5 → "24.5", 3.321435 → "3.321"
function amountText(n) {
  return String(Math.round(n * 1000) / 1000);
}

// { ex: parseEx(…), holidays: parseHolidays(…) } → [{ key, title, short, note, kind }] from today
// to `days` days ahead, by date. note is null when there is nothing to add. While the market is
// closed, that closure's key is today.
function marketEvents(data, now, days = 14) {
  const today = T.dateKey(now);
  const last = Math.min(days, 366); // keeps the revenue loop finite whatever is passed in
  const soon = (key) => {
    const n = T.diffDays(today, key);
    return n >= 0 && n <= last;
  };
  const out = [];
  for (const h of objects(data && data.holidays)) {
    if (!isKey(h.start) || !isKey(h.end) || h.end < today) continue;
    const key = h.start < today ? today : h.start;
    if (!soon(key)) continue;
    out.push({
      key,
      title: h.name ? `台股休市（${h.name}）` : '台股休市',
      short: `${h.name || '台股'}休市`,
      note: h.start === h.end ? T.mdw(h.start) : `${T.md(h.start)}–${T.md(h.end)}`,
      kind: 'holiday',
      endKey: h.end,
    });
  }
  for (const e of objects(data && data.ex)) {
    if (!isKey(e.key) || !soon(e.key)) continue;
    out.push({
      key: e.key,
      title: `${e.name} ${e.type}`,
      short: `${e.name}${e.type}`,
      note: e.cash ? `每股 ${amountText(e.cash)} 元` : null,
      kind: 'ex',
    });
  }
  const due = (key) => revenueDue(key, data && data.holidays, data && data.revenueSpecial);
  for (let r = due(today); r && soon(r.key); r = due(T.addDays(r.key, 1))) {
    out.push({
      key: r.key,
      title: `${r.month} 月營收公布期限`,
      short: `${r.month} 月營收`,
      note: `觀察清單的公司 ${T.md(r.key)} 前公布`,
      kind: 'revenue',
    });
  }
  return out.sort(byKey);
}

module.exports = { rocDate, parseEx, parseHolidays, revenueDue, marketEvents };
