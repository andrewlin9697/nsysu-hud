'use strict';
// The dock along the bottom of the large widget: one piece of glass, like the tab bar in the app. On the
// main view it opens a page, changes the style or refreshes; on a page it switches between pages and the
// open one is lit. Pages are words, actions are symbols behind a hairline. `look` adapts it to the style.

const HIDDEN = require('./hidden');

const TABS = [['main', '重點'], ['agenda', '行程'], ['class', '課表'], ['stocks', '台股'], ['weather', '天氣']];
const HEIGHT = 28;
const INSET = 2; // between the dock's edge and the lit part

/**
 * look: { bg, fg, onBg, onFg, r, edge, line } — hex strings may carry alpha as [hex, alpha]. edge: the
 *       rim, null for none; line: the hairline between pages and actions
 * env:  { tab, link(tab) }
 */
function addBar(ui, w, env, look = {}) {
  const col = (v) => (Array.isArray(v) ? ui.c(...v) : ui.c(v));
  const soft = (v, a) => [Array.isArray(v) ? v[0] : v, a];
  const text = look.fg || ['#FFFFFF', 0.9];
  const fg = col(text);
  const onBg = col(look.onBg || '#FFFFFF');
  const onFg = col(look.onFg || '#111111');
  const r = look.r == null ? HEIGHT / 2 : look.r;
  const edge = look.edge === undefined ? soft(text, 0.13) : look.edge;
  const glass = look.bg || ['#FFFFFF', 0.12];
  const clear = col(soft(glass, 0.01)); // taps need a background; this one is nowhere to be seen
  const dock = ui.row(w, { h: HEIGHT, r, bg: col(glass), ...(edge ? { border: col(edge), bw: look.bw || 0.8 } : {}) });
  const main = env.tab === 'main';
  const cell = (id, label, draw, on, width) => {
    // The whole height reacts to a tap; only the lit part is inset.
    const s = ui.row(dock, { h: HEIGHT, w: width || 0, bg: clear, ...(on ? { pad: [0, INSET, 0, INSET] } : {}) });
    const x = on ? ui.row(s, { h: HEIGHT - 2 * INSET, r: Math.max(0, r - INSET), bg: onBg }) : s;
    ui.fill(x);
    draw(x, on ? onFg : fg);
    ui.fill(x);
    ui.tap(s, { id }, label, env.link(id.startsWith('tab:') ? id.slice(4) : ''));
  };
  if (r) ui.space(dock, INSET);
  for (const [tab, name] of TABS) {
    if (main && tab === 'main') continue;
    const on = tab === env.tab;
    cell(`tab:${tab}`, name, (s, f) => ui.text(s, name, 12.5, f, { weight: on ? 'semibold' : 'medium', scale: 0.8 }), on);
  }
  ui.block(dock, 1, 12, col(look.line || soft(text, 0.22)));
  const symbol = (id, label, name, on) => cell(id, label, (s, f) => ui.icon(s, name, 13.5, f), on, main ? 31 : 33);
  if (!HIDDEN.has('tools')) symbol('tab:tools', '工具', 'timer', env.tab === 'tools');
  if (main) symbol('style:next', '換風格', 'paintbrush.fill', false);
  symbol('refresh', '重新整理', 'arrow.clockwise', false);
  if (r) ui.space(dock, INSET);
  return dock;
}

module.exports = { addBar, TABS, HEIGHT };
