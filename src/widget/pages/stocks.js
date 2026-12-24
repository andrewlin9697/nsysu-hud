'use strict';
// 台股: 台積電 and the index with a line of the last closes, the themes coloured by how far they moved,
// the biggest gains and losses of the watchlist, and the next dates. Taiwan's colours: red is up,
// green is down, and ▲▼ say the same without colour. What to show: stocks-model.js.

const K = require('../stocks');
const { fitSize } = require('../draw');
const { stocksModel } = require('./stocks-model');
const { INK, numberPanel, image, priceLine } = require('./charts');
const { SIZE, header, message } = require('./parts');

// Heights in points. Fixed cards are filled to the last point, the movers take what is left.
const TILE_H = 78;
const THEME_H = 49;
const DATE_H = 28;
const ROW_H = 17;
const SIDE = 11;
const LINE = { w: 146, h: 28 }; // as wide as a tile on the narrowest iPhone; the dot lines up with the text
const HUE = { up: 'red', down: 'green', flat: 'gray' };

const tone = (p, dir, min) => (dir === 'flat' ? p.sec : p.tone(dir === 'up' ? 'red' : p.light ? '#248A3D' : 'green', min));

// Low, high and where the price is: stands in for the line until there are enough days for one.
function drawRange(ui, parent, r, color, p, show) {
  const bar = ui.row(parent, { h: 9 });
  const end = (width, bg) => (width == null ? ui.fill(ui.row(bar, { h: 3, r: 1.5, bg })) : width >= 1 && ui.block(bar, width, 3, bg, 1.5));
  const room = LINE.w - 2 * SIDE - 9;
  end(r.at > 0.5 ? null : r.at * room, p.well);
  ui.block(bar, 9, 9, color, 4.5);
  end(r.at > 0.5 ? (1 - r.at) * room : null, p.well);
  ui.space(parent, 1);
  const l = ui.row(parent, { h: 13 });
  ui.text(l, `低 ${show(r.low)}`, 10.5, p.sec, { design: 'Rounded', scale: 0.8 });
  ui.fill(l);
  ui.text(l, `高 ${show(r.high)}`, 10.5, p.sec, { design: 'Rounded', scale: 0.8 });
}

function drawTile(ui, env, L, parent, t, p, waiting) {
  const c = L.box(parent, p, { pad: [9, 0, 0, 0], h: TILE_H, edge: true });
  ui.tap(c, { url: env.link('stocks') }, t.name);
  const inner = (h) => ui.row(c, { h, pad: [0, SIDE, 0, SIDE] });
  const q = t.quote;
  const color = tone(p, t.dir);
  const show = (n) => K.formatPrice(t.index && n != null ? Math.round(n) : n);
  const a = inner(14);
  ui.text(a, t.name, 12, p.sec, { weight: 'medium', scale: 0.8 });
  ui.space(a, 4);
  ui.fill(a);
  ui.text(a, !q ? '抓不到' : waiting ? '昨收' : K.formatPct(q.changePct), 12, q && !waiting ? color : p.sec, { weight: 'semibold', design: 'Rounded' });
  const b = inner(27);
  ui.text(b, q ? show(q.price) : '—', 22, p.text, { weight: 'semibold', design: 'Rounded', scale: 0.8 });
  ui.space(b, 6);
  if (q && t.dir !== 'flat') ui.text(b, `${t.dir === 'up' ? '▲' : '▼'}${show(Math.abs(q.change))}`, 11.5, color, { weight: 'medium', design: 'Rounded', scale: 0.8 });
  ui.fill(b);
  if (t.points.length) { // 28 pt are left
    const r = ui.row(c, { h: LINE.h });
    ui.fill(r);
    image(ui, r, priceLine(ui, t.points, LINE.w, LINE.h, tone(p, t.dir, 3), SIDE), LINE.w, LINE.h);
  } else if (t.range) {
    drawRange(ui, ui.col(c, { h: 23, pad: [0, SIDE, 0, SIDE] }), t.range, tone(p, t.dir, 3), p, show);
    ui.space(c, 5);
  } else {
    const r = inner(20);
    if (q) ui.text(r, waiting ? '09:00 開盤後更新' : q.prev ? `昨收 ${show(q.prev)}` : '', 11, p.sec, { design: 'Rounded' });
    ui.fill(r);
    ui.fill(c);
  }
}

function drawTheme(ui, env, L, parent, t) {
  const p = L.tile(HUE[t.dir], t.dir === 'flat' ? 0.16 : 0.16 + 0.46 * t.depth, L.page.light ? L.page : INK);
  const c = ui.col(parent, { h: THEME_H, r: Math.min(L.r, 11), bg: p.bg });
  ui.tap(c, { url: env.link('stocks') }, t.name);
  const lead = t.lead ? `${t.lead.name}${t.lead.limit ? ` ${t.lead.limit}` : ''}` : '沒有報價';
  ui.space(c, 4.5);
  ui.centered(c, (r) => ui.text(r, t.name, fitSize(t.name, 54, 10.5, 8, 'medium'), p.text, { weight: 'medium' }));
  ui.centered(c, (r) => ui.text(r, t.pct == null ? '—' : K.formatPct(t.pct, 1), 13, p.text, { weight: 'bold', design: 'Rounded' }));
  ui.centered(c, (r) => ui.text(r, lead, fitSize(lead, 54, 9.5, 8), p.sec, {}));
  ui.fill(c);
}

function drawMovers(ui, env, L, parent, title, rows, dir, p, none) {
  const c = L.box(parent, p, { pad: [0, SIDE, 0, SIDE], edge: true });
  ui.tap(c, { url: env.link('stocks') }, title);
  ui.fill(c);
  const a = ui.row(c, { h: 14 });
  ui.text(a, title, 11.5, p.sec, { weight: 'medium' });
  ui.fill(a);
  ui.space(c, 3);
  for (let i = 0; i < 3; i++) {
    const r = ui.row(c, { h: ROW_H });
    const x = rows[i];
    if (!x) {
      if (!i) ui.text(r, none, 12, p.sec);
      ui.fill(r);
      continue;
    }
    ui.text(r, x.name, 13, p.text, { scale: 0.8 });
    ui.space(r, 4);
    ui.fill(r);
    if (x.limit) {
      const q = L.tile(HUE[dir], 0.6, INK);
      const chip = ui.row(r, { pad: [1, 4, 1, 4], r: 4, bg: q.bg });
      ui.text(chip, K.limitText(x.limit), 9.5, q.text, { weight: 'semibold' });
      ui.space(r, 4);
    }
    ui.text(r, K.formatPct(x.pct, 1), 13, tone(p, dir), { weight: 'semibold', design: 'Rounded' });
  }
  ui.fill(c);
}

function drawDates(ui, env, L, w, list, p) {
  const line = ui.row(w, { gap: SIZE.gap });
  const alone = list.length === 1;
  for (const e of list.length ? list : [null]) {
    const c = L.box(line, p, { v: false, pad: [0, SIDE, 0, SIDE], h: DATE_H, edge: true });
    ui.tap(c, { url: env.link('stocks') }, e ? e.title : '台股日程');
    if (!e) ui.text(c, '這兩週沒有休市或除權息', 12, p.sec);
    else {
      ui.text(c, e.day, 12.5, e.days <= 1 ? p.tone('orange') : p.sec, { weight: 'semibold', design: 'Rounded' });
      ui.space(c, 6);
      ui.text(c, alone ? e.title : e.short, 12.5, p.text, { scale: 0.7 });
      if (alone && e.note && (e.kind === 'ex' || e.kind === 'macro')) { ui.space(c, 6); ui.text(c, e.note, 12, p.sec, { scale: 0.8 }); }
    }
    ui.fill(c);
    if (e && alone && e.days > 2) ui.text(c, `${e.days} 天後`, 12, p.sec);
  }
}

function render(ui, env, L, w) {
  const m = stocksModel(env.ctx);
  const p = numberPanel(L);
  header(ui, env, L, w, { icon: 'chart.bar.fill', title: '台股', sub: m.status });
  ui.space(w, SIZE.gap);
  if (m.ok) {
    const top = ui.row(w, { gap: SIZE.gap });
    for (const t of m.tiles) drawTile(ui, env, L, top, t, p, m.waiting);
    ui.space(w, SIZE.gap);
    if (m.themes.length) {
      const heat = ui.row(w, { gap: 5 });
      for (const t of m.themes) drawTheme(ui, env, L, heat, t);
      ui.space(w, SIZE.gap);
    }
    const r = ui.row(w, { gap: SIZE.gap });
    drawMovers(ui, env, L, r, `${m.day}漲最多`, m.movers.up, 'up', p, m.waiting ? '開盤後才有漲跌' : '沒有上漲的股票');
    drawMovers(ui, env, L, r, `${m.day}跌最多`, m.movers.down, 'down', p, m.waiting ? '開盤後才有漲跌' : '沒有下跌的股票');
  } else message(ui, L, w, { icon: 'chart.bar.fill', title: '抓不到股價', text: '連上網路後，按下面的重新整理', url: env.link('stocks') });
  ui.space(w, SIZE.gap);
  drawDates(ui, env, L, w, m.dates, p);
  ui.space(w, SIZE.gap);
}

module.exports = { render };
