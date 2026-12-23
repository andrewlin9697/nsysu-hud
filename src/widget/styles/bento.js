'use strict';
// 資訊磚: rounded tiles, the hero in colour with a ring. The calmest style, built from stacks only,
// so it is also the reference for how a style uses the focus model.

const ACCENTS = ['#0A84FF', '#30D158', '#FF9F0A', '#BF5AF2', '#64D2FF', '#FF6482'];
const HERO = { red: ['#FF453A', '#3A1F1D'], orange: ['#FF9F0A', '#35270F'], blue: ['#409CFF', '#14283F'], gray: ['#8E8E93', '#2C2C2E'] };

// "13" + "小時" / "42" + "分" / "56" + "天" — the time left in one number.
function leftOver(h, now) {
  if (h.target) {
    const min = Math.max(0, Math.ceil((h.target - now) / 60000));
    if (min < 100) return { n: String(min), unit: '分鐘' };
    return { n: String(Math.round(min / 60)), unit: '小時' };
  }
  return { n: String(h.days), unit: h.days ? '天' : '今天' };
}

function skin(ui) {
  const { c } = ui;
  return { bg: c('#1C1C1E'), card: c('#2C2C2E'), text: c('#FFFFFF'), sec: c('#EBEBF5', 0.62), ter: c('#EBEBF5', 0.38), accent: c('#409CFF'), bar: {} };
}

function render(ui, f, env) {
  const { c } = ui;
  const S = skin(ui);
  const w = new ui.sc.ListWidget();
  w.backgroundColor = S.bg;
  w.setPadding(10, 10, 10, 10);
  const h = f.hero;
  const [hot, tint] = HERO[h.color] || HERO.blue;

  // Row 1: the hero, and how long until it.
  const top = ui.row(w, { gap: 8, align: 'top' });
  const a = ui.col(top, { pad: [12, 14, 12, 12], r: 24, bg: c(tint), h: 126, gap: 1 });
  ui.tap(a, { url: h.url || env.link(h.tab) }, h.title);
  const head = ui.row(a, { gap: 5 });
  ui.icon(head, h.icon, 15, c(hot));
  ui.text(head, h.label, 12, c(hot), { weight: 'semibold' });
  ui.fill(head);
  ui.fill(a);
  const big = ui.row(a, { align: 'bottom', gap: 4 });
  ui.text(big, h.big, h.big.length > 5 ? 34 : 46, S.text, { weight: 'bold', design: 'Rounded', scale: 0.5 });
  if (h.unit) ui.text(big, h.unit, 16, S.sec, { weight: 'semibold' });
  ui.text(a, h.title, 14, S.text, { weight: 'semibold', scale: 0.65 });
  ui.text(a, h.place ? `${h.place}${h.placeNote ? `（${h.placeNote}）` : ''}` : h.when, 12, S.sec, { scale: 0.65 });

  const b = ui.col(top, { pad: [0, 0, 0, 0], r: 24, bg: S.card, h: 126, w: 104 });
  ui.fill(b);
  const left = leftOver(h, env.now);
  ui.centered(b, (r) => ui.ring(r, h.progress, { size: 72, thickness: 7, color: c(hot), track: c(hot, 0.2) }, (s) => {
    ui.text(s, left.n, 25, S.text, { weight: 'bold', design: 'Rounded' });
    ui.text(s, left.unit, 10, S.sec);
  }));
  ui.space(b, 5);
  ui.centered(b, (r) => (h.target ? ui.timer(r, h.target, env.now, 11, S.sec, { design: 'Rounded' }) : ui.text(r, h.verb || '倒數', 11, S.sec)));
  ui.fill(b);
  ui.space(w, 8);

  // Rows 2–3: four tiles — weather, then what comes next.
  const tiles = [];
  if (f.weather) {
    const wx = f.weather;
    tiles.push({ icon: wx.icon, color: '#FFD60A', label: `${wx.day}天氣`, big: `${wx.hi}°`, unit: `／${wx.lo}°`, sub: wx.need ? `${wx.umbrella} ${wx.rain}` : wx.umbrella || wx.text, hot: wx.need, tab: 'weather' });
  }
  const accent = ACCENTS[env.day % ACCENTS.length];
  for (const i of f.items) {
    if (tiles.length >= 4) break;
    const t = i.days >= 2 ? { big: String(i.days), unit: '天後' } : i.time ? { big: i.time, unit: '' } : { big: i.days ? '明天' : '今天', unit: '' };
    tiles.push({ ...t, icon: i.icon, color: i.color === 'red' ? '#FF453A' : i.color === 'orange' ? '#FF9F0A' : accent, label: i.days < 2 && i.time ? i.when.split(' ')[0] : i.dateText, sub: i.short, url: i.url, tab: i.tab });
  }
  if (tiles.length < 4 && f.noticeCount) tiles.push({ icon: 'megaphone.fill', color: accent, label: f.notice.group, big: String(f.noticeCount), unit: '則公告', sub: f.notice.short, url: f.notice.url });
  while (tiles.length < 4) tiles.push(null);
  for (let n = 0; n < 4; n += 2) {
    const line = ui.row(w, { gap: 8 });
    for (const t of tiles.slice(n, n + 2)) {
      const q = ui.col(line, { pad: [9, 12, 9, 10], r: 20, bg: S.card, h: 76 });
      if (!t) { const e = ui.row(q); ui.fill(e); ui.fill(q); continue; }
      ui.tap(q, { url: t.url || env.link(t.tab || 'agenda') }, t.sub);
      const l = ui.row(q, { gap: 5 });
      ui.icon(l, t.icon, 13, c(t.color));
      ui.text(l, t.label, 11, S.sec, { weight: 'medium' });
      ui.fill(l);
      ui.fill(q);
      const m = ui.row(q, { align: 'bottom', gap: 2 });
      ui.text(m, t.big, 22, S.text, { weight: 'bold', design: 'Rounded', scale: 0.6 });
      if (t.unit) ui.text(m, t.unit, 12, S.sec, { weight: 'medium' });
      ui.text(q, t.sub, 12, t.hot ? c('#FF9F0A') : S.text, { scale: 0.65 });
    }
    if (n === 0) ui.space(w, 8);
  }
  ui.fill(w);
  env.bar(w, S.bar);
  return w;
}

module.exports = { skin, render, leftOver };
