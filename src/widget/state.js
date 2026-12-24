'use strict';
// What the user did on the widget: the open tab, today's style changes, finished items. Pure; the
// adapter stores it. Buttons send { id } and applyAction returns the next state.

const T = require('../lib/time');

const TABS = ['main', 'agenda', 'class', 'stocks', 'weather'];
const TAB_MINUTES = 12; // an opened tab falls back to the main view after this long
const KEEP_DONE_DAYS = 60;
const UNDO_MINUTES = 10; // how long 復原 stays after ticking something off
const TAP_SECONDS = 45; // a redraw this soon after a tap answers from the cache
const NIGHT_END = 6 * 60; // the dim view lasts from midnight until 06:00
const FLAGS = ['remindersOn', 'remindersAsked', 'locationOn', 'locationAsked', 'notifyAsked', 'notifyFailed', 'tapOpensApp', 'classicLarge'];

function cleanState(raw, now) {
  const s = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const today = T.dateKey(now);
  const out = { tab: 'main', tabAt: null, style: null, awake: null, done: {}, lastDone: null, badStyles: {}, play: null };
  // Switches from the app: what the user allowed, and whether taps should open the app instead.
  for (const k of FLAGS) out[k] = s[k] === true;
  const tabAt = T.parseTime(s.tabAt);
  if (TABS.includes(s.tab) && tabAt && now - tabAt >= 0 && now - tabAt < TAB_MINUTES * 60000) Object.assign(out, { tab: s.tab, tabAt: tabAt.toISOString() });
  if (s.style && s.style.date === today && Number.isInteger(s.style.n)) out.style = { date: today, n: s.style.n };
  if (s.awake === today) out.awake = today;
  const tapped = T.parseTime(s.tappedAt);
  if (tapped && now - tapped >= 0 && now - tapped < TAP_SECONDS * 1000) out.tappedAt = s.tappedAt;
  if (s.play && s.play.date === today && Number.isInteger(s.play.n) && T.parseTime(s.play.at) && now - T.parseTime(s.play.at) < TAB_MINUTES * 60000) out.play = s.play;
  for (const [id, at] of Object.entries(s.done && typeof s.done === 'object' ? s.done : {})) {
    const t = T.parseTime(at);
    // Reminders are read from the iPhone every time, so there the tick only has to last as long as 復原:
    // if completing it failed, or it repeats, it comes back.
    if (t && now - t < (id.startsWith('rem:') ? UNDO_MINUTES * 60000 : KEEP_DONE_DAYS * T.DAY_MS)) out.done[id] = at;
  }
  const l = s.lastDone;
  const lastAt = l && T.parseTime(l.at);
  if (lastAt && out.done[l.id] && now - lastAt >= 0 && now - lastAt < UNDO_MINUTES * 60000) out.lastDone = { id: String(l.id), at: l.at };
  for (const [k, until] of Object.entries(s.badStyles && typeof s.badStyles === 'object' ? s.badStyles : {})) if (String(until) >= today) out.badStyles[k] = until;
  return out;
}

// → { state, refresh, complete, reopen } — refresh: refetch live data; complete / reopen: the id of an
// iPhone reminder to tick off, or to bring back.
function applyAction(state, action, now) {
  const id = String((action && action.id) || '');
  const next = { ...state, done: { ...state.done } };
  const today = T.dateKey(now);
  if (id.startsWith('tab:')) {
    const tab = id.slice(4);
    if (TABS.includes(tab)) Object.assign(next, { tab, tabAt: tab === 'main' ? null : now.toISOString() });
    return { state: next };
  }
  if (id === 'style:next') {
    // In the dim night view the first tap brings back today's style; further taps change it.
    if (T.parts(now).minutes < NIGHT_END && state.awake !== today) next.awake = today;
    else next.style = { date: today, n: (state.style && state.style.date === today ? state.style.n : 0) + 1 };
    Object.assign(next, { tab: 'main', tabAt: null, play: null });
    return { state: next };
  }
  if (id === 'play:next' || id === 'play:prev') {
    const n = (state.play ? state.play.n : 0) + (id === 'play:next' ? 1 : -1);
    next.play = n > 0 ? { date: today, n, at: now.toISOString() } : null;
    return { state: next };
  }
  if (id.startsWith('done:')) {
    const item = id.slice(5);
    next.done[item] = now.toISOString();
    next.lastDone = { id: item, at: now.toISOString() };
    if (state.tab !== 'main') next.tabAt = now.toISOString();
    return { state: next, complete: item.startsWith('rem:') ? item.slice(4) : null };
  }
  if (id === 'undo') {
    const last = state.lastDone && state.lastDone.id;
    if (!last) return { state: next };
    delete next.done[last];
    next.lastDone = null;
    if (state.tab !== 'main') next.tabAt = now.toISOString();
    return { state: next, reopen: last.startsWith('rem:') ? last.slice(4) : null };
  }
  if (id === 'refresh') return { state: next, refresh: true };
  return { state: next };
}

module.exports = { TABS, NIGHT_END, cleanState, applyAction };
