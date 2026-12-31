'use strict';
// Dev and tests only, never in the widget's bundle: stands in for main.js and for Scriptable's WebView, so
// the in-app dashboard can be used in a browser (scripts/preview-app.js) and tested in Node.

const T = require('../lib/time');
const { buildContext } = require('../widget/context');
const { cleanState, cleanSettings, applyAction } = require('../widget/state');
const { currentStyle, wearing } = require('../widget/large');
const { parseAdd, makeAdd, toEvent } = require('../widget/quick-add');
const { foodsOf } = require('../widget/tools');

/**
 * What main.js hands to createWebApp(), kept in memory: the real state, context and parser code.
 * o: { cfg, data: what loadWidgetData() gave (dates may be text), now() → Date, state, pictures: { file: data URI },
 *      bikes, lastRun, wait(ms) → promise, log(name, value), initialTab }
 */
function demoDeps(o) {
  const wait = o.wait || (async () => {});
  const log = o.log || (() => {});
  const events = ((o.data.calendar || {}).events || []).slice();
  const ticked = new Set();
  let state = cleanState({ remindersOn: true, ...(o.state || {}) }, o.now());
  let ctx = null;
  let app = null;
  const build = () => {
    state = cleanState(state, o.now());
    const reminders = (o.data.reminders || []).filter((r) => !ticked.has(r.id));
    ctx = buildContext(o.now(), o.cfg, { ...o.data, calendar: { ...(o.data.calendar || {}), events }, reminders, state });
  };
  const change = async () => { build(); await wait(60); if (app) app.render(); };
  const act = async (id) => {
    log('act', id);
    const r = applyAction(state, { id }, o.now(), { foods: foodsOf(o.cfg, state.settings), view: currentStyle(ctx, state).view });
    state = r.state;
    if (r.complete) ticked.add(r.complete);
    if (r.reopen) ticked.delete(r.reopen);
    await change();
  };
  build();
  return {
    connect(a) { app = a; },
    state: () => state,
    events,
    now: o.now,
    initialTab: o.initialTab,
    version: 'dev（預覽）',
    getContext: () => ctx,
    styleName: () => currentStyle(ctx, state).name,
    styleReason: () => currentStyle(ctx, state).reason || null,
    nextStyle: () => act('style:next'),
    wearStyle: async (name) => { log('wear', name); const p = wearing(ctx, state, name); if (!p) return { ok: false, message: '這一套今天畫不出來，明天再試' }; state = { ...state, ...p }; await change(); return { ok: true }; },
    previewWidget: async (name) => { log('preview', name); await wait(300); },
    markDone: (id) => act(`done:${id}`),
    undo: () => act('undo'),
    clearDone: async () => { log('clearDone'); state = { ...state, done: {} }; ticked.clear(); await change(); },
    act,
    lastRun: () => o.lastRun || null,
    flags: () => state,
    toggleFlag: async (key) => {
      log('flag', key);
      await wait(250);
      if (key === 'locationOn' && !state.locationOn) return { ok: false, message: '到 iPhone 設定 → Scriptable，打開「位置」後再試一次。' };
      state = { ...state, [key]: !state[key] };
      await change();
      return { ok: true, message: '' };
    },
    settings: () => state.settings,
    saveSettings: async (patch) => { log('save', patch); state = { ...state, settings: cleanSettings({ ...state.settings, ...patch }) }; await change(); },
    fixKind: async (title, to) => { log('fix', `${title}→${to}`); state = { ...state, settings: cleanSettings({ ...state.settings, kinds: { ...state.settings.kinds, [title]: to } }) }; await change(); },
    parseAdd: (text) => parseAdd(text, o.now(), o.cfg.courses),
    makeAdd: (form) => makeAdd(form, o.cfg.courses),
    addEvent: async (draft) => {
      log('add', draft);
      await wait(350);
      if (!draft || !draft.ok) return { ok: false, message: '還缺日期' };
      const e = toEvent(draft);
      events.push({ ...e, start: e.start.toISOString(), end: e.end.toISOString(), notes: null, calendar: '個人' });
      await change();
      return { ok: true, message: `加進行事曆了：${T.md(draft.key)} ${draft.title}` };
    },
    picture: async (name) => { await wait(120); return (o.pictures || {})[name] || null; },
    loadLiveYoubike: async () => { log('youbike'); await wait(900); if (!o.bikes) throw new Error('沒有網路'); return { ...o.bikes, fromCache: false, error: null }; },
    refresh: async () => { log('refresh'); await wait(900); await change(); },
    updateScript: async () => { log('update'); await wait(900); return { ok: true, message: '設定已重新下載；主程式會在下次執行時使用新版。' }; },
  };
}

// ---------------------------------------------------------------- in the browser

/** Runs the real host (webapp.js) next to the page it belongs to. payload: see scripts/preview-app.js */
function startPreview(win, payload) {
  const { createWebApp } = require('../widget/webapp');
  const from = Date.now();
  const wait = (ms) => new Promise((done) => win.setTimeout(done, ms));
  const log = (name, value) => { (win.HUD_LOG = win.HUD_LOG || []).push([name, value === undefined ? null : value]); win.console.log(`→ ${name}`, value === undefined ? '' : value); };
  // The page is already there; the "web view" is this window.
  class WebView {
    async loadHTML() { /* the file itself */ }
    evaluateJavaScript(code, useCallback) {
      if (!useCallback) return Promise.resolve(win.eval(code));
      return new Promise((done) => { win.completion = done; win.eval(code); });
    }
    present() { return new Promise((done) => { win.HUD_CLOSE = done; }); }
  }
  const sc = { WebView, Safari: { open: (url) => log('safari', url) }, Timer: { schedule: (ms, repeats, fn) => { const t = win.setTimeout(fn, ms); return { invalidate: () => win.clearTimeout(t) }; } } };
  const deps = demoDeps({ ...payload, now: () => new Date(payload.at + Date.now() - from), wait, log });
  const app = createWebApp({ sc, ...deps });
  deps.connect(app);
  app.present();
  return { app, deps };
}

// ---------------------------------------------------------------- in Node

// Just enough of a DOM for client.js: it writes HTML into elements by id and listens on the document.
function tinyDom() {
  const ids = {};
  const on = {};
  const make = (id) => {
    const cls = new Set();
    const el = {
      id, _html: '', _list: [], style: { setProperty() {} }, dataset: {}, value: '', scrollTop: 0, offsetHeight: 500, _on: {}, disabled: false,
      classList: { add: (c) => cls.add(c), remove: (c) => cls.delete(c), toggle: (c, v) => (v ? cls.add(c) : cls.delete(c)), contains: (c) => cls.has(c) },
      get innerHTML() { return el._html + el._list.map((x) => x._html).join('\n'); },
      set innerHTML(v) { el._html = v; el._list = []; },
      get firstElementChild() { return el._list[0] || (/^(?:ptr|toast)$/.test(id) ? (el._inner = el._inner || make('')) : null); },
      get nextElementSibling() { const l = el._parent ? el._parent._list : []; return l[l.indexOf(el) + 1] || null; },
      insertBefore(x, at) { x.remove(); x._parent = el; el._list.splice(at ? el._list.indexOf(at) : el._list.length, 0, x); },
      remove() { if (el._parent) el._parent._list = el._parent._list.filter((x) => x !== el); el._parent = null; },
      querySelectorAll: () => [], querySelector: () => null, closest: () => null, contains: () => false,
      setAttribute() {}, getAttribute: () => null, addEventListener(t, f) { (el._on[t] = el._on[t] || []).push(f); }, click() {}, focus() {}, blur() {}, scrollTo() {}, getContext: () => null,
      sheet: { cssRules: [], insertRule(r) { this.cssRules.push(r); } },
    };
    return el;
  };
  const document = { hidden: false, activeElement: null, documentElement: make('html'), getElementById: (id) => (ids[id] = ids[id] || make(id)), createElement: () => make(''), querySelectorAll: () => [], addEventListener(t, f) { (on[t] = on[t] || []).push(f); } };
  const timers = new Set();
  const window = {
    document, innerWidth: 390, innerHeight: 844, performance: { now: () => Date.now() }, addEventListener() {}, matchMedia: () => ({ matches: true }), cancelAnimationFrame() {},
    setTimeout(f, ms) { const t = setTimeout(() => { timers.delete(t); f(); }, Math.min(ms, 5)); if (t.unref) t.unref(); timers.add(t); return t; }, clearTimeout(t) { clearTimeout(t); timers.delete(t); },
  };
  return { window, document, make, fire: (type, e) => (on[type] || []).forEach((f) => f(e)), stop: () => timers.forEach((t) => clearTimeout(t)) };
}

/**
 * A WebView for tests. The page's real script runs against a tiny DOM.
 * → { WebView, views: [each web view made], … }; a view has html, shown, close(), text(id), tap({ a, … }), type(id, value)
 * o.fail: 'load' | 'script' | 'present' — where it goes wrong
 */
function fakeWebViews(o = {}) {
  const views = [];
  class WebView {
    constructor() { views.push(this); this.calls = []; }
    async loadHTML(html, base) {
      if (o.fail === 'load') throw new Error('網頁載入失敗');
      if (o.fail === 'never') return new Promise(() => {});
      Object.assign(this, { html, base, dom: tinyDom() });
      if (o.fail === 'script') return undefined;
      const { window, document } = this.dom;
      new Function('window', 'document', 'setTimeout', /<script>([\s\S]*)<\/script>/.exec(html)[1])(window, document, window.setTimeout); // eslint-disable-line no-new-func
      return undefined;
    }
    evaluateJavaScript(code, useCallback) {
      if (this.closed) return Promise.reject(new Error('網頁已經關掉'));
      this.calls.push(code);
      const HUD = this.dom && this.dom.window.HUD;
      return new Promise((done, fail) => {
        try {
          const value = new Function('HUD', 'completion', 'window', `return ${code.replace(/;0$/, '')}`)(HUD, done, this.dom.window); // eslint-disable-line no-new-func
          if (!useCallback) done(code.endsWith(';0') ? 0 : value);
        } catch (e) {
          fail(e);
        }
      });
    }
    present(full) {
      this.shown = full;
      if (o.fail === 'present') { this.dom.stop(); return Promise.reject(new Error('不能顯示')); }
      return new Promise((done) => { this.close = () => { this.closed = true; this.dom.stop(); done(); }; });
    }
    text(id) { return this.dom.document.getElementById(id).innerHTML; }
    tap(data) { const el = { ...this.dom.make(''), dataset: Object.fromEntries(Object.entries(data).map(([k, v]) => [k, String(v)])), closest: () => null }; this.dom.fire('click', { target: { closest: (s) => (s === '[data-a]' ? el : null) } }); }
    type(id, value, field) { const el = this.dom.document.getElementById(id); el.value = value; el.dataset = field ? { f: field } : {}; this.dom.fire('input', { target: el }); }
  }
  return { WebView, views };
}

module.exports = { demoDeps, startPreview, fakeWebViews, tinyDom };
