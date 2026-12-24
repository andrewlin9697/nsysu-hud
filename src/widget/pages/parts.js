'use strict';
// Shared pieces of the pages.
//
//   SIZE, BODY, WIDTH        points on the user's phone; BODY = height for cards and the gaps around them
//   header(ui, env, L, w, { icon, title, sub, right? })   the title row; right defaults to the
//                            temperature, or 復原 for a few minutes after ticking something off
//   message(ui, L, parent, { icon, title, text, tone?, url? })   a calm card for "nothing here" or
//                            "couldn't load"; it fills the height that is left
//   countdown(ui, env, parent, date, size, color)   a live timer in the pages' number font
//
// A page is header, SIZE.gap, cards with SIZE.gap (or ui.fill) between them, and one more gap at the
// end: pages.js adds the button bar. Text in a column isn't squeezed by the preview as it is on the
// phone, so give narrow columns a size from draw.js fitSize().

// Points on the user's phone (352 × 351). Other iPhones differ by a few points, which the flexible
// spacers take up; text is measured against the narrowest one.
const SIZE = { h: 351, pad: 12, side: 14, bar: 28, header: 20, gap: 8 };
// What is left for cards and the gaps around them.
const BODY = SIZE.h - 2 * SIZE.pad - SIZE.bar - SIZE.header;
const WIDTH = 324;

// o: { icon, title, sub, right: { icon, text, muted } | undefined → the temperature }
function header(ui, env, L, w, o) {
  const f = env.ctx.focus;
  const p = L.page;
  const row = ui.row(w, { h: SIZE.header });
  ui.icon(row, o.icon, 16, p.tone(L.accent, 3));
  ui.space(row, 6);
  ui.text(row, o.title, 16, p.text, { weight: 'bold', scale: 0.8 });
  if (o.sub) {
    ui.space(row, 7);
    ui.text(row, o.sub, 12, p.sec, { weight: 'medium', scale: 0.7 });
  }
  ui.fill(row);
  // Right after a circle was tapped, the corner offers to take it back.
  if (env.state && env.state.lastDone && (env.tab === 'agenda' || env.tab === 'class')) {
    const undo = ui.row(row, { h: SIZE.header, r: SIZE.header / 2, gap: 3, bg: L.card.bg, pad: [0, 8, 0, 8] });
    ui.icon(undo, 'arrow.uturn.backward', 11, L.card.tone(L.accent, 3));
    ui.text(undo, '復原', 12, L.card.text, { weight: 'semibold' });
    ui.tap(undo, { id: 'undo' }, '復原', env.link('agenda'));
    return row;
  }
  const r = o.right || (f.temp ? { icon: f.tempIcon, text: f.temp } : null);
  if (!r) return row;
  const side = ui.row(row, { h: SIZE.header, gap: 4 });
  if (r.icon) ui.icon(side, r.icon, 14, p.sec);
  ui.text(side, r.text, r.muted ? 11 : 13.5, r.muted ? p.ter : p.text, r.muted ? {} : { weight: 'semibold' });
  ui.tap(side, { url: env.link('weather') }, '天氣');
  return row;
}

// A live countdown in the pages' number font.
const countdown = (ui, env, parent, at, size, color, o = {}) => ui.timer(parent, at, env.now, size, color, { design: 'Rounded', weight: 'medium', ...o });

// A calm card for "nothing here" or "couldn't load": icon, one line, one explanation. Fills the height.
function message(ui, L, parent, o) {
  const c = L.box(parent, L.card, { pad: [10, 16, 10, 16] });
  ui.fill(c);
  ui.centered(c, (r) => ui.icon(r, o.icon, 34, o.tone ? L.card.tone(o.tone, 3) : L.card.tone(L.accent, 3)));
  ui.space(c, 10);
  ui.centered(c, (r) => ui.text(r, o.title, 17, L.card.text, { weight: 'semibold', scale: 0.7 }));
  if (o.text) {
    ui.space(c, 4);
    ui.centered(c, (r) => ui.text(r, o.text, 12.5, L.card.sec, { lines: 2, scale: 0.7 }));
  }
  ui.fill(c);
  if (o.url) ui.tap(c, { url: o.url }, o.title);
  return c;
}

module.exports = { SIZE, BODY, WIDTH, header, message, countdown };
