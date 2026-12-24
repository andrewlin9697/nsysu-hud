'use strict';
// Placeholder until the tools page is finished.
const { header, message } = require('./parts');

function render(ui, env, L, w) {
  header(ui, env, L, w, { icon: 'timer', title: '工具' });
  ui.space(w, 8);
  message(ui, L, w, { icon: 'timer', title: '工具' });
  ui.space(w, 8);
}

module.exports = { render };
