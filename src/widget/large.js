'use strict';
// The large widget: today's style (or the dim night view, or an opened page), always with a way back
// to the original layout if anything in here fails.

const T = require('../lib/time');
const { createUi } = require('./ui');
const { addBar } = require('./bar');
const { styleFor } = require('./rotation');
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

// Which style is on: the dim night view from midnight to 06:00 (until 換風格 is tapped), otherwise
// the rotation.
function currentStyle(ctx, state, forced) {
  if (!forced && state && state.classicLarge) return { name: 'classic', index: 0, day: 0 };
  const s = forced ? { name: forced, day: 0 } : styleFor(ctx.today, ctx.cfg.styles, state);
  if (!forced && s.name !== 'classic' && ctx.focus.night && !(state && (state.awake === ctx.today || ((state.badStyles || {}).night || '') >= ctx.today))) return { ...s, name: 'night', base: s.name, day: Math.abs(T.diffDays('2026-12-23', ctx.today)) }; // another tint every night
  return s;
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

module.exports = { STYLES, currentStyle, makeEnv, neededArt, renderLarge };
