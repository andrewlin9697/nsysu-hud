'use strict';
// 大字海報: where letters and text go (at every size of widget), whether it can be read, and the widget itself.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('../src/widget/styles/poster');
const { rgba, contrast } = require('../src/widget/pages/look');
const { cleanState } = require('../src/widget/state');
const { renderLarge } = require('../src/widget/large');
const { createScriptableEnv, widgetTexts, tapTargets, drawStats } = require('../src/dev/fake-scriptable');
const { draw, contextAt, MOMENTS } = require('../scripts/preview-html');

const { W, H, BLEED, FOOT } = P.SIZE;
const AREA = H - FOOT;
const SIZES = [[352, 351], [338, 354], [364, 382], [329, 345]];
const DAYS = P.SCHEMES.length * P.COMPS.length; // after this many appearances the series starts again
const ratio = (a, b) => contrast(rgba(a), rgba(b));
const link = (tab) => `scriptable:///run/x?tab=${tab}`;
const layoutOf = (ctx, day) => P.layout(ctx.focus, { ctx, now: ctx.now, day, link });

// The same moment with another hero.
function withHero(ctx, hero, rest = {}) {
  const plain = { target: null, verb: '', place: null, placeNote: null, type: '', unit: '', url: null, days: 0, day: '今天', when: '12/25（五）', name: '跟同學吃飯', title: '跟同學吃飯', label: '接下來' };
  return { ...ctx, focus: { ...ctx.focus, ...rest, hero: { ...ctx.focus.hero, ...plain, ...hero } } };
}
const timed = (big, o = {}) => ({ big, when: `明天 ${big}`, day: '明天', days: 1, target: new Date('2026-12-24T09:10:00+08:00'), verb: '後開始', name: '計算機程式', type: '期末考', place: '工EC 3014', ...o });

/**
 * Where everything ends up on a phone: the picture is scaled to fill and centred, columns keep to
 * their side, bottom blocks to the bar. → { letters, texts, fieldAt(y) }
 */
function onPhone(l, [w, h]) {
  const k = Math.max(w / W, h / (H + 2 * BLEED));
  const X = (x) => (x - W / 2) * k + w / 2;
  const Y = (y) => (y - H / 2) * k + h / 2;
  const area = h - FOOT;
  const letters = l.shapes.flatMap((s) => s.inks.map(([a, b]) => ({ x0: X(s.x + a), x1: X(s.x + b), y0: Y(s.y), y1: Y(s.y + s.h) })));
  const texts = [];
  const left = (c) => (c.side === 'l' ? c.x : c.x + w - W);
  const span = (c) => c.w + (c.flex ? w - W : 0);
  // Columns are neighbours in one row, even when their blocks are at different heights.
  l.cols.forEach((c, i) => assert.ok(!i || left(c) - left(l.cols[i - 1]) - span(l.cols[i - 1]) >= 5, `${l.comp}: columns meet at ${w}×${h}`));
  for (const c of l.cols) {
    const x = left(c);
    const put = (rows, from) => rows.reduce((y, r) => {
      const width = r.t === 'text' ? P.widthOf(r.s, r.size, r.weight) > span(c) * 1.3 ? 1e3 : Math.min(span(c), P.widthOf(r.s, r.size, r.weight)) : r.t === 'pair' ? span(c) : c.flex ? Math.min(r.w, span(c)) : r.w;
      if (r.t !== 'gap') texts.push({ ...r, x0: x, x1: x + width, y0: y, y1: y + r.h });
      return y + r.h;
    }, from);
    const end = c.top ? put(c.top, c.padTop) : 0;
    if (c.bottom) {
      const y = c.hang + area - AREA;
      assert.ok(y - end >= 2, `the blocks of a column meet at ${w}×${h}: ${y - end}`);
      put(c.bottom, y);
    }
  }
  return { letters, texts, area, fieldAt: (y) => l.fields.reduce((color, f) => (y >= Y(f.y) ? f.color : color), l.scheme.field) };
}

// Text stays clear of the letters and the edges, and has enough contrast to its field.
function checkLayout(l, where) {
  for (const size of SIZES) {
    const p = onPhone(l, size);
    for (const t of p.texts) {
      const at = `${where} ${l.comp} ${size.join('×')} ${t.t} ${t.s || t.a || ''}`;
      assert.ok(t.x0 >= 16 && t.x1 <= size[0] - 16 && t.y0 >= 16 && t.y1 <= p.area - 5, `${at}: too close to the edge (${[t.x0, t.x1, t.y0, t.y1].map(Math.round)})`);
      for (const a of p.letters) {
        const gap = Math.max(a.x0 - t.x1, t.x0 - a.x1, a.y0 - t.y1, t.y0 - a.y1);
        assert.ok(gap >= (t.t === 'rule' ? 3 : 1), `${at}: ${gap.toFixed(1)} points from a letter`);
      }
      assert.equal(p.fieldAt(t.y0 - 2), p.fieldAt(t.y1 + 2), `${at}: on two fields`);
      assert.ok(ratio(t.color, p.fieldAt(t.y0)) >= 4.5, `${at}: ${ratio(t.color, p.fieldAt(t.y0)).toFixed(1)}:1`);
    }
  }
}

// ---------------------------------------------------------------- the series

test('36 posters: neighbours differ in colour and composition, none comes back early', () => {
  assert.equal(DAYS, 36);
  const seen = new Set();
  for (let day = 0; day < DAYS; day++) {
    const [s, c] = [day % P.SCHEMES.length, day % P.COMPS.length];
    assert.ok((day + 1) % P.SCHEMES.length !== s && (day + 1) % P.COMPS.length !== c);
    seen.add(`${s}|${c}`);
  }
  assert.equal(seen.size, DAYS);
  assert.equal(P.SCHEMES[0].name, '朱紅');
  assert.equal(P.COMPS[0].name, 'diagonal');
});

test('every scheme can be read: small text 4.5:1, the big numbers 3:1', () => {
  for (const k of P.SCHEMES) {
    for (const [a, b, min] of [[k.ink, k.field, 4.5], [k.onPop, k.pop, 4.5], [k.barText, k.bar, 4.5], [k.ink, k.card, 4.5], [k.pop, k.field, 3]]) {
      assert.ok(ratio(a, b) >= min, `${k.name}: ${a} on ${b} is ${ratio(a, b).toFixed(2)}:1`);
    }
    assert.notEqual(k.bar, k.field, k.name);
    assert.notEqual(k.bar, k.pop, `${k.name}: the letters would melt into the bar`);
  }
});

// ---------------------------------------------------------------- letters

test('digits grow taller without getting wider or losing their shape', () => {
  for (const ch of '0123456789') {
    const plain = P.fitWord(ch, { w: 80 });
    const tall = P.fitWord(ch, { w: 80, min: plain.h * 1.8, max: 1000 });
    assert.ok(Math.abs(tall.h - plain.h * 1.8) < 0.01 && Math.abs(tall.w - plain.w) < 0.01, ch);
    const ys = tall.cmds.flatMap(([, ...v]) => v.filter((n, i) => i % 2));
    const over = 0.04 * tall.w; // round letters rise a little above the line
    assert.ok(Math.min(...ys) >= -over && Math.max(...ys) <= tall.h + over && Math.max(...ys) >= tall.h * 0.99, ch);
    assert.equal(tall.cmds.filter(([k]) => k === 'Z').length, plain.cmds.filter(([k]) => k === 'Z').length, ch);
    // Strokes keep their weight: the lowest outline points don't move.
    const foot = (g) => Math.max(...g.cmds.flatMap(([, ...v]) => v.filter((n, i) => i % 2))) - g.h;
    assert.ok(Math.abs(foot(tall) - foot(plain)) < 0.01, ch);
  }
  const wide = P.fitWord('11', { w: 300, max: 100 });
  assert.ok(wide.h <= 100.01 && wide.w < 300);
});

test('the big value is taken apart by what it is', () => {
  const parts = (big, unit) => { const s = P.split(big, unit); return [s.kind, s.a, s.b, s.month].filter(Boolean).join(' '); };
  assert.equal(parts('09:10'), 'time 09 10');
  assert.equal(parts('56', '天'), 'days 56 天');
  assert.equal(parts('1', '天'), 'days 1 天');
  assert.equal(parts('2/23'), 'date 2/ 23 2月');
  assert.equal(parts('明天'), 'word 明 天');
  assert.equal(parts('過期'), 'word 過 期');
  assert.equal(parts('下週'), 'other 下週');
  assert.equal(P.fitWord('下週', { w: 200, max: 90 }).text, '下週'); // no outline: the system font
});

test('titles break between words, not inside them', () => {
  const lines = (s, w, size) => P.breakLines(s, w, size, 3).lines;
  assert.deepEqual(lines('高鐵春節車票開賣', 104, 25), ['高鐵春節', '車票開賣']);
  assert.deepEqual(lines('數位系統設計', 104, 25), ['數位系統', '設計']);
  assert.deepEqual(lines('課表還沒設定', 104, 25), ['課表', '還沒設定']);
  assert.deepEqual(lines('計算機概論/計算機程式', 106, 17), ['計算機概論/', '計算機程式']);
  assert.deepEqual(lines('圖資大樓 10樓 西灣廣場', 106, 13), ['圖資大樓 10樓', '西灣廣場']);
  assert.equal(P.breakLines('Supercalifragilistic', 60, 20, 3), null);
});

// ---------------------------------------------------------------- layout

test('nothing touches or leaves the poster: all kinds of values, compositions and phones', async () => {
  const exam = await contextAt('2026-12-23T19:50', {});
  const winter = await contextAt('2026-12-28T10:00', {});
  const cases = [];
  for (let hour = 0; hour < 24; hour++) for (const min of ['00', '10', '11', '14', '30', '45', '59']) cases.push([exam, timed(`${String(hour).padStart(2, '0')}:${min}`)]);
  for (let d = 0; d <= 62; d++) cases.push([winter, { big: String(d), unit: '天', day: `${d} 天後`, label: '寒假第 1 天', name: '開學', when: '2/22（一）', days: d }]);
  for (const d of ['100', '128', '365']) cases.push([winter, { big: d, unit: '天', day: `${d} 天後` }]);
  for (const big of ['今天', '明天', '後天', '過期', '下週', '現在']) cases.push([winter, { big, day: big }]);
  for (const md of ['1/1', '1/31', '2/22', '2/23', '4/4', '10/10', '11/11', '12/25', '12/28']) cases.push([winter, { kind: 'todo', big: md, label: '新學期', name: '課表還沒設定', when: '選完課把課號給 Claude' }]);
  for (const [ctx, hero] of cases) {
    const c = withHero(ctx, hero);
    for (let day = 0; day < P.COMPS.length; day++) checkLayout(layoutOf(c, day), hero.big);
  }
});

test('long names, long places, empty lists', async () => {
  const ctx = await contextAt('2026-12-23T19:50', {});
  const LONG = '電機工程學系一一五學年度第一學期專題競賽暨展示說明會與海報設計工作坊（第二場次，請攜帶學生證）';
  const names = [['計算機概論/計算機程式', '期中考'], ['C++', ''], ['機車駕照（苓雅監理站）', '考試'], ['普物助教課 複習+小考4', ''], [LONG, '期末考'], ['International Business Leadership Workshop', 'Final Exam'], ['', '']];
  const places = [null, '圖資大樓 10樓 西灣廣場', 'SC3001（英語班 EMI）', '高雄市鼓山區蓮海路七十號國立中山大學工學院電機資訊大樓七樓國際會議廳'];
  const none = { items: [], weather: null, temp: null, notice: null, noticeCount: 0 };
  for (const [name, type] of names) for (const place of places) for (const rest of [{}, none]) for (let day = 0; day < 4; day++) {
    for (const hero of [timed('09:10', { name, type, place, title: name }), { big: '56', unit: '天', name, type, place }, { big: '明天', name, type, place }]) {
      const l = layoutOf(withHero(ctx, hero, rest), day);
      checkLayout(l, `${name.slice(0, 8)} ${place} ${hero.big}`);
      const said = l.cols.flatMap((c) => c.top || []).concat(l.cols.flatMap((c) => c.bottom || [])).map((r) => r.s || '').join('|');
      if (name) assert.ok(said.includes(name.slice(0, 3)), `${name}: ${said}`);
    }
  }
});

test('a wrapped place is shown whole or shortened, never half', async () => {
  const ctx = await contextAt('2026-12-23T19:50', {});
  for (let day = 0; day < 4; day++) {
    const l = layoutOf(withHero(ctx, timed('09:10', { place: '圖資大樓 10樓 西灣廣場' })), day);
    const said = l.cols.flatMap((c) => [...(c.top || []), ...(c.bottom || [])]).map((r) => r.s);
    const i = said.findIndex((s) => s && s.startsWith('圖資大樓'));
    assert.ok(said[i] === '圖資大樓 10樓 西灣廣場' || said[i] === '圖資大樓 10樓', said[i]);
  }
});

test('a room that is only assumed says so, a changed one too', async () => {
  const ctx = await contextAt('2026-12-23T19:50', {});
  const said = (c, day) => layoutOf(c, day).cols.flatMap((x) => x.top || x.bottom).map((r) => r.s);
  for (let day = 0; day < 4; day++) {
    assert.ok(said(ctx, day).includes('平常在工EC 3014'), said(ctx, day).join('|'));
    assert.ok(said(withHero(ctx, timed('09:10')), day).includes('工EC 3014'));
  }
  assert.ok(said(withHero(ctx, timed('09:10', { placeNote: '教室有改' })), 1).includes('教室有改'));
});

test('the hint for the new term is never cut in the middle', async () => {
  const ctx = await contextAt('2027-03-04T09:30', {});
  for (let day = 0; day < 4; day++) {
    const said = layoutOf(ctx, day).cols.flatMap((c) => c.top || c.bottom).map((r) => r.s).filter(Boolean).join('');
    assert.ok(!said.includes('課號給') || said.includes('選完課把課號給 Claude') || said.includes('選完課把課號給Claude'), said);
    assert.ok(said.includes('課表還沒設定') && said.includes('3/4'), said);
  }
});

// ---------------------------------------------------------------- the widget

const kinds = (n, out = []) => { out.push(n._kind); for (const c of n._children || []) kinds(c, out); return out; };

function checkWidget(w, f, now, where) {
  const texts = widgetTexts(w);
  const all = texts.join('|');
  assert.ok(all.includes(f.hero.big), `${where}: ${f.hero.big} is missing in ${all}`);
  assert.ok([f.hero.name, f.hero.title].some((t) => all.replace(/[|\s]/g, '').includes(t.replace(/\s/g, '').slice(0, 4))), `${where}: ${f.hero.name} is missing in ${all}`);
  assert.ok(!/undefined|NaN|\bnull\b|\[object/.test(all), `${where}: ${all}`);
  if (f.hero.target && f.hero.target > now) assert.ok(kinds(w).includes('date'), `${where}: no live timer`);
  const taps = tapTargets(w);
  assert.ok(taps.every((t) => t.visible), where);
  const to = (tab) => (t) => String(t.url).endsWith(`?tab=${tab}`);
  assert.ok(taps.filter(f.hero.url ? (t) => t.url === f.hero.url : to(f.hero.tab)).length >= 2, `${where}: the big number can't be tapped`);
  if (f.weather) assert.ok(taps.some(to('weather')), `${where}: no weather`);
}

test('all moments, a whole series, old and new Scriptable', async () => {
  const more = ['2026-10-24T09:15', '2026-11-09T18:20', '2027-02-21T10:00', '2027-02-23T09:30', '2026-12-24T10:00', '2026-10-28T12:30'];
  for (const at of [...MOMENTS.map(([m]) => m), ...more]) {
    const ctx = await contextAt(at, {});
    for (const legacy of [false, true]) {
      const sc = createScriptableEnv({ runsInWidget: true, legacy }).globals;
      for (let day = 0; day < DAYS; day += legacy ? 5 : 1) {
        const before = { ...drawStats };
        const w = renderLarge(sc, ctx, { state: cleanState({}, ctx.now), style: { name: 'poster', day }, art: {}, link });
        checkWidget(w, ctx.focus, ctx.now, `${at} day ${day}`);
        assert.equal(drawStats.contexts - before.contexts, 1); // one picture
        assert.ok(drawStats.ops - before.ops <= 16, `${drawStats.ops - before.ops} drawing steps`);
      }
    }
  }
  assert.ok(drawStats.maxPixels <= 1000 * 1000);
});

test('with everything missing the poster is still one', async () => {
  const { widget, ctx } = await draw({ at: '2026-10-23T08:20', style: 'poster', noArt: true });
  checkWidget(widget, ctx.focus, ctx.now, 'preview');
  const odd = withHero(ctx, { big: '下週', day: '下週', kind: 'date' }); // a value without outlines
  const bare = withHero(ctx, { ...ctx.focus.hero, place: null }, { items: [], weather: null, temp: null, tempIcon: null, notice: null, noticeCount: 0 });
  const sc = createScriptableEnv({ runsInWidget: true }).globals;
  for (const c of [odd, bare]) for (let day = 0; day < 4; day++) checkWidget(renderLarge(sc, c, { state: cleanState({}, ctx.now), style: { name: 'poster', day }, link }), c.focus, ctx.now, `${c.focus.hero.big} ${day}`);
});

test('the opened pages: ink on the field and on square cards', () => {
  const ui = { c: (hex, alpha = 1) => ({ hex, alpha }) };
  for (let day = 0; day < P.SCHEMES.length; day++) {
    const s = P.skin(ui, { day });
    assert.equal(s.r, 0);
    assert.equal(s.bar.r, 0);
    for (const on of [s.bg, s.card]) assert.ok(ratio(s.text.hex, on.hex) >= 4.5, P.SCHEMES[day].name);
    assert.ok(ratio(s.bar.onFg, s.bar.onBg) >= 4.5 && ratio(s.bar.fg, s.bar.bg) >= 4.5);
  }
});
