'use strict';
// What the 台股 page shows, worked out from the context. Information only: prices, changes and dates,
// never advice, signals or scores. Pure; drawing is in stocks.js.

const T = require('../../lib/time');
const K = require('../stocks');

const OPEN = 9 * 60;
const CLOSE = 13 * 60 + 30;
const LINE_DAYS = 14;
const LINE_MIN = 3; // fewer closes than this don't make a line

const isKey = (k) => /^\d{4}-\d{2}-\d{2}$/.test(k);
const direction = (pct) => ({ up: 'up', down: 'down' }[K.trendColor(pct)] || 'flat');

// Closes of the last trading days from the phone's own history, oldest first, ending with the price
// on the tile; [] when that is too little for a line. history: see updateHistory() in stocks.js.
function sparkPoints(history, quote, days = LINE_DAYS) {
  if (!quote || !Number.isFinite(quote.price)) return [];
  const last = quote.dateKey || '9999';
  const by = {};
  for (const [key, day] of Object.entries(history || {})) {
    const q = day && day[quote.code];
    if (isKey(key) && key <= last && q && Number.isFinite(q.close) && q.close > 0) by[key] = q.close;
  }
  if (quote.dateKey) by[quote.dateKey] = quote.price;
  const keys = Object.keys(by).sort().slice(-days);
  return keys.length < LINE_MIN ? [] : keys.map((k) => by[k]);
}

// Where the price stands between the day's low and high (0–1), or null.
function dayRange(q) {
  if (!q || ![q.low, q.high, q.price].every((n) => Number.isFinite(n) && n > 0) || q.high < q.low) return null;
  return { low: q.low, high: q.high, at: q.high === q.low ? 0.5 : Math.min(1, Math.max(0, (q.price - q.low) / (q.high - q.low))) };
}

// The n biggest gains and losses of the watchlist; the index and unchanged stocks don't count.
function movers(quotes, indexCode, n = 3) {
  const rows = Object.values(quotes || {})
    .filter((q) => q && q.code !== indexCode && direction(q.changePct) !== 'flat')
    .map((q) => ({ code: q.code, name: q.name, pct: q.changePct, limit: q.limit || null }));
  const side = (dir, sign) => rows.filter((r) => direction(r.pct) === dir).sort((a, b) => sign * (b.pct - a.pct)).slice(0, n);
  return { up: side('up', 1), down: side('down', -1) };
}

// One tile per theme: average change, how deep to colour it (3 % and more = deepest), and the stock
// that went furthest in the theme's direction.
function themeTiles(themes) {
  return (themes || []).slice(0, 5).map((t) => {
    const lead = t.avg != null && t.avg < 0 && t.bottom ? t.bottom : t.top;
    return {
      name: String(t.name || '').replace('高壓', ''), pct: t.avg, dir: direction(t.avg),
      depth: t.avg == null ? 0 : Math.min(1, Math.abs(t.avg) / 3),
      lead: lead ? { name: lead.name, limit: K.limitText(lead.limit) } : null,
    };
  });
}

// Before 09:00 the exchange already answers with today's date but without a single trade. Yesterday's
// closes from the history say more than a page of 0.00 %. → { key, quotes }, or null when not needed.
function lastCloses(stocks, today, minutes) {
  if (minutes >= OPEN || stocks.status.dateKey !== today) return null;
  const key = Object.keys(stocks.history || {}).filter((k) => isKey(k) && k < today && Object.keys(stocks.history[k] || {}).length).sort().pop();
  if (!key) return null;
  const quotes = {};
  for (const q of Object.values(stocks.quotes)) {
    const h = stocks.history[key][q.code];
    if (!h || !Number.isFinite(h.close)) continue;
    const change = h.prev ? h.close - h.prev : null;
    quotes[q.code] = { ...q, price: h.close, prev: h.prev, change, changePct: change == null ? null : (change / h.prev) * 100, limit: null, high: null, low: null, dateKey: key };
  }
  return Object.keys(quotes).length ? { key, quotes } : null;
}

// "盤中 10:35", "今日收盤", "收盤 12/22（二）" — and what is odd about the numbers, if anything.
function statusText(ctx, before) {
  const { status, fetchedAt, stale, error } = ctx.stocks;
  const key = status.dateKey;
  if (!key) return '';
  if (before) return `收盤 ${T.mdw(before.key)}・09:00 開盤`;
  const min = ctx.p.minutes;
  if (key === ctx.today && min < OPEN) return '還沒開盤';
  // Fetched during trading and never again: that isn't a closing price.
  const got = fetchedAt ? T.parts(fetchedAt) : null;
  if (got && got.dateKey === key && got.minutes < CLOSE && (stale || !status.open)) return `${key === ctx.today ? '' : `${T.md(key)} `}${T.hm(fetchedAt)} 的報價，${error ? '抓不到新的' : '還沒更新'}`;
  if (key === ctx.today) return status.label;
  if (holidayOn(ctx, ctx.today)) return `今天休市・${status.label}`;
  const weekday = T.weekdayOf(ctx.today);
  return error && weekday > 0 && weekday < 6 && min >= OPEN ? `${status.label}・抓不到今天的` : status.label;
}

const eventsOf = (ctx) => (ctx.market && ctx.market.events) || [];
const holidayOn = (ctx, key) => eventsOf(ctx).find((e) => e.kind === 'holiday' && e.key <= key && key <= (e.endKey || e.key));

const dayText = (key, today) => ['今天', '明天', '後天'][T.diffDays(today, key)] || T.md(key);

// The next two dates: ex-dividend days, closures and revenue deadlines, then US macro events.
function marketDates(ctx, n = 2) {
  const list = eventsOf(ctx).slice(0, n).map((e) => ({ key: e.key, title: e.title, short: e.short || e.title, note: e.note || null, kind: e.kind }));
  const m = ctx.macro && ctx.macro.next;
  if (m && list.length < n) list.push({ key: T.dateKey(m.time), title: m.title, short: m.title, note: T.hm(m.time), kind: 'macro' });
  return list.sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0))
    .map((e) => ({ ...e, day: dayText(e.key, ctx.today), days: Math.max(0, T.diffDays(ctx.today, e.key)) }));
}

/** → { ok, waiting, status, day: '今天' or '12/22 ', tiles, themes, movers, dates } */
function stocksModel(ctx) {
  const s = ctx.stocks;
  const list = ctx.cfg.watchlist || {};
  const index = (list.index && list.index.code) || null;
  const before = s.ok ? lastCloses(s, ctx.today, ctx.p.minutes) : null;
  const quotes = before ? before.quotes : s.quotes;
  const key = before ? before.key : s.status.dateKey;
  // Today's date but no trade yet, and no history to fall back on: there are no changes to show.
  const waiting = s.ok && !before && key === ctx.today && ctx.p.minutes < OPEN;
  const tiles = [(list.pinned || [])[0], list.index].filter((x) => x && x.code).map((x) => {
    const q = quotes[x.code] || null;
    return { code: x.code, name: x.name, index: x.code === index, quote: q, dir: direction(q && q.changePct), points: q ? sparkPoints(s.history, q) : [], range: dayRange(q) };
  });
  return {
    ok: s.ok,
    waiting,
    status: s.ok ? statusText(ctx, before) : '',
    day: !key || key === ctx.today ? '今天' : `${T.md(key)} `,
    tiles,
    themes: themeTiles(before ? (list.themes || []).map((t) => K.themeSummary(t, quotes)) : s.themes),
    movers: movers(quotes, index),
    dates: marketDates(ctx),
  };
}

module.exports = { sparkPoints, dayRange, movers, themeTiles, lastCloses, statusText, marketDates, stocksModel, LINE_MIN };
