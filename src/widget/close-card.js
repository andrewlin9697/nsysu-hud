'use strict';
// 收盤小卡: one notification after the market closes, with the index, 台積電 and the five themes.
// Numbers only: no advice, no judgement. Pure.

const T = require('../lib/time');
const K = require('./stocks');

const FROM = 13 * 60 + 33; // the index has its last value a few minutes after 13:30
const UNTIL = 16 * 60; // later than this it would be old news

const signed = (p) => (p == null ? '—' : K.formatPct(p));

function closeCard(ctx) {
  const s = ctx.stocks;
  const m = T.parts(ctx.now).minutes;
  if (!s || !s.ok || !s.status.todayTraded || s.status.open || m < FROM || m > UNTIL) return null;
  const main = [s.index, ...s.pinned].filter(Boolean);
  // Quotes fetched while the closing auction was still running are not the close.
  if (!main.length || main.some((q) => q.price == null || String(q.time || '') < '13:30')) return null;
  const line = (q) => `${q === s.index ? '加權' : q.name}　${K.formatPrice(q === s.index ? Math.round(q.price) : q.price)}　${signed(q.changePct)}`;
  const themes = s.themes.filter((t) => t.avg != null).map((t) => `${t.name.replace('高壓', '')} ${signed(t.avg)}`);
  const pairs = [];
  for (let i = 0; i < themes.length; i += 2) pairs.push(themes.slice(i, i + 2).join('　'));
  return { id: 'nsysu-hud-close', key: ctx.today, title: `收盤　${T.mdw(ctx.today)}`, body: [...main.map(line), ...pairs].join('\n'), tab: 'stocks' };
}

module.exports = { closeCard, FROM, UNTIL };
