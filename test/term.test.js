'use strict';
// The change of term on 2027-02-22, and turning course codes into a timetable.
const test = require('node:test');
const assert = require('node:assert/strict');
const { terms } = require('../src/lib/term');
const { buildContext } = require('../src/widget/context');
const { reminderPlan } = require('../src/widget/reminders');
const { dayInfo, termProgress } = require('../src/widget/semester');
const { blocksForDate, applyCourseState } = require('../src/widget/schedule');
const { buildTimetable, shortName, roomsByDay } = require('../src/actions/set-courses');
const T = require('../src/lib/time');
const { tp, readJson, configs } = require('./helpers');

const cfg = configs();
const nextSemester = readJson('config/semester-next.json');
const monday = { id: 'EE1004B', name: '微積分（二）', short: '微積分', weekday: 1, periods: '234', room: '工EC 2011' };
const at = (when, courses = [monday]) => {
  const t = terms({ courses: cfg.courses, semester: cfg.semester, nextCourses: { semester: '1152', courses }, nextSemester }, T.dateKey(tp(when)));
  return { ...cfg, ...t };
};
const ctx = (when, courses) => buildContext(tp(when), at(when, courses), { calendar: { events: [] }, state: {} });

test('the evening before term starts the widget knows the first class and when to leave', () => {
  const c = ctx('2027-02-21 20:00');
  assert.deepEqual([c.status.next.dateKey, c.status.next.start, c.status.next.course.id], ['2027-02-22', '09:10', 'EE1004B']);
  assert.ok(reminderPlan(c).some((n) => n.title === '該出門了：09:10 微積分' && T.dateKey(n.at) === '2027-02-22'));
  assert.equal(c.todayInfo.winterBreak, true);
});

test('on the first day the new term takes over: week 1, its holidays, its exams', () => {
  const c = ctx('2027-02-22 08:30');
  assert.deepEqual([c.cfg.semester.semester, c.todayInfo.classDay, c.todayInfo.afterTerm], ['1152', true, false]);
  assert.equal(c.status.nextToday.course.id, 'EE1004B');
  assert.equal(c.term.week, 1);
  assert.equal(termProgress('2027-04-13', c.cfg.semester).text, '期中考週');
  assert.deepEqual(['2027-03-01', '2027-04-05', '2027-04-06', '2027-06-09'].map((k) => dayInfo(k, c.cfg.semester).classDay), [false, false, false, false]);
  assert.ok(c.focus.items.some((i) => i.title === '選課 加退選二'));
});

test('without a timetable yet: a hint, no old classes', () => {
  const c = ctx('2027-02-22 08:30', []);
  assert.deepEqual([c.todayInfo.afterTerm, c.status.hasClassToday, c.todayInfo.offLabel], [true, false, '新學期課表還沒設定']);
  assert.equal(reminderPlan(c).filter((n) => /class|leave/.test(n.id)).length, 0);
});

test('summer is called summer', () => {
  const c = ctx('2027-06-15 10:00');
  assert.deepEqual([c.todayInfo.offLabel, c.mode.title, c.breakName], ['暑假', '暑假', '暑假']);
  assert.ok(ctx('2027-06-01 10:00').focus.items.concat(ctx('2027-06-01 10:00').focus.hero).some((i) => i.title === '暑假開始'));
  assert.equal(ctx('2027-01-10 10:00').breakName, '寒假');
});

test('timetable copies of both terms: rooms from the cloud only change the term they belong to', () => {
  const c = at('2027-01-10 10:00');
  const state = { semester: '1152', courses: { EE1004B: { rooms: ['工EC 3014'] }, EE1003B: { rooms: ['錯的'] } } };
  const r = applyCourseState(c.courses, state);
  assert.equal(r.courses.find((x) => x.id === 'EE1003B').room, '工EC 2011');
  assert.equal(blocksForDate('2027-02-22', r, c.semester)[0].course.room, '工EC 3014');
});

test('course codes → timetable: several days, typos, clashes, courses without a time', () => {
  const all = [
    { id: 'EE1004B', name: '微積分（二）\nCALCULUS(II)', teacher: '甲', room: '一2,3,4(工EC 2011)三5(工EC 1001)', classTime: ['234', '', '5', '', '', '', ''] },
    { id: 'GEAE2315', name: '體育：桌球', teacher: '乙', room: '一4(體GM 101)', classTime: ['4', '', '', '', '', '', ''] },
    { id: 'EE4000', name: '專題研究', teacher: '丙', room: '', classTime: ['', '', '', '', '', '', ''] },
  ];
  const r = buildTimetable(all, 'ee1004b，GEAE2315 EE4000、NOPE1 ee1004b', cfg.courses.periods);
  assert.deepEqual(r.courses.map((c) => [c.id, c.short, c.weekday, c.periods, c.room]), [['EE1004B', '微積分', 1, '234', '工EC 2011'], ['GEAE2315', '體育', 1, '4', '體GM 101'], ['EE1004B', '微積分', 3, '5', '工EC 1001']]);
  assert.deepEqual([r.missing, r.untimed.length, r.clashes], [['NOPE1'], 1, ['週一 微積分 和 體育']]);
  assert.deepEqual(['普通物理（二）', '線性代數', '數位系統實驗（二）', '學術英語：化學實驗寫作與表達'].map(shortName), ['普物', '線代', '數位系統實', '學術英語']);
  assert.deepEqual(roomsByDay('五5,6,7(工EC 3013)'), { 5: '工EC 3013' });
});
