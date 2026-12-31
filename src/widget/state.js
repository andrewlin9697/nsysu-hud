'use strict';
// What the user did on the widget: the open tab, today's style changes, finished items. Pure; the
// adapter stores it. Buttons send { id } and applyAction returns the next state.

const T = require('../lib/time');
const G = require('./game');
const { pickFood } = require('./tools');

const TABS = ['main', 'agenda', 'class', 'stocks', 'weather', 'tools'];
const TAB_MINUTES = 12; // an opened tab falls back to the main view after this long
const KEEP_DONE_DAYS = 60;
const UNDO_MINUTES = 10; // how long 復原 stays after ticking something off
const TAP_SECONDS = 45; // a redraw this soon after a tap answers from the cache
const NIGHT_END = 6 * 60; // the dim view lasts from midnight until 06:00
const FLAGS = ['remindersOn', 'remindersAsked', 'locationOn', 'locationAsked', 'notifyAsked', 'notifyFailed', 'tapOpensApp', 'classicLarge', 'classicApp'];
const SWITCHES = ['leave', 'sunset', 'close', 'word', 'select', 'autoStyle', 'ticket']; // all on until switched off

// What the user chose in the app: { dorm, walk: { EC: 9 }, foods: [names] | null, off: { sunset: true },
// kinds: { '計概 期末考卷查閱': 'event' } — titles that were taken for an exam and aren't, or the other way round }
function cleanSettings(raw) {
  const s = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const walk = {};
  for (const [k, n] of Object.entries(s.walk && typeof s.walk === 'object' ? s.walk : {})) if (/^[A-Z]{2}$/.test(k) && Number.isFinite(n) && n >= 1 && n <= 90) walk[k] = Math.round(n);
  const foods = Array.isArray(s.foods) ? s.foods.map((x) => String(x || '').trim().slice(0, 20)).filter((x, i, a) => x && a.indexOf(x) === i).slice(0, 80) : null;
  const off = {};
  for (const k of SWITCHES) if (s.off && s.off[k] === true) off[k] = true;
  const kinds = Object.fromEntries(Object.entries(s.kinds && typeof s.kinds === 'object' ? s.kinds : {}).filter(([k, v]) => k.trim() && k.length <= 200 && (v === 'exam' || v === 'event')).slice(-80));
  return { dorm: /^[a-z]+$/.test(String(s.dorm || '')) ? s.dorm : null, walk, foods: foods && foods.length ? foods : null, off, kinds };
}

// A session that ran to its end counts by itself, even if nothing looked at the state in between.
function cleanStudy(s, out, now) {
  const oldest = T.addDays(T.dateKey(now), -20);
  for (const [key, n] of Object.entries(s.studyLog && typeof s.studyLog === 'object' ? s.studyLog : {})) if (/^\d{4}-\d{2}-\d{2}$/.test(key) && key >= oldest && Number.isFinite(n) && n > 0) out.studyLog[key] = Math.round(n);
  const start = s.study && T.parseTime(s.study.startedAt);
  const minutes = s.study && s.study.minutes;
  if (!start || !Number.isFinite(minutes) || minutes <= 0 || minutes > 240 || start > now) return;
  const end = new Date(start.getTime() + minutes * 60000);
  if (end > now) out.study = { startedAt: start.toISOString(), minutes };
  else if (now - end < 2 * T.DAY_MS) {
    const key = T.dateKey(start);
    out.studyLog[key] = (out.studyLog[key] || 0) + minutes;
    out.game = G.gain(out.game, minutes, end);
  }
}

function cleanState(raw, now) {
  const s = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const today = T.dateKey(now);
  const out = { tab: 'main', tabAt: null, style: null, awake: null, done: {}, lastDone: null, badStyles: {}, play: null, settings: cleanSettings(s.settings), game: G.cleanGame(s.game), study: null, studyLog: {}, food: null, hidden: null, auto: null };
  // Switches from the app: what the user allowed, and whether taps should open the app instead.
  for (const k of FLAGS) out[k] = s[k] === true;
  cleanStudy(s, out, now);
  if (s.food && s.food.date === today && s.food.pick) out.food = { date: today, n: Number.isInteger(s.food.n) ? s.food.n : 1, pick: String(s.food.pick) };
  if (typeof s.hidden === 'string') out.hidden = s.hidden; // the special view 換風格 took away
  if (s.auto && s.auto.date === today && s.auto.name) out.auto = { date: today, name: String(s.auto.name) };
  const tabAt = T.parseTime(s.tabAt);
  // The tools page stays open while the study timer runs.
  if (TABS.includes(s.tab) && tabAt && now - tabAt >= 0 && (now - tabAt < TAB_MINUTES * 60000 || (s.tab === 'tools' && out.study))) Object.assign(out, { tab: s.tab, tabAt: tabAt.toISOString() });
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

// opts: { foods: names to choose from, view: id of the special view on screen }
// → { state, refresh, complete, reopen, study } — refresh: refetch live data; complete / reopen: the id of an
// iPhone reminder to tick off, or to bring back; study: the end of the session to ring at, or null to cancel.
function applyAction(state, action, now, opts = {}) {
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
    // The same for a special view (time to go, train ticket): the first tap only puts it away.
    else if (opts.view && state.hidden !== opts.view) next.hidden = opts.view;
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
    if (!state.done[item]) next.game = G.gain(state.game || G.emptyGame(), G.xpFor(item), now);
    next.done[item] = now.toISOString();
    next.lastDone = { id: item, at: now.toISOString() };
    if (state.tab !== 'main') next.tabAt = now.toISOString();
    return { state: next, complete: item.startsWith('rem:') ? item.slice(4) : null };
  }
  if (id === 'undo') {
    const last = state.lastDone && state.lastDone.id;
    if (!last) return { state: next };
    delete next.done[last];
    if (state.game) next.game = G.gain(state.game, -G.xpFor(last), now);
    next.lastDone = null;
    if (state.tab !== 'main') next.tabAt = now.toISOString();
    return { state: next, reopen: last.startsWith('rem:') ? last.slice(4) : null };
  }
  if (/^study:\d{1,3}$/.test(id)) {
    const minutes = Math.min(240, Math.max(1, Number(id.slice(6))));
    next.study = { startedAt: now.toISOString(), minutes };
    if (state.tab !== 'main') next.tabAt = now.toISOString();
    return { state: next, study: new Date(now.getTime() + minutes * 60000) };
  }
  if (id === 'study:stop') {
    const start = state.study && T.parseTime(state.study.startedAt);
    const spent = start ? Math.floor((now - start) / 60000) : 0;
    next.study = null;
    if (spent >= 1) {
      next.studyLog = { ...state.studyLog, [today]: ((state.studyLog || {})[today] || 0) + spent };
      next.game = G.gain(state.game || G.emptyGame(), spent, now);
    }
    if (state.tab !== 'main') next.tabAt = now.toISOString();
    return { state: next, study: null };
  }
  if (id === 'food:next') {
    const before = state.food && state.food.date === today ? state.food : null;
    const pick = pickFood(opts.foods || [], before && before.pick, now);
    next.food = pick ? { date: today, n: (before ? before.n : 0) + 1, pick } : null;
    if (state.tab !== 'main') next.tabAt = now.toISOString();
    return { state: next };
  }
  if (id === 'refresh') return { state: next, refresh: true };
  return { state: next };
}

module.exports = { TABS, SWITCHES, NIGHT_END, cleanState, cleanSettings, applyAction };
