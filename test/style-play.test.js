'use strict';
// 正在播放: the player always names the track, ticks by itself, and its buttons walk through the queue.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { draw, MOMENTS } = require('../scripts/preview-html');
const { widgetTexts, tapTargets, drawStats } = require('../src/dev/fake-scriptable');
const { cleanState, applyAction } = require('../src/widget/state');
const { COVERS } = require('../src/widget/styles/play-covers');
const play = require('../src/widget/styles/play');
const { ROOT, tp, readJson } = require('./helpers');

const nodes = (n, kind, out = []) => { if (n._kind === kind) out.push(n); for (const c of n._children || []) nodes(c, kind, out); return out; };
const flat = (s) => String(s).replace(/\s+/g, '');
const words = (w) => flat(widgetTexts(w).join('|'));
const symbols = (w) => nodes(w, 'image').map((i) => i.image._src && i.image._src.name).filter(Boolean);
const EXTRA = ['2026-11-02T20:30', '2026-10-24T06:30', '2026-11-06T16:30', '2026-11-20T16:30', '2026-12-24T12:20', '2026-12-25T06:30', '2027-02-23T09:30', '2027-02-21T20:00'];

test('every moment, look and phone: the track is named, dated and ticking; every tap leads somewhere', async () => {
  for (const at of [...MOMENTS.map(([a]) => a), ...EXTRA]) for (const day of [0, 1, 2, 7]) for (const noArt of [false, true]) for (const legacy of [false, true]) {
    const where = `${at} day ${day}${noArt ? ' no art' : ''}${legacy ? ' legacy' : ''}`;
    const before = drawStats.ops;
    const { widget, ctx } = await draw({ at, style: 'play', day, noArt, legacy });
    assert.ok(drawStats.ops - before < 900, `${where}: ${drawStats.ops - before} draw operations`);
    const h = ctx.focus.hero;
    const text = words(widget);
    assert.ok(text.includes(flat(h.big)), `${where}: ${h.big} in ${text}`);
    assert.ok(text.includes(flat(h.name)) || text.includes(flat(h.title)), `${where}: ${h.name} in ${text}`);
    assert.ok(!/undefined|NaN|\bnull\b/.test(widgetTexts(widget).join('|')), where);
    const timers = nodes(widget, 'date');
    if (h.target) assert.ok(timers.some((d) => d.date.getTime() === h.target.getTime() && d._style === 'timer'), `${where}: no timer`);
    const taps = tapTargets(widget);
    assert.ok(taps.every((t) => t.visible && (t.id || t.url)), where);
    if (!legacy) for (const id of ['play:prev', 'play:next']) assert.ok(taps.some((t) => t.id === id), `${where}: ${id}`);
    const s = symbols(widget);
    assert.ok(s.includes('backward.fill') && s.includes('forward.fill') && (s.includes('pause.fill') || s.includes('play.fill')), where);
  }
  assert.ok(drawStats.maxPixels <= 420 * 330, `${drawStats.maxPixels} px`); // only small canvases
});

test('during a class it is playing: pause button, elapsed and remaining time both tick', async () => {
  const { widget } = await draw({ at: '2026-10-23T10:35', style: 'play' });
  assert.ok(symbols(widget).includes('pause.fill'));
  assert.deepEqual(nodes(widget, 'date').map((d) => d.date.toISOString()), [tp('2026-10-23 09:10').toISOString(), tp('2026-10-23 12:00').toISOString()]);
  assert.ok(words(widget).includes('12:00下課'));
  const later = await draw({ at: '2026-10-23T12:20', style: 'play' });
  assert.ok(!symbols(later.widget).includes('pause.fill'));
});

test('⏭ and ⏮ walk through the queue and stop at both ends', async () => {
  const at = '2026-10-23T10:35';
  const now = tp('2026-10-23 10:35');
  let state = cleanState({}, now);
  const show = async () => draw({ at, style: 'play', state: { play: state.play } });
  const kicker = (w) => nodes(w, 'text').find((t) => t.font.size === 12).text;
  const first = await show();
  const items = first.ctx.focus.items;
  assert.ok(items.length > 5);
  const covers = new Set();
  for (let n = 1; n <= items.length + 3; n++) {
    state = applyAction(state, { id: 'play:next' }, now).state;
    const { widget } = await show();
    const i = items[Math.min(n, items.length) - 1];
    const title = flat(nodes(widget, 'text').find((t) => t.font.name === 'boldSystemFont').text);
    assert.ok(flat(i.title).includes(title) || title.includes(flat(i.title)), `step ${n}: ${title} / ${i.title}`);
    assert.ok(kicker(widget).length > 1, `step ${n}`);
    covers.add(play.coverOf(i, readJson('config/courses.json').courses));
    if (n > items.length) assert.ok(widgetTexts(widget).includes('播到最後了'));
  }
  assert.ok(covers.size >= 6, [...covers].join(' '));
  for (let n = 0; n < items.length + 6; n++) state = applyAction(state, { id: 'play:prev' }, now).state;
  assert.equal(state.play, null);
  assert.equal(words((await show()).widget), words(first.widget));
});

test('an empty queue is filled with things worth knowing, or says so', async () => {
  const { ctx } = await draw({ at: '2026-10-23T10:35', style: 'play' });
  const { createScriptableEnv } = require('../src/dev/fake-scriptable');
  const { makeEnv } = require('../src/widget/large');
  const texts = (patch, more) => {
    const c = { ...ctx, ...more, focus: { ...ctx.focus, items: [], ...patch } };
    const { ui, env } = makeEnv(createScriptableEnv({ runsInWidget: true }).globals, c, { link: () => 'scriptable:///run/x' });
    return words(play.render(ui, c.focus, env));
  };
  assert.match(texts({ notice: null, noticeCount: 0 }, {}), /西子灣日落.*台積電/);
  assert.match(texts({ notice: null, noticeCount: 0, weather: null, temp: null }, { sun: null, stocks: { ok: false } }), /沒有其他安排/);
});

test('every course has its own cover, new ones find one by name, and all pictures are in art/', () => {
  const { courses } = readJson('config/courses.json');
  const ids = courses.map((c) => play.coverOf({ kind: 'class', id: `class:2026-10-23:${c.id}` }, courses));
  assert.equal(new Set(ids).size, courses.length);
  assert.ok(ids.every((id) => !id.startsWith('mix')), ids.join(' '));
  const next = (name) => play.coverOf({ kind: 'class', course: { id: 'NEW1', name } }, []);
  assert.deepEqual([next('微積分（二）'), next('普通物理（二）'), next('程式設計')], ['calc', 'physics', 'cpp']);
  assert.match(next('線性代數'), /^mix[0-3]$/);
  const of = (kind, title) => play.coverOf({ kind, title, id: `cal:${title}` }, courses);
  assert.deepEqual([of('review', '微積分 期末考閱卷'), of('exam', '計算機概論/計算機程式 期中考'), of('date', '高鐵春節車票開賣'), of('date', '寒假開始'), of('opening', 'English Table 開放預約'), of('todo', '交 C++ 作業 5')], ['calc', 'exam', 'train', 'break', 'table', 'cpp']);
  let total = 0;
  for (const id of Object.keys(COVERS)) {
    assert.equal(COVERS[id].glow.length, 5, id);
    for (const f of [`play-${id}.jpg`, `play-bg-${id}.jpg`]) total += fs.statSync(path.join(ROOT, 'art', f)).size;
  }
  assert.ok(total <= 700 * 1024, `${Math.round(total / 1024)} KB`);
});

test('titles break where a person would, and always fit', () => {
  const t = (name, type = '', w = 167, h = 65) => play.fitTitle(name, type, w, h);
  assert.equal(t('計算機程式', '期末考').text, '計算機程式\n期末考');
  assert.equal(t('報名 116 學測（英文）').text, '報名 116 學測\n（英文）');
  assert.equal(t('學測報名 11/10 截止', '', 141).text, '學測報名\n11/10 截止');
  assert.equal(t('寒假').lines, 1);
  const long = t('電機工程學系一一五學年度第一學期專題競賽暨展示說明會與海報設計工作坊（第二場次，請攜帶學生證）', '期末考');
  assert.ok(long.text.endsWith('…\n期末考') && long.lines * long.size * 1.4 <= 65, JSON.stringify(long));
});
