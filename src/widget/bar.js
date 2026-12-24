'use strict';
// The row of buttons along the bottom of the large widget. On the main view it opens a page, changes
// the style or refreshes; on a page it switches between pages. The tools page has an icon. `look` adapts it to the style.

const HIDDEN = require('./hidden');

const TABS = [['main', '重點'], ['agenda', '行程'], ['class', '課表'], ['stocks', '台股'], ['weather', '天氣']];
const HEIGHT = 28;

/**
 * look: { bg, fg, onBg, onFg, r, font } — hex strings may carry alpha as [hex, alpha]
 * env:  { tab, link(tab) }
 */
function addBar(ui, w, env, look = {}) {
  const col = (v, d) => { const x = v || d; return Array.isArray(x) ? ui.c(...x) : ui.c(x); };
  const bg = col(look.bg, ['#FFFFFF', 0.13]);
  const fg = col(look.fg, ['#FFFFFF', 0.86]);
  const onBg = col(look.onBg, '#FFFFFF');
  const onFg = col(look.onFg, '#111111');
  const r = look.r == null ? HEIGHT / 2 : look.r;
  const line = ui.row(w, { gap: 5, h: HEIGHT });
  const main = env.tab === 'main';
  const cell = (id, label, draw, on, width) => {
    const s = ui.row(line, { h: HEIGHT, w: width || 0, r, bg: on ? onBg : bg });
    if (!width) ui.fill(s);
    draw(s, on ? onFg : fg);
    if (!width) ui.fill(s);
    const tab = id.startsWith('tab:') ? id.slice(4) : '';
    ui.tap(s, { id }, label, env.link(tab));
  };
  for (const [tab, name] of TABS) {
    if (main && tab === 'main') continue;
    cell(`tab:${tab}`, name, (s, f) => ui.text(s, name, 12.5, f, { weight: 'semibold', scale: 0.8 }), tab === env.tab);
  }
  const symbol = (id, label, name, on) => cell(id, label, (s, f) => { ui.fill(s); ui.icon(s, name, 14, f); ui.fill(s); }, on, 32);
  if (!HIDDEN.has('tools')) symbol('tab:tools', '工具', 'timer', env.tab === 'tools');
  if (main) symbol('style:next', '換風格', 'paintbrush.fill', false);
  symbol('refresh', '重新整理', 'arrow.clockwise', false);
  return line;
}

module.exports = { addBar, TABS, HEIGHT };
