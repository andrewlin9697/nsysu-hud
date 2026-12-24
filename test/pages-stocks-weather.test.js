'use strict';
// The 台股 and 天氣 pages: what they show, and that it can be read and fits in every skin, also when
// data is missing, old or odd.
const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../src/lib/time');
const S = require('../src/dev/scenario');
const { makeForecast } = require('../src/dev/weather-gen');
const { createScriptableEnv, widgetTexts, tapTargets, drawStats } = require('../src/dev/fake-scriptable');
const { loadConfig, loadWidgetData } = require('../src/widget/data');
const { buildContext } = require('../src/widget/context');
const { cleanState } = require('../src/widget/state');
const { makeEnv, STYLES } = require('../src/widget/large');
const { parseForecast } = require('../src/widget/weather');
const pages = require('../src/widget/pages');
const { estimate } = require('../src/widget/draw');
const C = require('../src/widget/pages/look');
const { curve } = require('../src/widget/pages/charts');
const K = require('../src/widget/pages/stocks-model');
const M = require('../src/widget/pages/weather-model');
const { MOMENTS } = require('../scripts/preview-html');

// ---------------------------------------------------------------- data

// `days` closes for every stock, up to the day before `last`.
function historyOf(rows, last, days) {
  const h = {};
  let key = last;
  for (let n = days; n > 0; n--) {
    do key = T.addDays(key, -1); while ([0, 6].includes(T.weekdayOf(key)));
    h[key] = Object.fromEntries(rows.map((r) => [r.c, { close: Number(r.y) * (1 + ((n * 7) % 5) / 100), prev: Number(r.y) }]));
  }
  return h;
}

// o: { history: days, scenario, data(data, now), patch(ctx) }
async function ctxAt(when, o = {}) {
  const now = T.parseTime(when);
  const a = S.demoAdapter(now, o.scenario);
  const cfg = await loadConfig(a);
  if (o.history) {
    const rows = S.twseResponse(now, cfg.watchlist).msgArray;
    a.cache['stock-history'] = { savedAt: now.toISOString(), json: historyOf(rows, rows[0].d.replace(/(\d{4})(\d\d)(\d\d)/, '$1-$2-$3'), o.history) };
  }
  const data = await loadWidgetData(a, cfg, { state: { ...cleanState({}, now), remindersOn: true } });
  if (o.data) o.data(data, now);
  const ctx = buildContext(now, cfg, data);
  if (o.patch) o.patch(ctx);
  return ctx;
}
const rain = (day, from, to, pop = 70, mm = 1.2) => ({ weather: { rain: { [day]: { from, to, pop, mm } } } });
const DRY = { weather: { rain: { '2000-01-01': {} } } };
const aged = (k, min) => (d, now) => { d[k].fetchedAt = new Date(now.getTime() - min * 60000).toISOString(); d[k].error = '離線'; };

const VARIANTS = {
  full: { history: 13 },
  'no history': { data: (d) => { d.stockHistory = {}; } },
  'no weather': { scenario: { weather: false } },
  'no stocks': { scenario: { stocks: false } },
  'no air': { scenario: { air: false } },
  'nothing at all': { scenario: { weather: false, stocks: false, air: false }, data: (d) => { d.market = {}; } },
};

const SKINS = {
  bento: (ui, env) => STYLES.bento.skin(ui, env),
  aurora: (ui, env) => STYLES.aurora.skin(ui, env),
  vivid: ({ c }) => ({ bg: c('#FF3D1F'), card: c('#FF3D1F'), text: c('#FFF6E9'), sec: c('#FFF6E9', 0.8), ter: c('#FFF6E9', 0.55), accent: c('#FFE45C'), bar: {} }),
  dark: ({ c }) => ({ bg: c('#020608'), card: c('#0A1116'), text: c('#E6F7FF'), sec: c('#9FC2D4', 0.8), ter: c('#9FC2D4', 0.5), accent: c('#2EF2C0'), bar: {} }),
  cream: ({ c }) => ({ bg: c('#F3EBDD'), card: c('#FFFDF8'), text: c('#1A1714'), sec: c('#1A1714', 0.65), ter: c('#1A1714', 0.42), accent: c('#C8371B'), bar: { bg: ['#000000', 0.08], fg: '#1A1714', onBg: '#1A1714', onFg: '#FFFFFF' } }),
};

function draw(ctx, tab, skin = SKINS.bento, legacy = false) {
  const sc = createScriptableEnv({ runsInWidget: true, legacy }).globals;
  const { ui, env } = makeEnv(sc, ctx, { state: { ...cleanState({}, ctx.now), tab }, style: { name: 'bento', day: 0 }, link: (t) => `scriptable:///run/x?tab=${t}` });
  return pages.render(ui, env, skin(ui, env));
}

// ---------------------------------------------------------------- reading the widget tree

const vertical = (n) => (n._props.layout || (n._kind === 'widget' ? 'v' : 'h')) === 'v';
const count = (n, kind) => (n._kind === kind ? 1 : 0) + (n._children || []).reduce((a, c) => a + count(c, kind), 0);

// The least room a node takes: text may shrink sideways but needs 1.2 × its size in height, flexible
// spacers shrink to nothing. A box with a fixed size must hold what is in it.
function least(n, k, where) {
  if (n._kind === 'spacer') return 0;
  if (n._kind === 'image') return n.imageSize[k];
  if (n._kind === 'text' || n._kind === 'date') return k === 'height' ? n.font.size * 1.2 * (n.lineLimit > 1 ? Math.min(n.lineLimit, Math.ceil(estimate(n.text, n.font.size) / 280)) : 1) : 0;
  const along = vertical(n) === (k === 'height');
  const pad = n._props.padding || [0, 0, 0, 0];
  const kids = n._children.map((c) => (c._kind === 'spacer' ? (along ? c.length || 0 : 0) : least(c, k, where)));
  const inner = (along ? kids.reduce((a, b) => a + b, 0) + (n.spacing || 0) * Math.max(0, kids.length - 1) : Math.max(0, ...kids)) + (k === 'height' ? pad[0] + pad[2] : pad[1] + pad[3]);
  const own = n._kind === 'stack' && n.size && n.size[k] > 0 ? n.size[k] : 0;
  if (own) assert.ok(inner <= own + 0.7, `${where}: ${k} ${inner.toFixed(1)} in a box of ${own}: ${widgetTexts(n).join('|')}`);
  return own || inner;
}

// Every text with its colour on what is behind it: [{ text, rgb, back, ratio }], the weakest place counts.
function readings(n, behind = [[0, 0, 0]], out = []) {
  let back = behind;
  if (n.backgroundGradient) back = n.backgroundGradient.colors.flatMap((c) => behind.map((b) => C.over(C.rgba(c), b)));
  else if (n.backgroundColor) back = behind.map((b) => C.over(C.rgba(n.backgroundColor), b));
  for (const c of n._children) {
    if (c._kind === 'text' || c._kind === 'date') {
      const at = back.map((b) => ({ text: c.text || 'timer', size: c.font.size, rgb: C.over(C.rgba(c.textColor), b), back: b })).map((x) => ({ ...x, ratio: C.contrast(x.rgb, x.back) }));
      out.push(at.sort((a, b) => a.ratio - b.ratio)[0]);
    } else if (c._kind === 'stack') readings(c, back, out);
  }
  return out;
}

// What a page draws itself: everything between the title row and the buttons.
const cards = (w) => {
  const page = w.backgroundGradient ? w.backgroundGradient.colors.map(C.rgba) : [C.rgba(w.backgroundColor)];
  return w._children.slice(1, -1).filter((c) => c._kind === 'stack').flatMap((c) => readings(c, page));
};

// ---------------------------------------------------------------- drawing

test('both pages: complete, readable and within the widget at every moment, in every skin, with data missing', async () => {
  for (const [name, o] of Object.entries(VARIANTS)) for (const [at] of MOMENTS) {
    const ctx = await ctxAt(at, o);
    for (const tab of ['stocks', 'weather']) for (const [skin, make] of Object.entries(SKINS)) for (const legacy of [false, true]) {
      const where = `${at} ${tab} ${skin} ${name}${legacy ? ' legacy' : ''}`;
      const before = { ...drawStats };
      const w = draw(ctx, tab, make, legacy);
      assert.ok(drawStats.contexts - before.contexts <= 6 && drawStats.ops - before.ops < 200, `${where}: ${drawStats.contexts - before.contexts} canvases, ${drawStats.ops - before.ops} operations`);
      const texts = widgetTexts(w);
      assert.ok(!/undefined|NaN|\bnull\b|\[object|Invalid|Infinity/.test(texts.join('|')), `${where}: ${texts.join('|')}`);
      assert.ok(!/買|賣|建議|訊號|評分|看好|看壞|口罩|就醫/.test(texts.join('|')), `${where}: advice in ${texts.join('|')}`);
      assert.ok(tapTargets(w).every((t) => t.visible && (t.id || t.url)), where);
      assert.ok(tapTargets(w).some((t) => t.url && t.url.endsWith(`tab=${tab}`) && t.id !== `tab:${tab}`), `${where}: cards open the app`);
      assert.ok(least(w, 'height', where) <= 345, `${where}: ${least(w, 'height', where)} pt high`);
      assert.ok(least(w, 'width', where) <= 329, `${where}: ${least(w, 'width', where)} pt wide`);
      for (const r of cards(w)) assert.ok(r.ratio >= (r.size >= 11 ? 4.4 : 2.9), `${where}: contrast ${r.ratio.toFixed(2)} for ${r.text}`);
    }
  }
});

test('up is red and down is green in every skin, and ▲▼ say it too', async () => {
  const ctx = await ctxAt('2026-10-23T10:35', { history: 13 });
  for (const [skin, make] of Object.entries(SKINS)) {
    const marked = cards(draw(ctx, 'stocks', make)).filter((r) => /^[▲▼]/.test(r.text));
    assert.ok(marked.length >= 15, skin);
    for (const r of marked) {
      // Theme tiles carry the colour behind white or black text, everything else in the text itself.
      const [red, green] = Math.abs(r.rgb[0] - r.rgb[1]) > 40 ? r.rgb : r.back;
      assert.ok(r.text[0] === '▲' ? red > green + 15 : green > red + 15, `${skin}: ${r.text} is ${r.rgb.map(Math.round)} on ${r.back.map(Math.round)}`);
    }
  }
});

test('a smooth curve goes through its points and never past them', () => {
  const pts = [[0, 10], [10, 2], [20, 2], [30, 14], [40, 13]];
  const line = curve(pts, 1);
  for (const p of pts) assert.ok(line.some(([x, y]) => Math.abs(x - p[0]) < 1e-9 && Math.abs(y - p[1]) < 1e-9), String(p));
  assert.ok(line.every(([, y]) => y >= 2 - 1e-9 && y <= 14 + 1e-9));
  assert.ok(line.filter(([x]) => x >= 10 && x <= 20).every(([, y]) => Math.abs(y - 2) < 1e-9));
  assert.deepEqual(curve([[0, 1], [5, 3]]), [[0, 1], [5, 3]]);
});

// ---------------------------------------------------------------- 台股

const quote = (code, pct, o = {}) => ({ code, name: `股${code}`, price: 100 + pct, prev: 100, change: pct, changePct: pct, limit: null, dateKey: '2026-10-23', ...o });

test('the line: up to 14 closes, the last one is the price on the tile, none with fewer than three days', () => {
  const h = {};
  for (let i = 0; i < 20; i++) h[`2026-10-${T.pad2(i + 1)}`] = { 2330: { close: 1000 + i } };
  const q = { code: '2330', price: 1500, dateKey: '2026-10-20' };
  assert.deepEqual(K.sparkPoints(h, q), [...Array.from({ length: 13 }, (_, i) => 1006 + i), 1500]);
  assert.deepEqual(K.sparkPoints(h, { ...q, dateKey: '2026-10-03' }), [1000, 1001, 1500]); // days after the quote don't count
  assert.deepEqual(K.sparkPoints({ '2026-10-19': { 2330: { close: 5 } } }, q), []);
  assert.deepEqual(K.sparkPoints({ '2026-10-19': { 2330: { close: 5 } }, '2026-10-18': { 2330: { close: 4 } }, '2026-10-17': { 9: { close: 1 } }, bad: { 2330: { close: 9 } }, '2026-10-16': null, '2026-10-15': { 2330: { close: 'x' } } }, q), [4, 5, 1500]);
  for (const x of [null, undefined, [], 'x']) assert.deepEqual(K.sparkPoints(x, q), []);
  assert.deepEqual(K.sparkPoints(h, { code: '2330', price: null }), []);
});

test('without a line the tile shows where the price is between low and high', async () => {
  assert.deepEqual(K.dayRange({ price: 15, low: 10, high: 20 }), { low: 10, high: 20, at: 0.5 });
  assert.deepEqual([K.dayRange({ price: 9, low: 10, high: 20 }).at, K.dayRange({ price: 10, low: 10, high: 10 }).at], [0, 0.5]);
  for (const q of [null, { price: 1 }, { price: 1, low: 0, high: 2 }, { price: 1, low: 3, high: 2 }]) assert.equal(K.dayRange(q), null);
  const first = widgetTexts(draw(await ctxAt('2026-10-23T10:35', VARIANTS['no history']), 'stocks'));
  assert.ok(['低 2,400', '高 2,435', '低 46,454', '高 47,255'].every((t) => first.includes(t)), first.join('|'));
  const later = await ctxAt('2026-10-23T10:35', { history: 13 });
  const before = drawStats.contexts;
  assert.ok(!widgetTexts(draw(later, 'stocks')).some((t) => /^低 /.test(t)));
  assert.equal(drawStats.contexts - before, 2); // one line per tile
});

test('movers: the three biggest each way, without the index and unchanged stocks', () => {
  const list = [quote('1', 1), quote('2', -2), quote('3', 9.97, { limit: 'up' }), quote('4', 0.001), quote('5', 3), quote('6', 2), quote('7', -10, { limit: 'down' }), quote('8', null), quote('t00', 20)];
  const m = K.movers(Object.fromEntries(list.map((q) => [q.code, q])), 't00');
  assert.deepEqual(m.up.map((x) => [x.code, x.limit]), [['3', 'up'], ['5', null], ['6', null]]);
  assert.deepEqual(m.down.map((x) => [x.code, x.limit]), [['7', 'down'], ['2', null]]);
  assert.deepEqual(K.movers(null, 't00'), { up: [], down: [] });
});

test('themes: coloured by the average, with the stock that went furthest that way', () => {
  const r = (name, value, limit = null) => ({ name, value, limit });
  const [a, b, c, d] = K.themeTiles([
    { name: '800V 高壓供電', avg: 1.5, top: r('光寶科', 9.9, 'up'), bottom: r('貿聯-KY', -4) }, { name: '矽電容', avg: -6, top: r('愛普', 1), bottom: r('力積電', -9) },
    { name: '一檔', avg: -1, top: r('國巨', -1), bottom: null }, { name: '沒報價', avg: null, top: null, bottom: null },
  ]);
  assert.deepEqual(a, { name: '800V 供電', pct: 1.5, dir: 'up', depth: 0.5, lead: { name: '光寶科', limit: '漲停' } });
  assert.deepEqual([b.dir, b.depth, b.lead], ['down', 1, { name: '力積電', limit: null }]);
  assert.equal(c.lead.name, '國巨');
  assert.deepEqual([d.dir, d.depth, d.lead], ['flat', 0, null]);
});

test('limit up and limit down are written out', async () => {
  const ctx = await ctxAt('2026-10-23T10:35', { data: (d) => { for (const r of d.stocks.json.msgArray) { if (r.c === '8027') r.u = r.z; if (r.c === '3673') r.w = r.z; } } });
  const texts = widgetTexts(draw(ctx, 'stocks'));
  assert.ok(texts.includes('漲停') && texts.includes('跌停'), texts.join('|'));
});

test('the status says what the numbers are: trading, closed, holiday, old, or not open yet', async () => {
  const at = async (when, o) => K.stocksModel(await ctxAt(when, o));
  const status = async (when, o) => (await at(when, o)).status;
  assert.equal(await status('2026-10-23T10:35'), '盤中 10:35');
  assert.equal(await status('2026-12-23T19:50'), '今日收盤');
  assert.equal(await status('2026-10-24T11:00'), '收盤 10/21（三）'); // the sample is from that day
  assert.equal(await status('2026-10-23T11:20', { data: aged('stocks', 70) }), '10:10 的報價，抓不到新的');
  assert.equal(await status('2026-10-23T20:20', { data: aged('stocks', 560) }), '11:00 的報價，抓不到新的');
  const old = { scenario: { stockOpts: { keepDate: true } } };
  assert.equal(await status('2026-10-23T11:20', { ...old, data: (d) => { d.stocks.error = '離線'; } }), '收盤 10/21（三）・抓不到今天的');
  assert.equal(await status('2026-10-26T11:20', old), '今天休市・收盤 10/21（三）');
  // Between midnight and 09:00 the exchange may answer with today's date and no trades.
  const empty = (d) => { for (const r of d.stocks.json.msgArray) Object.assign(r, { z: '-', a: '', b: '', d: '20261022' }); };
  const early = await at('2026-10-22T08:20', { history: 13, data: empty });
  assert.deepEqual([early.status, early.day, early.waiting], ['收盤 10/21（三）・09:00 開盤', '10/21 ', false]);
  assert.ok(early.movers.up.length === 3 && early.tiles.every((t) => t.dir === 'up' && t.points.length >= 3));
  const none = await at('2026-10-22T08:20', { data: (d) => { empty(d); d.stockHistory = {}; } });
  assert.deepEqual([none.status, none.waiting, none.movers.up.length], ['還沒開盤', true, 0]);
});

test('the next dates: market events first, then a US event; plain words when there is nothing', async () => {
  const days = async (when, patch) => K.marketDates(await ctxAt(when, { patch })).map((e) => `${e.day} ${e.short}`);
  assert.deepEqual(await days('2026-12-23T19:50'), ['後天 行憲紀念日休市', '1/1 元旦休市']);
  assert.deepEqual(await days('2026-10-23T10:35'), ['10/26 光復節休市', '10/29 聯準會利率決議']);
  const nothing = await ctxAt('2026-10-23T10:35', { patch: (c) => { c.market = null; c.macro.next = null; } });
  assert.deepEqual(K.marketDates(nothing), []);
  assert.ok(widgetTexts(draw(nothing, 'stocks')).includes('這兩週沒有休市或除權息'));
  const ex = await ctxAt('2026-10-23T10:35', { patch: (c) => { c.market.events = [{ key: '2026-10-23', title: '台積電 除息', short: '台積電除息', note: '每股 5 元', kind: 'ex' }]; c.macro.next = null; } });
  assert.ok(['今天', '台積電 除息', '每股 5 元'].every((t) => widgetTexts(draw(ex, 'stocks')).includes(t)));
});

test('without quotes the page says so and still lists the dates', async () => {
  const texts = widgetTexts(draw(await ctxAt('2026-12-23T19:50', VARIANTS['no stocks']), 'stocks'));
  assert.ok(texts.includes('抓不到股價') && texts.includes('行憲紀念日休市'), texts.join('|'));
  const part = await ctxAt('2026-10-23T10:35', { data: (d) => { d.stocks.json.msgArray = d.stocks.json.msgArray.filter((r) => r.c !== '2330'); } });
  assert.ok(widgetTexts(draw(part, 'stocks')).includes('抓不到'));
});

// ---------------------------------------------------------------- 天氣

const hoursOf = (s) => s.hours.map((h) => `${h.key.slice(8)}/${h.hour}`);

test('the strip: the next twelve hours by day, tomorrow from the evening on, today in the small hours', () => {
  const wx = parseForecast(makeForecast('2026-10-23', { days: 2 }));
  const at = (time) => M.pickHours(wx, T.parseTime(time));
  assert.deepEqual([at('2026-10-23T10:35').kind, hoursOf(at('2026-10-23T10:35'))[0], hoursOf(at('2026-10-23T10:35'))[11]], ['next', '23/11', '23/22']);
  assert.equal(hoursOf(at('2026-10-23T11:00'))[0], '23/12');
  assert.deepEqual([at('2026-10-23T17:59').kind, hoursOf(at('2026-10-23T17:59'))[0]], ['next', '23/18']);
  assert.deepEqual([at('2026-10-23T18:00').kind, hoursOf(at('2026-10-23T18:00'))[0], hoursOf(at('2026-10-23T18:00'))[11]], ['tomorrow', '24/8', '24/19']);
  assert.deepEqual([at('2026-10-23T02:15').kind, hoursOf(at('2026-10-23T02:15'))[0]], ['today', '23/8']);
  // A forecast from yesterday runs out tonight: what is left, or nothing.
  assert.deepEqual([at('2026-10-24T14:10').kind, at('2026-10-24T14:10').hours.length], ['next', 9]);
  assert.equal(at('2026-10-24T20:20'), null);
  assert.equal(M.pickHours(null, T.parseTime('2026-10-24T20:20')), null);
});

test('six columns: hour, icon and temperature, and the rain chance from 30 % on', () => {
  const wx = parseForecast(makeForecast('2026-10-23', { rain: { '2026-10-23': { from: 12, to: 13, pop: 70, mm: 3 } } }));
  const cols = M.hourColumns(M.pickHours(wx, T.parseTime('2026-10-23T10:35')).hours);
  assert.deepEqual(cols.map((c) => c.hour), [11, 13, 15, 17, 19, 21]);
  // 11 時 stands for 11–13: its second hour is wet, so rain shows there too.
  assert.deepEqual(cols.map((c) => c.pop), [70, 70, null, null, null, null]);
  assert.deepEqual(cols.slice(0, 3).map((c) => c.icon), ['cloud.heavyrain.fill', 'cloud.heavyrain.fill', 'cloud.sun.fill']);
  const odd = M.hourColumns([{ hour: 9, temp: 20.4, code: null, pop: 29, precip: null, isDay: true }, { hour: 10, temp: 21, code: 61, pop: 30, precip: null, isDay: true }, { hour: 11, temp: 19.6, code: 0, pop: null, precip: 0, isDay: true }]);
  assert.deepEqual(odd.map((c) => [c.temp, c.pop, c.wet]), [[20, 30, false], [20, null, false]]);
});

test('the umbrella: whether and when, today by day, tonight and tomorrow in the evening', async () => {
  const say = async (when, scenario) => { const u = M.umbrellaAdvice(await ctxAt(when, { scenario })); return u && `${u.title}｜${u.sub}`; };
  assert.equal(await say('2026-10-23T12:20', rain('2026-10-23', 15, 17)), '要帶傘｜15:00–18:00 70%');
  assert.equal(await say('2026-10-23T16:10', rain('2026-10-23', 15, 17)), '要帶傘｜現在到 18:00 70%');
  assert.match(await say('2026-10-23T12:20', DRY), /^不用帶傘｜降雨機率最高 \d+%$/);
  assert.equal(await say('2026-10-23T14:20', rain('2026-10-23', 21, 22, 60)), '晚上要帶傘｜21:00–23:00 60%');
  assert.equal(await say('2026-10-23T18:20', rain('2026-10-23', 21, 22, 60)), '今晚要帶傘｜21:00–23:00 60%');
  assert.equal(await say('2026-10-23T19:50', rain('2026-10-24', 9, 11, 80)), '明天要帶傘｜09:00–12:00 80%');
  assert.match(await say('2026-10-23T19:50', DRY), /^明天不用帶傘｜/);
  assert.equal(await say('2026-10-23T18:20', { weather: { rain: { '2026-10-23': { from: 19, to: 20, pop: 90, mm: 2 }, '2026-10-24': { from: 9, to: 9, pop: 50, mm: 1 } } } }), '今晚、明天要帶傘｜19:00–21:00 90%');
  assert.match(await say('2026-10-23T02:15', rain('2026-10-23', 3, 4)), /^不用帶傘/); // asleep then
  assert.equal(await say('2026-10-23T12:20', { weather: false }), null);
});

test('the sun: a live countdown in the last three hours, otherwise the UV window or the clouds', async () => {
  const sun = async (when, scenario) => M.weatherModel(await ctxAt(when, { scenario })).sun;
  const dusk = await sun('2026-10-21T16:30');
  assert.deepEqual([T.hm(dusk.line.live), dusk.line.text.replace(/\d+ 分/, 'N 分'), dusk.position.up], ['17:24', '後日落・N 分', true]);
  assert.ok(dusk.position.at > 0.9);
  assert.equal(count(draw(await ctxAt('2026-10-21T16:30'), 'weather'), 'date'), 1);
  assert.equal(count(draw(await ctxAt('2026-10-21T12:30'), 'weather'), 'date'), 0);
  assert.match((await sun('2026-10-24T08:20', DRY)).line.text, /^UV \d+ (很強|曬太陽) \d\d:\d\d–\d\d:\d\d$/);
  assert.match((await sun('2026-10-24T14:20', { weather: { rain: { x: {} }, uvPeak: 1 } })).line.text, /^今天夕陽 \d+ 分，(?:很漂亮|值得去看|普通|不太行|看不到)$/);
  const night = await sun('2026-10-23T23:00');
  assert.deepEqual([night.next, night.line.text.replace(/\d+ 分，.*/, 'N 分'), night.position.up, Math.round(night.position.at * 100)], ['sunrise', '明天夕陽 N 分', false, 45]);
  const early = await sun('2026-10-23T04:00');
  assert.deepEqual([early.line.text, Math.round(early.position.at * 100)], ['後日出', 84]);
});

test('place, high and low, and forecasts that are hours old', async () => {
  const m = M.weatherModel(await ctxAt('2026-10-23T12:20'));
  assert.deepEqual([m.status, m.hiLo, m.now.temp, m.now.feels], ['西子灣', { hi: 29, lo: 23 }, '29°', '體感 31°']);
  const away = await ctxAt('2026-12-29T09:20', { patch: (c) => { c.place = { name: '台北市' }; } });
  assert.equal(M.weatherModel(away).status, '台北市');
  const texts = widgetTexts(draw(away, 'weather'));
  assert.ok(texts.includes('日落') && !texts.includes('西子灣日落'));
  const old = M.weatherModel(await ctxAt('2026-10-23T20:20', { data: aged('weather', 480) }));
  assert.equal(old.status, '西子灣・12:20 的預報');
  // A reading from this morning isn't "now": the forecast for this hour is.
  const wx = parseForecast(makeForecast('2026-10-23', { currentHour: 13 }));
  assert.equal(M.nowOf(wx, T.parseTime('2026-10-23T14:20')).temp, '29°');
  assert.equal(M.nowOf(wx, T.parseTime('2026-10-23T22:20')).temp, '23°');
  assert.equal(M.nowOf(null, new Date(0)), null);
});

test('air: the level by colour and name, the worst hour to come, a note that it is an estimate', async () => {
  const air = (aqi, level, index, peak) => ({ patch: (c) => { c.airNow = { aqi, pm25: 17.4, level, index, peak }; } });
  const texts = async (o) => widgetTexts(draw(await ctxAt('2026-10-23T09:20', o), 'weather'));
  const ok = await texts(air(72, { label: '普通', short: '普通', color: '#FFD60A' }, 1, { aqi: 75, hour: 12 }));
  assert.ok(['72', '普通', 'PM2.5 17', '模型估計'].every((t) => ok.includes(t)), ok.join('|'));
  assert.ok((await texts(air(40, { label: '良好', short: '良好', color: '#30D158' }, 0, { aqi: 95, hour: 9 }))).some((t) => /最高 95$/.test(t)));
  assert.ok((await texts(air(342, { label: '危害', short: '危害', color: '#D0476B' }, 5, null))).includes('危害'));
  assert.ok((await texts({ scenario: { air: false } })).includes('現在抓不到'));
});

test('without a forecast the page says so and keeps the air quality', async () => {
  const texts = widgetTexts(draw(await ctxAt('2026-12-23T19:50', VARIANTS['no weather']), 'weather'));
  assert.ok(texts.includes('抓不到天氣') && texts.includes('空氣品質'), texts.join('|'));
  const left = await ctxAt('2026-10-24T20:20', { data: (d) => { d.weather.json = makeForecast('2026-10-23', { currentHour: 20, days: 2 }); } });
  const rest = widgetTexts(draw(left, 'weather'));
  assert.ok(rest.includes('沒有接下來幾小時的預報') && rest.includes('今晚不用帶傘'), rest.join('|'));
});
