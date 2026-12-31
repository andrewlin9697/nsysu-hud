'use strict';
// The in-app dashboard: view model, HTML, and the bridge between the page and the script.
const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../src/lib/time');
const { createWebApp } = require('../src/widget/webapp');
const { appModel, bikeModel } = require('../src/widget/webapp/model');
const { pageHtml, json } = require('../src/widget/webapp/page');
const kit = require('../src/widget/webapp/kit');
const draw = require('../src/widget/webapp/draw');
const views = require('../src/widget/webapp/views');
const pixels = require('../src/widget/styles/rpg-loot.json');
const { NAMES } = require('../src/widget/rotation');
const { demoDeps, fakeWebViews } = require('../src/dev/fake-webview');
const { createScriptableEnv } = require('../src/dev/fake-scriptable');
const { demoAdapter } = require('../src/dev/scenario');
const { payloadFor, modelOf } = require('../scripts/preview-app');
const { contextAt, MOMENTS } = require('../scripts/preview-html');
const { tp } = require('./helpers');

const K = kit();
const D = draw(K, pixels);
const V = views(K, D);
const BAD = /undefined|NaN|\[object|\bnull\b|Infinity/;
const TIMES = [...MOMENTS.map((m) => m[0]), '2026-10-24T09:30', '2026-10-28T13:40', '2027-01-20T13:00', '2027-02-23T09:00', '2026-12-27T20:00'];

const ui = (o) => ({ gone: {}, sw: {}, walk: {}, busy: {}, len: 25, q: '', w: 390, moreWalk: true, hidden: true, ...o });
const textOf = (html) => html.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]*>/g, ' ').replace(/&#(\d+);/g, (_, n) => String.fromCharCode(n));

// Every panel and every sheet as HTML.
function drawAll(m, s = ui()) {
  const e = { now: m.now, w: 390 };
  const out = {};
  for (const [k, f] of Object.entries(V.panels)) out[k] = f(m, s, e).map(([, x]) => (x ? x.html : '')).join('');
  const sheet = (name, v) => { out[`sheet ${name}`] = [v.title.html || v.title, v.icon ? v.icon.html : '', ...v.parts.map(([, x]) => (x ? x.html : ''))].join(''); };
  if (m.main) m.main.groups.flatMap((g) => g.items).concat(m.main.hero).forEach((i, n) => sheet(`item ${n}`, V.sheet.item(m, i, s)));
  Object.values(m.courses).forEach((c) => sheet(c.id, V.sheet.course(m, c, s)));
  if (m.stocks) { Object.values(m.stocks.quotes).forEach((q) => sheet(q.code, V.sheet.stock(m, q, s))); m.stocks.themes.forEach((t, n) => sheet(`theme ${n}`, V.sheet.theme(m, t, s))); }
  sheet('siri', V.sheet.siri());
  sheet('add', V.sheet.add(m, { course: null, own: {} }, s));
  sheet('add other', V.sheet.add(m, { course: 'other', name: '健檢', type: null, key: '2027-05-05', mode: 'set', own: {} }, s));
  if (m.tools) { sheet('eat', V.sheet.eat(m, true, s)); sheet('foods', V.sheet.foods(m, true, s)); }
  return out;
}
function check(m, what, s) {
  assert.ok(!BAD.test(JSON.stringify(m).replace(/:null/g, '')), `${what}: ${(JSON.stringify(m).match(/.{50}(?:undefined|NaN).{20}/) || [])[0]}`);
  const all = drawAll(m, s);
  for (const [k, html] of Object.entries(all)) {
    assert.ok(html.length > 60, `${what} ${k} is empty`);
    assert.ok(!BAD.test(textOf(html)), `${what} ${k}: ${textOf(html).match(BAD)}`);
    assert.ok(!/="[^"]*(?:undefined|NaN|\[object)/.test(html), `${what} ${k}: ${html.match(/="[^"]*(?:undefined|NaN|\[object)[^"]*"/)}`);
  }
  return all;
}

// ---------------------------------------------------------------- the view model and the pages

test('every part of the dashboard is there at any time of the year', async () => {
  for (const at of TIMES) {
    const m = appModel(await contextAt(at, {}), { styleName: 'aurora', version: '1.0' });
    for (const k of ['main', 'classes', 'stocks', 'weather', 'notices', 'activities', 'tools', 'settings']) assert.ok(m[k], `${at} ${k}`);
    check(m, at);
  }
});

test('重點 lists everything the widget knows, once, in the right group and by time', async () => {
  for (const at of TIMES) {
    const ctx = await contextAt(at, {});
    const m = appModel(ctx, {});
    const ids = m.main.groups.flatMap((g) => g.items.map((i) => i.id));
    assert.deepEqual([...ids].sort(), [...ctx.focus.items, ...ctx.focus.overdue].map((i) => i.id).sort(), at);
    assert.deepEqual(m.main.groups.find((g) => g.key === 'late').items.map((i) => i.id), ctx.focus.overdue.map((i) => i.id));
    assert.equal(new Set(ids).size, ids.length);
    assert.ok(m.main.groups[0].items.every((i) => ctx.focus.items.find((x) => x.id === i.id).days <= 0));
    assert.ok(m.main.groups[1].items.every((i) => ctx.focus.items.find((x) => x.id === i.id).days === 1));
    assert.equal(m.main.hero.title.length > 0, true);
    if (ctx.focus.hero.target) assert.equal(m.main.hero.at, ctx.focus.hero.target.getTime());
  }
});

test('課表: colours, exams, days off, the class of this moment and the way there', async () => {
  const m = appModel(await contextAt('2026-10-23T10:35', {}), {});
  assert.deepEqual([m.classes.top.on, m.classes.top.name, m.classes.top.verb], [true, '微積分（一）', '後下課']);
  const [week, next] = m.classes.weeks;
  assert.deepEqual(week.days.map((d) => d.blocks.length), [2, 2, 1, 1, 2]);
  assert.equal(new Set(week.days.flatMap((d) => d.blocks.map((b) => b.hue))).size, 8);
  assert.deepEqual([next.exam, next.days[0].off.name, next.days[4].mark], ['期中考週', '臺灣光復節', 'exam']);
  assert.equal(next.days[4].blocks[1].exam.type, '期中考');
  assert.deepEqual([m.courses.PHY102E.walk.to, m.courses.PHY102E.walk.minutes, m.courses.PHY102E.periods], ['電資大樓', 9, '第 5–7 節']);
  const html = drawAll(m).class;
  assert.match(html, /class="nl"/); // the line of this moment
  assert.match(html, /bk live/);
  // On a weekend next week is shown first; in the break the days until the term, with the dates not to miss.
  assert.equal(appModel(await contextAt('2026-10-25T20:30', {}), {}).classes.pick, 1);
  const brk = appModel(await contextAt('2027-01-20T13:00', {}), {});
  assert.deepEqual([brk.classes.wait.days, brk.classes.wait.title, brk.classes.wait.when], [33, '寒假還有 33 天', '2/22（一）開學']);
  assert.equal(appModel(await contextAt('2027-02-18T13:00', {}), {}).classes.wait.title, '4 天後開學');
  // At home for the break nobody is asked where they live on campus.
  assert.deepEqual([brk.settings.dorm.ask, m.settings.dorm.ask], [false, true]);
  assert.ok(brk.classes.dates.some((d) => /選課/.test(d.title)));
  assert.ok(appModel(await contextAt('2027-02-23T09:00', {}), {}).classes.unset);
});

test('the last week of the break already shows the new term, with its own courses and colours', () => {
  const { terms } = require('../src/lib/term');
  const { buildContext } = require('../src/widget/context');
  const { loadConfigs } = require('../src/dev/scenario');
  const cfg = loadConfigs();
  const add = (id, name, short, weekday, periods, room) => ({ id, name, short, weekday, periods, room });
  const courses = [add('EE1004B', '微積分（二）', '微積分', 1, '234', '工EC 2011'), add('EE1200B', '電路學（一）', '電路學', 3, '567', '工EC 3014')];
  const at = (when) => appModel(buildContext(tp(when), { ...cfg, ...terms({ courses: cfg.courses, semester: cfg.semester, nextCourses: { semester: '1152', courses }, nextSemester: cfg['semester-next'] }, when.slice(0, 10)) }, { calendar: { events: [] }, state: {} }), {});
  const m = at('2027-02-17 13:00');
  assert.deepEqual(m.classes.weeks.map((w) => w.days.flatMap((d) => d.blocks.map((b) => b.name))), [[], ['微積分', '電路學']]);
  assert.equal(new Set(m.classes.weeks[1].days.flatMap((d) => d.blocks.map((b) => b.hue))).size, 2);
  assert.deepEqual([m.add.order, m.add.held.EE1004B[0], m.courses.EE1200B.room], [['EE1004B', 'EE1200B'], '2027-02-22', '工EC 3014']);
  assert.match(m.classes.line, /^寒假第 \d+ 天$/);
  check(m, 'break with a timetable');
  assert.deepEqual([at('2027-02-22 08:30').classes.top.name, at('2027-02-22 08:30').classes.term.week], ['微積分（二）', 1]);
});

test('the dorm is asked on the first page until it is chosen', async () => {
  const p = await payloadFor({ at: '2026-12-25T10:00' });
  const deps = demoDeps({ ...p, now: () => new Date(p.at) });
  const first = () => textOf(drawAll(modelOf(deps)).main);
  assert.match(first(), /你住哪？[\s\S]*武嶺山莊[\s\S]*翠亨山莊/);
  await deps.saveSettings({ dorm: 'cuiheng' });
  assert.ok(!/你住哪？/.test(first()));
});

test('time to go and the train ticket are cards at the top; behind them stays the picture of the day', async () => {
  const p = await payloadFor({ at: '2026-10-23T08:45' });
  const m = modelOf(demoDeps({ ...p, now: () => new Date(p.at) }));
  assert.deepEqual([m.leave.time, m.leave.to, m.leave.minutes, m.leave.late], ['08:58', '電資大樓', 9, false]);
  assert.match(textOf(drawAll(m).main), /08:58 出門\s+走到電資大樓 9 分鐘/);
  assert.notEqual(m.style.look, 'leave');
  const q = await payloadFor({ at: '2026-12-27T20:00', rides: true });
  const t = modelOf(demoDeps({ ...q, now: () => new Date(q.at) }));
  assert.deepEqual([t.ticket.train, t.ticket.from, t.ticket.depart, t.ticket.car, t.ticket.seat], ['0653', '左營', '14:55', '7', '12A']);
  assert.match(textOf(drawAll(t).main), /高鐵 0653[\s\S]*14:55[\s\S]*7 車[\s\S]*12A/);
});

test('without network, calendar, classes or anything at all every page still says something', async () => {
  const off = await payloadFor({ at: '2026-10-28T09:00', offline: true });
  const m = modelOf(demoDeps({ ...off, now: () => new Date(off.at) }));
  const all = check(m, 'offline');
  assert.match(textOf(all.weather), /抓不到天氣/);
  assert.match(textOf(all.stocks), /抓不到台股報價/);
  const none = await payloadFor({ at: '2027-02-23T09:00', empty: true });
  check(modelOf(demoDeps({ ...none, now: () => new Date(none.at) })), 'empty');
  const deny = { ...off, data: { ...off.data, calendar: { events: [], error: '沒有行事曆權限' } } };
  assert.match(textOf(check(modelOf(demoDeps({ ...deny, now: () => new Date(off.at) })), 'denied').main), /讀不到行事曆/);
  // A part that breaks only blanks itself.
  const ctx = await contextAt('2026-10-23T10:35', {});
  const holes = appModel({ ...ctx, stocks: null, weather: null, notices: null, activities: null, study: null, game: null, food: null, focus: null }, {});
  assert.ok(holes.classes && !holes.main && !holes.stocks);
  check(holes, 'holes');
});

test('thirty events with endless names, and text that looks like HTML, stay text', async () => {
  const p = await payloadFor({ at: '2026-10-23T10:35', long: true });
  p.data.calendar.events.push({ title: '<img src=x onerror=alert(1)> "引號" & 考試', start: '2026-10-24T01:00:00.000Z', end: '2026-10-24T02:00:00.000Z', allDay: false, location: '"><script>1</script>', notes: '<b>粗</b>', calendar: '個人' });
  p.data.notices.json.items[0].title = '<svg onload=alert(2)>公告';
  p.state.settings = { ...(p.state.settings || {}), foods: ['<i>麵</i>', '飯'] };
  const m = modelOf(demoDeps({ ...p, now: () => new Date(p.at) }));
  const all = check(m, 'long');
  for (const [k, html] of Object.entries(all)) assert.ok(!/<img|<script|onload=alert\(2\)>|<b>粗|<i>麵/.test(html), k);
  assert.match(textOf(all.main), /<img src=x onerror=alert\(1\)>/);
  assert.ok(m.main.groups[2].items.length >= 25);
});

test('台股: red is up, green is down, numbers only', async () => {
  const p = await payloadFor({ at: '2026-10-23T10:35' });
  const m = modelOf(demoDeps({ ...p, now: () => new Date(p.at) }));
  assert.deepEqual(m.stocks.tiles, ['t00', '2330']);
  for (const q of Object.values(m.stocks.quotes)) assert.equal(q.dir, q.pct.startsWith('▲') ? 'up' : q.pct.startsWith('▼') ? 'down' : 'flat');
  assert.ok(m.stocks.quotes['2330'].pts.length > 10);
  const text = textOf(Object.entries(drawAll(m)).filter(([k]) => /stocks|sheet (?:\d|t00|theme)/.test(k)).map(([, h]) => h).join(' '));
  assert.ok(!/買進|賣出|看好|看壞|建議|目標價|訊號/.test(text));
  assert.match(text, /紅漲綠跌/);
});

test('天氣: the sunset card with its bars, and nothing of it without a score', async () => {
  const ctx = await contextAt('2026-10-23T10:35', {});
  const day = (key, score) => ({ key, wd: T.weekdayName(key), score, at: T.at(key, '17:24'), label: '值得去看', reason: '高空有雲，雲量剛好' });
  const days = ['2026-10-23', '2026-10-24', '2026-10-25', '2026-10-26', '2026-10-27'].map((k, i) => day(k, 82 - i * 9));
  const m = appModel({ ...ctx, sunset: { ...days[0], days } }, {});
  assert.deepEqual([m.weather.sunset.score, m.weather.sunset.time, m.weather.sunset.day, m.weather.sunset.days.length], [82, '17:24', '今天', 5]);
  assert.match(textOf(drawAll(m).weather), /今天的夕陽\s+82\s*分\s+值得去看/);
  for (const sunset of [null, undefined, { score: null }]) assert.ok(!/的夕陽/.test(drawAll(appModel({ ...ctx, sunset }, {})).weather));
  assert.match(textOf(drawAll(m).weather), /模式推估，不是測站實測/);
});

test('單車: favourites first, odd numbers become a dash', () => {
  const now = tp('2026-10-23 12:20');
  const b = bikeModel({ updatedAt: now.toISOString(), stations: [{ no: '1', name: '中山大學材料大樓', bikes: 3, docks: 5, total: 8, status: 1 }, { no: '2', name: '中山大學工學院', bikes: null, docks: 'x', total: 20, status: 2, favorite: true }] }, now);
  assert.deepEqual(b.list.map((x) => [x.name, x.bikes, x.docks, x.closed]), [['工學院', null, null, true], ['材料大樓', 3, 5, false]]);
  for (const live of [null, {}, { error: '沒有網路', stations: null }]) assert.ok(!BAD.test(textOf(V.panels.bikes({}, ui({ bikes: bikeModel(live, now) })).map(([, x]) => x.html).join(''))));
});

test('every style has a scene, every icon and treasure exists', async () => {
  for (const name of Object.keys(NAMES)) assert.ok(name === 'classic' || D.SCENES[name], name);
  const icons = require('../src/widget/webapp/icons');
  const m = appModel(await contextAt('2026-10-23T10:35', {}), {});
  const used = new Set((Object.values(drawAll(m)).join('') + pageHtml({ model: m })).match(/#i-[a-zA-Z0-9]+/g));
  for (const id of used) assert.ok(icons[id.slice(3)], id);
  for (const { id } of require('../src/widget/game').ITEMS) assert.ok(pixels.maps[id], id);
});

test('the page is one self-contained file of a sensible size', async () => {
  const model = appModel(await contextAt('2026-10-23T10:35', {}), {});
  const html = pageHtml({ model });
  assert.ok(html.length - json(model).length < 165 * 1024, `${Math.round((html.length - json(model).length) / 1024)} KB`);
  assert.equal(html.match(/<\/script/g).length, 1);
  assert.ok(!/<link|@import|src="http|url\(["']?http/.test(html));
  assert.match(html, /viewport-fit=cover/);
  assert.equal(json({ a: '</script>\u2028\u2029' }), '{"a":"\\u003c/script>\\u2028\\u2029"}');
});

// ---------------------------------------------------------------- the bridge

const tick = (ms = 25) => new Promise((r) => setTimeout(r, ms));
async function until(fn, what) { for (let i = 0; i < 120; i++) { if (fn()) return; await tick(10); } assert.fail(`never happened: ${what}`); }

async function launch(o = {}) {
  const p = await payloadFor({ at: '2026-10-23T12:20', ...o });
  const log = [];
  const deps = { ...demoDeps({ ...p, now: () => new Date(p.at), log: (k, v) => log.push([k, v]) }), ...(o.deps || {}) };
  const web = fakeWebViews({ fail: o.fail });
  const { globals, record } = createScriptableEnv({});
  const app = createWebApp({ ...deps, sc: { ...globals, WebView: web.WebView }, initialTab: o.tab });
  deps.connect(app);
  const done = app.present();
  return { app, deps, done, log, record, web, view: () => web.views[0] };
}

test('loaded resolves once the page is up with the first data; present() when it is closed', async () => {
  const x = await launch();
  let closed = false;
  x.done.then(() => { closed = true; });
  await x.app.loaded;
  assert.deepEqual([x.view().shown, x.view().base, closed], [true, 'https://hud.local/', false]);
  assert.match(textOf(x.view().text('in-main')), /還圖書館的書/);
  assert.equal(x.view().shouldAllowRequest({ url: 'https://example.com/' }), false);
  x.view().close();
  await x.done;
  const n = x.view().calls.length;
  x.app.render(); // main.js may still call this
  await tick();
  assert.equal(x.view().calls.length, n);
});

test('the widget’s links open the right tab', async () => {
  for (const [tab, id, text] of [['agenda', 'in-main', '接下來'], ['class', 'in-class', '課表'], ['stocks', 'in-stocks', '台積電'], ['weather', 'in-weather', '接下來 24 小時'], ['tools', 'in-tools', '開始讀書'], ['add', 'body', '加進行事曆'], [undefined, 'in-main', '接下來'], ['nonsense', 'in-main', '接下來']]) {
    const x = await launch({ tab });
    await x.app.loaded;
    assert.ok(textOf(x.view().text(id)).includes(text), `${tab}: ${textOf(x.view().text(id)).slice(0, 80)}`);
    x.view().close();
    await x.done;
  }
});

test('「這不是考試」 in the details takes it out of the exams for good', async () => {
  const x = await launch();
  await x.app.loaded;
  const v = x.view();
  const item = x.deps.getContext().focus.items.find((i) => i.kind === 'exam' && /普通物理/.test(i.title));
  assert.ok(textOf(v.text('in-main')).includes('普通物理 期中考'));
  v.tap({ a: 'item', id: item.id });
  await until(() => /這不是考試/.test(textOf(v.text('body'))), 'offered');
  assert.match(textOf(v.text('body')), /原本寫的\s*期中考:普通物理/); // what the calendar says, word for word
  const [, title, to] = /data-a="fix" data-title="([^"]+)" data-to="([^"]+)"/.exec(v.text('body'));
  v.tap({ a: 'fix', title, to });
  await until(() => !textOf(v.text('in-main')).includes('普通物理 期中考'), 'gone from the exams');
  assert.deepEqual(Object.values(x.deps.settings().kinds), ['event']);
  v.close();
  await x.done;
});

test('ticking off, undoing and several taps at once all reach the script', async () => {
  const x = await launch();
  await x.app.loaded;
  const v = x.view();
  v.tap({ a: 'tick', id: 'rem:r2' });
  v.tap({ a: 'study', n: 25 });
  v.tap({ a: 'open', url: 'https://selcrs.nsysu.edu.tw/' });
  v.tap({ a: 'open', url: 'javascript:alert(1)' });
  await until(() => x.log.some(([k, d]) => k === 'act' && d === 'study:25'), 'study');
  // The test's clock stands still in October, so the page also asks for newer data.
  assert.deepEqual(x.log.filter(([k, d]) => k === 'act' && d !== 'refresh').map(([, d]) => d), ['done:rem:r2', 'study:25']);
  assert.deepEqual(x.record.opened, ['https://selcrs.nsysu.edu.tw/']);
  await until(() => !textOf(v.text('in-main')).includes('還圖書館的書'), 'gone from the list');
  v.tap({ a: 'undo' });
  await until(() => textOf(v.text('in-main')).includes('還圖書館的書'), 'back in the list');
  assert.equal(x.deps.state().study.minutes, 25);
  v.close();
  await x.done;
});

test('新增: typed in one go or tapped together, it ends up in the calendar', async () => {
  const x = await launch({ tab: 'add' });
  await x.app.loaded;
  const v = x.view();
  v.type('f-text', '微積分小考 下週五早上十點', 'text');
  await until(() => /10\/30（五）10:00/.test(textOf(v.text('body'))), 'parsed');
  v.tap({ a: 'save' });
  await until(() => x.log.some(([k]) => k === 'add'), 'saved');
  const e = x.deps.events[x.deps.events.length - 1];
  assert.deepEqual([e.title, e.start, e.allDay], ['微積分 小考', tp('2026-10-30 10:00').toISOString(), false]);
  await until(() => !v.dom.window.HUD.state.sheet, 'form closed');

  v.tap({ a: 'add', course: 'EE1003B' }); // from the sheet of a class
  await until(() => /10\/30（五）09:10–12:00/.test(textOf(v.text('body'))), 'class time by itself');
  assert.match(textOf(v.text('body')), /微積分 考試・工EC 2011/);
  v.tap({ a: 'type', id: '作業' });
  await until(() => /10\/30（五）全天\s+微積分 作業繳交/.test(textOf(v.text('body'))), 'homework is all day');
  v.tap({ a: 'mode', id: 'all' });
  v.tap({ a: 'type', id: '小考' });
  await until(() => /全天\s+微積分 小考/.test(textOf(v.text('body'))), 'all day stays when chosen');
  v.tap({ a: 'save' });
  await until(() => x.log.filter(([k]) => k === 'add').length === 2, 'saved again');
  assert.deepEqual([x.deps.events[x.deps.events.length - 1].title, x.deps.events[x.deps.events.length - 1].allDay], ['微積分 小考', true]);
  v.close();
  await x.done;
});

test('settings: switches, dorm and minutes are saved; a refused permission is explained', async () => {
  const x = await launch({ tab: 'settings' });
  await x.app.loaded;
  const v = x.view();
  v.tap({ a: 'sw', k: 'sunset' });
  v.tap({ a: 'sw', k: 'close' });
  v.tap({ a: 'sw', k: 'sunset' });
  v.tap({ a: 'step', id: 'EC', n: 1 });
  v.tap({ a: 'step', id: 'EC', n: 1 });
  v.tap({ a: 'dorm', id: 'cuiheng' });
  await until(() => { const s = x.deps.settings(); return s.dorm === 'cuiheng' && s.walk.EC === 11 && s.off.close && !s.off.sunset; }, 'saved');
  v.tap({ a: 'flag', k: 'locationOn' });
  await until(() => /打開「位置」/.test(v.dom.document.getElementById('toast').firstElementChild.innerHTML), 'explained');
  assert.equal(x.deps.flags().locationOn, false);
  v.close();
  await x.done;
});

test('an action that fails says so and the page goes on', async () => {
  const x = await launch({ deps: { markDone: async () => { throw new Error('寫不進去'); }, updateScript: async () => { throw new Error('下載失敗'); }, styleReason: () => { throw new Error('沒有'); } } });
  await x.app.loaded;
  const v = x.view();
  const toast = () => v.dom.document.getElementById('toast').firstElementChild.innerHTML;
  v.tap({ a: 'update' });
  await until(() => /下載失敗/.test(toast()), 'message');
  v.tap({ a: 'tick', id: 'rem:r2' });
  await until(() => /寫不進去/.test(toast()), 'second message');
  v.tap({ a: 'study', n: 50 });
  await until(() => x.deps.state().study, 'still alive');
  v.close();
  await x.done;
});

test('a page that can’t be shown rejects loaded and present, so main.js can open the list', async () => {
  for (const fail of ['load', 'script', 'present', 'never']) {
    const x = await launch({ fail });
    await assert.rejects(x.app.loaded, undefined, fail);
    await assert.rejects(x.done, undefined, fail);
    x.app.render();
  }
  const broken = await launch({ deps: { getContext: () => { throw new Error('沒有資料'); } } });
  await assert.rejects(broken.app.loaded, /沒有資料/);
});

test('the picture of the day comes along with the page, or later; no file is asked for twice', async () => {
  const asked = [];
  const slow = await launch({ style: 'rpg', deps: { picture: async (f) => { asked.push(f); await tick(30); return `data:image/png;base64,${f}`; } } });
  await slow.app.loaded;
  slow.app.render();
  const sheet = () => slow.view().dom.document.getElementById('pics').sheet.cssRules.join();
  await until(() => /pic-rpg-bg-[a-z]+-png/.test(sheet()) && /pic-rpg-(?!bg)[a-z-]+-png/.test(sheet()), 'both pictures');
  assert.equal(new Set(asked).size, asked.length);
  slow.view().close();
  await slow.done;
  let n = 0;
  const none = await launch({ style: 'aurora', deps: { picture: async () => { n += 1; if (n < 3) throw new Error('沒有網路'); return 'data:image/jpeg;base64,x'; } } });
  await none.app.loaded;
  await until(() => n === 2, 'tried');
  none.app.render(); // the next update asks again
  await until(() => none.view().dom.document.getElementById('pics').sheet.cssRules.length === 1, 'there after all');
  none.view().close();
  await none.done;
});

test('closing right after a tap still finishes the change', async () => {
  let saved = false;
  const x = await launch({ deps: { act: async () => { await tick(40); saved = true; } } });
  await x.app.loaded;
  x.view().tap({ a: 'study', n: 25 });
  await tick(5);
  x.view().close();
  await x.done;
  assert.equal(saved, true);
});

test('main.js: the page opens, gets fresh data, and closes cleanly', async () => {
  const web = fakeWebViews();
  const now = tp('2026-10-23 12:20');
  const { globals, record } = createScriptableEnv({ runsInWidget: false, queryParameters: { tab: 'class' } });
  const adapter = demoAdapter(now);
  require('../src/widget/hidden').delete('webapp'); // also while main.js still opens the old list
  const run = require('../src/widget/main').run({ globals: { ...globals, WebView: web.WebView }, adapter });
  await until(() => web.views[0] && web.views[0].shown, 'shown');
  const v = web.views[0];
  await until(() => v.calls.some((c) => c.startsWith('HUD.update(')), 'updated');
  assert.match(textOf(v.text('in-class')), /微積分/);
  v.close();
  assert.equal((await run).family, 'app');
  assert.equal(record.table, undefined); // the old list was not needed
  assert.equal(record.completed, true);
});

// ---------------------------------------------------------------- movement

test('a movement that is interrupted goes on from where it is, at the speed it has', () => {
  let t = 0;
  let next = null;
  const win = { performance: { now: () => t }, requestAnimationFrame: (f) => { next = f; return 1; }, cancelAnimationFrame: () => { next = null; } };
  const frames = (n) => { for (let i = 0; i < n && next; i++) { t += 1000 / 60; const f = next; next = null; f(t); } };
  const { spring, still } = K.springs(win, false);
  let y = 550;
  const seen = [];
  const set = (v) => { y = v; seen.push(v); };
  assert.equal(still().speed, 0);
  let stop = spring(550, 0, 0, set, null, { response: 0.42 }); // a sheet on its way up
  frames(8);
  const [at, speed] = [y, stop.speed];
  assert.ok(at > 100 && at < 450 && speed < -1000, `${at} ${speed}`);
  stop();
  let closed = 0;
  stop = spring(y, 550, stop.speed, set, () => { closed += 1; }, { response: 0.34 }); // closed again half way
  frames(1);
  assert.ok(y < at, 'it still rises a little before it turns round'); // no brick wall
  assert.ok(Math.abs(y - at) < Math.abs(speed) / 60 + 1, `${at} → ${y}`);
  frames(120);
  assert.deepEqual([y, closed, stop.speed, next], [550, 1, 0, null]);
  const steps = seen.slice(1).map((v, i) => Math.abs(v - seen[i]));
  assert.ok(Math.max(...steps) < 60, `${Math.max(...steps)}`);
  // Reduced motion: there at once, no frames.
  let end = 0;
  K.springs(win, true).spring(100, 0, 0, set, () => { end = 1; });
  assert.deepEqual([y, end, next], [0, 1, null]);
});

test('活動: one card a day with the times on the left; what can’t be done is grey', () => {
  const slot = (o) => ({ name: 'English Table', no: false, key: '2026-11-02', day: null, md: '11/2', wd: '一', start: '12:10', end: '12:55', place: '圖資 10 樓', clash: null, spots: null, full: false, few: false, opens: null, ...o });
  const list = [slot({ key: '2026-11-01', day: '明天', md: '11/1', wd: '日', spots: '剩 2 位', few: true }), slot({ opens: '11/1（日）12:00 開放預約' }), slot({ start: '16:10', end: '16:55', clash: '普物' }), slot({ start: '17:00', end: '18:00', name: 'Job Talk', full: true, spots: '額滿' })];
  const html = V.panels.acts({ activities: { ok: true, url: 'https://x.tw/', opening: null, list } }).map(([, x]) => x.html).join('');
  const text = textOf(html).replace(/\s+/g, ' ');
  assert.match(text, /明天 11\/1（日） .*剩 2 位.* 11\/2（一） 12:10 12:55 English Table 圖資 10 樓 11\/1（日）12:00 開放預約 16:10 16:55 English Table 圖資 10 樓 跟「普物」衝堂 17:00 18:00 Job Talk 圖資 10 樓 額滿/);
  assert.equal(text.match(/11\/2（一）/g).length, 1); // said once, not on every line
  assert.deepEqual(html.match(/--c:(#[0-9a-f]+)/g), ['--c:#30d158', '--c:#ff9f0a', '--c:#8e8e93', '--c:#8e8e93']);
  assert.equal((html.match(/data-a="open"/g) || []).length, 4);
  assert.match(textOf(V.panels.acts({ activities: { ok: true, url: null, opening: null, list: [] } }).map(([, x]) => x.html).join('')), /這兩週沒有場次/);
});

test('公告: new ones have their own heading; in a search they say so themselves', async () => {
  const m = appModel(await contextAt('2026-10-23T10:35', {}), {});
  const draw = (q) => textOf(V.panels.notices(m, ui({ q, hidden: false })).map(([, x]) => x.html).join(''));
  const n = m.notices.list.filter((x) => x.fresh).length;
  assert.ok(n > 0 && n < m.notices.list.length);
  assert.match(draw(''), new RegExp(`新的\\s+${n} 則`));
  assert.equal(draw('').match(/新的/g).length, 1);
  const one = m.notices.list.find((x) => x.fresh);
  assert.match(draw(one.full.slice(0, 6)), /找到的公告[\s\S]*新的/);
  assert.match(draw('絕對找不到的字'), /找不到這個詞/);
});

test('settings: a tap on a style wears it today, whatever is on', async () => {
  const { currentStyle, wearing } = require('../src/widget/large');
  const { rotationOf } = require('../src/widget/rotation');
  const { cleanState } = require('../src/widget/state');
  for (const when of ['2026-10-23T10:35', '2026-10-23T02:00', '2026-10-23T12:58', '2026-12-25T10:00', '2027-01-02T10:00']) {
    const ctx = await contextAt(when, {});
    const s = cleanState({}, ctx.now);
    for (const name of rotationOf(ctx.cfg.styles)) {
      const p = wearing(ctx, s, name);
      assert.ok(p, `${when} ${name}`);
      assert.equal(currentStyle(ctx, { ...s, ...p }).name, name, when);
    }
    assert.equal(wearing(ctx, s, 'xx'), null);
    assert.equal(wearing(ctx, { ...s, classicLarge: true }, 'orbit'), null);
  }
  const x = await launch({ tab: 'settings' });
  await x.app.loaded;
  const v = x.view();
  v.tap({ a: 'wear', id: 'orbit' });
  await until(() => x.deps.styleName() === 'orbit', 'worn');
  await until(() => /換成「星球軌道」/.test(v.dom.document.getElementById('toast').firstElementChild.innerHTML), 'said so');
  v.close();
  await x.done;
});
