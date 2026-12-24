'use strict';
// 星球軌道: where planets and names go (on every iPhone), which planet a thing is, and the widget itself.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const T = require('../src/lib/time');
const S = require('../src/dev/scenario');
const { createFakeAdapter } = require('../src/dev/fake-adapter');
const L = require('../src/widget/styles/orbit-layout');
const orbit = require('../src/widget/styles/orbit');
const { estimate } = require('../src/widget/draw');
const { createUi } = require('../src/widget/ui');
const { createScriptableEnv, widgetTexts, tapTargets, drawStats } = require('../src/dev/fake-scriptable');
const { draw, contextAt, MOMENTS } = require('../scripts/preview-html');

const PHONES = [[352, 351], [338, 354], [329, 345], [364, 382]];
const courses = S.loadConfigs().courses.courses;

// Repeatable "random" numbers.
function dice(seed) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
}

// ---------------------------------------------------------------- places

// What must hold for a finished plan, on the canvas and on every phone.
function checkPlan(plan, corner, where) {
  const names = plan.planets.map((p) => p.label);
  const bodies = plan.planets.map((p) => p.body);
  let last = 0;
  for (const p of [...plan.planets, plan.hero].sort((a, b) => a.d - b.d)) {
    assert.ok(p.d >= last + 9.5, `${where}: orbits ${last} and ${p.d} are too close`);
    assert.ok(Math.abs(L.dist(p) - p.d) < 0.01, where);
    last = p.d;
  }
  for (let i = 0; i < names.length; i++) {
    for (let j = 0; j < names.length; j++) {
      if (i !== j) assert.ok(L.gap(names[i], names[j]) >= 5, `${where}: names ${i} and ${j}`);
      assert.ok(L.gap(names[i], bodies[j]) >= (i === j ? 0.9 : 5), `${where}: name ${i} and planet ${j}`);
      if (i !== j) assert.ok(L.gap(bodies[i], bodies[j]) >= 5, `${where}: planets ${i} and ${j}`);
    }
    for (const b of [names[i], bodies[i]]) {
      assert.ok(L.gapToStar(b) >= 8, `${where}: ${i} touches the star`);
      assert.ok(L.gap(b, plan.hero.body) >= 4, `${where}: ${i} touches the hero`);
    }
  }
  for (const [w, h] of PHONES) {
    const { s, x, y } = L.onPhone(w, h);
    const move = (b) => ({ x: x + b.x * s, y: y + b.y * s, w: b.w * s, h: b.h * s });
    const native = L.nativeBoxes(plan, corner, w, h);
    assert.ok(native.time.x >= 14 && native.time.x + native.time.w <= w - 10, `${where} ${w}×${h}: time off the edge`);
    assert.ok(L.gap(native.time, move(plan.hero.body)) >= 2, `${where} ${w}×${h}: time on its planet`);
    for (const b of [...names, ...bodies].map(move)) {
      assert.ok(b.x >= 8 && b.x + b.w <= w - 8, `${where} ${w}×${h}: ${b.x.toFixed(1)}–${(b.x + b.w).toFixed(1)} is cut off`);
      for (const [name, q] of Object.entries(native)) if (q) assert.ok(L.gap(b, q) >= 1, `${where} ${w}×${h}: something touches the ${name} (${L.gap(b, q).toFixed(1)})`);
    }
  }
}

const label = (n) => [Math.ceil(n * 12.5 * 1.05) + 3];
const TIME = { w: 143, h: 71 };

test('names never touch anything, for 0 to 6 things with short and long names, on four iPhones', () => {
  const rnd = dice(7);
  let dropped = 0;
  let runs = 0;
  for (let n = 0; n <= 6; n++) for (const long of [2, 4, 6.4, 0]) for (const [t0, size] of [[0.4, TIME], [1.38, TIME], [1.38, { w: 128, h: 71 }], [0, { w: 84, h: 50 }], [56.9, { w: 100, h: 71 }]]) for (const corner of [0, 175, 218]) {
    const planets = Array.from({ length: n }, () => ({ t: t0 > 9 ? rnd() * 55 : rnd() ** 3 * 60, ringed: rnd() < 0.15, em: long || 2 + rnd() * 4.4 }))
      .sort((a, b) => a.t - b.t).map((p, i) => ({ t: p.t, ringed: p.ringed, r: p.ringed ? 11 : 15.5 - i * 0.9, widths: label(p.em) }));
    if (t0 < 9) while (planets.filter((p) => p.t < t0).length > 2) planets.shift(); // pick() shows two at most
    const plan = L.layout(planets, { t: t0, size }, corner);
    checkPlan(plan, corner, `${n} × ${long || 'mixed'} em, hero ${t0}, corner ${corner}`);
    if (planets.length <= 5) { runs += 1; dropped += plan.planets.length < planets.length ? 1 : 0; }
  }
  assert.ok(dropped / runs < 0.08, `${dropped} of ${runs} pictures had to leave a planet out`);
});

test('sooner is closer: planets are in the order of their time, the hero among them', () => {
  const planets = [0.9, 2.9, 5.9, 12.9, 40.9].map((t) => ({ t, r: 13, widths: label(4) }));
  const near = L.layout(planets, { t: 1.4, size: TIME }, 175);
  assert.equal(near.planets.length, 5);
  assert.ok(near.planets[0].d < near.hero.d && near.hero.d < near.planets[1].d);
  for (let i = 1; i < 5; i++) assert.ok(near.planets[i].d > near.planets[i - 1].d);
  const first = L.layout(planets, { t: 0.4, size: TIME }, 175);
  assert.ok(first.planets.every((p) => p.d > first.hero.d));
  // Weeks away: the hero is the outermost planet, and comes closer as the day does.
  const far = [56, 20, 5].map((days) => L.layout(planets.slice(0, 3).map((p, i) => ({ ...p, t: 0.5 + i })), { t: days + 0.88, size: { w: 100, h: 71 } }, 175));
  for (const p of far) assert.ok(p.planets.every((q) => q.d < p.hero.d) && p.hero.side === 'left');
  assert.ok(far[0].hero.d > far[1].hero.d && far[1].hero.d > far[2].hero.d);
});

test('the same data gives the same picture', () => {
  const planets = [1.9, 2.9, 5.9].map((t) => ({ t, r: 13, widths: label(4) }));
  assert.deepEqual(L.layout(planets, { t: 1.4, size: TIME }, 175), L.layout(planets, { t: 1.4, size: TIME }, 175));
});

// ---------------------------------------------------------------- planets and names

const item = (o) => ({ kind: 'event', title: '社團', short: '社團', id: 'x', days: 3, at: T.parseTime('2026-12-26T12:00'), time: null, color: 'secondary', tab: 'agenda', ...o });

test('a thing keeps its planet from day to day, as a list item and as the hero', async () => {
  const seen = {};
  for (const when of ['2026-10-19T08:20', '2026-10-20T20:00', '2026-10-21T16:30', '2026-10-22T08:00', '2026-10-23T08:20', '2026-10-25T20:30', '2026-10-28T19:00', '2026-10-29T20:00', '2026-10-30T07:00']) {
    const { focus } = await contextAt(when, {});
    for (const o of [focus.hero, ...focus.items]) {
      const p = orbit.planetOf(o);
      assert.ok(orbit.PLANETS[p], `${o.title}: ${p}`);
      const key = String(o.id).replace(/^class:[\d-]+:/, 'class:'); // a course is the same planet every week
      assert.equal(seen[key] || p, p, `${o.title} changed on ${when}`);
      seen[key] = p;
      if (o.kind === 'exam') assert.ok(['lava', 'crimson', 'rust'].includes(p), `${o.title}: ${p}`); // exams burn
    }
  }
  assert.ok(new Set(courses.map((c) => orbit.planetOf({ kind: 'class', id: `class:2026-10-19:${c.id}` }))).size >= 5);
  assert.equal(orbit.planetOf({ kind: 'exam', id: 'cal:計算機程式 期末考|2026-12-24' }), 'lava');
  assert.equal(orbit.planetOf({ kind: 'term', id: 'date:term' }), orbit.planetOf({ kind: 'date', id: 'date:term' }));
  assert.ok(orbit.PLANETS[orbit.planetOf({})]);
});

test('names stay short without losing what they are about', () => {
  const names = (o) => orbit.namesOf(item(o), courses);
  assert.deepEqual(names({ title: '微積分 期末考閱卷', short: '微積分 期末考閱卷' }), ['微積分 閱卷', '微積分閱卷'].filter((n) => estimate(n, 1, 'semibold') <= 6.4));
  assert.ok(names({ kind: 'exam', title: '普通物理 期中考', short: '普物 期中考' }).every((n) => /期中/.test(n)));
  assert.equal(names({ title: '12 月營收公布期限', short: '12 月營收公布期限' })[0], '12 月營收');
  assert.deepEqual(names({ title: 'C++', short: 'C++' }), ['C++']);
  assert.ok(names({ kind: 'todo', title: '交 C++ 作業 5', short: '交 C++ 作業 5' }).every((n) => /作業/.test(n)));
  for (const title of ['', null, undefined, '😀🎉 生日', '電機工程學系一一五學年度第一學期專題競賽暨展示說明會']) assert.ok(names({ title, short: title }).every((n) => typeof n === 'string'));
});

test('at most five planets, the soonest things first in line, never more than two before a hero that is near', async () => {
  for (const [when] of MOMENTS) {
    const ctx = await contextAt(when, {});
    const { planets, t0 } = orbit.pick(ctx.focus, { ctx, now: ctx.now, day: 0 });
    assert.ok(planets.length <= 5 && planets.length === Math.min(5, planets.length));
    for (let i = 1; i < planets.length; i++) assert.ok(planets[i].t >= planets[i - 1].t, when);
    if (ctx.focus.hero.target) assert.ok(planets.filter((p) => p.t < t0).length <= 2, when);
  }
});

// ---------------------------------------------------------------- the widget

const nodes = (n, out = []) => { out.push(n); for (const c of n._children || []) nodes(c, out); return out; };

test('drawn at every moment, under every sky: hero, live countdown, taps, nothing broken', async () => {
  for (const [when] of MOMENTS) for (let day = 0; day < orbit.SKIES.length; day++) for (const legacy of [false, true]) for (const noArt of [false, true]) {
    const before = drawStats.ops;
    const { widget, ctx } = await draw({ at: when, style: 'orbit', day, legacy, noArt, state: { remindersOn: day % 2 === 0 } });
    const where = `${when} day ${day}${legacy ? ' legacy' : ''}${noArt ? ' without art' : ''}`;
    const h = ctx.focus.hero;
    const texts = widgetTexts(widget);
    assert.ok(texts.includes(h.big), `${where}: ${h.big}`);
    assert.ok(texts.some((t) => t === h.title || t.startsWith(h.name)), where);
    assert.ok(!/undefined|NaN|\bnull\b/.test(texts.join('|')), where);
    assert.equal(nodes(widget).filter((n) => n._kind === 'date').length, h.target ? 1 : 0, where);
    assert.ok(nodes(widget).every((n) => n._kind !== 'stack' || n._children.length), `${where}: empty stack`);
    const taps = tapTargets(widget);
    assert.ok(taps.every((t) => t.visible && (t.id || t.url)), where);
    // Every planet is there, touches nothing on any phone, and can be tapped.
    const s = orbit.scene(createUi(createScriptableEnv({ runsInWidget: true }).globals), ctx.focus, { ctx, now: ctx.now, day });
    assert.equal(s.shown.length, orbit.pick(ctx.focus, { ctx, now: ctx.now, day }).planets.length, `${where}: a planet was left out`);
    checkPlan(s.plan, s.cornerW, where);
    const wanted = [h.url || `tab=${h.tab}`, ...s.shown.map((p) => p.item.url || `tab=${p.item.tab}`)];
    for (const u of new Set(wanted)) assert.ok(taps.filter((t) => t.url && t.url.endsWith(u)).length >= wanted.filter((x) => x === u).length, `${where}: a planet that opens ${u} can't be tapped`);
    assert.ok(drawStats.ops - before < 900, `${where}: ${drawStats.ops - before} operations`);
  }
  assert.ok(drawStats.maxPixels <= 916 * 914);
});

test('nothing planned, no network: the hero alone still makes a picture', async () => {
  for (const make of [(now) => createFakeAdapter({ now, routes: [], calendar: 'deny' }), (now) => S.scenarioAdapter(now, { calendar: [] })]) {
    for (const noArt of [false, true]) {
      const { widget, ctx } = await draw({ at: '2026-10-24T10:00', style: 'orbit', adapter: make, noArt });
      assert.ok(widgetTexts(widget).includes(ctx.focus.hero.big));
      assert.ok(widgetTexts(widget).includes('今天'));
    }
  }
});

// ---------------------------------------------------------------- pictures

test('six skies, one per visit, and a picture for every planet; small enough together', async () => {
  assert.equal(orbit.SKIES.length, 6);
  const dir = path.join(__dirname, '..', 'art');
  const files = [...orbit.SKIES.map((s) => `orbit-sky-${s.id}.jpg`), ...Object.keys(orbit.PLANETS).map((p) => `orbit-${p}.png`)];
  let total = 0;
  for (const f of files) {
    const size = fs.statSync(path.join(dir, f)).size;
    assert.ok(size <= 130 * 1000, `${f}: ${size}`);
    total += size;
  }
  assert.ok(total <= 700 * 1000, `${total} bytes`);
  assert.deepEqual(fs.readdirSync(dir).filter((f) => /^orbit-/.test(f)).sort(), files.sort()); // nothing unused
  for (const f of files.filter((n) => /png$/.test(n))) {
    const b = fs.readFileSync(path.join(dir, f));
    assert.deepEqual([b.readUInt32BE(16), b.readUInt32BE(20)], [160, 160], f);
  }
  const ctx = await contextAt('2026-12-23T19:50', {});
  const wanted = orbit.art(ctx.focus, { ctx, now: ctx.now, day: 4 });
  assert.equal(wanted[0], 'orbit-sky-jade.jpg');
  assert.ok(wanted.length <= 7 && wanted.every((f) => files.includes(f)) && new Set(wanted).size === wanted.length);
});
