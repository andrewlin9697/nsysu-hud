'use strict';
// Entry point of dist/NSYSU-HUD.js. install/HUD-Loader.js downloads the bundle and calls run().

const T = require('../lib/time');
const C = require('./constants');
const { loadConfig, loadWidgetData, loadLiveYoubike } = require('./data');
const { buildContext } = require('./context');
const { buildLayout } = require('./layout');
const { renderWidget, renderError, makeTheme } = require('./render-widget');
const { createApp } = require('./app');
const { createScriptableAdapter } = require('./adapter-scriptable');
const { currentStyle, neededArt, renderLarge, wearing } = require('./large');
const { loadArt } = require('./art');
const { renderLock } = require('./lock');
const { cleanState, applyAction } = require('./state');
const { PREFIX, reminderPlan, planSignature } = require('./reminders');
const DEFAULTS = require('./config-defaults');
const HIDDEN = require('./hidden');
const { nextBoundary } = require('./mode');
const { SHOW_BEFORE_MIN } = require('./leave');
const { NAMES: STYLE_NAMES } = require('./rotation');
const { createWebApp } = require('./webapp');
const { STUDY_ID, foodsOf } = require('./tools');
const { settle, gameView } = require('./game');
const { closeCard, FROM: CLOSE_FROM } = require('./close-card');
const { busySpans, afterBusy } = require('./quiet');
const { normalizeEvent, isSkippedCalendar } = require('./countdown');
const { describe } = require('./focus');
const { parseAdd, makeAdd, toEvent } = require('./quick-add');
const { checkUpdate } = require('./update');

/* global __HUD_BUILD__ */
const BUILD = typeof __HUD_BUILD__ !== 'undefined' ? __HUD_BUILD__ : { version: 'dev', hash: 'dev' };

// Scriptable classes are globals on the phone; tests pass fakes via opts.globals.
function scriptableGlobals() {
  const pick = (get) => {
    try {
      return get();
    } catch (e) {
      return undefined;
    }
  };
  /* eslint-disable no-undef */
  return {
    ListWidget: pick(() => ListWidget),
    Color: pick(() => Color),
    Font: pick(() => Font),
    SFSymbol: pick(() => SFSymbol),
    Size: pick(() => Size),
    Point: pick(() => Point),
    Rect: pick(() => Rect),
    Path: pick(() => Path),
    DrawContext: pick(() => DrawContext),
    LinearGradient: pick(() => LinearGradient),
    Reminder: pick(() => Reminder),
    Location: pick(() => Location),
    URLScheme: pick(() => URLScheme),
    Request: pick(() => Request),
    FileManager: pick(() => FileManager),
    Calendar: pick(() => Calendar),
    CalendarEvent: pick(() => CalendarEvent),
    Notification: pick(() => Notification),
    Timer: pick(() => Timer),
    Script: pick(() => Script),
    UITable: pick(() => UITable),
    UITableRow: pick(() => UITableRow),
    UITableCell: pick(() => UITableCell),
    Alert: pick(() => Alert),
    Safari: pick(() => Safari),
    WebView: pick(() => WebView),
    Data: pick(() => Data),
    Speech: pick(() => Speech),
    config: pick(() => config),
    args: pick(() => args),
  };
  /* eslint-enable no-undef */
}

const FAMILIES = new Set(['small', 'medium', 'large', 'accessoryRectangular', 'accessoryCircular', 'accessoryInline']);

function familyOf(cfg) {
  const f = cfg && cfg.widgetFamily;
  if (FAMILIES.has(f)) return f;
  if (f === 'extraLarge' || f === 'extraLargePortrait') return 'large';
  return 'small';
}

async function applyNotification(adapter, ctx) {
  const plan = ctx.weather.notification;
  if (!plan) return; // no forecast → leave whatever is scheduled
  try {
    if (plan.action === 'schedule') await adapter.scheduleNotification(plan);
    else await adapter.cancelNotification(plan.id);
  } catch (e) {
    if (adapter.log) adapter.log(`帶傘提醒設定失敗：${e.message}`);
  }
}

// Class and exam reminders.
async function applyReminders(adapter, ctx, link) {
  if (!adapter.pendingIds) return;
  // Without the calendar an exam could be missing from the plan: keep what is already scheduled.
  if (ctx.countdown.error) return;
  try {
    // Only what changed is touched, so a reminder that is about to go off is never taken away.
    const plan = reminderPlan(ctx).map((n) => ({ ...n, url: n.url || link(n.tab) }));
    const want = Object.fromEntries(plan.map((n) => [n.id, planSignature([n])]));
    const last = adapter.readCache('reminder-plan');
    const had = last && last.json && typeof last.json === 'object' ? last.json : {};
    const pending = await adapter.pendingIds(PREFIX);
    const stale = pending.filter((id) => want[id] == null || want[id] !== had[id]);
    const fresh = plan.filter((n) => (!pending.includes(n.id) || stale.includes(n.id)) && n.at - adapter.now() > 1000);
    if (!stale.length && !fresh.length) return;
    if (stale.length) await adapter.cancelNotifications(stale);
    for (const n of fresh) await adapter.scheduleNotification(n);
    adapter.writeCache('reminder-plan', { savedAt: ctx.now.toISOString(), json: want });
  } catch (e) {
    if (adapter.log) adapter.log(`上課／考試提醒設定失敗：${e.message}`);
  }
}

const readState = (adapter) => { const e = adapter.readCache('state'); return cleanState(e && e.json, adapter.now()); };
const writeState = (adapter, state) => adapter.writeCache('state', { savedAt: adapter.now().toISOString(), json: state });

// → true when the iPhone's list was really changed.
async function completeReminder(adapter, id, done = true) {
  if (!adapter.completeReminder) return false;
  const day = T.startOfDay(adapter.now());
  try {
    return await adapter.completeReminder(id, new Date(day.getTime() - 30 * T.DAY_MS), new Date(day.getTime() + 2 * T.DAY_MS), done);
  } catch (e) {
    if (adapter.log) adapter.log(`提醒事項沒辦法${done ? '標成完成' : '復原'}：${e.message}`);
    return false;
  }
}

// The end of a study session rings on the phone and the watch.
async function ringStudy(adapter, end, link) {
  try {
    if (!end) return await adapter.cancelNotification(STUDY_ID);
    return await adapter.scheduleNotification({ id: STUDY_ID, at: end, title: '時間到，休息一下', body: '離開椅子動一動，回來再按一次就開始下一輪。', url: link ? link('tools') : null, sound: 'complete' });
  } catch (e) {
    if (adapter.log) adapter.log(`讀書計時的提醒設定失敗：${e.message}`);
    return undefined;
  }
}

// What a tap needs to know but can't load in time: the food list, and which special view was drawn.
function tapContext(adapter) {
  const cfg = adapter.readCache('config-foods');
  const view = adapter.readCache('special-view');
  const fresh = view && T.dateKey(T.parseTime(view.savedAt) || new Date(0)) === T.dateKey(adapter.now());
  return { foods: foodsOf({ foods: (cfg && cfg.json) || DEFAULTS.foods }, readState(adapter).settings), view: fresh ? view.json : null };
}

// Ticks an item off (or takes that back). A reminder the iPhone refuses to complete stays in the list.
async function act(adapter, action, link) {
  const r = applyAction(readState(adapter), action, adapter.now(), tapContext(adapter));
  writeState(adapter, { ...r.state, tappedAt: adapter.now().toISOString() });
  if (r.study !== undefined) await ringStudy(adapter, r.study, link);
  if (r.complete && !(await completeReminder(adapter, r.complete))) {
    const s = readState(adapter);
    const done = { ...s.done };
    delete done[`rem:${r.complete}`];
    writeState(adapter, { ...s, done, lastDone: null });
  }
  if (r.reopen) await completeReminder(adapter, r.reopen, false);
  return r;
}

// Touching the data once makes iOS show its permission question (only possible inside the app).
async function askPermission(adapter, key) {
  try {
    if (key === 'remindersOn') await adapter.reminders(adapter.now(), new Date(adapter.now().getTime() + T.DAY_MS));
    if (key === 'locationOn') await adapter.location({ timeout: 60000 }); // the question itself takes a while
    if (key === 'notify') await adapter.askNotifications();
    return true;
  } catch (e) {
    return false;
  }
}

// First time in the app: ask for notifications and reminders right away, and for the location once the
// break is near. Asked on top of the open dashboard, so a question left unanswered doesn't block it.
async function firstRunPermissions(adapter, loaded) {
  const s = readState(adapter);
  const patch = {};
  if (!s.notifyAsked && adapter.askNotifications) Object.assign(patch, { notifyAsked: true, notifyFailed: !(await askPermission(adapter, 'notify')) });
  if (!s.remindersAsked && adapter.reminders) Object.assign(patch, { remindersAsked: true, remindersOn: await askPermission(adapter, 'remindersOn') });
  const sem = loaded.cfg.semester || {};
  const soon = sem.winterBreakStart && T.addDays(loaded.ctx.today, 7) >= sem.winterBreakStart && loaded.ctx.today < (sem.nextSemesterStart || '9999');
  if (!s.locationAsked && soon && adapter.location) Object.assign(patch, { locationAsked: true, locationOn: await askPermission(adapter, 'locationOn') });
  if (!Object.keys(patch).length) return false;
  writeState(adapter, { ...readState(adapter), ...patch });
  return !!(patch.remindersOn || patch.locationOn);
}

// opts: { forceRefresh: refetch live data, forceConfig: re-download config/*.json too,
//         cacheOnly: whatever is cached will do, quick: short waits (widget) }
async function load(adapter, opts = {}) {
  const state = readState(adapter);
  const how = { cacheOnly: !!opts.cacheOnly, quick: !!opts.quick };
  // A new build comes with its own settings files: don't pair it with ones from up to six hours ago.
  const seen = adapter.readCache('build');
  const first = !opts.cacheOnly && BUILD.hash !== 'dev' && !(seen && seen.json === BUILD.hash);
  const cfg = await loadConfig(adapter, { ...how, forceRefresh: !!opts.forceConfig || first });
  if (first) adapter.writeCache('build', { savedAt: adapter.now().toISOString(), json: BUILD.hash });
  const data = await loadWidgetData(adapter, cfg, { ...how, forceRefresh: !!opts.forceRefresh, state });
  // Something may have been ticked off while the network was busy: draw with the state of now.
  const latest = readState(adapter);
  return { cfg, data, state: latest, ctx: buildContext(adapter.now(), cfg, { ...data, state: latest }) };
}

// 打王記分: exams that are over turn into treasure. The first time, this term's earlier ones count too.
async function settleGame(adapter, loaded) {
  const { ctx, cfg } = loaded;
  try {
    const now = adapter.now();
    const s = readState(adapter);
    const name = (d) => (d.course && d.type ? `${d.course.short || d.name} ${d.type}` : d.title);
    const entry = (e, d) => ({ id: `cal:${e.title}|${e.startKey}`, name: name(d), end: e.allDay ? T.at(e.lastKey, '18:00') : e.end });
    let past = null;
    const from = cfg.semester && cfg.semester.classesStart;
    if (!s.game.seeded && from && !ctx.countdown.error) {
      const events = await adapter.calendarEvents(T.at(from), now);
      past = (events || []).filter((e) => !isSkippedCalendar(e.calendar)).map((e) => normalizeEvent(e, s.settings.kinds)).filter((e) => e && e.kind === 'exam' && !e.uncertain && e.end <= now).map((e) => entry(e, describe(e, ctx.courses)));
    }
    const ahead = ctx.countdown.error ? null : ctx.examList.filter(({ e }) => !e.uncertain).map(({ e, d }) => entry(e, d));
    const { game } = settle(s.game, ahead, now, past, s.settings.kinds);
    if (game === s.game) return;
    writeState(adapter, { ...s, game });
    ctx.game = gameView(game, now, ctx.game.chest);
  } catch (e) {
    if (adapter.log) adapter.log(`寶物結算失敗：${e.message}`);
  }
}

// 收盤小卡: sent by the first refresh after the close, once a day; in class it waits until the class is over.
async function sendCloseCard(adapter, ctx, link) {
  if (ctx.settings.off && ctx.settings.off.close) return;
  const card = closeCard(ctx);
  const last = card && adapter.readCache('close-card');
  if (!card || (last && last.json === card.key)) return;
  try {
    await adapter.scheduleNotification({ ...card, at: afterBusy(new Date(adapter.now().getTime() + 3000), busySpans(ctx)), url: link(card.tab), sound: 'default' });
    adapter.writeCache('close-card', { savedAt: ctx.now.toISOString(), json: card.key });
  } catch (e) {
    if (adapter.log) adapter.log(`收盤小卡送不出去：${e.message}`);
  }
}

// 快速新增: writes a draft into the calendar. → { ok, message }
async function addToCalendar(adapter, draft) {
  if (!draft || !draft.ok) return { ok: false, message: draft && draft.missing.includes('date') ? '聽不出是哪一天，請說「微積分小考 下週三早上十點」' : '聽不懂要加什麼，請說「微積分小考 下週三早上十點」' };
  const e = toEvent(draft);
  try {
    const same = (await adapter.calendarEvents(e.start, new Date(Math.max(+e.end, +e.start + 60000)))).some((x) => x.title === e.title && Math.abs(new Date(x.start) - e.start) < 60000);
    if (same) return { ok: true, message: `行事曆裡已經有了：${draft.say}` };
    await adapter.addCalendarEvent(e);
    return { ok: true, message: `已加進行事曆：${draft.say}` };
  } catch (x) {
    return { ok: false, message: `沒有加成功：${x.message}。請到 iPhone 設定 → Scriptable，打開「行事曆」的完整取用權限` };
  }
}

// 捷徑 / Siri: the text it hands over is what to add. → what Siri says back
async function runShortcut(sc, adapter, text, config) {
  const cfg = await loadConfig(adapter, { quick: true });
  const r = await addToCalendar(adapter, parseAdd(text, adapter.now(), cfg.courses));
  if (config.runsWithSiri && sc.Speech) sc.Speech.speak(r.message);
  sc.Script.setShortcutOutput(r.message);
  sc.Script.complete();
  return { shortcut: r.message, ok: r.ok };
}

// Opens this script in the app, on a given tab.
function linkMaker(sc) {
  let base = null;
  try {
    base = sc.URLScheme.forRunningScript();
  } catch (e) {
    try {
      base = `scriptable:///run/${encodeURIComponent(sc.Script.name())}`;
    } catch (e2) {
      base = null;
    }
  }
  return (tab) => (base ? `${base}${base.includes('?') ? '&' : '?'}tab=${encodeURIComponent(tab || 'agenda')}` : null);
}

function refreshAt(ctx) {
  const soon = new Date(ctx.now.getTime() + 15 * 60000);
  const boundary = nextBoundary(ctx.now, ctx.courses, ctx.cfg.semester || {});
  // Also redraw right after the hero's moment has passed ("下課", "開放預約"…).
  const { leave, ticket, study, stocks } = ctx;
  const close = T.at(ctx.today, CLOSE_FROM + 1);
  const marks = [ctx.focus.hero.at, leave && T.addMinutes(leave.at, -SHOW_BEFORE_MIN), leave && leave.at, leave && leave.startAt, ticket && ticket.departAt, study.endsAt, stocks.status && stocks.status.open ? close : null];
  const times = [soon, boundary, ...marks.filter((d) => d && d > ctx.now)].map((d) => d.getTime());
  return new Date(Math.max(Math.min(...times), ctx.now.getTime() + 60000));
}

// If iOS killed the widget while it was drawing a style (memory), the note left here says which one.
// After two such crashes that style sits out for a few days, so the widget can't stay blank.
function checkGuard(adapter, state) {
  const g = adapter.readCache('render-guard');
  if (!g || !g.json || !g.json.busy) return state;
  const { style, n = 1 } = g.json;
  if (n < 2) return state;
  const next = { ...state, badStyles: { ...state.badStyles, [style]: T.addDays(T.dateKey(adapter.now()), 3) } };
  adapter.writeCache('render-guard', { savedAt: adapter.now().toISOString(), json: { style, busy: false, n: 0 } });
  writeState(adapter, next);
  return next;
}
function guard(adapter, style, busy) {
  const g = adapter.readCache('render-guard');
  const same = g && g.json && g.json.style === style && g.json.busy;
  adapter.writeCache('render-guard', { savedAt: adapter.now().toISOString(), json: { style, busy, n: busy ? (same ? (g.json.n || 1) + 1 : 1) : 0 } });
}

// The large widget in today's style; any problem falls back to the original layout.
async function drawLarge(sc, adapter, loaded, opts = {}) {
  const { ctx } = loaded;
  const state = opts.forced ? loaded.state : checkGuard(adapter, loaded.state);
  const link = linkMaker(sc);
  const style = currentStyle(ctx, state, opts.forced);
  if (!opts.forced) {
    // 換風格 has to know which special view it puts away; a rainy day stays one until midnight.
    const seen = adapter.readCache('special-view');
    if (((seen && seen.json) || null) !== (style.view || null)) adapter.writeCache('special-view', { savedAt: ctx.now.toISOString(), json: style.view || null });
    if (style.reason === '下雨' && !state.auto) writeState(adapter, { ...readState(adapter), auto: { date: ctx.today, name: style.name } });
  }
  let problem = null;
  if (style.name !== 'classic') {
    try {
      const view = opts.forced ? { ...state, tab: 'main' } : state;
      const wanted = neededArt(ctx, style, view.tab, view);
      const art = await loadArt(adapter, wanted, { timeout: opts.forced ? 15 : 8 });
      // From here on it is drawing only: being cut off during a slow download must not count as a crash.
      if (!opts.forced) guard(adapter, style.name, true);
      const w = renderLarge(sc, ctx, { state: view, style, art, link });
      w.refreshAfterDate = refreshAt(ctx);
      return { widget: w, style: style.name, missingArt: new Set(wanted).size - Object.keys(art).length };
    } catch (e) {
      problem = `「${STYLE_NAMES[style.name] || style.name}」畫不出來：${(e && e.message) || e}`;
      if (adapter.log) adapter.log(`${problem}，先用原本的版面`);
    }
  }
  return { widget: renderWidget(buildLayout(ctx, 'large'), sc), style: 'classic', problem };
}

// Medium, small and the lock screen.
function drawOther(sc, adapter, ctx, family, param) {
  if (/^accessory/.test(family)) {
    try {
      const w = renderLock(sc, ctx, family, param);
      w.refreshAfterDate = refreshAt(ctx);
      return w;
    } catch (e) {
      if (adapter.log) adapter.log(`鎖定畫面畫不出來，先用原本的版面：${e.message}`);
    }
  }
  try {
    return renderWidget(buildLayout(ctx, family), sc);
  } catch (e) {
    if (adapter.log) adapter.log(`${family} 畫不出來，先用文字版：${e.message}`);
    return renderWidget(buildLayout(ctx, family, { plain: true }), sc);
  }
}

async function downloadBundle(sc, adapter, path) {
  const res = await adapter.fetch(C.BUNDLE_URL, { timeout: 20 });
  if (res.status !== 200 || !res.body.includes('NSYSU-HUD')) throw new Error(`下載失敗（HTTP ${res.status}）`);
  new Function('module', 'exports', res.body); // throws on a cut-off file; the old version stays then
  if (path) sc.FileManager.local().writeString(path, res.body);
}

// The loader looks for a new version once a day. After a crash that would be a long wait, so the
// newest one is fetched right away (at most once an hour) and used by the next run.
async function selfHeal(sc, adapter, path) {
  try {
    const last = adapter.readCache('self-heal');
    const at = last && T.parseTime(last.savedAt);
    if (!path || (at && adapter.now() - at < 3600000 && adapter.now() - at >= 0)) return;
    adapter.writeCache('self-heal', { savedAt: adapter.now().toISOString() });
    await downloadBundle(sc, adapter, path);
  } catch (e) {
    // still the old version, as before
  }
}

async function run(opts = {}) {
  const sc = opts.globals || scriptableGlobals();
  const config = opts.config || sc.config || {};
  const adapter = opts.adapter || createScriptableAdapter(sc);
  const inWidget = !!config.runsInWidget;
  const theme = makeTheme(sc);
  const args = opts.args || sc.args || {};
  const startedAt = Date.now();
  // The settings tab shows how the last widget run went, so a problem on the phone can be reported.
  const report = (r) => {
    try {
      adapter.writeCache('last-run', { savedAt: adapter.now().toISOString(), json: { ...r, ms: Date.now() - startedAt } });
    } catch (e) {
      // only a note
    }
  };
  try {
    // A tapped button runs the script once just to handle it; iOS then runs it again to redraw.
    if (inWidget && args.widgetAction) {
      const r = await act(adapter, args.widgetAction, linkMaker(sc));
      if (r.refresh) await load(adapter, { forceRefresh: true });
      sc.Script.complete();
      return { action: String(args.widgetAction.id || '') };
    }
    const said = !inWidget && [args.shortcutParameter, ...(Array.isArray(args.plainTexts) ? args.plainTexts : [])].find((x) => typeof x === 'string' && x.trim());
    if (said) return await runShortcut(sc, adapter, said, config);
    const notifyAll = async (s) => {
      await applyNotification(adapter, s.ctx);
      await applyReminders(adapter, s.ctx, linkMaker(sc));
      await sendCloseCard(adapter, s.ctx, linkMaker(sc));
    };
    // The dashboard opens with what is cached and fetches fresh data right after; widget refreshes respect
    // the cache times, and the redraw after a tap doesn't wait for the network at all.
    const tapped = inWidget && !!readState(adapter).tappedAt;
    const look = (every) => checkUpdate(adapter, { path: opts.path, hash: BUILD.hash, every, save: (text) => sc.FileManager.local().writeString(opts.path, text) });
    // Next to the other downloads and before any picture is in memory; the widget never waits long for it.
    const update = inWidget && !tapped ? look() : null;
    let state = await load(adapter, inWidget ? { quick: true, cacheOnly: tapped } : { cacheOnly: true });

    if (inWidget) {
      await settleGame(adapter, state);
      const family = familyOf(config);
      let style = null;
      if (family === 'large') {
        const r = await drawLarge(sc, adapter, state);
        sc.Script.setWidget(r.widget);
        if (r.style !== 'classic') guard(adapter, r.style, false);
        style = r.style;
        report({ family, style, tab: state.state.tab, problem: r.problem || null, missingArt: r.missingArt || 0 });
      } else {
        sc.Script.setWidget(drawOther(sc, adapter, state.ctx, family, args.widgetParameter));
      }
      await notifyAll(state); // after the picture, so trouble with notifications can't cost the widget
      if (update) await (adapter.atMost ? adapter.atMost(update, 3000) : update);
      sc.Script.complete();
      return { mode: state.ctx.mode.mode, family, style };
    }

    let app = null;
    const save = async (patch, opt = {}) => {
      writeState(adapter, { ...readState(adapter), ...patch });
      state = await load(adapter, opt);
      app.render();
    };
    const after = async (id) => {
      await act(adapter, { id }, linkMaker(sc));
      await save({});
    };
    // What both versions of the dashboard can do. Results come back as { ok, message }.
    const deps = {
      sc,
      theme,
      initialTab: args.queryParameters && args.queryParameters.tab,
      version: `${BUILD.version}（${BUILD.hash}）`,
      getContext: () => state.ctx,
      styleName: () => currentStyle(state.ctx, state.state).name,
      styleReason: () => currentStyle(state.ctx, state.state).reason || null,
      nextStyle: () => after('style:next'),
      wearStyle: async (name) => {
        const s = readState(adapter);
        const patch = wearing(state.ctx, s, name);
        if (!patch) return { ok: false, message: s.classicLarge ? '先關掉下面的「大尺寸改回原本的版面」' : '這一套今天畫不出來，明天再試' };
        await save(patch);
        return { ok: true };
      },
      previewWidget: async (family) => {
        const w = STYLE_NAMES[family] || family === 'large' ? (await drawLarge(sc, adapter, state, { forced: STYLE_NAMES[family] ? family : null })).widget : renderWidget(buildLayout(state.ctx, family), sc);
        if (family === 'large' || STYLE_NAMES[family]) await w.presentLarge();
        else if (family === 'medium') await w.presentMedium();
        else await w.presentSmall();
      },
      markDone: (id) => after(`done:${id}`),
      undo: () => after('undo'),
      clearDone: () => save({ done: {} }),
      act: after,
      lastRun: () => adapter.readCache('last-run'),
      flags: () => state.state,
      setFlag: async (key) => {
        const on = !state.state[key];
        const ok = on && /^(?:reminders|location)On$/.test(key) ? await askPermission(adapter, key) : true;
        if (!ok) return { ok: false, message: `到 iPhone 設定 → Scriptable，打開「${key === 'remindersOn' ? '提醒事項' : '位置'}」後再試一次。` };
        await save({ [key]: on });
        return { ok: true, message: '' };
      },
      settings: () => state.state.settings,
      saveSettings: (patch) => save({ settings: { ...readState(adapter).settings, ...patch } }),
      // "這不是考試": remembered for every entry with that title.
      fixKind: async (title, to) => {
        const { settings } = readState(adapter);
        await save({ settings: { ...settings, kinds: { ...settings.kinds, [String(title).trim()]: to === 'exam' ? 'exam' : 'event' } } });
        await settleGame(adapter, state);
        await notifyAll(state);
      },
      parseAdd: (text) => parseAdd(text, adapter.now(), state.cfg.courses),
      makeAdd: (o) => makeAdd(o, state.cfg.courses),
      addEvent: async (draft) => {
        const r = await addToCalendar(adapter, draft);
        if (r.ok) await save({});
        return r;
      },
      picture: async (name) => {
        if (!adapter.pictureUri || !/^[a-z0-9-]+\.(?:jpg|png)$/.test(String(name))) return null;
        await loadArt(adapter, [name], { timeout: 15 });
        return adapter.pictureUri(name);
      },
      loadLiveYoubike: (o) => loadLiveYoubike(adapter, state.cfg, o),
      refresh: async () => {
        state = await load(adapter, { forceRefresh: true });
        app.render();
      },
      update: async () => {
        try {
          await downloadBundle(sc, adapter, opts.path);
          state = await load(adapter, { forceRefresh: true, forceConfig: true });
          app.render();
          return { ok: true, message: '設定已重新下載；主程式會在下次執行時使用新版。' };
        } catch (e) {
          return { ok: false, message: `${e.message}。會繼續使用目前的版本。` };
        }
      },
    };
    const tell = async (title, message) => {
      const a = new sc.Alert();
      a.title = title;
      a.message = message;
      a.addAction('好');
      await a.presentAlert();
    };
    // The page in a web view; the native list stays for the switch in the settings, and in case the page
    // can't be shown.
    let closed = null;
    if (!state.state.classicApp && sc.WebView && !HIDDEN.has('webapp')) {
      try {
        app = createWebApp({ ...deps, toggleFlag: deps.setFlag, updateScript: deps.update });
        const done = app.present();
        done.catch(() => {});
        await app.loaded;
        closed = { done };
      } catch (e) {
        app = null;
        if (adapter.log) adapter.log(`新版 App 內頁打不開，先用清單：${(e && e.message) || e}`);
      }
    }
    if (!app) {
      app = createApp({
        ...deps,
        toggleFlag: async (key) => { const r = await deps.setFlag(key); if (!r.ok) await tell('還沒有權限', r.message); },
        updateScript: async () => { const r = await deps.update(); await tell(r.ok ? '更新完成' : '更新失敗', r.message); },
      });
      closed = { done: app.present() };
    }
    try {
      state = await load(adapter, { forceRefresh: true });
      await settleGame(adapter, state);
      app.render();
      await notifyAll(state);
      if (await firstRunPermissions(adapter, state)) await save({});
      if ((await look(10)) === 'new' && app.say) app.say('新版本下載好了，關掉再打開就會換上');
    } catch (e) {
      if (adapter.log) adapter.log(`更新資料時出錯：${e.message}`);
    }
    await closed.done;
    sc.Script.complete();
    return { mode: state.ctx.mode.mode, family: 'app' };
  } catch (e) {
    await selfHeal(sc, adapter, opts.path);
    if (!inWidget) throw e;
    report({ family: familyOf(config), style: null, problem: (e && e.message) || String(e) });
    sc.Script.setWidget(renderError(sc, (e && e.message) || String(e), T.hm(new Date())));
    sc.Script.complete();
    return { error: e };
  }
}

module.exports = { run, version: BUILD.version, build: BUILD, familyOf, scriptableGlobals };
