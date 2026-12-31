'use strict';
// The large widget: today's style (or the dim night view, or an opened page), always with a way back
// to the original layout if anything in here fails.

const T = require('../lib/time');
const { createUi } = require('./ui');
const { addBar } = require('./bar');
const { styleFor } = require('./rotation');
const { autoStyle, specialView, newYearNight } = require('./special');
const pages = require('./pages');

const STYLES = {
  aurora: require('./styles/aurora'),
  wave: require('./styles/wave'),
  orbit: require('./styles/orbit'),
  bay: require('./styles/bay'),
  rpg: require('./styles/rpg'),
  play: require('./styles/play'),
  poster: require('./styles/poster'),
  bento: require('./styles/bento'),
  night: require('./styles/night'),
  campus: require('./styles/campus'),
  leave: require('./styles/campus').leave,
  metro: require('./styles/metro'),
  neon: require('./styles/neon'),
  ticket: require('./styles/ticket'),
  xmas: require('./styles/festival').scene('xmas'),
  fire: require('./styles/festival').scene('fire'),
  spring: require('./styles/festival').scene('spring'),
  school: require('./styles/festival').scene('school'),
};

// Which style is on: the dim night view from midnight to 06:00 (until 換風格 is tapped), a special view
// (time to go, train ticket), the look of a special day, otherwise the rotation.
// → { name, index, day, base?: the style underneath, view?: id of a special view, reason? }
function currentStyle(ctx, state, forced) {
  if (forced) return { name: forced, day: 0 };
  if (state && state.classicLarge) return { name: 'classic', index: 0, day: 0 };
  const auto = autoStyle(ctx, state);
  const s = styleFor(ctx.today, ctx.cfg.styles, state, auto && auto.name);
  if (s.first) s.reason = auto.reason;
  if (s.name === 'classic') return s;
  const fine = (name) => !(state && ((state.badStyles || {})[name] || '') >= ctx.today);
  const day = Math.abs(T.diffDays('2026-12-23', ctx.today)); // another tint every night
  const party = s.first && s.name === 'fire' && newYearNight(ctx.now);
  if (ctx.focus.night && !party && !(state && state.awake === ctx.today) && fine('night')) return { ...s, name: 'night', base: s.name, day };
  const v = specialView(ctx, state);
  if (v && fine(v.name)) return { ...s, name: v.name, base: s.name, view: v.id, day };
  return s;
}

// What to save so that the large widget wears `name` today: as many taps on 換風格 as it takes to get there,
// with the dim night view or a special view put away. null: that one can't be shown today.
function wearing(ctx, state, name) {
  const patch = { awake: ctx.focus.night ? ctx.today : state.awake, hidden: currentStyle(ctx, state).view || state.hidden, play: null, tab: 'main', tabAt: null };
  for (let n = 0; n < 40; n++) {
    const p = { ...patch, style: { date: ctx.today, n } };
    if (currentStyle(ctx, { ...state, ...p }).name === name) return p;
  }
  return null;
}

/**
 * opts: { state, style: { name, day }, art: { file: Image }, link(tab) → url }
 * env, as styles and pages see it: { ctx, now, day, tab, art, state, link, bar(widget, look) }
 */
function makeEnv(sc, ctx, opts = {}) {
  const ui = createUi(sc, { actions: !(opts.state && opts.state.tapOpensApp) });
  const env = {
    ctx,
    now: ctx.now,
    day: Math.abs((opts.style && opts.style.day) || 0),
    tab: (opts.state && opts.state.tab) || 'main',
    art: opts.art || {},
    state: opts.state || { done: {} },
    link: opts.link || (() => null),
  };
  env.bar = (w, look) => addBar(ui, w, env, look);
  return { ui, env };
}

function neededArt(ctx, style, tab, state) {
  const m = STYLES[style.name];
  return m && m.art && tab === 'main' ? m.art(ctx.focus, { ctx, now: ctx.now, day: Math.abs(style.day || 0), state: state || { done: {} } }) : [];
}

function renderLarge(sc, ctx, opts = {}) {
  const style = opts.style;
  const m = STYLES[style.name];
  if (!m) throw new Error(`沒有「${style.name}」這套風格`);
  const { ui, env } = makeEnv(sc, ctx, opts);
  if (env.tab === 'main') return m.render(ui, ctx.focus, env);
  return pages.render(ui, env, m.skin(ui, env));
}

module.exports = { STYLES, currentStyle, wearing, makeEnv, neededArt, renderLarge };
