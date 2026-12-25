'use strict';
// 雨夜霓虹: the glass letters, what stands on the signs, type that stays inside its sign, and the countdown
// that has to sit on its panel on every phone.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { ROOT } = require('../src/dev/scenario');
const { widgetTexts, tapTargets, drawStats } = require('../src/dev/fake-scriptable');
const { draw, contextAt, MOMENTS } = require('../scripts/preview-html');
const tubes = require('../src/widget/styles/neon-tubes');
const S = require('../src/widget/styles/neon-signs');
const { ORDER, LOOKS, HUES, art } = require('../src/widget/styles/neon');
const BOARDS = require('../src/widget/styles/neon-boards.json');

const ROLES = ['time', 'led', 'name', 'type', 'room', 'weather', 'item1', 'item2'];
const HAN = /[\u2E80-\u9FFF]/g;
const LONG = '電機工程學系一一五學年度第一學期專題競賽暨展示說明會與海報設計工作坊（第二場次，請攜帶學生證）';

test('every letter is a proper line', () => {
  for (const ch of '0123456789:./-–+=°%!?,\'()ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz') {
    assert.ok(tubes.isTube(ch), ch);
    const b = tubes.bend(ch, (x, y) => [x, y]);
    assert.ok(b.cmds.length || b.dots.length, ch);
    for (const [k, ...a] of b.cmds) assert.equal(a.length, { M: 2, L: 2, Q: 4, C: 6, Z: 0 }[k], ch);
    for (const [k, ...a] of b.cmds) a.forEach((v, i) => assert.ok(Number.isFinite(v) && v >= -9 && v <= (i % 2 ? 126 : tubes.units(ch) + 3), `${ch} ${k} ${a}`));
    assert.equal(b.ends.length % 2, 0, ch);
  }
  assert.equal(tubes.isTube('考'), false);
  assert.equal(tubes.isTube('constructor'), false);
  assert.equal(tubes.units('09:10'), 58 + 58 + 8 + 23 + 58 + 4 * tubes.GAP);
});

test('signs keep away from the edges, the buttons and each other', () => {
  assert.deepEqual(ORDER, Object.keys(BOARDS));
  for (const id of ORDER) {
    const { signs, file } = BOARDS[id];
    assert.match(file, new RegExp(`^neon-${id}-\\d+\\.jpg$`));
    assert.ok(fs.statSync(path.join(ROOT, 'art', file)).size <= 150 * 1024, file);
    assert.ok(LOOKS[id], id);
    assert.deepEqual(Object.keys(signs), ROLES);
    for (const [r, a] of Object.entries(signs)) {
      assert.ok(HUES[a.hue], `${id} ${r}`);
      assert.ok(a.x >= 16 && a.x + a.w <= 336 && a.y >= 12 && a.y + a.h <= 300, `${id} ${r}`);
      for (const [q, b] of Object.entries(signs)) if (q !== r) assert.ok(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y, `${id}: ${r} and ${q}`);
    }
  }
});

test('the countdown sits on its panel on every phone', () => {
  for (const id of ORDER) {
    const { signs: { led }, rows } = BOARDS[id];
    for (const [w, h] of [[352, 351], [338, 354], [364, 382], [329, 345]]) {
      const k = Math.max(w / 352, h / 351); // the picture fills the widget, centred
      const onPicture = [w / 2 + (led.x + led.w / 2 - 176) * k, h / 2 + (led.y + led.h / 2 - 175.5) * k];
      const native = [w / 2 + Math.round((led.x + led.w / 2 - 176) * 2) / 2, ((h - led.h - 40) * rows[0]) / (rows[0] + rows[1]) + led.h / 2];
      assert.ok(Math.abs(native[1] - onPicture[1]) <= 1.6, `${id} ${w}×${h}: ${native[1]} instead of ${onPicture[1]}`);
      assert.ok(Math.abs(native[0] - onPicture[0]) <= 4.5, `${id} ${w}×${h}: ${native[0]} instead of ${onPicture[0]}`);
    }
  }
});

const item = (title, days, o = {}) => ({ id: title, kind: 'date', title, short: title, days, when: '', time: null, color: 'secondary', tab: 'agenda', url: null, at: new Date('2027-02-22T15:59:00Z'), ...o });

test('when things are, short enough for a small sign', () => {
  const today = '2027-01-29';
  const w = (days, o) => S.whenOf(item('x', days, o), today);
  assert.deepEqual([w(5), w(1), w(0), w(3, { tentative: true }), w(1, { tentative: true }), w(0, { overdue: true })], ['5天', '明天', '今天', '約3天', '約明天', '過期']);
  assert.deepEqual([w(0, { time: '14:00' }), w(0, { time: '14:30' }), w(0, { time: '13:10' }), w(0, { time: '14:00', kind: 'todo' })], ['14點', '14點半', '今天', '今天']);
  assert.deepEqual([w(0, { until: '到 2/22' }), w(0, { until: '現在' }), w(0, { until: '到 1/29', at: new Date('2027-01-29T10:00:00Z') })], ['剩24天', '現在', '今天']);
});

test('the evening before the exam: every sign has its words', async () => {
  const ctx = await contextAt('2026-12-23T19:50', {});
  const say = S.wordsOf(ctx.focus, ctx);
  assert.deepEqual([say.time.big, say.name.text, say.type.text, say.room.text, say.led.verb], ['09:10', '計算機程式', '期末考', '工EC 3014', '後開始']);
  assert.deepEqual(say.weather.lines, ['23–29°', '明天多雲']);
  assert.equal(say.led.target.toISOString(), '2026-12-24T01:10:00.000Z');
  const rain = { ...ctx.focus, weather: { ...ctx.focus.weather, day: '今天', need: true } };
  assert.deepEqual(S.wordsOf(rain, ctx).weather, { lines: ['23–29°', '今天帶傘'], need: true, tab: 'weather', label: '天氣' });
  const list = (...a) => S.wordsOf({ ...ctx.focus, items: a.map((t) => item(t, 6)) }, ctx);
  const w = list('微積分 期末考閱卷', '交 C++ 作業 5');
  assert.deepEqual([w.item1.name, w.item1.when, w.item2.name, w.item2.wide], ['微積分 閱卷', '6天', '交 C++ 作業', '交 C++ 作業 5']);
  assert.deepEqual([list('計算機概論/計算機程式').item1.name, list('   ').item1.name, list('寒假開始').item1.name], ['計概', '行程', '寒假']);
  const moved = { ...ctx.focus, hero: { ...ctx.focus.hero, type: '', label: '下一堂', placeNote: '教室有改' } };
  assert.equal(S.wordsOf(moved, ctx).type.text, '教室有改');
  assert.equal(S.wordsOf({ ...ctx.focus, hero: { ...ctx.focus.hero, type: '期末考（暫定）' } }, ctx).type.text, '期末考暫定');
});

test('no sign stays dark: without a place, items, weather or notices there is something true on it', async () => {
  const ctx = await contextAt('2026-12-28T10:00', {});
  const bare = { ...ctx.focus, items: [], weather: null, temp: null, noticeCount: 0, notice: null };
  for (const hero of [ctx.focus.hero, { ...ctx.focus.hero, kind: 'free', label: '今天', name: '沒有安排', big: '12/28', unit: '', when: '12/28（一）', progressLabel: '' }, { ...ctx.focus.hero, place: null, target: new Date('2026-12-28T06:00:00Z'), big: '14:00', unit: '', when: '今天 14:00' }]) {
    for (const f of [{ ...bare, hero }, { ...ctx.focus, items: [], hero }, { ...bare, hero, tag: '台股休市與補假的那一天' }]) {
      const say = S.wordsOf(f, ctx);
      assert.ok(say.room.text && say.name.text && say.type.text && say.time.big, JSON.stringify(say));
      assert.ok(say.led.target || say.led.text, JSON.stringify(say));
      assert.ok(say.weather.lines.every(Boolean));
      for (const r of ['item1', 'item2']) assert.ok(say[r].name && say[r].label, JSON.stringify(say[r]));
      assert.equal(new Set([say.room.text, say.item1.name, say.item2.name]).size, 3, JSON.stringify([say.room.text, say.item1.name, say.item2.name]));
      assert.ok(!/undefined|null|NaN/.test(JSON.stringify([say.room.text, say.weather.lines, say.item1.name, say.item2.name, say.led.text])));
    }
  }
});

// Where the pieces of a set line reach.
function reach(parts) {
  const xs = [];
  const ys = [];
  for (const p of parts) {
    if (p.str) { xs.push(p.x, p.x + p.size * [...p.str].length * (/^[\u2E80-\uFFEF…]+$/.test(p.str) ? 1 : 0.6)); ys.push(p.y - p.size / 2, p.y + p.size / 2); }
    if (p.bent) { for (const [, ...a] of p.bent.cmds) a.forEach((v, i) => (i % 2 ? ys : xs).push(v)); for (const [x, y] of p.bent.dots) { xs.push(x); ys.push(y); } }
  }
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}
const NAMES = ['開學', 'C++', '微積分', 'Job Talk', '計算機程式', 'BESTEP 說寫場', '計算機概論/計算機程式', '高鐵春節車票開賣', '報名 116 學測', 'English Table', '選課 加退選二', '12/28 補考', 'A', '看 IMAX 3D', LONG, '第 30 件事', 'internationalization workshop for everybody'];

test('type stays inside its sign, whatever it says', () => {
  const inside = (parts, b, what) => { const [x0, y0, x1, y1] = reach(parts); assert.ok(x0 >= b.x - 1 && x1 <= b.x + b.w + 1 && y0 >= b.y - 1.5 && y1 <= b.y + b.h + 1.5, `${what}: ${[x0, y0, x1, y1].map(Math.round)} in ${JSON.stringify(b)}`); };
  for (const name of NAMES) {
    const tall = { x: 46, y: 35, w: 28, h: 134 };
    const a = S.setDown(name, tall, 27);
    inside(a.parts, tall, name);
    assert.ok(a.size >= 11, `${name}: ${a.size}`);
    const small = { x: 208.5, y: 133.5, w: 19, h: 73 };
    for (const day of ['5天', '13天', '明天', '約13天', '過期']) { const b = S.setDown(name, small, 16, { day, one: true, min: 9.4 }); inside(b.parts, small, `${name} ${day}`); assert.ok(b.size >= 9.3, `${name} ${day}: ${b.size}`); }
    const wide = { x: 35, y: 111, w: 178, h: 26 };
    const plate = { x: 29, y: 191, w: 90, h: 15 };
    const d = S.setAcross(name, plate, 14, 9.4, '13天');
    inside(d.parts, plate, `${name} 13天`);
    assert.ok(d.parts.some((p) => p.str === '天') && d.size >= 9.3, name); // the day is never cut off
    const c = S.setAcross(name, wide, 22, 11);
    inside(c.parts, wide, name);
    assert.ok(c.size >= 10.9, `${name}: ${c.size}`);
  }
  for (const [big, unit] of [['09:10', ''], ['20:08', ''], ['56', '天'], ['1', '天'], ['明天', ''], ['12/28', ''], ['現在', '']]) inside(S.setTime(big, unit, { x: 151, y: 34, w: 128, h: 52 }, 41).parts, { x: 151, y: 34, w: 128, h: 52 }, big);
});

test('upright lines: numbers side by side, long words on their side, long names in two columns', () => {
  const kinds = (s) => S.down(s).map((p) => p.k);
  assert.deepEqual(kinds('寒假5天'), ['han', 'han', 'side', 'han']);
  assert.deepEqual(kinds('C++'), ['up', 'up', 'up']);
  assert.deepEqual(S.down('交 C++ 作業', true).map((p) => p.t), ['交', 'C++', '作', '業']);
  assert.deepEqual(S.setDown('', { x: 0, y: 0, w: 28, h: 134 }, 27).parts, []);
  assert.deepEqual(kinds('BESTEP 說寫場'), ['lie', 'han', 'han', 'han']);
  assert.deepEqual(kinds('Job Talk'), ['lie']);
  assert.equal(S.down('（一）').map((p) => p.t).join(''), '︵一︶');
  const two = S.setDown('計算機概論/計算機程式', { x: 0, y: 0, w: 28, h: 134 }, 27).parts;
  assert.equal(two.filter((p) => p.x > 14).map((p) => p.str).join(''), '計算機概論'); // the right column comes first
  assert.equal(two.filter((p) => p.x < 14).map((p) => p.str).join(''), '計算機程式');
});

test('every moment and picture, with and without art, on new and old Scriptable and other iPhones', async () => {
  const bad = /undefined|NaN|\bnull\b|\[object/;
  const has = (n, kind) => n._kind === kind || (n._children || []).some((q) => has(q, kind));
  for (const [when] of [...MOMENTS, ['2026-10-24T09:30'], ['2026-12-24T03:30'], ['2027-02-22T09:00']]) {
    for (const day of ORDER.map((_, i) => i)) for (const o of [{}, { noArt: true }, { legacy: true }, { width: 329, height: 345 }]) {
      const where = `${when} day ${day} ${JSON.stringify(o)}`;
      const before = drawStats.ops;
      const { widget, ctx } = await draw({ at: when, style: 'neon', day, ...o });
      const used = drawStats.ops - before;
      const h = ctx.focus.hero;
      const say = S.wordsOf(ctx.focus, ctx);
      const ops = widget.backgroundImage._src.ops;
      const drawn = ops.filter((x) => x.op === 'text').map((x) => x.t).join('');
      const { signs, file } = BOARDS[ORDER[day]];
      assert.equal(say.time.big, h.big, where);
      for (const ch of `${h.big}${h.unit}`.match(HAN) || []) assert.ok(drawn.includes(ch), `${where}: ${ch}`);
      if (/\d/.test(h.big)) assert.ok(ops.some((x) => x.op === 'path' && x.stroke && x.d.length && x.d.every(([, ...a]) => a.every((v, i) => (i % 2 ? v / 2.6 > signs.time.y && v / 2.6 < signs.time.y + signs.time.h : v / 2.6 > signs.time.x && v / 2.6 < signs.time.x + signs.time.w)))), `${where}: the time`);
      for (const ch of (h.name.match(HAN) || []).slice(0, 5)) assert.ok(drawn.includes(ch), `${where}: ${ch} of ${h.name}`);
      const words = `${drawn}|${widgetTexts(widget).join('|')}`;
      assert.ok(!bad.test(words), `${where}: ${words}`);
      assert.equal(has(widget, 'date'), !!h.target, `${where}: live countdown`);
      const taps = tapTargets(widget);
      assert.ok(taps.every((t) => t.visible), where);
      if (h.url) assert.ok(taps.some((t) => t.url === h.url), where);
      assert.ok(used < (o.noArt ? 850 : 700), `${where}: ${used} draw operations`);
      assert.equal(ops.some((x) => x.op === 'image'), !o.noArt, where);
      assert.deepEqual(art(ctx.focus, { ctx, day }), [file]);
    }
  }
});
