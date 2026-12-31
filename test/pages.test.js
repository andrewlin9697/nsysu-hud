'use strict';
// The 行程 and 課表 pages: what they show, and that it can be read and fits in every skin.
const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../src/lib/time');
const { demoAdapter, scenarioAdapter } = require('../src/dev/scenario');
const { createScriptableEnv, widgetTexts, tapTargets, drawStats } = require('../src/dev/fake-scriptable');
const { loadConfig, loadWidgetData } = require('../src/widget/data');
const { buildContext } = require('../src/widget/context');
const { cleanState } = require('../src/widget/state');
const { makeEnv, STYLES } = require('../src/widget/large');
const pages = require('../src/widget/pages');
const { estimate } = require('../src/widget/draw');
const { BODY } = require('../src/widget/pages/parts');
const C = require('../src/widget/pages/look');
const { DIM, agendaModel, heroItem, rowText, brief } = require('../src/widget/pages/agenda-model');
const M = require('../src/widget/pages/timetable-model');
const { MOMENTS } = require('../scripts/preview-html');

const KEY_DATES = [
  { start: '2027-01-05', time: '00:00', name: '高鐵春節車票開賣' }, { start: '2027-01-29', end: '2027-02-01', name: '第一次初選', tentative: true },
  { start: '2027-02-10', end: '2027-02-11', name: '第二次初選', tentative: true }, { start: '2027-02-15', end: '2027-02-16', name: '加退選', tentative: true },
];
const ev = (title, start, end, extra = {}) => ({ title, start: T.parseTime(start), end: T.parseTime(end), allDay: false, location: null, notes: null, calendar: '個人', ...extra });
const course = (id, name, weekday, periods, room = '工EC 1012') => ({ id, name, short: name.slice(0, 4), weekday, periods, room });

// o: { calendar, reminders, courses, periods, done } replace the demo data.
async function ctxAt(when, o = {}) {
  const now = T.parseTime(when);
  const a = o.calendar ? scenarioAdapter(now, { calendar: o.calendar, activities: false, notices: o.notices }) : demoAdapter(now);
  if (o.reminders) a.reminders = async () => o.reminders;
  const cfg = await loadConfig(a);
  cfg.semester = { ...cfg.semester, keyDates: KEY_DATES };
  if (o.courses) cfg.courses = { ...cfg.courses, periods: { ...cfg.courses.periods, ...o.periods }, courses: o.courses };
  const state = { ...cleanState({}, now), remindersOn: true, done: o.done || {} };
  return buildContext(now, cfg, await loadWidgetData(a, cfg, { state }));
}

const SKINS = {
  bento: (ui, env) => STYLES.bento.skin(ui, env),
  loud: ({ c }) => ({ bg: c('#E9331A'), card: c('#FF3D1F'), text: c('#FFF6E9'), sec: c('#FFF6E9', 0.8), ter: c('#FFF6E9', 0.55), accent: c('#FFE45C'), bar: {} }),
  dark: ({ c }) => ({ bg: c('#020608'), card: c('#0A1116'), text: c('#E6F7FF'), sec: c('#9FC2D4', 0.8), ter: c('#9FC2D4', 0.5), accent: c('#2EF2C0'), bar: {} }),
  cream: ({ c }) => ({ bg: c('#F3EBDD'), card: c('#FFFDF8'), text: c('#1A1714'), sec: c('#1A1714', 0.65), ter: c('#1A1714', 0.42), accent: c('#C8371B'), bar: { bg: ['#000000', 0.08], fg: '#1A1714', onBg: '#1A1714', onFg: '#FFFFFF' } }),
  glass: (ui) => ({ gradient: ui.gradient([[0, ui.c('#7B2FF7')], [1, ui.c('#F107A3')]], 'd'), card: ui.c('#000000', 0.25), text: ui.c('#FFFFFF'), sec: ui.c('#FFFFFF', 0.75), ter: ui.c('#FFFFFF', 0.5), accent: ui.c('#FFFFFF'), bar: {} }),
};
const NIGHT = ({ c }) => ({ bg: c('#000000'), card: c('#0C0C0D'), text: c('#FFFFFF', 0.55), sec: c('#FFFFFF', 0.36), ter: c('#FFFFFF', 0.24), accent: c('#8A5A2B'), bar: {} });

function draw(ctx, tab, skin = SKINS.bento, legacy = false) {
  const sc = createScriptableEnv({ runsInWidget: true, legacy }).globals;
  const { ui, env } = makeEnv(sc, ctx, { state: { ...cleanState({}, ctx.now), tab }, style: { name: 'bento', day: 0 }, link: (t) => `scriptable:///run/x?tab=${t}` });
  return pages.render(ui, env, skin(ui, env));
}
const uiOf = () => makeEnv(createScriptableEnv({}).globals, { now: new Date(0) }).ui;

// ---------------------------------------------------------------- reading the widget tree

const vertical = (n) => (n._props.layout || (n._kind === 'widget' ? 'v' : 'h')) === 'v';
const sizeOf = (n, k) => (n._kind === 'stack' && n.size && n.size[k] > 0 ? n.size[k] : 0);

// The least room a node takes in points: text may shrink sideways but not in height, spacers to 0.
function least(n, k, where) {
  if (n._kind === 'spacer') return 0;
  if (n._kind === 'image') return n.imageSize[k];
  if (n._kind === 'text' || n._kind === 'date') {
    const lines = n.lineLimit > 1 ? Math.min(n.lineLimit, Math.ceil(estimate(n.text, n.font.size) / 280)) : 1;
    return k === 'height' ? n.font.size * 1.2 * lines : 0;
  }
  const along = vertical(n) === (k === 'height');
  const pad = n._props.padding || [0, 0, 0, 0];
  const kids = n._children.map((c) => (c._kind === 'spacer' ? (along ? c.length || 0 : 0) : least(c, k, where)));
  const inner = (along ? kids.reduce((a, b) => a + b, 0) + (n.spacing || 0) * Math.max(0, kids.length - 1) : Math.max(0, ...kids)) + (k === 'height' ? pad[0] + pad[2] : pad[1] + pad[3]);
  const own = sizeOf(n, k);
  if (own) assert.ok(inner <= own + 1, `${where}: ${k} ${inner.toFixed(1)} in a box of ${own}: ${widgetTexts(n).join('|')}`);
  return own || inner;
}

// Weakest contrast of any text on what is behind it.
function weakest(n, behind = [[0, 0, 0]], out = { ratio: 99 }) {
  let back = behind;
  if (n.backgroundGradient) back = n.backgroundGradient.colors.flatMap((c) => behind.map((b) => C.over(C.rgba(c), b)));
  else if (n.backgroundColor) back = behind.map((b) => C.over(C.rgba(n.backgroundColor), b));
  for (const c of n._children) {
    if (c._kind === 'text' || c._kind === 'date') {
      for (const b of back) { const ratio = C.contrast(C.over(C.rgba(c.textColor), b), b); if (ratio < out.ratio) Object.assign(out, { ratio, text: c.text || 'timer' }); }
    } else if (c._kind === 'stack') weakest(c, back, out);
  }
  return out;
}
const count = (n, kind) => (n._kind === kind ? 1 : 0) + (n._children || []).reduce((a, c) => a + count(c, kind), 0);

// ---------------------------------------------------------------- drawing

const MORE = ['2026-11-02T14:30', '2026-12-24T10:00', '2026-12-24T13:00', '2026-12-26T21:00', '2026-09-05T10:00', '2026-10-09T10:00', '2027-01-20T10:00', '2027-02-21T20:00', '2027-02-23T09:30', '2026-10-24T02:15'];

test('both pages: complete, readable and within the widget at every moment and in every skin', async () => {
  for (const at of [...MOMENTS.map(([a]) => a), ...MORE]) {
    const ctx = await ctxAt(at);
    for (const tab of ['agenda', 'class']) for (const [name, skin] of Object.entries(SKINS)) for (const legacy of [false, true]) {
      const where = `${at} ${tab} ${name}${legacy ? ' legacy' : ''}`;
      const before = drawStats.contexts;
      const w = draw(ctx, tab, skin, legacy);
      assert.ok(drawStats.contexts - before <= 6, `${where}: too many canvases`);
      const all = widgetTexts(w).join('|');
      assert.ok(!/undefined|NaN|\bnull\b|\[object|Invalid/.test(all), `${where}: ${all}`);
      assert.ok(tapTargets(w).every((t) => t.visible && (t.id || t.url)), where);
      assert.ok(least(w, 'height', where) <= 351.5, `${where}: ${least(w, 'height', where)} pt high`);
      assert.ok(least(w, 'width', where) <= 329, `${where}: ${least(w, 'width', where)} pt wide`);
      const low = weakest(w);
      assert.ok(low.ratio >= 2.9, `${where}: contrast ${low.ratio.toFixed(2)} for ${low.text}`);
    }
  }
});

test('ticking: a circle for everything that can be finished, a link to the app on old versions', async () => {
  const ctx = await ctxAt('2026-10-25T20:30');
  const m = agendaModel(ctx);
  const rows = m.groups.flatMap((g) => g.rows);
  const targets = tapTargets(draw(ctx, 'agenda'));
  const ids = targets.map((t) => t.id).filter((id) => /^done:/.test(id || ''));
  assert.deepEqual(ids.sort(), rows.filter((r) => r.canDone).map((r) => `done:${r.id}`).sort());
  assert.ok(ids.includes('done:rem:r3') && ids.length >= 3);
  // The overdue one is a single line that opens the app, not a row of its own.
  assert.equal(m.late, 1);
  assert.ok(!ids.includes('done:rem:r2') && widgetTexts(draw(ctx, 'agenda')).includes('過期 1 項') && targets.some((t) => /tab=late$/.test(t.url || '')));
  const old = tapTargets(draw(ctx, 'agenda', SKINS.bento, true));
  assert.ok(old.every((t) => !t.id && t.url));
  const after = agendaModel(await ctxAt('2026-10-25T20:30', { done: { 'rem:r2': '2026-10-25T12:29:00Z', 'rem:r3': '2026-10-25T12:29:00Z' } }));
  assert.ok(!after.late && !after.groups.flatMap((g) => g.rows).some((r) => r.id === 'rem:r3'));
});

test('each row opens its own page; countdowns run by themselves', async () => {
  const w = draw(await ctxAt('2026-10-25T20:30'), 'agenda');
  const urls = tapTargets(w).map((t) => t.url).filter(Boolean);
  assert.ok(urls.includes('https://emieears-siwan.nsysu.edu.tw/events')); // the booking
  // 10/26 is a holiday, so the chip with tomorrow's classes is only there a week earlier.
  const all = [...urls, ...tapTargets(draw(await ctxAt('2026-10-18T20:30'), 'agenda')).map((t) => String(t.url))];
  assert.ok(['agenda', 'class', 'stocks', 'weather'].every((t) => all.some((u) => u.endsWith(`tab=${t}`))));
  assert.equal(count(w, 'date'), 0); // both are tomorrow: the time in front says it
  assert.equal(count(draw(await ctxAt('2026-10-26T14:30'), 'agenda'), 'date'), 1); // the club at 19:00
  assert.equal(count(draw(await ctxAt('2026-10-23T10:35'), 'class'), 'date'), 1);
});

// ---------------------------------------------------------------- 行程

const rowsOf = (m, key) => ((m.groups.find((g) => g.key === key) || {}).rows || []).map((r) => r.title);

test('行程: the exam on top, today, then what follows; nothing twice and nothing lost', async () => {
  for (const at of [...MOMENTS.map(([a]) => a), ...MORE]) {
    const ctx = await ctxAt(at);
    const m = agendaModel(ctx);
    const rows = m.groups.flatMap((g) => g.rows).filter((r) => r.kind !== 'news');
    const ids = [m.top && m.top.id, ...rows.map((r) => r.id)].filter(Boolean);
    assert.equal(new Set(ids).size, ids.length, at);
    const covered = ctx.focus.items.filter((i) => (i.kind === 'class' && i.key <= ctx.tomorrow) || (m.top && (i.id === m.top.id || (m.top.term && i.id === 'date:term')))).length;
    assert.equal(rows.length + m.more + covered, ctx.focus.items.length, at);
    assert.ok(m.hidden <= m.more, at);
    const lines = m.groups.reduce((a, g) => a + g.rows.length + (g.classes.length ? 1 : 0), 0);
    const cards = m.groups.length + (m.top ? 1 : 0) + (m.note ? 1 : 0);
    const height = lines * m.rowH + m.groups.length * 2 * DIM.pad + (m.top ? m.top.height : 0) + (m.note ? DIM.note : 0) + (cards + 1) * 8;
    assert.ok(height <= BODY + 0.01, `${at}: ${height}`);
    if (m.more) assert.ok(BODY - height < DIM.row + 2 * DIM.pad + 8 + (m.late ? DIM.late + 8 : 0), `${at}: room left although ${m.more} are hidden`);
  }
  const m = agendaModel(await ctxAt('2026-12-23T19:50'));
  assert.deepEqual([m.top.title, m.top.pill, m.top.place, m.top.note], ['計算機程式 期末考', '明天 09:10', '工EC 3014', '平常教室']);
  assert.deepEqual(m.groups.map((g) => g.key), ['today', 'later']); // tomorrow's only class is the exam
  assert.deepEqual(rowsOf(m, 'today'), ['交 C++ 作業 5']);
});

test('行程 during class: tomorrow\'s exam keeps the big card, classes are one line', async () => {
  const m = agendaModel(await ctxAt('2026-10-23T10:35'));
  assert.equal(m.top.title, 'BESTEP 說寫場');
  const today = m.groups.find((g) => g.key === 'today');
  assert.deepEqual(today.classes.map((c) => [c.name, c.start, c.end, c.on]), [['微積分', '09:10', '12:00', true], ['普物', '13:10', '16:00', false]]);
  const later = agendaModel(await ctxAt('2026-10-23T12:20')).groups.find((g) => g.key === 'today');
  assert.deepEqual(later.classes.map((c) => c.name), ['普物']);
});

test('行程 in the winter break: days until term and key dates first, today and tomorrow complete', async () => {
  const m = agendaModel(await ctxAt('2026-12-28T10:00'));
  assert.equal(m.top.title, '跟同學吃飯'); // today's lunch is the card on top
  assert.deepEqual(m.groups.map((g) => g.label), ['寒假', '明天']);
  assert.ok(rowsOf(m, 'dates').includes('高鐵春節車票開賣'));
  const free = agendaModel(await ctxAt('2027-01-13T10:00'));
  assert.deepEqual([free.top.term, free.top.rest, free.top.days, free.top.label], [true, true, 40, '寒假還早得很']);
  assert.equal(rowsOf(m, 'tomorrow').length, 2);
});

test('行程 rows: dates, times, tentative, running and short titles', async () => {
  const ctx = await ctxAt('2026-10-25T17:30');
  const all = agendaModel(ctx).groups.flatMap((g) => g.rows.map((r) => ({ ...rowText(r, g.key, ctx), id: r.id })));
  const row = (part) => all.find((r) => r.id.includes(part));
  assert.deepEqual([row('期中考(第8週)').title, row('期中考(第8週)').time, row('期中考(第8週)').right], ['計概/C++ 期中考', '全天', '日期未定']);
  assert.deepEqual([row('社團').time, row('社團').sub, row('社團').live], ['19:00', '活動中心', null]); // tomorrow: no seconds
  assert.equal(row('rem:r3').time, '明天內');
  assert.deepEqual([row('116 學測').time, row('116 學測').right], ['10/27', '2 天後']);
  assert.equal(brief('計算機概論/計算機程式 期中考', ctx.courses), '計概/C++ 期中考');
  const running = await ctxAt('2026-10-24T10:00', { calendar: [ev('', '2026-10-24T09:00', '2026-10-24T12:00'), ev('看醫生', '2026-10-24T09:30', '2026-10-24T10:30')] });
  assert.deepEqual([running.focus.hero.title, running.focus.hero.label, running.focus.hero.big], ['看醫生', '進行中', '10:30']); // the one that ends first
  const g = agendaModel(running).groups[0];
  assert.deepEqual([rowText(g.rows[0], 'today', running).title, rowText(g.rows[0], 'today', running).right], ['沒有標題', '到 12:00']);
});

test('行程 says so when the calendar can\'t be read or nothing is planned', async () => {
  const denied = await ctxAt('2026-10-24T09:30', { calendar: 'deny' });
  assert.equal(agendaModel(denied).note.title, '讀不到行事曆');
  assert.ok(widgetTexts(draw(denied, 'agenda')).includes('讀不到行事曆'));
  const free = agendaModel(await ctxAt('2026-10-24T09:30', { calendar: [], notices: false })); // a Saturday: the card on top says it
  assert.deepEqual([free.note, free.top.rest, free.top.days], [null, true, 3]);
  assert.equal(agendaModel(await ctxAt('2026-10-23T10:35', { calendar: [], notices: false })).note.title, '除了上課，沒有別的事');
});

test('every kind of hero turns back into a list item, except classes and the term countdown', async () => {
  const at = async (when, o) => { const ctx = await ctxAt(when, o); return heroItem(ctx.focus.hero, ctx); };
  assert.equal(await at('2026-10-23T10:35'), null);
  assert.equal(await at('2027-01-13T10:00'), null);
  assert.equal(await at('2026-12-24T13:00'), null); // all exams are over
  const setup = await at('2027-02-23T09:30');
  assert.deepEqual([setup.pill, setup.canDone], ['新學期', false]);
  const exam = await at('2026-12-24T10:00');
  assert.deepEqual([exam.pill, exam.verb, exam.canDone], ['到 12:00', '後結束', false]);
});

// ---------------------------------------------------------------- 課表

const names = (day) => day.blocks.map((b) => (b.exam && !b.exam.own ? b.exam.name : b.course.short));

test('課表 timeline: today until the last class is over, then the next day with classes', async () => {
  const day = async (when, o) => M.timelineDay(await ctxAt(when, o));
  const a = await day('2026-10-23T10:35');
  assert.deepEqual([a.title, a.note, names(a)], ['今天的課・週五', '到 16:00', ['微積分', '普物']]);
  const b = await day('2026-10-21T16:30');
  assert.deepEqual([b.title, b.note, b.key], ['明天的課・週四', '今天上完了', '2026-10-22']);
  assert.equal((await day('2026-10-23T17:00')).title, '下週二的課・10/27'); // Monday 10/26 is off
  assert.equal((await day('2026-10-16T17:00')).title, '下週一的課・10/19');
  assert.equal((await day('2026-10-25T20:30')).note, '今天放假');
  assert.equal(await day('2026-12-24T13:00'), null); // the term is over
  assert.equal(await day('2026-10-23T10:35', { courses: [] }), null);
});

test('課表 next line: class, break, exam in the class\'s place, an exam that starts later than the class', async () => {
  const line = async (when, o) => { const ctx = await ctxAt(when, o); const n = M.nextLine(ctx, M.timelineDay(ctx)); return [n.name, n.place, n.at && T.hm(n.at), n.verb]; };
  assert.deepEqual(await line('2026-10-23T10:35'), ['微積分', '工EC 2011', '12:00', '後下課']);
  assert.deepEqual(await line('2026-10-23T12:20'), ['普通物理', '工EC 3013', '13:10', '後上課']);
  assert.deepEqual(await line('2026-12-23T19:50'), ['計算機程式 期末考', '工EC 3014', '09:10', '後開始']);
  assert.deepEqual(await line('2026-12-24T10:00'), ['計算機程式 期末考', '工EC 3014', '12:00', '後考完']);
  const late = [ev('微積分 小考', '2026-10-23T10:10', '2026-10-23T11:00')];
  assert.deepEqual(await line('2026-10-23T09:30', { calendar: late }), ['微積分 小考', '工EC 2011', '10:10', '後開始']);
  // An exam of something else in class time keeps its own name and doesn't borrow the class's room.
  assert.deepEqual(await line('2026-10-23T09:00', { calendar: [ev('考試：多益模擬', '2026-10-23T09:10', '2026-10-23T12:00')] }), ['多益模擬', '', '09:10', '後開始']);
});

test('課表 timeline: an evening exam joins the day and the hours grow with it', async () => {
  const ctx = await ctxAt('2026-11-02T14:30');
  const day = M.timelineDay(ctx);
  assert.deepEqual(names(day), ['數位設計', '英語化學', '微積分']);
  assert.deepEqual([M.axisOf(day.blocks).from, M.axisOf(day.blocks).to], [8, 21]);
  assert.equal(M.timelineDay(await ctxAt('2026-11-02T17:00')).today, true); // classes are over, the exam isn't
});

test('課表 timeline geometry: gaps and classes add up, overlaps get their own lane', () => {
  const b = (s, e) => ({ startMin: s * 60, endMin: e * 60 });
  const axis = M.axisOf([b(9, 12)]);
  assert.deepEqual([axis.from, axis.to, axis.x(8 * 60), axis.x(18 * 60)], [8, 18, 0, 270]);
  const pieces = M.piecesOf([b(9, 12), b(13, 14)], axis);
  assert.deepEqual(pieces.map((p) => [p.x, p.w, !!p.block]), [[0, 27, false], [27, 81, true], [108, 27, false], [135, 27, true]]);
  assert.equal(M.lanesOf([b(9, 12), b(10, 12), b(12, 13)]).length, 2);
  assert.equal(M.lanesOf([b(9, 12), b(9, 12), b(9, 12)]).length, 3);
});

test('課表 week: rows by part of the day, holidays, exam marks, other timetables', async () => {
  const ctx = await ctxAt('2026-12-23T19:50');
  const w = M.weekModel(ctx, '2026-12-23');
  assert.deepEqual([w.monday, w.examWeek, w.rows.map((r) => r.label)], ['2026-12-21', '期末考週', ['09:10', '13:10']]);
  assert.deepEqual(w.days.map((d) => d.mark), ['week', 'week', 'week', 'exam', null]);
  assert.deepEqual(w.days[4].off, { label: '放假', name: '行憲紀念日' });
  assert.equal(w.days[3].cells[0][0].exam.type, '期末考');
  assert.deepEqual(w.days.map((d) => d.today), [false, false, true, false, false]);
  const busy = [course('A', '線性代數', 5, '1'), course('B', '電路學', 5, '34C'), course('D', '羽球', 5, '56', '體育館'), course('E', '服務學習', 5, '89'), course('F', '微分方程', 1, '34'), course('G', '英文', 3, 'C')];
  const b = M.weekModel(await ctxAt('2026-10-23T10:35', { courses: busy }), '2026-10-23');
  assert.deepEqual(b.rows.map((r) => [r.label, r.most]), [['上午', 2], ['下午', 2]]);
  assert.deepEqual(b.days.map((d) => d.cells.map((c) => c.length)), [[1, 0], [0, 0], [0, 1], [0, 0], [2, 2]]);
  const night = M.weekModel(await ctxAt('2026-10-23T10:35', { courses: [course('A', '進修英文', 5, 'AB')], periods: { A: ['18:20', '19:10'], B: ['19:15', '20:05'] } }), '2026-10-23');
  assert.deepEqual(night.rows.map((r) => r.label), ['18:20']);
  for (const rows of [b.rows, [{ most: 1 }], [{ most: 3 }, { most: 1 }, { most: 1 }]]) assert.ok(M.rowHeights(rows, 78, 4).reduce((x, y) => x + y, 0) + 4 * (rows.length - 1) <= 78);
});

test('課表 draws other timetables: four classes a day, clashes, single periods, none at all', async () => {
  const lists = [
    [course('A', '線性代數', 5, '1'), course('B', '電路學', 5, '2'), course('D', '微分方程', 5, '3'), course('E', '服務學習', 5, '4'), course('F', '通識：海洋科學導論', 5, '6789', '海MA 2003')],
    [course('A', '線性代數', 5, '234'), course('B', '電路學', 5, '34'), course('D', '微方', 5, '34'), course('E', '物理實驗', 5, '567')],
    [],
  ];
  for (const courses of lists) for (const at of ['2026-10-23T10:35', '2026-10-24T09:30']) {
    const w = draw(await ctxAt(at, { courses }), 'class');
    assert.ok(least(w, 'height', at) <= 351.5 && least(w, 'width', at) <= 329);
    if (!courses.length) assert.ok(widgetTexts(w).includes('還沒有課表'));
  }
});

test('課表 term bar and winter break', async () => {
  const term = M.termOf(await ctxAt('2026-10-23T10:35'));
  const seg = M.termSegments(term);
  assert.deepEqual([seg.length, seg.filter((s) => s.state === 'done').length, seg.findIndex((s) => s.state === 'now'), seg.filter((s) => s.exam).map((s) => s.week)], [16, 6, 6, [8, 16]]);
  const before = M.termOf(await ctxAt('2026-09-05T10:00'));
  assert.deepEqual([before.week, before.start, before.text], [0, '9/7（一）開學', '還有 2 天']);
  const ctx = await ctxAt('2027-01-04T23:20');
  const b = M.breakModel(ctx);
  assert.deepEqual([b.days, b.day, b.term.week, b.term.total], [49, 8, 2, 8]);
  assert.deepEqual(M.comingDates(ctx).map((d) => d.title), KEY_DATES.map((d) => d.name));
  assert.equal(M.breakModel(await ctxAt('2026-10-23T10:35')), null);
  assert.ok(widgetTexts(draw(await ctxAt('2027-02-23T09:30'), 'class')).includes('新學期課表還沒設定'));
});

// ---------------------------------------------------------------- colours

test('colours stay readable on any skin: shaded cards, chips, tiles', () => {
  const ui = uiOf();
  assert.deepEqual(C.rgba('#1C1C1E'), [28, 28, 30, 1]);
  assert.deepEqual(C.rgba(ui.c('FF0000', 0.5)), [255, 0, 0, 0.5]);
  assert.equal(C.rgba('nope'), null);
  assert.equal(Math.round(C.contrast([255, 255, 255], [0, 0, 0])), 21);
  const ratio = (color, p) => C.contrast(C.rgba(color), p.rgb);
  for (const [name, skin] of Object.entries(SKINS)) {
    const L = C.createLook(ui, skin(ui, { ctx: { focus: { hero: {} } } }));
    for (const color of [L.card.text, L.card.sec, L.card.tone('red'), L.card.tone('green'), L.card.tone(L.accent)]) assert.ok(ratio(color, L.card) >= 4.4, `${name}: ${ratio(color, L.card)}`);
    for (const hue of C.HUES) for (const k of [0.13, 0.22, 0.38, 0.62, 0.78]) {
      const p = L.tile(hue, k, L.page);
      assert.ok(ratio(p.text, p) >= 3.4 && ratio(p.sec, p) >= 3.4, `${name} ${hue} ${k}`);
    }
    // Eight courses stay eight different colours.
    const cells = C.HUES.slice(0, 8).map((h) => L.tile(h, 0.38, L.page).rgb);
    cells.forEach((a, i) => cells.slice(i + 1).forEach((b) => assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) > 14, name)));
  }
  const loud = C.createLook(ui, SKINS.loud(ui));
  assert.equal(loud.card.keeps('red'), false);
  const box = new ui.sc.ListWidget();
  loud.say(box, '▲1.2%', 12, loud.card, 'red');
  assert.equal(box._children[0]._kind, 'stack'); // red on orange-red sits on a dark chip
});

test('the night view dims everything: no colour outshines its text', () => {
  const ui = uiOf();
  const L = C.createLook(ui, NIGHT(ui));
  assert.equal(L.dimmed, true);
  const text = C.contrast(C.rgba(L.card.text), L.card.rgb);
  for (const t of Object.keys(C.TONES)) assert.ok(C.contrast(C.rgba(L.card.tone(t)), L.card.rgb) <= text * 1.02, t);
  assert.equal(C.createLook(ui, SKINS.bento(ui, {})).dimmed, false);
});
