'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { draw, contextAt, MOMENTS } = require('../scripts/preview-html');
const { widgetTexts, tapTargets, drawStats, createScriptableEnv } = require('../src/dev/fake-scriptable');
const { estimate } = require('../src/widget/draw');
const { createUi } = require('../src/widget/ui');
const { createLook, contrast } = require('../src/widget/pages/look');
const { art, skin, factsOf, SKIES } = require('../src/widget/styles/aurora');
const { ROOT } = require('./helpers');

const nodes = (n, out = []) => { out.push(n); for (const c of n._children || []) nodes(c, out); return out; };
const BAD = /undefined|NaN|\bnull\b|\[object/;
const DAYS = [0, 1, 2, 3, 4, 7];

test('every moment, sky and Scriptable version: big number, name, live timer, working taps', async () => {
  for (const [at] of MOMENTS) {
    for (const day of DAYS) {
      for (const noArt of [false, true]) {
        for (const legacy of [false, true]) {
          const where = `${at} day ${day} art ${!noArt} legacy ${legacy}`;
          const ops = drawStats.ops;
          const { ctx, widget } = await draw({ at, style: 'aurora', day, noArt, legacy });
          const h = ctx.focus.hero;
          const texts = widgetTexts(widget);
          const all = texts.join('|');
          assert.ok(texts.includes(h.big), `${where}: ${h.big}`);
          assert.ok(texts.some((t) => t.includes(h.name) || t.includes(h.title)), `${where}: ${all}`);
          assert.ok(!BAD.test(all), `${where}: ${all}`);
          assert.equal(nodes(widget).some((n) => n._kind === 'date'), !!h.target, `${where}: timer`);
          const taps = tapTargets(widget);
          assert.ok(taps.length >= 7 && taps.every((t) => t.visible), where);
          assert.ok(taps.some((t) => t.label === h.title || t.url === (h.url || `scriptable:///run/NSYSU%20HUD?tab=${h.tab}`)), `${where}: hero tap`);
          assert.ok(drawStats.ops - ops < 100, `${where}: ${drawStats.ops - ops} draw operations`);
          assert.equal(!!widget.backgroundImage, !noArt, where);
          assert.equal(!!widget.backgroundGradient, noArt, where);
        }
      }
    }
  }
});

test('five skies, one after the other, and every picture is there and small enough', () => {
  const names = [0, 1, 2, 3, 4].map((day) => art(null, { day })[0]);
  assert.deepEqual(names, ['aurora-1.jpg', 'aurora-2.jpg', 'aurora-3.jpg', 'aurora-4.jpg', 'aurora-5.jpg']);
  assert.deepEqual(art(null, { day: 5 }), ['aurora-1.jpg']);
  let total = 0;
  for (const n of names) {
    const b = fs.readFileSync(path.join(ROOT, 'art', n));
    // Size from the JPEG's frame header (SOF0–SOF2).
    let i = 2;
    while (!(b[i] === 0xff && b[i + 1] >= 0xc0 && b[i + 1] <= 0xc2)) i += 2 + b.readUInt16BE(i + 2);
    assert.deepEqual([b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)], [1056, 1053], n);
    assert.ok(b.length <= 130000, `${n}: ${b.length} bytes`);
    total += b.length;
  }
  assert.ok(total <= 700000, `${total} bytes`);
});

test('the line of facts always fits, says "天後" and leads with the weather', async () => {
  for (const [at] of MOMENTS) {
    const ctx = await contextAt(at, {});
    const list = factsOf(ctx.focus, ctx.courses.courses);
    assert.equal(list[0].tab, 'weather', at);
    assert.ok(list.length >= 2 && list.length <= 4, at);
    const width = list.reduce((a, x) => a + estimate(x.text, 12.5, 'medium') + (x.icon ? 18 : 0) + [x.mark, x.when].reduce((b, t) => b + (t ? 5 + estimate(t, 12.5, 'semibold') : 0), 0), 0) + (list.length - 1) * 15;
    assert.ok(width <= 312, `${at}: ${width}`);
    assert.ok(!/\d 天$/.test(list.map((x) => x.when).join(' ')), at);
  }
  assert.deepEqual(factsOf({ weather: null, items: [], notice: null, noticeCount: 0 }, []), []);
  const long = { id: 'x', kind: 'event', title: '電機工程學系專題競賽暨展示說明會與海報設計工作坊', short: '電機工程學系專題競賽暨展示說明會與海報設計工作坊', when: '明天 09:00', days: 1, time: '09:00', color: 'orange', url: null, tab: 'agenda' };
  assert.match(factsOf({ weather: null, items: [long], notice: null, noticeCount: 0 }, [])[0].text, /…$/);
});

test('pages in these colours stay readable: small text ≥ 4.5:1 on page and cards', () => {
  const ui = createUi(createScriptableEnv({ runsInWidget: true }).globals);
  SKIES.forEach((s, day) => {
    const L = createLook(ui, skin(ui, { day }));
    const rgb = (c) => [0, 2, 4].map((i) => parseInt(c.hex.replace('#', '').slice(i, i + 2), 16));
    for (const p of [L.page, L.card]) {
      assert.ok(contrast(rgb(p.text), p.rgb) >= 7, s.art);
      assert.ok(contrast(rgb(p.sec), p.rgb) >= 4.5, s.art);
    }
  });
});
