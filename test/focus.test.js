'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../src/lib/time');
const { buildContext } = require('../src/widget/context');
const { describe: describeItem } = require('../src/widget/focus');
const { reminderPlan, planSignature } = require('../src/widget/reminders');
const { eventsOn, dueReminders } = require('../src/widget/agenda');
const { termProgress, keyDates, dayInfo } = require('../src/widget/semester');
const { countdownItems } = require('../src/widget/countdown');
const { tp, readJson, configs } = require('./helpers');
const { calendarEvents, activitiesFeed, loadConfigs } = require('../src/dev/scenario');

const cfg = configs();
const FINALS = [
  { title: '計算機程式 期末考', start: '2026-12-24T09:10:00+08:00', end: '2026-12-24T12:00:00+08:00', allDay: false },
  { title: '微積分 期末考閱卷', start: '2026-12-29T14:00:00+08:00', end: '2026-12-29T15:00:00+08:00', allDay: false },
];
const ctxAt = (when, events = calendarEvents(), data = {}) => buildContext(tp(when), cfg, { calendar: { events }, ...data });
const NO_WALKS = { state: { settings: { off: { leave: true, select: true } } } };
const focus = (when, events, data) => ctxAt(when, events, data).focus;
const ids = (f) => f.items.map((i) => i.title);
const shown = (f) => [f.hero.title, ...ids(f)];

test('the evening before a final: exam on top with time, usual room and a live target, listed only once', () => {
  const f = focus('2026-12-23 19:50', FINALS);
  assert.equal(f.hero.kind, 'exam');
  assert.equal(f.hero.label, '明天的考試');
  assert.deepEqual([f.hero.name, f.hero.type, f.hero.big], ['計算機程式', '期末考', '09:10']);
  assert.deepEqual([f.hero.place, f.hero.placeNote], ['工EC 3014', '平常教室']);
  assert.equal(f.hero.target.toISOString(), tp('2026-12-24 09:10').toISOString());
  assert.equal(ids(f).filter((t) => t.includes('計算機程式')).length, 0);
  assert.deepEqual(ids(f).slice(0, 2), ['寒假開始', '微積分 期末考閱卷']);
});

test('going through marked papers is not an exam', () => {
  const [review] = countdownItems([FINALS[1]], tp('2026-12-28 20:00'));
  assert.equal(review.kind, 'review');
  const c = ctxAt('2026-12-28 20:00', FINALS);
  assert.equal(c.countdown.alerts.length, 0);
  assert.equal(reminderPlan(c).filter((n) => !/select/.test(n.id)).length, 0); // and no "明天考" the evening before
});

test('exam room: calendar location first; the usual room only on the course\'s own day and time', () => {
  const at = (title, start, extra = {}) => describeItem(countdownItems([{ title, start, end: null, allDay: start.length === 10, ...extra }], tp('2026-10-20 08:00'))[0], cfg.courses);
  assert.deepEqual([at('期中考:微積分（一）EE1003B', '2026-11-02T19:00:00+08:00').place], [null]); // Monday evening: not the usual slot
  assert.equal(at('期中考:普通物理（一）PHY102E', '2026-10-30').place, '工EC 3013'); // Friday, all day
  assert.equal(at('微積分 小考', '2026-10-30T09:10:00+08:00', { location: 'SC3001' }).place, 'SC3001');
  const t = at('期中考（暫定）：數位系統設計 EE1700B', '2026-11-09T09:10:00+08:00');
  assert.deepEqual([t.name, t.type, t.title], ['數位系統設計', '期中考（暫定）', '數位系統設計 期中考（暫定）']);
  assert.equal(at('普物助教課 複習+小考4', '2026-11-23T19:00:00+08:00').title, '普通物理 小考4');
  assert.equal(at('期中考：計算機程式（progB）', '2026-10-29T09:10:00+08:00').title, '計算機程式 期中考');
  assert.equal(at('微積分 進階班 期末考', '2026-11-23T19:00:00+08:00').name, '微積分 進階班'); // anything else stays
});

test('hero through a class day: next class → in class → break → tomorrow', () => {
  const free = [];
  const morning = focus('2026-10-23 08:30', free).hero;
  assert.deepEqual([morning.kind, morning.label, morning.name, morning.big], ['class', '第一堂', '微積分', '09:10']);
  const now = focus('2026-10-23 10:35', free).hero;
  assert.deepEqual([now.kind, now.label, now.big, now.verb], ['now', '上課中', '12:00', '後下課']);
  assert.equal(Math.round(now.progress * 100), 50);
  const noon = focus('2026-10-23 12:20', free).hero;
  assert.deepEqual([noon.label, noon.name, noon.place], ['下一堂', '普通物理', '工EC 3013']);
  const sunday = focus('2026-10-18 20:00', free).hero;
  assert.deepEqual([sunday.label, sunday.name], ['明天第一堂', '數位系統設計']);
});

test('an all-day exam two days away does not push out the class you are about to walk to, but tops the list', () => {
  const f = focus('2026-10-22 07:30');
  assert.equal(f.hero.kind, 'class');
  assert.equal(f.items[0].kind, 'exam');
  assert.equal(f.items[0].color, 'red');
});

test('during an exam the hero counts down to its end', () => {
  const h = focus('2026-12-24 10:00', FINALS).hero;
  assert.deepEqual([h.label, h.big, h.verb], ['考試中', '12:00', '後結束']);
});

test('the long break says how much holiday is left, not how soon school starts, until its last week', () => {
  const said = (now, events = []) => { const h = focus(now, events).hero; return [h.label, h.big + h.unit, h.name, h.when, h.progressLabel]; };
  assert.deepEqual(said('2027-01-02 10:00'), ['寒假還有', '51天', '好好放空', '放到 2/21（日）', '才剛開始']);
  assert.equal(said('2027-01-02 19:00')[2], '明天睡到自然醒');
  assert.deepEqual(['2026-12-28', '2027-01-15', '2027-01-22', '2027-01-26', '2027-02-03', '2027-02-08', '2027-02-09'].map((d) => said(`${d} 10:00`)[4]), ['開始放假了', '還早得很', '快放一半了', '放一半了', '過一半了', '剩兩個禮拜', '剩不到兩個禮拜']);
  assert.deepEqual(said('2027-02-16 20:00').slice(0, 4), ['寒假最後一週', '6天', '開學', '2/22（一）']);
  assert.deepEqual(said('2027-02-21 10:00').slice(0, 4), ['寒假最後一天', '明天', '開學', '2/22（一）']);
  // The calendar can't be read: nothing is claimed about the day.
  assert.equal(buildContext(tp('2027-01-02 10:00'), cfg, { calendar: { events: [], error: '讀不到' } }).focus.hero.name, '放假中');
});

test('in the break whatever is planned comes first: all of today, tomorrow from 18:00, a midnight sale all day', () => {
  const dentist = { title: '看牙醫', start: '2027-01-08T14:00:00+08:00', end: '2027-01-08T15:00:00+08:00', allDay: false };
  assert.equal(focus('2027-01-07 12:00', [dentist]).hero.kind, 'term');
  const eve = focus('2027-01-07 18:30', [dentist]).hero;
  assert.deepEqual([eve.name, eve.when, eve.label], ['看牙醫', '明天 14:00', '明天行程']);
  const sale = focus('2027-01-04 09:00', []).hero;
  assert.deepEqual([sale.label, sale.when, sale.big, sale.verb], ['今晚 12 點', '1/5（二）凌晨', '00:00', '後開賣']);
  assert.equal(focus('2027-01-03 20:00', []).items.find((i) => /春節車票/.test(i.title)).when, '2 天後');
  // Something without a time that is due today, but not a whole week away from home.
  assert.equal(focus('2027-01-08 09:00', [{ title: '回診拿藥', start: '2027-01-08', end: '2027-01-09', allDay: true }]).hero.name, '回診拿藥');
  assert.equal(focus('2027-01-08 09:00', [{ title: '回家', start: '2027-01-05', end: '2027-01-15', allDay: true }]).hero.kind, 'term');
});

test('winter break: days left, except when something on the calendar is close', () => {
  const lunch = { title: '跟同學吃飯', start: '2026-12-28T14:00:00+08:00', end: '2026-12-28T16:00:00+08:00', allDay: false };
  const h = focus('2026-12-28 10:00', [lunch]).hero;
  assert.deepEqual([h.label, h.name, h.big], ['今天行程', '跟同學吃飯', '14:00']);
  assert.deepEqual([h, focus('2026-12-28 16:30', [lunch]).hero].map((x) => x.kind), ['event', 'term']);
  const after = focus('2027-03-04 08:00', []);
  assert.equal(after.hero.title, '新學期課表還沒設定');
});

test('everything on the calendar today and tomorrow shows up; a copy of the timetable does not', () => {
  const now = tp('2026-10-23 08:00');
  const blocks = ctxAt('2026-10-23 08:00').status.blocks;
  const list = eventsOn([
    { title: '微積分', start: '2026-10-23T09:10:00+08:00', end: '2026-10-23T12:00:00+08:00', allDay: false },
    { title: '看牙醫', start: '2026-10-23T17:30:00+08:00', end: '2026-10-23T18:00:00+08:00', allDay: false, location: '左營區某路 1 號\n台灣' },
    { title: '生日', start: '2026-10-23', end: '2026-10-24', allDay: true, calendar: 'Birthdays' },
    { title: '校慶週', start: '2026-10-22', end: '2026-10-25', allDay: true },
    { title: '早上晨跑', start: '2026-10-23T06:00:00+08:00', end: '2026-10-23T07:00:00+08:00', allDay: false },
  ], '2026-10-23', now, blocks);
  assert.deepEqual(list.map((e) => [e.title, e.place]), [['校慶週', null], ['看牙醫', '左營區某路 1 號']]);
});

test('iPhone reminders: overdue and due by tomorrow only; a finished one disappears', () => {
  const rem = [
    { id: 'a', title: '還書', due: '2026-10-22T00:00:00+08:00', hasTime: false },
    { id: 'b', title: '交報告', due: '2026-10-23T23:00:00+08:00', hasTime: true },
    { id: 'c', title: '下週的事', due: '2026-10-30T00:00:00+08:00', hasTime: false },
    { id: 'd', title: '沒有日期', due: null },
  ];
  assert.deepEqual(dueReminders(rem, tp('2026-10-23 10:00')).map((r) => [r.id, r.overdue]), [['a', true], ['b', false]]);
  const f = focus('2026-10-24 09:00', [], { reminders: [{ id: 'x', title: '繳宿舍費', due: '2026-10-24T00:00:00+08:00' }] });
  assert.equal(f.hero.name, '繳宿舍費'); // a free Saturday: the reminder is what matters
  const done = focus('2026-10-24 09:00', [], { reminders: [{ id: 'x', title: '繳宿舍費', due: '2026-10-24T00:00:00+08:00' }], state: { done: { 'rem:x': '2026-10-24T00:59:00Z' } } });
  assert.ok(!shown(done).includes('繳宿舍費'));
});

test('overdue reminders never show by themselves: only in their own list, newest first', () => {
  const rem = [{ id: 'x', title: '交作業', due: '2026-10-23T23:59:00+08:00', hasTime: true }, { id: 'y', title: '還書', due: '2026-10-20T00:00:00+08:00', hasTime: false }];
  const f = focus('2026-10-24 09:00', [], { reminders: rem });
  assert.ok(!shown(f).includes('交作業') && !shown(f).includes('還書'));
  assert.deepEqual(f.overdue.map((i) => [i.title, i.note, i.canDone]), [['交作業', '10/23 到期', true], ['還書', '10/20 到期', true]]);
  assert.ok(shown(focus('2026-10-23 20:00', [], { reminders: rem })).includes('交作業')); // not due yet
  assert.deepEqual(focus('2026-10-24 09:00', [], { reminders: rem, state: { done: { 'rem:x': '2026-10-24T00:59:00Z' } } }).overdue.map((i) => i.title), ['還書']);
});

test('a reminder with a time takes the big spot in its last hour; due today without a time reads 今天到期', () => {
  const rem = [{ id: 'x', title: '交作業', due: '2026-10-24T21:00:00+08:00', hasTime: true }];
  const f = focus('2026-10-24 20:15', [], { reminders: rem });
  assert.deepEqual([f.hero.name, f.hero.big, f.hero.verb], ['交作業', '21:00', '後到']);
  const g = focus('2026-10-24 09:00', [], { reminders: [{ id: 'y', title: '繳費', due: '2026-10-24T00:00:00+08:00', hasTime: false }] });
  assert.equal(g.hero.progressLabel, '今天到期');
});

test('a class day starts with the first class from midnight on, even when an exam is near', () => {
  const exam = [{ title: '考試：機車駕照（苓雅監理站）', start: '2026-11-11', end: '2026-11-12', allDay: true }];
  for (const t of ['00:30', '05:30', '06:00', '06:30', '08:30']) assert.equal(focus(`2026-11-09 ${t}`, exam).hero.kind, 'class', t);
  const later = focus('2026-11-09 16:30', exam);
  assert.deepEqual([later.hero.kind, later.hero.title], ['exam', '機車駕照（苓雅監理站）']); // without the 「考試：」 prefix
});

test('new term without a timetable: says so with today\'s date instead of a made-up deadline', () => {
  const f = focus('2027-03-04 10:00', []);
  assert.deepEqual([f.hero.label, f.hero.name, f.hero.big, f.hero.tab], ['新學期', '課表還沒設定', '3/4', 'class']);
  assert.equal(focus('2027-02-23 10:00', []).hero.title, '選課 加退選二'); // opens tomorrow at 09:00: that comes first
  assert.equal(f.hero.target, null);
});

test('English Table: the booking opening is in the list from the evening before, and the hero in the last hour', () => {
  const feed = { json: activitiesFeed(tp('2026-10-31 20:00'), loadConfigs()) };
  const open = focus('2026-10-31 20:00', [FINALS[0], { title: '小考：物理', start: '2026-11-01T19:00:00+08:00', end: '2026-11-01T20:00:00+08:00', allDay: false }], { activities: feed }).items.find((i) => i.kind === 'opening');
  assert.equal(open.title, 'English Table 開放預約');
  assert.equal(open.when, '明天 12:00');
  assert.equal(open.url, 'https://emieears-siwan.nsysu.edu.tw/events');
  const near = focus('2026-11-01 11:20', [], { activities: { json: activitiesFeed(tp('2026-11-01 11:20'), loadConfigs()) } });
  assert.deepEqual([near.hero.kind, near.hero.name, near.hero.big, near.hero.verb], ['opening', 'English Table', '12:00', '後開放']);
});

test('term progress and key dates come from semester.json', () => {
  const sem = { ...cfg.semester, keyDates: [{ start: '2027-01-29', end: '2027-02-01', name: '初選', tentative: true }, { start: 'bad', name: 'x' }] };
  assert.deepEqual(termProgress('2026-10-22', sem), { week: 7, total: 16, exams: [8, 16], text: '下週期中考' });
  assert.equal(termProgress('2026-12-23', sem).text, '期末考週');
  assert.equal(termProgress('2026-12-28', sem), null);
  assert.equal(termProgress('2026-09-01', sem), null);
  assert.deepEqual(keyDates('2027-01-30', sem).map((d) => d.name), ['初選', '除夕', '開學']);
  assert.equal(dayInfo('2027-02-22', sem).classDay, false);
});

test('class reminders: 10 minutes before every class for a week, none on holidays or after term', () => {
  const plan = reminderPlan(ctxAt('2026-10-23 08:00', [], NO_WALKS));
  assert.equal(plan[0].title, '10 分鐘後上課：微積分');
  assert.equal(plan[0].body, '09:10　工EC 2011');
  assert.equal(plan[0].at.toISOString(), tp('2026-10-23 09:00').toISOString());
  assert.ok(!plan.some((n) => T.dateKey(n.at) === '2026-10-24' || T.dateKey(n.at) === '2026-10-25'));
  assert.equal(new Set(plan.map((n) => n.id)).size, plan.length);
  assert.equal(reminderPlan(ctxAt('2026-10-23 09:00', [], NO_WALKS)).some((n) => n.id.endsWith('2026-10-23-0910')), false); // too late
  assert.equal(reminderPlan(ctxAt('2027-02-22 07:00', [], NO_WALKS)).length, 0);
  assert.equal(reminderPlan(ctxAt('2026-10-23 08:00', [], NO_WALKS), { classLeadMinutes: 0 }).length, 0);
});

test('該出門了 takes the place of the 10-minute reminder for the first class of the day only', () => {
  const plan = reminderPlan(ctxAt('2026-10-23 08:00', []));
  const friday = plan.filter((n) => T.dateKey(n.at) === '2026-10-23').map((n) => [T.hm(n.at), n.title, n.body]);
  assert.deepEqual(friday, [['08:58', '該出門了：09:10 微積分', '走到電資大樓 9 分鐘　工EC 2011'], ['13:00', '10 分鐘後上課：普通物理', '13:10　工EC 3013']]);
  // The dorm next to the building: six minutes would be later than the usual ten.
  const near = reminderPlan(ctxAt('2026-10-23 08:00', [], { state: { settings: { dorm: 'cuiheng', walk: { EC: 3 }, off: {} } } }))[0];
  assert.deepEqual([T.hm(near.at), near.body], ['09:00', '走到電資大樓 3 分鐘　工EC 2011']);
});

test('course selection: ten minutes before it opens and an hour before it closes, with the link', () => {
  const plan = reminderPlan(ctxAt('2027-01-20 10:00', [])).filter((n) => /selcrs/.test(n.url)).map((n) => [T.mdw(T.dateKey(n.at)), T.hm(n.at), n.title, n.url]);
  assert.deepEqual(plan.slice(0, 2), [['1/29（五）', '08:50', '10 分鐘後開始選課：初選一', 'https://selcrs.nsysu.edu.tw/'], ['2/1（一）', '16:00', '初選一 1 小時後截止', 'https://selcrs.nsysu.edu.tw/']]);
  assert.equal(plan.length, 8);
  assert.deepEqual(plan[7].slice(0, 3), ['2/26（五）', '21:00', '加退選二 1 小時後截止']);
  assert.equal(reminderPlan(ctxAt('2027-01-20 10:00', [], { state: { settings: { off: { select: true } } } })).length, 0);
});

test('exam reminders: 21:00 the evening before, and "考試" instead of "上課" in that slot', () => {
  const plan = reminderPlan(ctxAt('2026-12-23 19:50', FINALS, NO_WALKS));
  assert.deepEqual(plan.map((n) => [T.hm(n.at), n.title, n.body]), [
    ['21:00', '明天考：計算機程式 期末考', '09:10　工EC 3014（平常教室）'],
    ['09:00', '10 分鐘後考試：計算機程式 期末考', '09:10　工EC 3014（平常教室）'],
  ]);
  const two = reminderPlan(ctxAt('2026-12-23 19:50', [...FINALS, { title: '小考：英文', start: '2026-12-24T14:00:00+08:00', end: '2026-12-24T15:00:00+08:00', allDay: false }]));
  assert.equal(two[0].title, '明天考 2 科');
  const maybe = reminderPlan(ctxAt('2026-10-23 08:00')).find((n) => n.id.endsWith('eve-2026-10-25'));
  assert.match(maybe.title, /^明天可能考：/);
  assert.equal(planSignature(plan), planSignature(reminderPlan(ctxAt('2026-12-23 19:55', FINALS, NO_WALKS))));
});

test('fixtures stay raw: the real calendar sample still classifies as before', () => {
  const kinds = countdownItems(readJson('fixtures/calendar-events.json').events, tp('2026-10-22 07:30')).map((e) => e.kind);
  assert.deepEqual([...new Set(kinds)].sort(), ['deadline', 'exam']);
});

test('course selection: opening hour, still running, last day with its closing hour, then the results', () => {
  const at = (when) => focus(when, []);
  const row = (f) => [f.hero, ...f.items].find((i) => /初選一/.test(i.title));
  const before = row(at('2027-01-20 10:00'));
  assert.deepEqual([before.title, before.time, before.when, before.note, before.tentative], ['選課 初選一', '09:00', '9 天後', '到 2/1', false]);
  const morning = at('2027-01-29 07:00');
  assert.deepEqual([morning.hero.title, morning.hero.big, morning.hero.verb], ['選課 初選一', '09:00', '後開始']);
  const running = row(at('2027-01-30 10:00'));
  assert.deepEqual([running.title, running.time, running.kind], ['選課 初選一', null, 'date']);
  const last = at('2027-02-01 15:00');
  assert.deepEqual([last.hero.title, last.hero.big, last.hero.verb, last.hero.kind], ['選課 初選一截止', '17:00', '後到', 'deadline']);
  assert.ok(!shown(at('2027-02-01 17:30')).some((t) => /初選一/.test(t)));
  assert.ok(shown(at('2027-02-02 09:00')).includes('初選一結果公布'));
  assert.ok(shown(at('2027-02-02 14:30')).includes('初選一結果公布')); // just out: stays for an hour
  assert.ok(!shown(at('2027-02-02 15:05')).some((t) => /初選一/.test(t)));
});

// --- found by the second review (2026-12-24)

const one = (title, start, end, extra = {}) => ({ title, start, end, allDay: !/T/.test(start), ...extra });
const at8 = (d, h) => `${d}T${h}:00+08:00`;

test('a room typed in the title is the place; the usual room is only a guess for exams without one', () => {
  const f = focus('2026-10-22 20:00', [one('微積分 期中考 SC1005', at8('2026-10-23', '09:10'), at8('2026-10-23', '12:00'))]);
  assert.deepEqual([f.hero.title, f.hero.place, f.hero.placeNote], ['微積分 期中考', 'SC1005', null]);
  assert.equal(focus('2026-10-24 20:00', [one('繳交 C++', at8('2026-10-25', '09:00'), at8('2026-10-25', '10:00'))]).hero.title, '繳交 C++');
});

test('an exam period on the calendar does not hide the real exam', () => {
  const list = [one('期末考試', '2026-12-21', '2026-12-25'), one('微積分 期末考', at8('2026-12-22', '18:30'), at8('2026-12-22', '20:00'), { location: '理SC 1005' })];
  const f = focus('2026-12-22 18:15', list);
  assert.deepEqual([f.hero.title, f.hero.place], ['微積分 期末考', '理SC 1005']);
});

test('exams in other words count, dinners and exam talk do not', () => {
  const plan = (title, h = '09:10') => { const ctx = ctxAt('2026-12-23 20:00', [one(title, at8('2026-12-24', h), at8('2026-12-24', '21:00'), { location: '理SC 1005' })]); return { hero: ctx.focus.hero, push: reminderPlan(ctx).map((n) => n.title) }; };
  for (const t of ['考 C++', '計算機程式 段考', 'C++ 測驗', '上機考', '補考']) {
    const r = plan(t);
    assert.equal(r.hero.kind, 'exam', t);
    assert.equal(r.hero.place, '理SC 1005', t);
    assert.ok(r.push.some((x) => x.startsWith('明天考')), t);
  }
  for (const t of ['期末聚餐', '期末考完聚餐', '期末考範圍', '期中考檢討', '停止期中考', 'NBA Finals', '考古題整理', '備考', '考前複習', 'Final project 討論']) {
    const r = plan(t, '18:30');
    assert.notEqual(r.hero.kind, 'exam', t);
    assert.ok(!r.push.some((x) => /考/.test(x.split('：')[0])), `${t}: ${r.push}`);
  }
});

test('one exam in two calendars is one exam; a quiz in the middle of class keeps the class reminder', () => {
  const twice = [one('微積分 期末考', at8('2026-12-24', '13:10'), at8('2026-12-24', '15:00')), one('微積分 期末考', at8('2026-12-24', '13:10'), at8('2026-12-24', '15:00'), { calendar: '學校' })];
  assert.deepEqual(reminderPlan(ctxAt('2026-12-23 20:00', twice)).filter((n) => n.at.getTime() === tp('2026-12-23 21:00').getTime()).map((n) => n.title), ['明天考：微積分 期末考']);
  const quiz = reminderPlan(ctxAt('2026-10-23 07:00', [one('微積分 小考', at8('2026-10-23', '11:10'), at8('2026-10-23', '12:00'))])).map((n) => `${T.hm(n.at)} ${n.title}`);
  assert.ok(quiz.includes('08:58 該出門了：09:10 微積分') && quiz.includes('11:00 10 分鐘後考試：微積分 小考'), quiz.join());
});

test('days off: timetable copies stay out; trips that began earlier show their end, not an old start', () => {
  const copy = [one('微積分（一）', at8('2026-12-25', '09:10'), at8('2026-12-25', '12:00'))];
  assert.ok(!shown(focus('2026-12-25 08:30', copy)).some((t) => /微積分/.test(t)));
  const camp = focus('2026-11-21 10:00', [one('電機營', at8('2026-11-20', '18:00'), at8('2026-11-22', '12:00'))]);
  const row = [camp.hero, ...camp.items].find((i) => /電機營/.test(i.title));
  assert.deepEqual([row.title, row.when], ['電機營', '到 11/22']);
  assert.ok(!/18:00/.test(`${row.when}${row.big || ''}`));
});

test('periods say until when; tickets stay for an hour after they go on sale; same title twice a day', () => {
  const run = focus('2027-01-30 10:00', []).items.find((i) => /初選一/.test(i.title));
  assert.deepEqual([run.title, run.when, run.until, run.note], ['選課 初選一', '到 2/1', '到 2/1', '2/1 17:00 截止']);
  const eve = focus('2027-01-01 00:30', [one('跨年', at8('2026-12-31', '22:00'), at8('2027-01-01', '02:00'))]).hero;
  assert.deepEqual([eve.title, eve.label, eve.when], ['跨年', '進行中', '到 02:00']);
  assert.equal(focus('2027-02-01 09:00', []).hero.title, '選課 初選一截止');
  const sale = focus('2027-01-05 00:20', []).hero; // the link must not vanish the moment sales open
  assert.deepEqual([sale.title, sale.big, sale.label, sale.when, /thsrc/.test(sale.url), sale.target], ['高鐵春節車票開賣', '現在', '開始了', '今天 00:00 開始', true, null]);
  assert.equal(focus('2027-01-29 09:20', []).hero.big, '現在'); // course selection has just opened
  assert.equal(focus('2027-01-29 10:20', []).hero.kind, 'term');
  assert.equal(focus('2027-02-22 08:30', []).hero.title, '繳學雜費截止'); // its last day beats the timetable hint
  assert.equal(focus('2026-11-10 20:00', [one('報名截止：程式競賽', '2026-11-10', '2026-11-11')]).hero.kind, 'deadline'); // and tomorrow's first class
  assert.ok(!shown(focus('2027-01-05 01:05', [])).some((t) => /高鐵春節/.test(t)));
  const tutor = focus('2027-01-06 08:00', [one('家教', at8('2027-01-06', '10:00'), at8('2027-01-06', '11:00')), one('家教', at8('2027-01-06', '19:00'), at8('2027-01-06', '20:00'))]);
  assert.deepEqual([tutor.hero, ...tutor.items].filter((i) => i.title === '家教').map((i) => i.time || i.big).sort(), ['10:00', '19:00']);
});

test('「考：」 in front of a title is not said twice', () => {
  for (const [title, name] of [['考：機車路考', '機車路考'], ['考 C++', 'C++'], ['考試：機車駕照', '機車駕照'], ['考駕照', '考駕照']]) {
    const ctx = ctxAt('2027-01-03 20:00', [one(title, at8('2027-01-04', '10:00'), at8('2027-01-04', '11:00'))]);
    assert.ok(reminderPlan(ctx).some((n) => n.title === `明天考：${name}`), `${title}: ${reminderPlan(ctx).map((n) => n.title)}`);
  }
});
