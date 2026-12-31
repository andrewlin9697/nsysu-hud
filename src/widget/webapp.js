'use strict';
// The in-app dashboard: one HTML page in Scriptable's WebView, with the same job as the native list in
// app.js (which stays as the fallback). This file loads the page, sends it the data and does what its
// buttons ask for. The page itself is in webapp/.

const BASE = 'https://hud.local/';
const LOAD_MS = 12000; // a page that isn't there by then never comes: main.js opens the list instead
const LAST_MS = 6000; // closing the page still lets a change that has just been made finish

function createWebApp(deps) {
  // Here and not above: the widget itself never needs the page.
  const { appModel, bikeModel } = require('./webapp/model');
  const { pageHtml, json } = require('./webapp/page');
  const { sc } = deps;
  let wv = null;
  let open = false;
  let changes = Promise.resolve();
  const sent = new Set();
  const asked = new Map();

  // Scriptable has no setTimeout. The set keeps running timers from being collected.
  const timers = new Set();
  const after = (ms, fn) => {
    if (!sc.Timer) return () => {};
    const t = sc.Timer.schedule(ms, false, () => { timers.delete(t); fn(); });
    timers.add(t);
    return () => { t.invalidate(); timers.delete(t); };
  };
  const pause = (ms) => new Promise((done) => { if (sc.Timer) after(ms, done); else done(); });
  // Gives up after `ms`, and leaves no timer behind that would keep the script running.
  const within = (p, ms, what) => new Promise((ok, no) => {
    const cancel = after(ms, () => no(new Error(what)));
    Promise.resolve(p).then((v) => { cancel(); ok(v); }, (e) => { cancel(); no(e); });
  });
  const log = (text) => { if (typeof console !== 'undefined') console.log(`App 內頁：${text}`); };
  const ask = (fn, other) => { try { const v = fn(); return v == null ? other : v; } catch (e) { return other; } };

  const model = () => appModel(deps.getContext(), {
    version: deps.version, styleName: ask(() => deps.styleName(), 'bento'), styleReason: ask(() => deps.styleReason(), null),
    flags: ask(() => deps.flags(), {}), settings: ask(() => deps.settings(), null), lastRun: ask(() => deps.lastRun(), null),
  });

  // Errors after closing are normal (the web view is gone) and must not surface.
  const tell = async (name, ...args) => {
    if (!open) return;
    try {
      await wv.evaluateJavaScript(`HUD.${name}(${args.map(json).join(',')});0`);
    } catch (e) {
      if (open) log(`${name} 送不進去：${e.message}`);
    }
  };

  // Each file is asked for once; what couldn't be had is asked for again next time.
  const picture = (file) => {
    if (!asked.has(file)) asked.set(file, Promise.resolve().then(() => deps.picture(file)).then((uri) => { if (!uri) asked.delete(file); return uri || null; }, () => { asked.delete(file); return null; }));
    return asked.get(file);
  };
  async function pictures(m) {
    for (const file of [m.style.art.back, m.style.art.front]) {
      if (!file || sent.has(file) || !open) continue;
      const uri = await picture(file); // null without network: the drawn scene stays
      if (!uri || sent.has(file)) continue;
      sent.add(file);
      await tell('picture', file, uri);
    }
  }

  function render() {
    if (!open) return;
    try {
      const m = model();
      tell('update', m);
      pictures(m).catch(() => {});
    } catch (e) {
      log(`畫面更新失敗：${e.message}`);
    }
  }

  // ------------------------------------------------------------ what the page asks for

  const allDay = (d) => (d && d.ok ? { ...d, allDay: true, time: null, endTime: null } : d);
  const isWeb = (url) => /^https?:\/\//i.test(String(url || ''));

  // Changes to the saved state run one after another; the rest doesn't wait for them.
  const CHANGE = {
    done: (e) => deps.markDone(String(e.id)),
    undo: () => deps.undo(),
    clear: () => deps.clearDone(),
    style: () => deps.nextStyle(),
    wear: (e) => deps.wearStyle(String(e.name)),
    act: (e) => (/^(?:study:(?:\d{1,3}|stop)|food:next)$/.test(e.id) ? deps.act(e.id) : null),
    flag: (e) => deps.toggleFlag(String(e.key)),
    save: (e) => deps.saveSettings(e.patch),
    fix: (e) => (deps.fixKind && String(e.title || '').trim() ? deps.fixKind(String(e.title), String(e.to)) : null),
    add: (e) => deps.addEvent(e.draft),
    stale: () => deps.act('refresh'), // rebuilds everything for the new moment, from the cache where it is fresh
  };
  const OTHER = {
    parse: (e) => deps.parseAdd(String(e.text)),
    make: async (e) => { const d = await deps.makeAdd(e.form); return e.allDay ? allDay(d) : d; },
    bikes: async (e) => bikeModel(await deps.loadLiveYoubike({ forceRefresh: !!e.force }), deps.now ? deps.now() : new Date()),
    refresh: async () => { await deps.refresh(); return { ok: true }; },
    update: () => deps.updateScript(),
    preview: (e) => deps.previewWidget(String(e.name)),
    open: (e) => { if (isWeb(e.url)) sc.Safari.open(String(e.url)); },
    log: (e) => log(e.text),
  };

  async function handle(e) {
    let value = null;
    try {
      const fn = CHANGE[e.type];
      if (fn) {
        const run = changes.then(() => fn(e));
        changes = run.catch(() => {});
        value = await run;
      } else if (OTHER[e.type]) value = await OTHER[e.type](e);
    } catch (x) {
      log(`${e.type} 失敗：${(x && x.message) || x}`);
      value = { ok: false, message: (x && x.message) || '沒有成功，再試一次' };
      if (e.n == null) await tell('toast', value.message, 'bad');
    }
    if (e.n != null) await tell('reply', e.n, value == null ? null : value);
  }

  // The page keeps a queue and answers as soon as something is in it, so no tap gets lost in between.
  async function listen(closed) {
    let misses = 0;
    while (open) {
      let raw = null;
      try {
        raw = await Promise.race([wv.evaluateJavaScript('HUD.next(completion);0', true), closed]);
        misses = 0;
      } catch (e) {
        if (!open || (misses += 1) > 8) return;
        await pause(150 * misses);
      }
      if (!open || !raw) continue;
      let events = [];
      try { events = JSON.parse(raw); } catch (e) { log(`看不懂頁面說的：${e.message}`); }
      for (const e of Array.isArray(events) ? events : []) handle(e).catch(() => {});
    }
  }

  // ------------------------------------------------------------ start

  async function start() {
    const m = model();
    const file = m.style.art.back;
    // The picture usually lies on the phone: then it is there from the first frame on.
    const uri = file ? await within(picture(file), 700, '').catch(() => null) : null;
    if (uri) sent.add(file);
    wv = new sc.WebView();
    let loaded = false;
    wv.shouldAllowRequest = (r) => !loaded || /^about:/.test(String(r && r.url)); // links go to Safari, never in here
    await within(wv.loadHTML(pageHtml({ model: m, tab: deps.initialTab || null, pics: uri ? { [file]: uri } : {} }), BASE), LOAD_MS, '頁面載入太久');
    if (Number(await within(wv.evaluateJavaScript('typeof HUD==="object"&&HUD.ok?1:0'), LOAD_MS, '頁面沒有回應')) !== 1) throw new Error('頁面沒有啟動');
    loaded = true;
    return m;
  }

  let ready;
  let failed;
  const loaded = new Promise((ok, no) => { ready = ok; failed = no; });
  loaded.catch(() => {});

  async function run() {
    let m;
    let closed;
    try {
      m = await start();
      open = true;
      let broken = null;
      closed = Promise.resolve(wv.present(true)).then(() => { open = false; }, (e) => { open = false; broken = e; });
      await Promise.race([closed, pause(0)]);
      if (broken) throw broken;
    } catch (e) {
      open = false;
      failed(e);
      throw e;
    }
    ready();
    listen(closed).catch(() => {});
    pictures(m).catch(() => {});
    await closed;
    await within(changes, LAST_MS, '').catch(() => {});
  }

  return {
    loaded,
    render,
    say(text) { if (open) tell('toast', text, 'ok'); }, // one line at the bottom of the page
    present() {
      const done = run();
      done.catch(() => {});
      return done;
    },
  };
}

module.exports = { createWebApp };
