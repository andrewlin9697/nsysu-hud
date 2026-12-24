'use strict';
// 校園夜景 and 該出門了: which building lights up, where labels, route and ships go, and the widget itself.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const T = require('../src/lib/time');
const S = require('../src/dev/scenario');
const { widgetTexts, tapTargets, drawStats } = require('../src/dev/fake-scriptable');
const { draw, contextAt, MOMENTS } = require('../scripts/preview-html');
const campus = require('../src/widget/styles/campus');
const MAP = require('../src/widget/styles/campus-map.json');
const { estimate } = require('../src/widget/draw');

const CFG = S.loadConfigs();
const CAMPUS = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'config', 'campus.json'), 'utf8'));
const courses = CFG.courses.courses;
const nodes = (n, out = []) => { out.push(n); for (const c of n._children || []) nodes(c, out); return out; };
const ctxOf = (o = {}) => ({ cfg: { campus: CAMPUS }, settings: {}, leave: null, ...o });

// Text painted on the canvas counts as shown, too.
function painted(widget) {
  const src = widget.backgroundImage && widget.backgroundImage._src;
  return src && src.ops ? src.ops.filter((o) => o.op === 'text').map((o) => o.t) : [];
}

// ---------------------------------------------------------------- the map

test('every building of config/campus.json has a place on the map, and a route from both dormitories', () => {
  const same = { SS: 'CM', SW: 'IL' };
  for (const id of Object.keys(CAMPUS.buildings)) {
    const spot = same[id] || id;
    assert.ok(MAP.roof[spot], id);
    for (const dorm of Object.keys(CAMPUS.dorms)) {
      assert.ok(MAP.dorm[dorm], dorm);
      const dots = MAP.routes[dorm][spot];
      assert.ok(dots.length >= 5, `${dorm} → ${id}: ${dots.length} dots`);
      for (let i = 1; i < dots.length; i++) assert.ok(Math.hypot(dots[i][0] - dots[i - 1][0], dots[i][1] - dots[i - 1][1]) < 90, `${dorm} → ${id}: a gap in the route`);
      assert.ok(dots.every(([x, y]) => x > 40 && x < 3480 && y > 40 && y < 3010), `${dorm} → ${id}`);
    }
  }
  // The three classroom buildings and both dormitories are inside the picture, clear of the edges.
  for (const [x, y] of [MAP.roof.EC, MAP.roof.CM, MAP.roof.IL, MAP.dorm.wuling, MAP.dorm.cuiheng]) assert.ok(x > 300 && x < 3200 && y > 400 && y < 1900, `${x}, ${y}`);
  // The route ends at the lit building.
  for (const dorm of ['wuling', 'cuiheng']) for (const id of ['EC', 'CM', 'IL']) {
    const [x, y] = MAP.routes[dorm][id].at(-1);
    assert.ok(Math.hypot(x - MAP.roof[id][0], y - MAP.roof[id][1]) < 620, `${dorm} → ${id} ends at ${x}, ${y}`);
  }
});

test('the place of the hero decides which building lights up', () => {
  const trip = (place, o = {}) => campus.tripOf(ctxOf(o), { place, placeNote: null }, null);
  for (const [place, spot, room] of [['工EC 3014', 'EC', '工EC 3014'], ['管CM 2090', 'CM', '管CM 2090'], ['社SS 3005', 'CM', '社SS 3005'], ['醫IL 3017', 'IL', '醫IL 3017'], ['西SW 10010', 'IL', '西SW 1001'], ['電資大樓 工EC 5012 教室', 'EC', '工EC 5012'], ['理SC 1005', 'SC', '理SC 1005'], ['體育館', 'GM', '體育館'], ['文LA 2001', 'LA', '文LA 2001'], ['活動中心', 'ACT', '活動中心'], ['中山大學學生活動中心 3F', 'ACT', '活動中心'], ['逸仙館', 'YAT', '逸仙館']]) {
    const t = trip(place);
    assert.equal(t && t.spot, spot, place);
    assert.ok(t.room.startsWith(room.slice(0, 6)), `${place}: ${t.room}`);
    assert.equal(t.dorm, 'wuling');
  }
  for (const place of [null, '', '左營', '鼓山區活動中心', '11/2（一）16:00 場次', '7 車 12A']) assert.equal(trip(place), null, String(place));
  assert.equal(trip('工EC 3014', { settings: { dorm: 'cuiheng' } }).dorm, 'cuiheng');
  const leave = { room: '管CM 2090', to: { id: 'CM', name: '管理學院' }, from: { id: 'cuiheng' }, usualRoom: true };
  assert.deepEqual(campus.tripOf(ctxOf(), { place: '工EC 1' }, leave), { spot: 'CM', name: '管理學院', room: '管CM 2090', note: '平常教室', dorm: 'cuiheng' });
  assert.equal(campus.tripOf({ cfg: {}, settings: {} }, { place: '工EC 3014' }, null), null); // no campus file
});

test('labels stay on the picture, below the date, and never touch each other', () => {
  for (const spot of Object.keys(MAP.roof)) for (const dorm of ['wuling', 'cuiheng', null]) for (const [room, note] of [['工EC 3014', ''], ['工EC 3014', '平常教室'], ['體育館', ''], ['管CM 2090-1', '教室有改']]) {
    const where = `${dorm} → ${spot} ${room} ${note}`;
    const { room: a, home: b } = campus.chips({ spot, dorm, room, note });
    for (const q of [a, b].filter(Boolean)) assert.ok(q.x >= 15.9 && q.x + q.w <= 336.1 && q.y >= 15.9 && q.y + q.h <= 192, `${where}: ${JSON.stringify(q)}`);
    assert.ok(a.y >= 37.9 || (a.y >= 26.9 && a.x >= 160 && a.x + a.w <= 288.1), `${where}: on the date or the temperature`);
    if (b) assert.ok(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y, `${where}: ${JSON.stringify([a, b])}`);
    if (b && b.y < 34) assert.ok(b.x > 112 && b.x + b.w < 236, `${where}: 「宿舍」 on the date or the temperature`);
  }
});

// ---------------------------------------------------------------- ships

const item = (title, days, o = {}) => ({ id: title, kind: 'event', title, short: title, days, at: T.parseTime('2026-12-26T12:00'), time: null, until: null, color: 'secondary', tab: 'agenda', url: null, ...o });

test('ships: the sooner, the closer to the beach; words beside them, on the water', () => {
  const names = ['寒假開始', '微積分 期末考閱卷', '還書', '電機工程學系專題競賽暨展示說明會與海報設計工作坊', 'C++', 'English Table', '高鐵春節車票開賣'];
  for (const days of [[0, 0, 0], [1, 5, 6], [5, 6, 13], [0, 2, 44], [2, 2, 2], [30, 60, 90], [0, 1, 1]]) for (let k = 0; k < names.length; k++) {
    const list = days.map((d, i) => item(names[(k + i) % names.length], d, d === 0 && k % 2 ? { time: '14:55' } : k === 3 && d > 3 ? { tentative: true } : {}));
    const fleet = campus.fleet(list, courses);
    const where = JSON.stringify(fleet.map((s) => [s.text, Math.round(s.ship), Math.round(s.label), s.size]));
    fleet.forEach((s, i) => {
      const shore = campus.shoreX(s.y);
      assert.ok(s.ship - campus.SHIP.half >= campus.LEFT - 0.01 && s.ship + campus.SHIP.half <= shore + 1.01, `${where}: ship ${i}`);
      const [from, to] = s.align === 'left' ? [s.label, s.label + s.w] : [s.label - s.w, s.label];
      assert.ok(from >= campus.LEFT - 0.01 && to <= Math.min(shore, 344), `${where}: words of ${i}: ${from}–${to}, shore ${shore}`);
      assert.ok(s.align === 'left' ? from >= s.ship + campus.SHIP.half + 4 : to <= s.ship - campus.SHIP.half - 4, `${where}: words on ship ${i}`);
      assert.ok(estimate(s.text, s.size, 'bold') <= s.w + 0.5, `${where}: words of ${i} are cut`);
      assert.ok(s.text.endsWith(campus.whenOf(s.item)), where);
      assert.ok(s.size >= 9.5 && s.text && !/undefined|null/.test(s.text), where);
    });
  }
  // One thing alone: today at the beach, later further out.
  const off = [0, 1, 3, 8, 20, 45].map((d) => campus.shoreX(campus.LANES[0]) - campus.fleet([item('還書', d)], [])[0].ship);
  for (let i = 1; i < off.length; i++) assert.ok(off[i] >= off[i - 1] - 0.01, off.join(' '));
  assert.ok(off[5] - off[0] > 45, off.join(' '));
});

test('what a ship says, and which three come', () => {
  assert.equal(campus.whenOf(item('a', 0)), '今天');
  assert.equal(campus.whenOf(item('a', 0, { time: '14:55' })), '14:55');
  assert.equal(campus.whenOf(item('a', 0, { time: '23:59' })), '今天');
  assert.equal(campus.whenOf(item('a', 1, { time: '09:10' })), '明天');
  assert.equal(campus.whenOf(item('a', 5)), '5 天');
  assert.equal(campus.whenOf(item('a', 5, { tentative: true })), '約 5 天');
  assert.equal(campus.whenOf(item('a', 0, { until: '到 2/22' })), '到 2/22');
  assert.equal(campus.whenOf(item('a', 0, { overdue: true })), '過期');
  const items = [item('CPI', 0, { kind: 'macro' }), item('作業', 0, { kind: 'todo' }), item('休市', 1, { kind: 'market' }), item('選課', 3, { kind: 'date' }), item('開學', 9, { kind: 'date' }), item('聚餐', 12)];
  const pick = (winterBreak) => campus.pickShips({ items }, { todayInfo: { winterBreak } }).map((i) => i.title);
  assert.deepEqual(pick(false), ['作業', '選課', '開學']);
  assert.deepEqual(pick(true), ['選課', '開學', '聚餐']); // the holiday's own dates first
  assert.deepEqual(campus.pickShips({ items: [] }, {}), []);
  assert.ok(campus.namesOf(item('微積分 期末考閱卷', 6), courses).some((n) => /閱卷/.test(n)));
});

// ---------------------------------------------------------------- the widget

const EXTRA = ['2026-10-23T08:40', '2026-12-24T08:59', '2026-10-27T08:30', '2026-10-26T12:40', '2027-02-10T10:00', '2026-12-24T03:30'];

test('campus: every moment, mood and phone; hero, live countdown, labels, taps', async () => {
  for (const when of [...MOMENTS.map(([m]) => m), ...EXTRA]) for (const o of [{}, { day: 1 }, { day: 2, legacy: true }, { noArt: true }, { width: 329, height: 345, day: 4, noArt: true }]) {
    const before = { ...drawStats };
    const { widget, ctx } = await draw({ at: when, style: 'campus', ...o });
    const where = `${when} ${JSON.stringify(o)}`;
    const h = ctx.focus.hero;
    const texts = widgetTexts(widget);
    const all = [...texts, ...painted(widget)].join('|');
    assert.ok(texts.includes(h.big), `${where}: ${all}`);
    assert.ok(all.includes(h.title) || all.includes(h.name), `${where}: ${all}`);
    assert.ok(!/undefined|NaN|\bnull\b|\[object/.test(all), `${where}: ${all}`);
    assert.equal(nodes(widget).filter((n) => n._kind === 'date').length, h.target ? 1 : 0, `${where}: live timer`);
    assert.ok(nodes(widget).every((n) => n._kind !== 'stack' || n._children.length), `${where}: empty stack`);
    const trip = campus.tripOf(ctx, h, null);
    const drawn = painted(widget);
    assert.equal(drawn.includes('宿舍'), !!trip, where);
    if (trip) assert.ok(drawn.includes(trip.room), `${where}: ${drawn}`);
    else if (h.place) assert.ok(all.includes(h.place), `${where}: ${h.place}`);
    const taps = tapTargets(widget);
    assert.ok(taps.every((t) => t.visible && (t.id || t.url)), where);
    for (const s of campus.pickShips(ctx.focus, ctx)) assert.ok(taps.some((t) => t.url && (t.url === s.url || t.url.endsWith(`tab=${s.tab}`))), `${where}: ${s.title}`);
    assert.ok(drawStats.ops - before.ops < 520, `${where}: ${drawStats.ops - before.ops} operations`);
    assert.equal(drawStats.contexts - before.contexts, 1, where);
  }
  assert.ok(drawStats.maxPixels <= 916 * 914);
});

test('leave: when to go, how far, what for; the umbrella only when rain is expected', async () => {
  const see = async (at, o) => { const r = await draw({ at, style: 'leave', ...o }); return { ...r, texts: widgetTexts(r.widget), timers: nodes(r.widget).filter((n) => n._kind === 'date') }; };
  for (const noArt of [false, true]) for (const legacy of [false, true]) {
    const soon = await see('2026-10-23T08:40', { noArt, legacy });
    for (const t of ['快出門', '08:58', '後出門', '走到電資大樓 9 分鐘', '帶傘']) assert.ok(soon.texts.includes(t), `${t}: ${soon.texts.join('|')}`);
    assert.ok(soon.texts.some((t) => /^09:10 微積分　工EC 2011$/.test(t)), soon.texts.join('|'));
    assert.equal(+soon.timers[0].date, +soon.ctx.leave.at);
    assert.equal(soon.timers.length, 1);
    const late = await see('2026-12-24T08:59', { noArt, legacy });
    for (const t of ['該出門了', '08:58', '後考試', '走到電資大樓 9 分鐘']) assert.ok(late.texts.includes(t), `${t}: ${late.texts.join('|')}`);
    assert.equal(+late.timers[0].date, +late.ctx.leave.startAt);
    assert.ok(painted(late.widget).includes('平常教室')); // the calendar didn't name the room
  }
  const dry = await see('2026-12-23T19:50');
  assert.equal(dry.texts.includes('帶傘'), !!dry.ctx.focus.weather.need);
  // Nothing to walk to: the ordinary view.
  const none = await see('2026-12-28T10:00');
  assert.ok(none.texts.includes(none.ctx.focus.hero.big) && !none.texts.some((t) => /出門/.test(t)));
  // From the other dormitory, to the other buildings.
  for (const at of ['2026-10-27T08:30', '2026-10-26T12:40', '2026-10-28T08:40']) {
    const r = await see(at, { state: { settings: { dorm: 'cuiheng' } } });
    if (r.ctx.leave) assert.ok(r.texts.some((t) => t.startsWith('走到')), `${at}: ${r.texts.join('|')}`);
    assert.ok(tapTargets(r.widget).every((t) => t.visible), at);
  }
});

// ---------------------------------------------------------------- pictures

test('a picture for every mood and building, all of them used and small', async () => {
  const wanted = campus.ORDER.flatMap((m) => [campus.pictureOf(m), ...Object.keys(campus.LIT).map((k) => campus.pictureOf(m, k))]).concat([1, 2, 3].map(campus.shipOf));
  const dir = path.join(__dirname, '..', 'art');
  const files = fs.readdirSync(dir).filter((f) => f.startsWith('campus-'));
  assert.deepEqual(files.sort(), wanted.sort());
  assert.ok(files.reduce((a, f) => a + fs.statSync(path.join(dir, f)).size, 0) <= 900 * 1024);
  assert.match(fs.readFileSync(path.join(__dirname, '..', 'scripts/art/campus.py'), 'utf8'), new RegExp(`^VERSION = ${/-(\d+)\.jpg$/.exec(campus.pictureOf('night'))[1]} `, 'm'));
  const ctx = await contextAt('2026-12-23T19:50', {});
  const env = (day) => ({ ctx, now: ctx.now, day, state: { done: {} } });
  assert.deepEqual(campus.art(ctx.focus, env(0)).slice(0, 2), ['campus-night-1.jpg', 'campus-night-ec-1.jpg']);
  assert.equal(campus.art(ctx.focus, env(1))[0], 'campus-dusk-1.jpg');
  assert.deepEqual(campus.leave.art(ctx.focus, env(3)), ['campus-night-1.jpg', 'campus-night-ec-1.jpg']); // no ships while it is time to go
  // Rain outside is rain on the map, whatever day it is.
  assert.equal(campus.moodOf({ tempIcon: 'cloud.rain.fill' }, env(0)), 'rain');
  assert.equal(estimate('工EC 3014', 14, 'bold') < 90, true);
});
