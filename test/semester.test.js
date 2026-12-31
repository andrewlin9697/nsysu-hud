'use strict';
// config/semester.json is edited by hand every term: a typo here would put a wrong date in the countdown.
const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../src/lib/time');
const { dayInfo, keyDates, termProgress } = require('../src/widget/semester');
const { readJson } = require('./helpers');

const sem = readJson('config/semester.json');
const isDay = (k) => /^\d{4}-\d{2}-\d{2}$/.test(String(k)) && T.dateKey(T.at(k)) === k;

test('every key date is a real date with a short name, an end after its start and nothing misspelt', () => {
  assert.ok(sem.keyDates.length > 0);
  assert.ok(String(sem._keyDatesSource || '').length > 0, 'say where the dates come from');
  for (const d of sem.keyDates) {
    const where = JSON.stringify(d);
    assert.deepEqual(Object.keys(d).filter((k) => !['start', 'end', 'time', 'endTime', 'result', 'name', 'tentative', 'note', 'url', 'remind'].includes(k)), [], where);
    if ('remind' in d) assert.ok(d.remind === true && (d.time || d.end) && d.url, where); // when it starts, or until when it can be done
    assert.ok(isDay(d.start), where);
    if ('end' in d) assert.ok(isDay(d.end) && d.end >= d.start, where);
    if ('time' in d) assert.match(d.time, /^(?:[01]\d|2[0-3]):[0-5]\d$/, where);
    if ('endTime' in d) assert.ok('end' in d && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(d.endTime), where);
    if ('result' in d) assert.ok(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(d.result) && d.result.slice(0, 10) >= (d.end || d.start), where);
    if ('tentative' in d) assert.equal(d.tentative, true, where);
    if ('url' in d) assert.match(d.url, /^https:\/\//, where);
    assert.ok(typeof d.name === 'string' && d.name.trim() === d.name && d.name.length >= 2 && d.name.length <= 12, where);
    assert.ok(!('note' in d) || (d.note.length > 0 && d.note.length <= 20), where);
  }
  assert.equal(new Set(sem.keyDates.map((d) => `${d.start} ${d.name}`)).size, sem.keyDates.length);
});

test('the widget reads all of them, in order, together with the break and the next term', () => {
  const list = keyDates(sem.winterBreakStart, { ...sem, winterBreakStart: null });
  const named = sem.festivals.filter((d) => d.countdown).map((d) => d.name);
  for (const d of sem.festivals) assert.ok(isDay(d.date) && d.name.length >= 2 && d.name.length <= 5, JSON.stringify(d));
  assert.deepEqual(list.map((d) => d.name).sort(), [...sem.keyDates.map((d) => d.name), ...named, '開學'].sort());
  assert.deepEqual(list.map((d) => d.startKey), list.map((d) => d.startKey).sort());
  assert.deepEqual(keyDates('2027-02-26', sem).map((d) => [d.name, d.endKey]), [['選課 加退選二', '2027-02-26']]);
  assert.deepEqual(keyDates('2027-03-01', sem).map((d) => [d.name, d.startKey, d.time]), [['加退選二結果公布', '2027-03-02', '14:00']]);
  assert.deepEqual(keyDates('2027-03-03', sem), []);
});

// 教務處 115 學年度行事曆, 115.11.12 edition.
test('term dates match the school calendar', () => {
  const days = [sem.classesStart, sem.midtermWeek.start, sem.midtermWeek.end, sem.finalWeek.start, sem.finalWeek.end, sem.winterBreakStart, sem.semesterEnd, sem.nextSemesterStart];
  assert.ok(days.every(isDay));
  assert.deepEqual(days, [...days].sort());
  assert.ok(sem.noClassDays.every((h) => isDay(h.date) && h.name));
  assert.equal(dayInfo('2026-10-26', sem).offLabel, '臺灣光復節補假');
  assert.equal(dayInfo('2026-10-27', sem).classDay, true);
  assert.equal(termProgress('2026-10-26', sem).text, '期中考週');
});
