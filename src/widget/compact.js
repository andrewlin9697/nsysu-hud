'use strict';
// The medium and the small home-screen widget. One thing in large type, the same one the large widget
// leads with; the medium one lists what comes next beside it. Native look: system font, light and dark,
// and a single colour that says how urgent it is.

const T = require('../lib/time');
const { createUi } = require('./ui');
const { makeTheme } = require('./theme');
const { fitSize } = require('./draw');
const { brief, itemName, whenLeft } = require('./styles/shorten');

const TONES = new Set(['red', 'orange', 'blue', 'green']);
const toneOf = (color) => (TONES.has(color) ? color : 'gray');
const LEFT = 146; // width of the medium widget's left half; the narrowest iPhone leaves 137 for the right one

/** What is on it, as plain data. → { family, tone, icon, label, big, unit, name, sub, target, verb, progress, note, … } */
function compactModel(ctx, family) {
  const f = ctx.focus;
  const h = f.hero;
  const courses = (ctx.courses && ctx.courses.courses) || [];
  const small = family === 'small';
  const w = f.weather;
  // The three that matter most, in the order they come.
  const next = f.items.slice(0, 3).sort((a, b) => a.at - b.at).map((i) => ({ title: itemName(i, 11, courses), when: [i.when, i.place].filter(Boolean).join('・'), tone: toneOf(i.color) }));
  const after = small && f.items[0] ? { title: itemName(f.items[0], 5.6, courses), when: f.items[0].when } : null;
  return {
    family,
    tone: h.rest || h.id === 'done:exams' ? 'green' : toneOf(h.color),
    icon: h.icon, label: h.label, big: h.big, unit: h.unit || '',
    name: brief(h.title, 8.6, courses),
    sub: [h.place, h.note].filter(Boolean).join('・') || whenLeft(h),
    target: h.target || null, verb: h.verb || '', 
    // How far a break or a deadline has come. For an exam the days say it all.
    progress: h.kind === 'exam' && !h.target || h.progress == null ? null : h.progress, note: h.kind === 'exam' ? '' : h.progressLabel || '', after,
    date: small ? '' : f.date, temp: f.temp || (w && w.range) || '', tempIcon: f.tempIcon || (w && w.icon) || null,
    rain: !small && w && w.need && !w.stale ? '要帶傘' : '', stale: !!(w && w.stale), // grey: hours old
    items: small ? [] : next, updated: small ? '' : `更新 ${T.hm(ctx.now)}`,
    now: ctx.now,
  };
}

function header(ui, theme, w, m) {
  const r = ui.row(w, { gap: 5 });
  ui.icon(r, m.icon, 13, theme(m.tone));
  ui.text(r, m.label, 13, theme(m.tone === 'gray' ? 'secondary' : m.tone), { weight: 'semibold', scale: 0.7 });
  ui.fill(r);
  if (m.date) ui.text(r, m.date, 12, theme('secondary'), { weight: 'medium' });
  if (m.tempIcon) ui.icon(r, m.tempIcon, 13, theme('secondary'));
  if (m.temp) ui.text(r, m.temp, 12.5, theme(m.stale ? 'gray' : 'primary'), { weight: 'semibold' });
  if (m.rain) ui.text(r, m.rain, 12, theme('orange'), { weight: 'semibold' });
}

// The big line, what it is about and where, and at the bottom how long it still takes.
function lead(ui, theme, col, m, width) {
  const cjk = /[\u3400-\u9fff]/.test(m.big);
  const line = ui.row(col, { gap: 3, align: 'bottom' });
  const room = width - (m.unit ? 24 : 0);
  ui.text(line, m.big, fitSize(m.big, room, cjk ? 38 : 46, 24, 'bold'), theme('primary'), { weight: 'bold', scale: 0.6 });
  if (m.unit) { const u = ui.row(line, { pad: [0, 0, 6, 0] }); ui.text(u, m.unit, 17, theme('secondary'), { weight: 'semibold' }); }
  ui.fill(line);
  ui.text(col, m.name, 15.5, theme('primary'), { weight: 'semibold', scale: 0.7 });
  if (m.sub) { ui.space(col, 1); ui.text(col, m.sub, 12, theme('secondary'), { scale: 0.7 }); }
  ui.fill(col);
  const foot = ui.row(col, { gap: 5 });
  if (m.target) {
    ui.timer(foot, m.target, m.now, 13.5, theme('primary'), { weight: 'semibold', design: 'Rounded', h: 17 });
    ui.text(foot, m.verb, 12, theme('secondary'), { scale: 0.7 });
  } else if (m.after) { // small: what comes after it
    ui.text(foot, m.after.title, 12, theme('primary'), { weight: 'medium', scale: 0.7 });
    ui.text(foot, m.after.when, 12, theme('secondary'), { scale: 0.7 });
  } else if (m.note) ui.text(foot, m.note, 12, theme('secondary'), { scale: 0.7 });
  ui.fill(foot);
  if (m.progress != null && m.family !== 'small' && !(m.target - m.now >= 36000000)) ui.meter(foot, m.progress, { w: m.target ? 44 : 56, h: 4, color: theme(m.tone), track: theme('track') });
}

function list(ui, theme, col, m) {
  if (!m.items.length) { ui.fill(col); ui.text(col, '接下來沒有別的事', 13, theme('secondary')); }
  m.items.forEach((i, n) => {
    if (n) ui.fill(col);
    const r = ui.row(col, { gap: 8 });
    ui.block(r, 3, 27, theme(i.tone === 'gray' ? 'tint:gray' : i.tone), 1.5);
    const t = ui.col(r);
    ui.text(t, i.title, 13.5, theme('primary'), { weight: 'medium', scale: 0.7 });
    ui.text(t, i.when, 11.5, theme(['red', 'orange'].includes(i.tone) ? i.tone : 'secondary'), { weight: ['red', 'orange'].includes(i.tone) ? 'semibold' : 'regular', scale: 0.7 });
    ui.fill(r);
  });
  ui.fill(col);
  const foot = ui.row(col);
  ui.fill(foot);
  ui.text(foot, m.updated, 9, theme('tertiary'));
}

function drawCompact(sc, m) {
  const ui = createUi(sc);
  const theme = makeTheme(sc);
  const w = new sc.ListWidget();
  w.backgroundColor = theme('bg');
  const small = m.family === 'small';
  w.setPadding(...(small ? [14, 15, 14, 14] : [14, 16, 14, 16]));
  header(ui, theme, w, m);
  ui.space(w, small ? 5 : 6);
  if (small) lead(ui, theme, ui.col(w), m, 126);
  else {
    const body = ui.row(w, { gap: 14, align: 'top' });
    lead(ui, theme, ui.col(body, { w: LEFT }), m, LEFT);
    list(ui, theme, ui.col(body), m);
  }
  return w;
}

module.exports = { compactModel, drawCompact };
