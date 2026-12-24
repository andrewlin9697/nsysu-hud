'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { draw, contextAt, MOMENTS } = require('../scripts/preview-html');
const { widgetTexts, tapTargets, drawStats } = require('../src/dev/fake-scriptable');
const { rgba, over, luminance } = require('../src/widget/pages/look');
const { scenarioAdapter } = require('../src/dev/scenario');
const { moonPhase, phaseName, nightGone, sleepText, oneMore, LOOKS, LIMIT } = require('../src/widget/styles/night');
const { tp } = require('./helpers');

const NIGHTS = ['2026-12-24T00:20', '2026-12-24T05:20', '2026-10-23T01:10', '2026-10-24T02:15', '2026-10-25T03:00', '2026-12-28T00:30', '2027-02-23T04:30', '2026-11-02T00:40'];
const nodes = (n, out = []) => { out.push(n); for (const c of n._children || []) nodes(c, out); return out; };
const BAD = /undefined|NaN|\bnull\b|\[object/;

// Every colour in a widget with the surface it lies on: [colour, r, g, b under it, what].
function colours(node, under = [0, 0, 0], out = []) {
  const see = (c, what) => { if (c) out.push([rgba(c), under, what]); };
  const image = (i) => { for (const o of (i && i._src && i._src.ops) || []) for (const k of ['fill', 'stroke', 'color']) if (o[k] && o[k].hex) out.push([rgba(o[k]), [0, 0, 0], `drawn ${o.op}`]); };
  if (node._kind === 'text' || node._kind === 'date') see(node.textColor, node.text || 'timer');
  if (node._kind === 'image') { see(node.tintColor, 'icon'); image(node.image); }
  if (node._kind !== 'stack' && node._kind !== 'widget') return out;
  image(node.backgroundImage);
  let base = under;
  if (node.backgroundColor) { see(node.backgroundColor, 'background'); base = over(rgba(node.backgroundColor), under); }
  if (node.backgroundGradient) node.backgroundGradient.colors.forEach((c) => see(c, 'gradient'));
  if (node._kind === 'stack') {
    see(node.borderColor, 'border');
    if (node._props.progress) { see(node._props.progress.color, 'progress'); see(node._props.progress.track, 'track'); }
  }
  for (const c of node._children) colours(c, base, out);
  return out;
}

test('every night, every other moment, all three colours: number, name, live timer, working taps', async () => {
  for (const at of [...NIGHTS, ...MOMENTS.map(([m]) => m)]) {
    for (const day of [0, 1, 2]) for (const legacy of [false, true]) {
      const where = `${at} day ${day} legacy ${legacy}`;
      const ops = drawStats.ops;
      const { ctx, widget } = await draw({ at, style: 'night', day, legacy });
      const h = ctx.focus.hero;
      const texts = widgetTexts(widget);
      const all = texts.join('|');
      assert.ok(texts.includes(h.big), `${where}: ${h.big}`);
      assert.ok(texts.some((t) => t.includes(h.name) || t.includes(h.title)), `${where}: ${all}`);
      assert.ok(!BAD.test(all), `${where}: ${all}`);
      assert.equal(nodes(widget).some((n) => n._kind === 'date'), !!h.target, `${where}: timer`);
      const taps = tapTargets(widget);
      assert.ok(taps.length >= 7 && taps.every((t) => t.visible), where);
      assert.ok(drawStats.ops - ops < 500, `${where}: ${drawStats.ops - ops} draw operations`);
    }
  }
});

test('nothing in the night view is brighter than 45 % white, whatever lies on top of what', async () => {
  assert.ok(LIMIT <= luminance([115, 115, 115]) + 0.001);
  for (const at of NIGHTS) for (const day of [0, 1, 2]) for (const legacy of [false, true]) {
    const { widget } = await draw({ at, style: 'night', day, legacy });
    // Laying colours over each other never gets brighter than the brightest of them, so each one is
    // checked at full strength.
    for (const [c, , what] of colours(widget)) assert.ok(luminance(c) <= LIMIT, `${at} day ${day}: ${what} rgb(${c.join(' ')})`);
  }
});

test('the opened pages are just as dim', async () => {
  for (const at of NIGHTS) for (const day of [0, 1, 2]) for (const tab of ['agenda', 'class', 'stocks', 'weather']) {
    const { widget } = await draw({ at, style: 'night', day, tab });
    for (const [c, under, what] of colours(widget)) assert.ok(luminance(over(c, under)) <= LIMIT + 0.004, `${at} ${tab} day ${day}: ${what} rgb(${c.join(' ')})`);
  }
});

test('the moon: right on the days of known eclipses, and named the way people do', () => {
  const at = (t) => moonPhase(new Date(t));
  assert.ok(at('2026-03-03T11:38:00Z').lit > 0.999); // total lunar eclipse
  assert.ok(at('2026-08-12T17:46:00Z').lit < 0.001); // total solar eclipse
  assert.equal(phaseName(at('2026-12-24T01:00:00Z').angle), '滿月');
  assert.deepEqual(['2027-01-02', '2027-01-08', '2027-01-12', '2027-01-16', '2027-01-19'].map((d) => phaseName(at(`${d}T00:00:00Z`).angle)), ['殘月', '新月', '眉月', '上弦月', '盈凸月']);
  for (let day = 0; day < 400; day++) { const m = at(Date.UTC(2026, 11, 1) + day * 86400000); assert.ok(m.angle >= 0 && m.angle < 360 && phaseName(m.angle)); }
});

test('"睡 7 小時還來得及" only when it is true for the first thing of the day', async () => {
  const say = async (when) => sleepText(await contextAt(when, {}));
  assert.equal(await say('2026-10-23T01:00'), '睡 7 小時還來得及'); // 7.5 hours until 08:30
  assert.equal(await say('2026-10-23T01:01'), '');
  assert.equal(await say('2026-11-02T00:40'), '睡 7 小時還來得及'); // the exam is at 19:00, but a class comes at 09:10
  assert.equal(await say('2026-11-02T01:30'), '');
  assert.equal(await say('2026-12-28T00:30'), '睡 8 小時還來得及'); // lunch at 14:00: never more than 8
  assert.equal(sleepText(await contextAt('2027-01-16T00:30', {}, (now) => scenarioAdapter(now, { calendar: [], activities: false }))), ''); // nothing to get up for
});

test('how much of the night has gone; one more item at most, never the stock market', async () => {
  const ctx = await contextAt('2026-12-24T00:00', {});
  assert.equal(nightGone(ctx), 0);
  assert.equal(nightGone({ ...ctx, now: ctx.sun.sunrise }), 1);
  assert.equal(nightGone({ ...ctx, sun: null, now: tp('2026-12-24 03:00') }), 0.5);
  for (const at of NIGHTS) { const m = oneMore(await contextAt(at, {})); assert.ok(!m || (m.when && !['market', 'macro', 'notice'].includes(m.item.kind)), at); }
  assert.equal(new Set(LOOKS.map((k) => k.hi)).size, 3);
});
