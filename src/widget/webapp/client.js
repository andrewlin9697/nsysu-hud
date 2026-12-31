'use strict';
// Runs the page: paints what changed, tabs, sheets, gestures, countdowns, and the bridge to the script.
// page.js calls client(window, K, D, V, boot) inside the web view; what it returns is the global HUD.
// boot: { model, tab, pics: { file: data URI }, at: only in the preview, the moment to pretend it is }

module.exports = function client(win, K, D, V, boot) {
  const doc = win.document;
  const { left, clock, clamp, ratio, slug } = K;
  const $ = (id) => doc.getElementById(id);
  const skew = boot.at ? boot.at - Date.now() : 0;
  const now = () => Date.now() + skew;
  const calm = !!(win.matchMedia && win.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const later = (fn, ms) => win.setTimeout(fn, ms);
  const NAMES = { main: '重點', class: '課表', stocks: '台股', weather: '天氣', more: '更多', notices: '公告', acts: '活動', bikes: '單車', tools: '工具', settings: '設定' };
  const TABS = ['main', 'class', 'stocks', 'weather', 'more'];
  const LINKS = { agenda: 'main', schedule: 'class', activities: 'acts', youbike: 'bikes' }; // old names

  let M = boot.model;
  const S = { tab: 'main', page: null, week: null, q: '', all: false, hidden: false, late: false, moreWalk: false, len: 25, gone: {}, sw: {}, off: null, walk: {}, dorm: null, foods: null, bikes: null, busy: {}, sheet: null, form: null, hold: 0, asked: 0, w: Math.min(win.innerWidth || 390, 640) };

  // ------------------------------------------------------------ bridge: page → script

  const queue = [];
  const waits = {};
  let waiter = null;
  let calls = 0;
  const flush = () => { if (!waiter || !queue.length) return; const f = waiter; waiter = null; f(JSON.stringify(queue.splice(0))); };
  const send = (type, o) => { queue.push({ type, ...o }); flush(); };
  const call = (type, o) => new Promise((done) => { calls += 1; waits[calls] = done; send(type, { ...o, n: calls }); });

  // A light tap where iOS offers one to web pages (toggling a native switch). Elsewhere nothing happens.
  const haptic = () => { try { if ('switch' in win.HTMLInputElement.prototype) $('hap').click(); } catch (e) { /* only a nicety */ } };

  // ------------------------------------------------------------ painting

  // parts: [[key, { html }]]. Only sections whose HTML changed are touched, so scrolling, focus and
  // running transitions survive new data.
  function put(box, parts) {
    const had = box._parts || new Map();
    const next = new Map();
    let at = box.firstElementChild;
    for (const [key, x] of parts) {
      const html = x && x.html;
      if (!html) continue;
      const p = had.get(key) || { el: doc.createElement('section'), html: null };
      if (p.html !== html) { p.el.innerHTML = html; p.html = html; }
      if (p.el === at) at = at.nextElementSibling;
      else box.insertBefore(p.el, at || null);
      next.set(key, p);
    }
    for (const [key, p] of had) if (!next.has(key)) p.el.remove();
    box._parts = next;
  }

  function tick(box) {
    const t = now();
    box.querySelectorAll('[data-t]').forEach((el) => { const s = left(Number(el.dataset.t) - t); if (el.textContent !== s) el.textContent = s; });
    box.querySelectorAll('[data-bar]').forEach((el) => { const [a, b] = el.dataset.bar.split(',').map(Number); el.style.width = `${(ratio(t, a, b) * 100).toFixed(2)}%`; });
    box.querySelectorAll('[data-ring]').forEach((el) => { const [a, b] = el.dataset.ring.split(',').map(Number); const p = ratio(t, a, b); el.setAttribute('stroke-dashoffset', (Number(el.getAttribute('stroke-dasharray')) * (1 - p)).toFixed(1)); el.setAttribute('opacity', p > 0 ? 1 : 0); });
  }

  const here = () => (S.tab === 'more' && S.page ? S.page : S.tab);
  function paint(id) {
    const box = $(`in-${id}`);
    let parts;
    try {
      parts = V.panels[id](M, S, { now: now(), w: S.w });
    } catch (e) {
      send('log', { text: `${id}: ${e.message}` });
      parts = [['sorry', { html: `<div class="lt"><p></p><h1>${NAMES[id]}</h1></div><div class="card sorry"><b>這一頁暫時畫不出來</b><p>下拉重新抓一次資料</p></div>` }]];
    }
    put(box, parts);
    if (id === 'weather') sky();
    tick(box);
  }
  function render() {
    if (Date.now() < S.hold) return;
    paint(S.tab);
    if (here() !== S.tab) paint(S.page);
    if (S.sheet) paintSheet();
  }

  // ------------------------------------------------------------ springs

  // From x to `to`, starting at v points per second. → stop(). Critically damped unless a flick started it.
  function spring(x, to, v, set, done, o = {}) {
    if (calm || !win.requestAnimationFrame) { set(to); if (done) done(); return () => {}; }
    const w = (2 * Math.PI) / (o.response || 0.38);
    const z = o.damping || 1;
    const d0 = x - to;
    const wd = w * Math.sqrt(Math.max(0, 1 - z * z));
    const from = win.performance.now();
    let id = 0;
    const step = (t) => {
      const s = Math.max(0, (t - from) / 1000);
      const e = Math.exp(-z * w * s);
      const d = z < 1 ? e * (d0 * Math.cos(wd * s) + ((v + z * w * d0) / wd) * Math.sin(wd * s)) : e * (d0 + (v + w * d0) * s);
      if (s > 0.12 && Math.abs(d) < 0.5 && e < 0.02) { set(to); if (done) done(); return; }
      set(to + d);
      id = win.requestAnimationFrame(step);
    };
    id = win.requestAnimationFrame(step);
    return () => win.cancelAnimationFrame(id);
  }

  // A drag along one axis that hands over its speed. o: { axis, ok(e), start(), move(d), end(d, v), hold: nothing
  // in it can be tapped }
  function pan(el, o) {
    let at = null;
    const pos = (e) => (o.axis === 'x' ? e.clientX : e.clientY);
    el.addEventListener('pointerdown', (e) => { if (at || (o.ok && !o.ok(e))) return; at = { id: e.pointerId, from: pos(e), log: [[e.timeStamp, pos(e)]], on: false }; if (o.hold) try { el.setPointerCapture(e.pointerId); } catch (x) { /* already gone */ } });
    el.addEventListener('pointermove', (e) => {
      if (!at || e.pointerId !== at.id) return;
      const d = pos(e) - at.from;
      if (!at.on) { if (Math.abs(d) < 5) return; at.on = true; at.from = pos(e); try { el.setPointerCapture(e.pointerId); } catch (x) { /* already gone */ } o.start(); }
      at.log.push([e.timeStamp, pos(e)]);
      if (at.log.length > 6) at.log.shift();
      o.move(pos(e) - at.from);
    });
    const end = (e) => {
      if (!at || e.pointerId !== at.id) return;
      const a = at.log[0];
      const b = at.log[at.log.length - 1];
      const v = b[0] > a[0] ? ((b[1] - a[1]) / (b[0] - a[0])) * 1000 : 0;
      const was = at;
      at = null;
      if (was.on) o.end(pos(e) - was.from, e.type === 'pointercancel' ? 0 : v);
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
  }

  // ------------------------------------------------------------ tabs and pages

  function frame() {
    const id = here();
    TABS.forEach((t) => $(`p-${t}`).classList.toggle('on', t === S.tab));
    ['notices', 'acts', 'bikes', 'tools', 'settings'].forEach((p) => { const el = $(`p-${p}`); el.classList.toggle('on', S.tab === 'more' && S.page === p); el.style.transform = S.page === p ? 'none' : ''; });
    $('p-more').style.transform = '';
    $('app').classList.toggle('sub', S.tab === 'more' && !!S.page);
    $('app').classList.toggle('wea', S.tab === 'weather' && !!M.weather && M.weather.ok);
    $('bt').textContent = NAMES[id];
    $('thumb').style.transform = `translateX(${TABS.indexOf(S.tab) * 100}%)`;
    TABS.forEach((t) => { const b = $(`t-${t}`); b.classList.toggle('on', t === S.tab); b.setAttribute('aria-selected', String(t === S.tab)); });
    scrolled($(`p-${id}`));
    sky();
  }
  const toTop = (el) => { if (el.scrollTo) el.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); else el.scrollTop = 0; };

  function tab(id) {
    if (id === S.tab) { if (S.page && id === 'more') pop(); else toTop($(`p-${id}`)); return; }
    S.tab = id;
    render();
    frame();
  }

  let slide = () => {};
  const shift = (x, w) => { $(`p-${S.page}`).style.transform = `translateX(${x}px)`; $('p-more').style.transform = `translateX(${(-0.28 * (w - x)).toFixed(1)}px)`; };
  function push(id) {
    S.page = id;
    S.tab = 'more';
    if (id === 'bikes' && !S.bikes) bikes(false);
    render();
    frame();
    $(`p-${id}`).scrollTop = 0;
    const w = win.innerWidth;
    slide();
    shift(w, w);
    slide = spring(w, 0, 0, (x) => S.page && shift(x, w), () => { $('p-more').style.transform = ''; });
  }
  function pop(x = 0, v = 0) {
    if (!S.page) return;
    const w = win.innerWidth;
    slide();
    paint('more');
    slide = spring(x, w, v, (n) => S.page && shift(n, w), () => { S.page = null; frame(); });
    $('app').classList.remove('sub');
    $('bt').textContent = NAMES.more;
  }

  function scrolled(el) {
    const y = el.scrollTop || 0;
    $('bar').classList.toggle('solid', y > (el.classList.contains('page') ? 44 : 28));
    if (el.id === 'p-main') { const a = el.querySelector('[data-art]'); if (a) a.style.transform = y > 0 ? `translateY(${(y * 0.34).toFixed(1)}px)` : y < 0 ? `translateY(${y}px) scale(${(1 - y / 440).toFixed(3)})` : ''; }
    // iOS lets the list be pulled below its top: scrollTop turns negative.
    if (!S.busy.refresh) { S.pull = y < -72 ? 1 : 0; $('ptr').style.opacity = clamp((-y - 16) / 56, 0, 1); $('ptr').firstElementChild.style.transform = `rotate(${Math.round(-y * 3)}deg)`; }
  }

  // ------------------------------------------------------------ sheets

  let Y = 0; // how far the open sheet is pulled down
  let H = 1;
  let stop = () => {};
  let glide = () => {};
  function setY(y) {
    Y = y;
    const p = clamp(1 - y / H, 0, 1);
    $('sheet').style.transform = `translateY(${y.toFixed(1)}px)`;
    $('dim').style.opacity = (0.56 * p).toFixed(3);
    const a = $('app').style;
    a.transform = p > 0.001 ? `translateY(${(10 * p).toFixed(1)}px) scale(${(1 - 0.05 * p).toFixed(4)})` : '';
    a.borderRadius = p > 0.001 ? `${Math.round(34 * p)}px` : '';
  }
  const item = (id) => { const d = M.main; const all = [...(d ? d.groups.flatMap((g) => g.items) : []), ...((M.classes || {}).dates || [])]; return all.find((i) => i.id === id) || (d && d.hero.id === id ? d.hero : null); };
  const FIND = { item, course: (id) => M.courses[id], stock: (c) => M.stocks && M.stocks.quotes[c], theme: (n) => M.stocks && M.stocks.themes[n], add: () => S.form };

  function paintSheet() {
    const s = S.sheet;
    const x = FIND[s.kind] ? FIND[s.kind](s.arg) || s.last : true;
    if (!x) return;
    s.last = x;
    const v = V.sheet[s.kind](M, x, S);
    const top = K.h`${s.from ? K.raw('<button class="cl" data-a="sheetback" aria-label="返回" style="margin:-6px 0 -6px -8px"><i style="background:none;color:#58aaff">') : ''}${s.from ? K.ic('left', 24) : ''}${s.from ? K.raw('</i></button>') : v.icon || ''}<h2>${v.title}</h2><button class="cl" data-a="close" aria-label="關閉"><i>${K.ic('x', 17)}</i></button>`.html;
    const g = $('grab');
    if (g._html !== top) { g.innerHTML = top; g._html = top; }
    const strip = () => $('body').querySelector('.strip');
    const x0 = strip() ? strip().scrollLeft : 0;
    put($('body'), v.parts);
    fields();
    const el = strip();
    if (el) { // the days stay where they were, and glide along when another one is chosen
      if (el.scrollLeft !== x0) el.scrollLeft = x0;
      const on = el.querySelector('.on');
      if (on && S.day !== S.form.key) {
        const to = clamp(on.offsetLeft - (el.clientWidth - on.offsetWidth) / 2, 0, el.scrollWidth - el.clientWidth);
        glide();
        glide = spring(x0, to, 0, (x) => { if (strip()) strip().scrollLeft = x; });
      }
      S.day = S.form.key;
    }
    tick($('body'));
  }
  function open(kind, arg, from) {
    const was = S.sheet;
    S.sheet = { kind, arg, from: from || null };
    if (!FIND[kind] || FIND[kind](arg)) { /* found */ } else { S.sheet = was; return; }
    paintSheet();
    $('body').scrollTop = 0;
    const el = $('sheet');
    el.style.visibility = 'visible';
    $('dim').style.pointerEvents = 'auto';
    const from0 = was ? Y : 1e4;
    H = el.offsetHeight || 600;
    stop();
    stop = spring(Math.min(from0, H), 0, 0, setY, null, { response: 0.42 });
    sky();
  }
  function close(v = 0) {
    if (!S.sheet) return;
    if (doc.activeElement && doc.activeElement.blur) doc.activeElement.blur();
    $('dim').style.pointerEvents = 'none';
    stop();
    H = $('sheet').offsetHeight || H;
    stop = spring(Y, H, v, setY, () => { $('sheet').style.visibility = 'hidden'; $('body')._parts = null; $('body').innerHTML = ''; }, { response: 0.34 });
    S.sheet = null;
    S.form = null;
    sky();
  }

  let clear = 0;
  function toast(text, o = {}) {
    const el = $('toast');
    if (!text) return;
    el.firstElementChild.innerHTML = K.h`${o.kind === 'ok' ? K.raw('<span class="ok">') : ''}${o.kind === 'ok' ? K.ic('check', 21) : ''}${o.kind === 'ok' ? K.raw('</span>') : ''}<span class="${o.kind === 'bad' ? 'bad' : ''}">${text}</span>${o.label ? K.h`<button data-a="undo">${o.label}</button>` : ''}`.html;
    el.classList.add('on');
    win.clearTimeout(clear);
    clear = later(() => el.classList.remove('on'), o.ms || (o.label ? 5000 : 3200));
  }

  // ------------------------------------------------------------ 新增

  const inClass = (f) => { const c = M.courses[f.course]; return !!(c && f.key && c.start && new Date(`${f.key}T00:00:00Z`).getUTCDay() === c.wd); };
  let turn = 0;
  // Fills in what the user hasn't chosen, then asks the script for the finished draft.
  async function remake() {
    const f = S.form;
    const c = M.courses[f.course];
    if (!f.own.key && c) f.key = ((M.add.held || {})[f.course] || [])[0] || f.key;
    if (!f.own.mode || (f.mode === 'class' && !inClass(f))) f.mode = inClass(f) && f.type !== '作業' ? 'class' : 'all';
    const mine = (turn += 1);
    if (!(c || f.name) || !f.key) { f.draft = null; paintSheet(); return; }
    paintSheet();
    const set = f.mode === 'set';
    const sits = f.mode === 'class' && f.type !== '作業'; // in the usual room, until the end of the class
    const draft = await call('make', { form: { course: c ? f.course : null, name: f.name || (c ? c.short : ''), type: f.type, key: f.key, time: set ? f.time || null : f.mode === 'class' ? c.start : null, endTime: set ? f.end || null : sits ? c.end : null, place: f.place || (sits ? c.room : '') }, allDay: f.mode === 'all' || (set && !f.time) });
    if (mine !== turn || S.form !== f) return;
    f.draft = draft;
    paintSheet();
  }
  function add(course) {
    S.day = null;
    S.form = { course: course || null, name: '', type: '考試', key: null, mode: 'all', time: '', end: '', place: '', draft: null, busy: false, own: {} };
    open('add');
    remake();
  }
  // What was typed in one go, from the script's parser.
  function typed(d) {
    const f = S.form;
    if (!f || !d || (!d.title && !d.key)) return;
    f.course = d.course || (d.title ? 'other' : f.course);
    f.name = d.title || '';
    f.type = d.type || null;
    if (d.key) Object.assign(f, { key: d.key, own: { ...f.own, key: true } });
    const c = M.courses[f.course];
    f.own.mode = true;
    f.mode = d.allDay || !d.time ? 'all' : inClass(f) && d.time === c.start && d.endTime === c.end ? 'class' : 'set';
    if (f.mode === 'set') Object.assign(f, { time: d.time, end: d.endTime || '' });
    f.place = d.place && !(c && d.place === c.room) ? d.place : '';
    turn += 1;
    f.draft = d;
    paintSheet();
  }
  // Inputs keep their own text while they have the focus.
  function fields() {
    if (!S.form) return;
    doc.querySelectorAll('#body input[data-f]').forEach((el) => { const v = S.form[el.dataset.f] || ''; if (el !== doc.activeElement && el.dataset.f !== 'text' && el.value !== v) el.value = v; });
  }
  async function save() {
    const f = S.form;
    if (!f || !f.draft || !f.draft.ok || f.busy) return;
    f.busy = true;
    paintSheet();
    const r = (await call('add', { draft: f.draft })) || {};
    f.busy = false;
    if (r.ok) { haptic(); if (S.form === f) close(); toast(r.message || '已加進行事曆', { kind: 'ok' }); } else { if (S.form === f) paintSheet(); toast(r.message || '沒有寫進去', { kind: 'bad', ms: 5000 }); }
  }

  // ------------------------------------------------------------ what the buttons do

  function done(d, el) {
    const id = d.id;
    if (S.gone[id] > now()) return;
    const from = el.closest('.it');
    const x = item(id);
    if (S.sheet) close();
    haptic();
    el.classList.add('on');
    S.gone[id] = now() + 20000;
    S.hold = Date.now() + 850;
    send('done', { id });
    if (from) {
      from.classList.add('bye');
      later(() => { from.style.height = `${from.offsetHeight}px`; from.style.minHeight = '0'; void from.offsetHeight; from.style.height = '0'; from.style.opacity = '0'; }, 420);
    }
    later(() => { S.hold = 0; render(); }, from ? 860 : 300);
    S.last = id;
    toast(`完成「${short((x && x.title) || d.name || '')}」`, { label: '復原' });
  }
  const short = (t) => (t.length > 13 ? `${t.slice(0, 12)}…` : t);

  async function refresh() {
    if (S.busy.refresh) return;
    S.busy.refresh = true;
    $('ptr').classList.add('spin');
    const r = await call('refresh');
    S.busy.refresh = false;
    $('ptr').classList.remove('spin');
    $('ptr').style.opacity = 0;
    render();
    toast(r && r.ok === false ? r.message || '抓不到新資料' : '已經是最新的', { kind: r && r.ok === false ? 'bad' : 'ok', ms: 1800 });
  }
  async function bikes(force) {
    S.busy.bikes = true;
    if (S.page === 'bikes') paint('bikes');
    const r = (await call('bikes', { force })) || {};
    S.bikes = r.list ? r : { error: r.message || '沒有回應', list: (S.bikes || {}).list || [], updated: (S.bikes || {}).updated || '' };
    S.busy.bikes = false;
    if (here() === 'bikes') paint('bikes');
  }

  // Names fly by, slower and slower, until the script has picked one.
  async function food() {
    if (S.rolling) return;
    const f = (M.tools || {}).food || { list: [] };
    const list = f.list;
    S.rolling = true;
    let ready = false;
    call('act', { id: 'food:next' }).then(() => { ready = true; });
    if (!calm && list.length > 1) {
      S.hold = Date.now() + 9000;
      let n = Math.floor(Math.random() * list.length);
      for (let ms = 46; ms < 230 || (!ready && ms < 1200); ms *= 1.14) {
        n = (n + 1) % list.length;
        doc.querySelectorAll('[data-pick]').forEach((el) => { el.textContent = list[n]; el.classList.add('roll'); });
        await new Promise((r) => later(r, ms));
      }
      S.hold = 0;
    }
    S.rolling = false;
    render();
    doc.querySelectorAll('[data-pick]').forEach((el) => { el.textContent = ((M.tools || {}).food || {}).pick || el.textContent; el.classList.remove('roll'); if (el.animate && !calm) el.animate([{ transform: 'scale(.86)' }, { transform: 'scale(1.06)' }, { transform: 'scale(1)' }], { duration: 360, easing: 'ease-out' }); });
    haptic();
  }

  let soon = 0;
  const patch = async (p, after) => { await call('save', { patch: p }); after(); render(); };
  const foods = (list) => { S.foods = list; render(); patch({ foods: list }, () => { if (S.foods === list) S.foods = null; }); };

  const DO = {
    tab: (d) => tab(d.to),
    page: (d) => push(d.to),
    back: () => pop(),
    add: (d) => add(d.course),
    close: () => close(),
    sheetback: () => open(...S.sheet.from),
    item: (d) => { const x = item(d.id); if (x && x.course) open('course', x.course); else open('item', d.id); },
    hero: () => { const x = M.main.hero; if (x.course) open('course', x.course); else if (x.kind === 'term') tab('class'); else if (x.id) open('item', x.id); },
    course: (d) => { if (d.id) open('course', d.id); },
    stock: (d) => open('stock', d.id, S.sheet && S.sheet.kind === 'theme' ? ['theme', S.sheet.arg] : null),
    theme: (d) => open('theme', Number(d.n)),
    week: (d) => { S.week = Number(d.n); paint('class'); },
    open: (d) => { if (d.url) send('open', { url: d.url }); },
    tick: done,
    undo: () => { if (S.last) delete S.gone[S.last]; S.last = null; $('toast').classList.remove('on'); send('undo'); render(); },
    refresh,
    bikes: () => bikes(true),
    all: () => { S.all = true; paint('notices'); },
    hidden: () => { S.hidden = !S.hidden; paint('notices'); },
    late: () => { S.late = !S.late; paint('main'); },
    fix: async (d) => { haptic(); close(); await call('fix', { title: d.title, to: d.to }); toast(d.to === 'exam' ? '記住了，之後同名的都算考試' : '記住了，之後同名的都不算考試', { kind: 'ok', ms: 3600 }); },
    len: (d) => { S.len = Number(d.n); paint('tools'); },
    study: async (d) => { haptic(); const n = Number(d.n) || S.len; await call('act', { id: `study:${n}` }); toast(`開始，${n} 分鐘後叫你`, { kind: 'ok' }); },
    stop: async () => { await call('act', { id: 'study:stop' }); toast('結束了，時間有記下來', { kind: 'ok' }); },
    eat: () => { open('eat'); if (!((M.tools || {}).food || {}).pick) food(); },
    food,
    foods: () => open('foods', null, S.sheet && S.sheet.kind === 'eat' ? ['eat'] : null),
    fooddel: (d) => foods((S.foods || M.tools.food.list).filter((x) => x !== d.id)),
    foodreset: () => patch({ foods: null }, () => { S.foods = null; }),
    style: async () => { haptic(); await call('style'); toast(`換成「${M.style.name}」`, { kind: 'ok', ms: 2000 }); },
    preview: (d) => { toast('正在畫…', { ms: 1600 }); send('preview', { name: d.id }); },
    flag: async (d) => { const k = d.k; S.sw[k] = !(k in S.sw ? S.sw[k] : M.settings.flags[k]); haptic(); render(); const r = await call('flag', { key: k }); delete S.sw[k]; render(); if (r && r.ok === false) toast(r.message, { kind: 'bad', ms: 6000 }); },
    sw: (d) => {
      const k = d.k;
      S.off = S.off || { ...M.settings.off };
      if (S.off[k]) delete S.off[k]; else S.off[k] = true;
      S.sw[k] = !S.off[k];
      haptic();
      render();
      const off = S.off;
      patch({ off: { ...off } }, () => { delete S.sw[k]; if (!Object.keys(S.sw).length) S.off = null; });
    },
    dorm: (d) => { S.dorm = d.id; render(); patch({ dorm: d.id }, () => { S.dorm = null; }); },
    step: (d) => {
      const b = M.settings.walk.find((x) => x.id === d.id);
      S.walk[d.id] = clamp((d.id in S.walk ? S.walk[d.id] : b.min) + Number(d.n), 1, 90);
      paint('settings');
      win.clearTimeout(soon);
      soon = later(() => { const mine = { ...S.walk }; patch({ walk: { ...M.settings.own, ...mine } }, () => { for (const k of Object.keys(mine)) if (S.walk[k] === mine[k]) delete S.walk[k]; }); }, 600);
    },
    walks: () => { S.moreWalk = !S.moreWalk; paint('settings'); },
    clear: async () => { await call('clear'); toast('都回來了', { kind: 'ok' }); },
    update: async () => { if (S.busy.update) return; S.busy.update = true; render(); const r = (await call('update')) || {}; S.busy.update = false; render(); toast(r.message || (r.ok ? '更新好了' : '更新失敗'), { kind: r.ok ? 'ok' : 'bad', ms: 5000 }); },
    siri: () => open('siri'),
    subject: (d) => { const f = S.form; Object.assign(f, { course: f.course === d.id ? null : d.id, name: '', place: '' }); if (d.id === 'other') f.own.key = f.own.key || !!f.key; remake(); if (f.course === 'other') later(() => $('f-name') && $('f-name').focus(), 60); },
    type: (d) => { S.form.type = d.id; if (S.form.course !== 'other') S.form.name = ''; remake(); },
    date: (d) => { Object.assign(S.form, { key: d.id }); S.form.own.key = true; remake(); },
    mode: (d) => { S.form.mode = d.id; S.form.own.mode = true; remake(); },
    save,
  };

  doc.addEventListener('click', (e) => {
    const el = e.target.closest && e.target.closest('[data-a]');
    if (!el || el.disabled) return;
    const fn = DO[el.dataset.a];
    if (fn) Promise.resolve(fn(el.dataset, el)).catch((x) => send('log', { text: `${el.dataset.a}: ${x && x.message}` }));
  });
  let wait = 0;
  doc.addEventListener('input', (e) => {
    const el = e.target;
    if (el.id === 'q') { S.q = el.value; paint('notices'); return; }
    const k = el.dataset && el.dataset.f;
    if (!k || !S.form) return;
    win.clearTimeout(wait);
    if (k === 'text') { const text = el.value; if (text.trim()) wait = later(async () => { const d = await call('parse', { text }); if ($('f-text') && $('f-text').value === text) typed(d); }, 240); return; }
    S.form[k] = el.value;
    if (k === 'key') S.form.own.key = !!el.value;
    wait = later(remake, k === 'key' ? 0 : 160);
  });
  doc.addEventListener('submit', (e) => {
    e.preventDefault();
    const el = $('f-food');
    const name = el ? el.value.trim().slice(0, 20) : '';
    const list = S.foods || M.tools.food.list;
    if (!name) return;
    el.value = '';
    if (list.includes(name)) toast('清單裡已經有了');
    else foods([name, ...list]);
  });
  doc.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.blur && e.target.id !== 'f-food') e.target.blur(); if (e.key === 'Escape') close(); });

  // ------------------------------------------------------------ gestures

  doc.addEventListener('touchstart', () => {}, { passive: true }); // without it iOS never shows :active
  TABS.concat(['notices', 'acts', 'bikes', 'tools', 'settings']).forEach((id) => { const el = $(`p-${id}`); el.addEventListener('scroll', () => { if (here() === id) scrolled(el); }, { passive: true }); });
  doc.addEventListener('touchend', () => { if (S.pull && !S.busy.refresh) { S.pull = 0; haptic(); refresh(); } }, { passive: true });

  pan($('grab'), {
    axis: 'y', ok: (e) => !!S.sheet && !e.target.closest('button'),
    start: () => { stop(); H = $('sheet').offsetHeight || H; },
    move: (d) => setY(d > 0 ? d : (d * 60) / (60 + Math.abs(d))),
    end: (d, v) => { if (d + v * 0.18 > H * 0.42 || v > 900) close(Math.max(v, 0)); else stop = spring(Y, 0, v, setY, null, { response: 0.36, damping: 0.86 }); },
  });
  pan($('edge'), {
    axis: 'x', hold: true, ok: () => !!S.page && S.tab === 'more',
    start: () => { slide(); paint('more'); },
    move: (d) => shift(Math.max(0, d), win.innerWidth),
    end: (d, v) => { const w = win.innerWidth; if (d + v * 0.18 > w * 0.42) pop(Math.max(0, d), v); else slide = spring(Math.max(0, d), 0, v, (x) => S.page && shift(x, w), () => { $('p-more').style.transform = ''; }); },
  });
  $('dim').addEventListener('click', () => close());

  // A finger on a chart: the hour or day under it, with its numbers in the line above.
  let plot = null;
  function scrub(x) {
    const r = plot.getBoundingClientRect();
    const rd = plot.previousElementSibling; // the line above the chart
    if (!rd || !r.width) return;
    if (plot._rd == null) plot._rd = rd.innerHTML;
    const near = (xs, at) => xs.reduce((b, q, i) => (Math.abs(q - at) < Math.abs(xs[b] - at) ? i : b), 0);
    const id = plot.dataset.plot;
    let i = 0;
    if (id === 'hours') {
      const l = M.weather.hours;
      const w = S.w - 64;
      const xs = D.hourXs(l.length, w);
      i = near(xs, ((x - r.left) * w) / r.width);
      const g = plot.querySelector('.cur');
      g.style.display = '';
      g.setAttribute('transform', `translate(${xs[i]} 0)`);
      g.lastElementChild.setAttribute('cy', D.dayY(l, i));
      rd.innerHTML = V.hourText(l[i]).html;
    } else {
      const q = M.stocks.quotes[id];
      const v = q.pts.map((p) => p[1]);
      const xs = v.map((_, k) => 16 + ((r.width - 32) * k) / (v.length - 1));
      i = near(xs, x - r.left);
      const lo = Math.min(...v);
      const hi = Math.max(...v);
      const c = plot.querySelector('.pc');
      c.style.display = 'block';
      c.style.left = `${xs[i]}px`;
      c.firstElementChild.style.top = `${16 + 138 * (hi === lo ? 0.5 : (hi - v[i]) / (hi - lo))}px`;
      rd.innerHTML = K.h`<b>${q.pts[i][0]}</b><b class="num">${v[i].toLocaleString('en-US', { maximumFractionDigits: 2 })}</b>`.html;
    }
    if (plot._i !== i) { plot._i = i; haptic(); }
  }
  const lift = () => { if (!plot) return; const c = plot.querySelector('.cur, .pc'); if (c) c.style.display = 'none'; if (plot._rd != null && plot.previousElementSibling) plot.previousElementSibling.innerHTML = plot._rd; plot._rd = null; plot = null; S.hold = 0; };
  doc.addEventListener('pointerdown', (e) => { const el = e.target.closest && e.target.closest('.plot'); if (!el) return; plot = el; S.hold = Date.now() + 60000; scrub(e.clientX); });
  doc.addEventListener('pointermove', (e) => { if (plot) scrub(e.clientX); });
  doc.addEventListener('pointerup', lift);
  doc.addEventListener('pointercancel', lift);

  // The keyboard covers the page instead of shrinking it: lift the sheet above it.
  const vv = win.visualViewport;
  if (vv) {
    const fit = () => {
      const kb = Math.max(0, Math.round(win.innerHeight - vv.height - vv.offsetTop));
      doc.documentElement.style.setProperty('--kb', `${kb > 80 ? kb : 0}px`);
      $('sheet').classList.toggle('kb', kb > 80);
      if (kb > 80) { win.scrollTo(0, 0); const a = doc.activeElement; if (a && a.scrollIntoView && $('body').contains(a)) a.scrollIntoView({ block: 'center' }); }
    };
    vv.addEventListener('resize', fit);
  }
  win.addEventListener('resize', () => { const w = Math.min(win.innerWidth, 640); if (w && w !== S.w) { S.w = w; render(); } fx.kind = '-'; sky(); }); // the page is loaded before it has a size

  // ------------------------------------------------------------ the sky behind the weather page

  const fx = { id: 0, kind: '' };
  function sky() {
    const w = M.weather;
    const k = w && w.ok ? w.sky : null;
    $('sky').className = k ? `${k.time} ${k.mood}` : 'off';
    const kind = !k || calm || S.tab !== 'weather' || S.sheet || doc.hidden ? '' : /rain|storm/.test(k.mood) ? 'rain' : k.time === 'night' && /clear|cloudy/.test(k.mood) ? 'stars' : '';
    if (kind === fx.kind) return;
    fx.kind = kind;
    win.cancelAnimationFrame(fx.id);
    const c = $('fx');
    const g = c.getContext && c.getContext('2d');
    if (!g) return;
    const [W, T] = [win.innerWidth, win.innerHeight];
    c.width = W * 2;
    c.height = T * 2;
    g.scale(2, 2);
    if (!kind) return;
    const many = Array.from({ length: kind === 'rain' ? 80 : 90 }, () => ({ x: Math.random() * W * 1.2, y: Math.random() * T, z: 0.4 + Math.random() * 0.6, p: Math.random() * 6.3 }));
    let last = 0;
    const step = (t) => {
      fx.id = win.requestAnimationFrame(step);
      if (kind === 'stars' && t - last < 66) return; // slow twinkling needs no more
      const dt = Math.min(40, t - last || 16);
      last = t;
      g.clearRect(0, 0, W, T);
      for (const d of many) {
        if (kind === 'rain') {
          d.y += d.z * dt * 1.05;
          d.x -= d.z * dt * 0.16;
          if (d.y > T) { d.y = -20; d.x = Math.random() * W * 1.2; }
          g.strokeStyle = `rgba(200,225,255,${0.1 + 0.2 * d.z})`;
          g.lineWidth = d.z * 1.3;
          g.beginPath();
          g.moveTo(d.x, d.y);
          g.lineTo(d.x - 2.6 * d.z, d.y + 17 * d.z);
          g.stroke();
        } else {
          g.fillStyle = `rgba(255,255,255,${(0.18 + 0.6 * d.z * Math.abs(Math.sin(t / 1900 + d.p))).toFixed(2)})`;
          g.beginPath();
          g.arc(d.x, d.y * 0.72, d.z * 1.1, 0, 6.3);
          g.fill();
        }
      }
    };
    fx.id = win.requestAnimationFrame(step);
  }

  // ------------------------------------------------------------ time goes on

  // Something the page counted down to has happened, a new day began, or the data got old.
  function old() {
    const t = now();
    const c = (M.classes || {}).top;
    const list = [M.main && M.main.hero.at, M.leave && M.leave.at, M.leave && M.leave.start, M.ticket && M.ticket.at, M.tools && M.tools.study.to, c && (c.on ? c.to : c.live ? c.from : null)];
    return clock(t).key !== M.today || t - M.now > 15 * 60000 || list.some((x) => x && x > M.now && x + 1000 < t);
  }
  let beat = 0;
  function loop() {
    if (!doc.hidden) {
      beat += 1;
      tick($(`in-${here()}`));
      if (S.sheet) tick($('body'));
      const y = (M.tools || {}).study;
      if (y && y.on && y.to <= now() && S.rang !== y.to) { S.rang = y.to; toast(`${y.min} 分鐘到了，休息一下`, { kind: 'ok', ms: 8000 }); }
      if (Date.now() - S.asked > 20000 && old()) { S.asked = Date.now(); send('stale'); }
      if (beat % 20 === 0) render();
    }
    later(loop, 1000 - (now() % 1000) + 5);
  }
  doc.addEventListener('visibilitychange', () => { sky(); if (!doc.hidden) { render(); if (old()) { S.asked = Date.now(); send('stale'); } } });
  win.addEventListener('error', (e) => send('log', { text: String(e.message) }));

  // ------------------------------------------------------------ script → page

  const HUD = {
    ok: true,
    next(fn) { waiter = fn; flush(); },
    reply(n, value) { const f = waits[n]; delete waits[n]; if (f) f(value); },
    update(model) { M = model; render(); },
    picture(name, uri) { const el = $('pics'); el.sheet.insertRule(`.pic-${slug(name)}{background-image:url("${uri}");opacity:1!important}`, el.sheet.cssRules.length); },
    toast: (text, kind) => toast(text, { kind }),
    state: S,
  };

  for (const [name, uri] of Object.entries(boot.pics || {})) HUD.picture(name, uri);
  const want = LINKS[boot.tab] || boot.tab;
  if (want === 'late') S.late = true;
  if (TABS.includes(want)) S.tab = want;
  else if (NAMES[want]) Object.assign(S, { tab: 'more', page: want });
  if (S.page === 'bikes') bikes(false);
  render();
  frame();
  if (want === 'add') add();
  if (want === 'late') later(() => { const el = doc.querySelector('[data-a="late"]'); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'center' }); }, 350);
  loop();
  return HUD;
};
