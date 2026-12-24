'use strict';
// Pages opened with the buttons (行程、課表、台股、天氣、工具), dressed in today's style: the style gives a
// skin, pages/look.js makes sure everything on it can be read, and each page draws its own cards.

const { createLook } = require('./pages/look');
const { SIZE } = require('./pages/parts');

const PAGES = {
  agenda: require('./pages/agenda'),
  class: require('./pages/timetable'),
  stocks: require('./pages/stocks'),
  weather: require('./pages/weather'),
  tools: require('./pages/tools'),
};

/** skin: { bg | gradient, card, text, sec, ter, accent, bar } and optionally { r, border, bw } for cards */
function render(ui, env, skin) {
  const w = new ui.sc.ListWidget();
  w.setPadding(SIZE.pad, SIZE.side, SIZE.pad, SIZE.side);
  if (skin.gradient) w.backgroundGradient = skin.gradient;
  else w.backgroundColor = skin.bg;
  (PAGES[env.tab] || PAGES.agenda).render(ui, env, createLook(ui, skin), w);
  env.bar(w, skin.bar);
  return w;
}

module.exports = { render };
