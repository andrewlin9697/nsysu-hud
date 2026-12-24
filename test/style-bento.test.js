'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { draw, contextAt, MOMENTS } = require('../scripts/preview-html');
const { widgetTexts, tapTargets, drawStats, createScriptableEnv } = require('../src/dev/fake-scriptable');
const { createFakeAdapter } = require('../src/dev/fake-adapter');
const { scenarioAdapter } = require('../src/dev/scenario');
const { estimate } = require('../src/widget/draw');
const { createUi } = require('../src/widget/ui');
const { createLook, contrast } = require('../src/widget/pages/look');
const { skin, heroText, ringText, MATERIALS } = require('../src/widget/styles/bento');
const { tilesFor } = require('../src/widget/styles/bento-tiles');

const nodes = (n, out = []) => { out.push(n); for (const c of n._children || []) nodes(c, out); return out; };
const BAD = /undefined|NaN|\bnull\b|\[object/;
const tiles = (ctx) => tilesFor(ctx.focus, { ctx, now: ctx.now, link: () => null }, MATERIALS[0]);
const keys = (ctx) => tiles(ctx).map((t) => t.key);

test('every moment, material and Scriptable version: number, name, live timer, working taps', async () => {
  for (const [at] of MOMENTS) for (const day of [0, 1, 2, 3, 4, 5, 6]) for (const legacy of [false, true]) {
    const where = `${at} day ${day} legacy ${legacy}`;
    const ops = drawStats.ops;
    const { ctx, widget } = await draw({ at, style: 'bento', day, legacy });
    const h = ctx.focus.hero;
    const texts = widgetTexts(widget);
    const all = texts.join('|');
    assert.ok(texts.includes(h.big), `${where}: ${h.big}`);
    assert.ok(texts.some((t) => t.includes(h.name) || t.includes(h.title)), `${where}: ${all}`);
    assert.ok(!BAD.test(all), `${where}: ${all}`);
    assert.equal(nodes(widget).filter((n) => n._kind === 'date').length, h.target ? 1 : 0, `${where}: timer`);
    const taps = tapTargets(widget);
    assert.equal(taps.length, 2 + 4 + (require('../src/widget/hidden').has('tools') ? 6 : 7), where); // headline, ring, four tiles, the buttons
    assert.ok(taps.every((t) => t.visible), where);
    assert.ok(drawStats.ops - ops < 700, `${where}: ${drawStats.ops - ops} draw operations`);
  }
});

test('the grid is never empty: four different tiles as long as anything is known', async () => {
  const quiet = (o) => (now) => scenarioAdapter(now, { calendar: [], ...o });
  const none = { weather: false, stocks: false, notices: false, activities: false, air: false };
  for (const at of ['2026-10-24T09:30', '2026-10-21T15:30', '2026-12-28T10:00', '2027-01-20T21:00', '2027-02-23T09:30']) {
    for (const o of [{}, { weather: false }, { stocks: false, air: false }]) {
      const k = keys(await contextAt(at, {}, quiet(o)));
      assert.equal(k.length, 4, `${at} ${JSON.stringify(o)}: ${k}`);
      assert.equal(new Set(k).size, 4, `${k}`);
    }
    const k = keys(await contextAt(at, {}, quiet(none)));
    assert.ok(k.length >= 2 && k.includes('offline'), `${at}: ${k}`);
  }
  const offline = await contextAt('2026-10-23T10:35', {}, (now) => createFakeAdapter({ now, routes: [], calendar: 'deny' }));
  assert.ok(tiles(offline).some((t) => t.id === 'refresh')); // one tap tries again
});

test('what the tiles are for: classes on a dial, near things before air and stocks, those before far ones', async () => {
  assert.ok(keys(await contextAt('2026-10-23T10:35', {})).includes('class'));
  assert.ok(!keys(await contextAt('2026-10-23T16:30', {})).includes('class')); // the last class is over
  const sunset = keys(await contextAt('2026-10-21T15:30', {}, (now) => scenarioAdapter(now, { calendar: [] })));
  assert.ok(sunset.includes('sun'), `${sunset}`);
  const late = await contextAt('2027-01-04T23:20', {});
  const days = tiles(late).map((t) => late.focus.items.find((i) => i.id === t.key)).filter(Boolean).map((i) => i.days);
  assert.ok(Math.max(...days) <= 14, `${days}`);
});

test('stocks: red is up and green is down, with a line once there are a few days', async () => {
  const ctx = await contextAt('2027-01-20T12:00', {}, (now) => scenarioAdapter(now, { calendar: [], weather: false, air: false, notices: false, activities: false }));
  const stock = (change, history = {}) => {
    const q = { ...ctx.stocks.pinned[0], changePct: change };
    return tiles({ ...ctx, sun: null, airNow: null, focus: { ...ctx.focus, items: [], noticeCount: 0 }, stocks: { ...ctx.stocks, pinned: [q], history } }).find((t) => t.key === 'stock');
  };
  assert.equal(stock(1.2).unitHue, '#FF6259');
  assert.equal(stock(-1.2).unitHue, '#3BD671');
  assert.equal(stock(1).draw, null);
  const code = ctx.stocks.pinned[0].code;
  assert.ok(stock(1, { '2027-01-18': { [code]: { close: 1 } }, '2027-01-19': { [code]: { close: 2 } }, '2027-01-20': { [code]: { close: 3 } } }).draw);
});

test('the headline fits its tile and the ring says something new for every kind', async () => {
  for (const [at] of MOMENTS) {
    const { focus: { hero: h }, courses, now } = await contextAt(at, {});
    const t = heroText(h, courses.courses);
    const unit = t.unit ? estimate(t.unit, 15, 'semibold') + 5 : 0;
    assert.ok(estimate(h.big, t.size, 'bold') + unit <= 196, `${at}: ${h.big} ${t.unit}`);
    const r = ringText(h, now);
    // A number that stands still must not sit next to a live countdown it can contradict.
    const far = h.target && h.target - now >= 600 * 60000;
    assert.equal(!!r.timer, !!h.target && !far, at);
    assert.equal(r.below == null, !!far, at);
    assert.ok(r.timer || r.icon || (r.n && r.unit), at);
  }
  const base = { kind: 'date', days: 0, target: null, progress: 1, progressLabel: '就是今天', icon: 'flag.fill', when: '', unit: '', day: '今天' };
  assert.deepEqual(ringText(base, new Date(0)), { icon: 'flag.fill', below: '就是今天' });
  assert.deepEqual(ringText({ ...base, days: 2, when: '12/28（一）' }, new Date(0)), { n: '2', unit: '天', below: '12/28（一）' });
});

test('pages in every material stay readable: small text ≥ 4.5:1 on page and cards', () => {
  const ui = createUi(createScriptableEnv({ runsInWidget: true }).globals);
  const rgb = (c) => [0, 2, 4].map((i) => parseInt(c.hex.replace('#', '').slice(i, i + 2), 16));
  MATERIALS.forEach((m, day) => {
    const L = createLook(ui, skin(ui, { day }));
    for (const p of [L.page, L.card]) { assert.ok(contrast(rgb(p.text), p.rgb) >= 7, m.name); assert.ok(contrast(rgb(p.sec), p.rgb) >= 4.5, m.name); }
    assert.equal(L.dimmed, false, m.name);
  });
});
