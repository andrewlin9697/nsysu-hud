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
const { currentStyle, neededArt, renderLarge } = require('./large');
const { loadArt } = require('./art');
const { renderLock } = require('./lock');
const { cleanState, applyAction } = require('./state');
const { PREFIX, reminderPlan, planSignature } = require('./reminders');
const { nextBoundary } = require('./mode');
const { NAMES: STYLE_NAMES } = require('./rotation');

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
    const plan = reminderPlan(ctx).map((n) => ({ ...n, url: link(n.tab) }));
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

// Ticks an item off (or takes that back). A reminder the iPhone refuses to complete stays in the list.
async function act(adapter, action) {
  const r = applyAction(readState(adapter), action, adapter.now());
  writeState(adapter, { ...r.state, tappedAt: adapter.now().toISOString() });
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
  const cfg = await loadConfig(adapter, { ...how, forceRefresh: !!opts.forceConfig });
  const data = await loadWidgetData(adapter, cfg, { ...how, forceRefresh: !!opts.forceRefresh, state });
  return { cfg, data, state, ctx: buildContext(adapter.now(), cfg, data) };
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
  const target = ctx.focus.hero.target;
  const times = [soon, boundary, target && target > ctx.now ? target : soon].map((d) => d.getTime());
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
  return renderWidget(buildLayout(ctx, family), sc);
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
      const r = await act(adapter, args.widgetAction);
      if (r.refresh) await load(adapter, { forceRefresh: true });
      sc.Script.complete();
      return { action: String(args.widgetAction.id || '') };
    }
    const applyAll = async (s) => {
      await applyNotification(adapter, s.ctx);
      await applyReminders(adapter, s.ctx, linkMaker(sc));
    };
    // The dashboard opens with what is cached and fetches fresh data right after; widget refreshes respect
    // the cache times, and the redraw after a tap doesn't wait for the network at all.
    let state = await load(adapter, inWidget ? { quick: true, cacheOnly: !!readState(adapter).tappedAt } : { cacheOnly: true });

    if (inWidget) {
      await applyAll(state);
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
      sc.Script.complete();
      return { mode: state.ctx.mode.mode, family, style };
    }

    const save = async (patch, opt = {}) => {
      writeState(adapter, { ...readState(adapter), ...patch });
      state = await load(adapter, opt);
      app.render();
    };
    const app = createApp({
      sc,
      theme,
      initialTab: args.queryParameters && args.queryParameters.tab,
      styleName: () => currentStyle(state.ctx, state.state).name,
      nextStyle: async () => {
        writeState(adapter, applyAction(readState(adapter), { id: 'style:next' }, adapter.now()).state);
        await save({});
      },
      markDone: async (id) => {
        await act(adapter, { id: `done:${id}` });
        await save({});
      },
      clearDone: () => save({ done: {} }),
      lastRun: () => adapter.readCache('last-run'),
      flags: () => state.state,
      toggleFlag: async (key) => {
        const on = !state.state[key];
        const ok = on ? await askPermission(adapter, key) : true;
        if (ok) return save({ [key]: on });
        const a = new sc.Alert();
        a.title = '還沒有權限';
        a.message = `到 iPhone 設定 → Scriptable，打開「${key === 'remindersOn' ? '提醒事項' : '位置'}」後再試一次。`;
        a.addAction('好');
        await a.presentAlert();
        return undefined;
      },
      version: `${BUILD.version}（${BUILD.hash}）`,
      getContext: () => state.ctx,
      loadLiveYoubike: (o) => loadLiveYoubike(adapter, state.cfg, o),
      previewWidget: async (family) => {
        const w = STYLE_NAMES[family] || family === 'large' ? (await drawLarge(sc, adapter, state, { forced: STYLE_NAMES[family] ? family : null })).widget : renderWidget(buildLayout(state.ctx, family), sc);
        if (family === 'large' || STYLE_NAMES[family]) await w.presentLarge();
        else if (family === 'medium') await w.presentMedium();
        else await w.presentSmall();
      },
      refresh: async () => {
        state = await load(adapter, { forceRefresh: true });
        app.render();
      },
      updateScript: async () => {
        const a = new sc.Alert();
        try {
          await downloadBundle(sc, adapter, opts.path);
          state = await load(adapter, { forceRefresh: true, forceConfig: true });
          app.render();
          a.title = '更新完成';
          a.message = '設定已重新下載；主程式會在下次執行時使用新版。';
        } catch (e) {
          a.title = '更新失敗';
          a.message = `${e.message}\n會繼續使用目前的版本。`;
        }
        a.addAction('好');
        await a.presentAlert();
      },
    });
    const closed = app.present();
    try {
      state = await load(adapter, { forceRefresh: true });
      app.render();
      await applyAll(state);
      if (await firstRunPermissions(adapter, state)) await save({});
    } catch (e) {
      if (adapter.log) adapter.log(`更新資料時出錯：${e.message}`);
    }
    await closed;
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
