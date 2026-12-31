'use strict';
// 節日限定: the four special days at every kind of moment, the countdown, the zodiac, the pictures.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const T = require('../src/lib/time');
const { ROOT } = require('../src/dev/scenario');
const { widgetTexts, tapTargets, drawStats } = require('../src/dev/fake-scriptable');
const { draw, MOMENTS } = require('../scripts/preview-html');
const { SCENES, newYear, animalOf, isStrong, fileOf, digitsOf } = require('../src/widget/styles/festival');

const NAMES = Object.keys(SCENES);
const nodes = (n, kind, out = []) => { if (n._kind === kind) out.push(n); for (const q of n._children || []) nodes(q, kind, out); return out; };

test('the countdown goes to the next 1 January in Taipei', () => {
  assert.equal(newYear(T.parseTime('2026-12-31T19:50')).at.toISOString(), '2026-12-31T16:00:00.000Z');
  assert.equal(newYear(T.parseTime('2026-12-31T23:59')).year, 2027);
  // On the day itself it is here: the same year, and no countdown.
  assert.deepEqual([newYear(T.parseTime('2027-01-01T00:00')).year, newYear(T.parseTime('2027-01-01T00:00')).here], [2027, true]);
  assert.equal(newYear(T.parseTime('2027-01-02T00:00')).year, 2028);
});

test('the zodiac animal follows the year', () => {
  assert.equal([2026, 2027, 2028, 2029, 2030, 2031, 2032].map(animalOf).join(''), '馬羊猴雞狗豬鼠');
});

test('every picture is there and small enough', () => {
  const used = new Set();
  for (const now of ['2026-12-31T12:00', '2027-02-06T09:00', '2028-01-26T09:00'].map(T.parseTime)) for (const name of NAMES) used.add(fileOf(name, { now }));
  assert.equal(used.size, 5);
  for (const f of [...used, ...digitsOf(1234567890)]) assert.ok(fs.statSync(path.join(ROOT, 'art', f)).size <= 150 * 1024, f);
  assert.deepEqual(digitsOf(2027), ['fest-digit-2-1.png', 'fest-digit-0-1.png', 'fest-digit-7-1.png']);
  // The goat belongs to 2027 only.
  assert.deepEqual(['2027-02-06', '2028-01-26', '2026-02-17'].map((d) => fileOf('spring', { now: T.at(d) })), ['fest-spring-1.jpg', 'fest-spring-any-1.jpg', 'fest-spring-any-1.jpg']);
});

test('an exam, a class and whatever is near get the strong panel', () => {
  const now = T.parseTime('2026-12-25T10:00');
  const at = (t) => T.parseTime(`2026-12-25T${t}`);
  for (const h of [{ kind: 'exam', target: null }, { kind: 'now' }, { kind: 'class' }, { kind: 'ride', target: at('12:59') }]) assert.ok(isStrong(h, now), h.kind);
  for (const h of [{ kind: 'term', target: null }, { kind: 'ride', target: at('13:01') }]) assert.ok(!isStrong(h, now), h.kind);
});

test('every moment on every scene: date, hero, live timers, taps', async () => {
  const bad = /undefined|NaN|\bnull\b|\[object/;
  for (const [when] of [...MOMENTS, ['2026-12-25T09:00'], ['2026-12-31T19:50'], ['2027-02-06T09:00'], ['2027-02-22T07:20'], ['2027-12-31T20:00']]) {
    for (const style of NAMES) {
      for (const o of [{}, { noArt: true }, { legacy: true, day: 3 }, { width: 329, height: 345, day: 1 }]) {
        const before = drawStats.ops;
        const { widget, ctx } = await draw({ at: when, style, ...o });
        const all = widgetTexts(widget).join('|');
        const where = `${style} ${when}: ${all}`;
        const h = ctx.focus.hero;
        assert.ok(all.includes(h.big), where);
        const told = h.rest && h.name.includes(SCENES[style].words); // the picture says 大年初一
        assert.ok(told ? all.includes('好好過年') : all.includes(h.title) || all.includes(h.name) || all.includes(h.name.slice(0, 4)), where);
        assert.ok(all.includes(ctx.focus.date), where);
        assert.ok(!bad.test(all), where);
        assert.equal(nodes(widget, 'date').length, (h.target ? 1 : 0) + (style === 'fire' ? 1 : 0), where);
        if (isStrong(h, ctx.now) && h.place) assert.ok(all.includes(h.place), where);
        const picture = !o.noArt;
        assert.equal(!!widget.backgroundImage, picture, where);
        assert.equal(!!widget.backgroundGradient, !picture, where);
        assert.equal(all.includes(SCENES[style].words) && h.title !== SCENES[style].words, (style === 'fire' || !picture) && h.title !== SCENES[style].words, where);
        if (style === 'fire') assert.equal(all.includes(String(newYear(ctx.now).year)), !picture, where);
        if (style === 'school') assert.match(all, ctx.status.blocks.length ? /第一堂 \d\d:\d\d/ : /新學期第一天/, where);
        if (style === 'spring') assert.ok(all.includes(`${animalOf(T.parts(ctx.now).y)}年快樂`), where);
        assert.ok(tapTargets(widget).every((t) => t.visible), where);
        assert.ok(drawStats.ops - before < 50, where); // stacks only
      }
    }
  }
});

test('the pages wear the colours of the day', async () => {
  const top = async (style) => (await draw({ at: '2026-12-25T12:00', style, tab: 'agenda' })).widget.backgroundGradient.colors[0].hex;
  assert.equal(new Set(await Promise.all(NAMES.map(top))).size, 4);
});
