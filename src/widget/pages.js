'use strict';
// Pages opened with the buttons (行程、課表、台股、天氣), dressed in today's style.

function render(ui, env, skin) {
  const w = new ui.sc.ListWidget();
  w.setPadding(12, 14, 12, 14);
  if (skin.gradient) w.backgroundGradient = skin.gradient;
  else w.backgroundColor = skin.bg;
  ui.text(w, env.tab, 15, skin.text, { weight: 'bold' });
  ui.fill(w);
  env.bar(w, skin.bar);
  return w;
}

module.exports = { render };
