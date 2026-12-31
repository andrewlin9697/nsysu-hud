'use strict';
// Lock-screen widgets (circular, rectangular, inline). iOS draws them in one tint, so only shapes and
// opacity count. They show the same hero as the home-screen widget and tick by themselves.
//
// The circular one can be placed several times: its widget parameter picks what it counts —
// 考試、放假、開學、學期、天氣; empty = whatever matters now.

const T = require('../lib/time');
const { createUi } = require('./ui');
const { ringImage, fitSize } = require('./draw');
const { dayInfo } = require('./semester');

// Next day without classes that isn't a plain weekend: { key, name, days }
function nextHoliday(ctx) {
  const sem = ctx.cfg.semester || {};
  for (let i = 1; i <= 120; i++) {
    const key = T.addDays(ctx.today, i);
    const d = dayInfo(key, sem);
    if (d.winterBreak && !ctx.todayInfo.winterBreak) return { key, name: d.breakName, days: i, long: true };
    if (d.holiday && !ctx.todayInfo.winterBreak) return { key, name: d.holiday.replace(/(?:紀念日)?(?:補假|放假)$/, ''), days: i };
  }
  return null;
}

// "明天 09:10" / "到 12:00" — the class's end time doesn't fit next to the room.
function shortWhen(h) {
  if (h.kind === 'now') return `到 ${h.big}`;
  if (h.kind === 'class') return `${h.day === '今天' ? '' : `${h.day} `}${h.big}`;
  return h.when || h.label;
}

const SHORT_VERB = { 後上課: '上課', 後下課: '下課', 後開始: '開始', 後結束: '結束', 後開放: '開放', 後到: '到期', 後開車: '開車', 後開賣: '開賣' };

// → { value 0–1, big, small, target? } for the circular widget.
function circleContent(ctx, param) {
  const f = ctx.focus;
  const h = f.hero;
  const p = String(param || '').trim();
  if (/假/.test(p)) {
    const n = nextHoliday(ctx);
    if (n) return { value: Math.max(0.02, 1 - n.days / 60), big: String(n.days), small: n.long ? `天${n.name}` : '天放假', name: n.name };
  }
  if (/開學/.test(p) && ctx.cfg.semester && ctx.cfg.semester.nextSemesterStart > ctx.today) {
    const days = T.diffDays(ctx.today, ctx.cfg.semester.nextSemesterStart);
    return { value: Math.max(0.02, 1 - days / 56), big: String(days), small: '天開學', name: '開學' };
  }
  if (/學期|週/.test(p) && ctx.term) return { value: ctx.term.week / ctx.term.total, big: String(ctx.term.week), small: `／${ctx.term.total} 週`, name: '學期進度' };
  if (/天氣|溫度/.test(p) && f.temp) {
    const w = f.weather;
    return { value: w && w.hi > w.lo ? (parseInt(f.temp, 10) - w.lo) / (w.hi - w.lo) : 0.5, big: f.temp, small: w ? (w.need ? '要帶傘' : w.text) : '', name: '氣溫' };
  }
  if (/考/.test(p)) {
    const e = h.kind === 'exam' ? { days: h.days, target: h.target } : f.items.find((i) => i.kind === 'exam');
    if (e) return { value: Math.max(0.02, 1 - e.days / 14), big: e.days ? String(e.days) : '今天', small: e.days ? '天後考' : '考試', name: '下一場考試' };
    return { value: 0, big: '—', small: '沒有考試', name: '下一場考試' };
  }
  if (h.target) return { value: h.progress, target: h.target, big: h.big, small: SHORT_VERB[h.verb] || '', name: h.title };
  return { value: h.progress, big: h.big, small: h.unit === '天' ? `天${h.rest ? '假期' : h.kind === 'term' ? '開學' : '後'}` : h.name.slice(0, 4), name: h.rest ? h.label : h.title };
}

function circular(ui, w, ctx, param) {
  const { c } = ui;
  const x = circleContent(ctx, param);
  w.setPadding(0, 0, 0, 0);
  w.addAccessoryWidgetBackground = true;
  const color = c('#FFFFFF');
  const track = c('#FFFFFF', 0.25);
  ui.fill(w);
  ui.centered(w, (r) => ui.ring(r, x.value, { size: 68, thickness: 5, color, track, image: (v) => ringImage(ui, v, 68, { thickness: 5, color, track }) }, (s) => {
    if (x.target) {
      // Hours need two more characters, so they get smaller type to stay inside the ring.
      const far = x.target - ctx.now >= 3600000;
      ui.centered(s, (q) => ui.timer(q, x.target, ctx.now, far ? 11.5 : 16, color, { weight: 'bold', design: 'Rounded', w: 50 }));
    } else ui.text(s, x.big, fitSize(x.big, 46, 22, 12, 'bold'), color, { weight: 'bold', design: 'Rounded', scale: 0.5 });
    if (x.small) ui.text(s, x.small, 10, c('#FFFFFF', 0.85), { weight: 'medium', scale: 0.6 });
  }));
  ui.fill(w);
}

function rectangular(ui, w, ctx) {
  const { c } = ui;
  const h = ctx.focus.hero;
  w.setPadding(0, 2, 0, 2);
  const head = ui.row(w, { gap: 4 });
  ui.icon(head, h.icon, 14, c('#FFFFFF'));
  ui.text(head, h.rest ? `${h.label} ${h.big} ${h.unit}` : h.title, 14.5, c('#FFFFFF'), { weight: 'semibold', scale: 0.7 });
  ui.fill(head);
  ui.space(w, 1);
  const place = h.place ? ` · ${h.place}` : '';
  ui.text(w, `${shortWhen(h)}${place}`, 12.5, c('#FFFFFF', 0.85), { scale: 0.7 });
  ui.space(w, 4);
  const foot = ui.row(w, { gap: 6 });
  if (h.target) ui.timer(foot, h.target, ctx.now, 12.5, c('#FFFFFF'), { weight: 'semibold', design: 'Rounded', h: 15 });
  else {
    const next = ctx.focus.items[0];
    ui.text(foot, next ? `${next.short} ${next.when}` : h.progressLabel || ctx.focus.date, 12, c('#FFFFFF', 0.85), { scale: 0.7 });
  }
  if (h.target) ui.meter(foot, h.progress, { w: 78, h: 5, color: c('#FFFFFF'), track: c('#FFFFFF', 0.28) });
  ui.fill(foot);
}

// One line above the clock: "明天 09:10 計算機程式"
function inlineText(ctx) {
  const h = ctx.focus.hero;
  if (h.kind === 'now') return `${h.big} 下課 · ${h.name}`;
  if (h.rest) return `${h.label} ${h.big} 天`;
  if (h.kind === 'term') return h.unit ? `${h.big} 天後${h.name}` : `${h.big}${h.name}`; // "5 天後開學", "明天開學"
  const room = h.kind === 'class' && h.day === '今天' && h.place ? ` ${h.place}` : '';
  return `${shortWhen(h)} ${h.name}${room}`.trim();
}

function renderLock(sc, ctx, family, param) {
  const ui = createUi(sc);
  const w = new sc.ListWidget();
  if (family === 'accessoryCircular') circular(ui, w, ctx, param);
  else if (family === 'accessoryInline') ui.text(w, inlineText(ctx), 12, ui.c('#FFFFFF'));
  else rectangular(ui, w, ctx);
  return w;
}

module.exports = { renderLock, circleContent, inlineText, nextHoliday };
