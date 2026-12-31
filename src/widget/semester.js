'use strict';
// Semester calendar (config/semester.json): holidays, exam weeks, winter break.

const T = require('../lib/time');

function inRange(key, range) {
  return !!range && !!range.start && key >= range.start && key <= (range.end || range.start);
}

function examWeekOf(key, sem) {
  if (inRange(key, sem.midtermWeek)) return { kind: 'midterm', label: '期中考週', ...sem.midtermWeek };
  if (inRange(key, sem.finalWeek)) return { kind: 'final', label: '期末考週', ...sem.finalWeek };
  return null;
}

const breakNameOf = (sem) => (sem && sem.breakName) || '寒假';

function dayInfo(key, sem) {
  if (sem && sem.next && key >= sem.next.classesStart) return dayInfo(key, sem.next);
  const weekday = T.weekdayOf(key);
  const weekend = weekday === 0 || weekday === 6;
  const holiday = ((sem && sem.noClassDays) || []).find((h) => h.date === key) || null;
  const winterBreak = !!(sem && sem.winterBreakStart) && key >= sem.winterBreakStart &&
    (!sem.nextSemesterStart || key < sem.nextSemesterStart);
  const beforeStart = !!(sem && sem.classesStart) && key < sem.classesStart;
  // courses.json only covers this term: once the next one starts, showing (or reminding about) the
  // old timetable would be wrong, so there are no classes until the config is updated.
  const afterTerm = !winterBreak && !beforeStart && !!sem && (!!sem.noTimetable || (!!sem.nextSemesterStart && key >= sem.nextSemesterStart));
  const exam = sem ? examWeekOf(key, sem) : null;
  const classDay = !weekend && !holiday && !winterBreak && !beforeStart && !afterTerm;
  let offLabel = null;
  if (afterTerm && !weekend) offLabel = '新學期課表還沒設定';
  else if (holiday) offLabel = holiday.name;
  else if (winterBreak) offLabel = sem.nextSemesterStart ? `${breakNameOf(sem)}（${T.md(sem.nextSemesterStart)} 開學）` : breakNameOf(sem);
  else if (beforeStart) offLabel = `開學前（${T.md(sem.classesStart)} 開學）`;
  else if (weekend) offLabel = '週末';
  return {
    dateKey: key,
    weekday,
    weekend,
    breakName: breakNameOf(sem),
    holiday: holiday ? holiday.name : null,
    winterBreak,
    beforeStart,
    afterTerm,
    exam,
    classDay,
    offLabel,
  };
}

// Which week of the term it is, for the progress bar: { week, total, exams: [week numbers], next }.
function termProgress(key, sem) {
  if (!sem || !sem.classesStart || !sem.finalWeek || !sem.finalWeek.start) return null;
  const first = T.weekStart(sem.classesStart);
  const weekOf = (k) => Math.floor(T.diffDays(first, T.weekStart(k)) / 7) + 1;
  const total = weekOf(sem.finalWeek.start);
  const week = weekOf(key);
  const lastDay = sem.winterBreakStart ? T.addDays(sem.winterBreakStart, -1) : sem.finalWeek.end || sem.finalWeek.start;
  if (key < sem.classesStart || key > lastDay || total < 1) return null;
  const marks = [];
  if (sem.midtermWeek && sem.midtermWeek.start) marks.push({ week: weekOf(sem.midtermWeek.start), label: '期中考' });
  marks.push({ week: total, label: '期末考' });
  const upcoming = marks.find((m) => m.week > week) || null;
  const text = marks.some((m) => m.week === week) ? `${marks.find((m) => m.week === week).label}週`
    : upcoming ? (upcoming.week - week === 1 ? `下週${upcoming.label}` : `${upcoming.label}還有 ${upcoming.week - week} 週`) : '';
  return { week: Math.min(week, total), total, exams: marks.map((m) => m.week), text };
}

// Dates worth counting down to (config/semester.json keyDates) plus the break and the next term.
// → [{ id, name, startKey, endKey, time, tentative, note, url }] that aren't over yet, soonest first.
function keyDates(key, sem) {
  if (!sem) return [];
  const list = (Array.isArray(sem.keyDates) ? sem.keyDates : [])
    .filter((d) => d && d.name && /^\d{4}-\d{2}-\d{2}$/.test(String(d.start || '')))
    .map((d) => ({
      id: `date:${d.start}:${d.name}`,
      name: d.name,
      startKey: d.start,
      endKey: /^\d{4}-\d{2}-\d{2}$/.test(String(d.end || '')) ? d.end : d.start,
      time: /^\d{1,2}:\d{2}$/.test(String(d.time || '')) ? d.time : null,
      endTime: /^\d{1,2}:\d{2}$/.test(String(d.endTime || '')) ? d.endTime : null,
      tentative: !!d.tentative,
      note: d.note || null,
      url: d.url || null,
      remind: d.remind === true, // a notification before it opens and before it closes
    }));
  // "result": when the outcome is announced; listed once the period itself is over.
  for (const d of Array.isArray(sem.keyDates) ? sem.keyDates : []) {
    const m = d && d.name && /^(\d{4}-\d{2}-\d{2})(?:[ T](\d{1,2}:\d{2}))?$/.exec(String(d.result || ''));
    if (m && key > String(d.end || d.start)) list.push({ id: `date:${d.start}:${d.name}:result`, name: `${String(d.name).replace(/^選課\s*/, '')}結果公布`, startKey: m[1], endKey: m[1], time: m[2] || null, endTime: null, tentative: !!d.tentative, note: null, url: d.url || null });
  }
  for (const d of Array.isArray(sem.festivals) ? sem.festivals : []) {
    if (d && d.countdown && d.name && /^\d{4}-\d{2}-\d{2}$/.test(String(d.date || ''))) list.push({ id: `date:${d.date}:${d.name}`, name: d.name, startKey: d.date, endKey: d.date, time: null, endTime: null, tentative: false, note: null, url: null, festival: true });
  }
  if (sem.winterBreakStart) list.push({ id: 'date:break', name: `${breakNameOf(sem)}開始`, startKey: sem.winterBreakStart, endKey: sem.winterBreakStart, time: null, tentative: false, note: null, url: null });
  if (sem.nextSemesterStart) list.push({ id: 'date:term', name: '開學', startKey: sem.nextSemesterStart, endKey: sem.nextSemesterStart, time: null, tentative: false, note: null, url: null });
  return list.filter((d) => d.endKey >= key).sort((a, b) => a.startKey.localeCompare(b.startKey) || String(a.time || '').localeCompare(String(b.time || '')));
}

// "除夕" on that day, or null.
const festivalOf = (key, sem) => (((sem && sem.festivals) || []).find((d) => d && d.date === key) || {}).name || null;

module.exports = { dayInfo, festivalOf, breakNameOf, examWeekOf, inRange, termProgress, keyDates };
