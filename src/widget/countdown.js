'use strict';
// Exam / deadline countdowns from the iPhone calendar (CalendarEvent.between).

const T = require('../lib/time');
const { isExam, PAPER_RE } = require('./exam-title');

const DEADLINE_RE = /截止|繳交|報名|\b(?:deadline|due)\b/i;
const UNCERTAIN_RE = /^\s*留意公告\s*[:：]\s*/;
// Holiday / birthday calendars are skipped entirely.
const SKIP_CALENDAR_RE = /節日|假日|節慶|holiday|birthday|生日/i;

function classifyTitle(title) {
  const raw = String(title || '').trim();
  const uncertain = UNCERTAIN_RE.test(raw);
  const display = raw.replace(UNCERTAIN_RE, '').trim();
  let kind = null;
  if (isExam(display)) kind = 'exam';
  // "期末成績確認／作業補交截止" has a last day, whatever it is about.
  else if (DEADLINE_RE.test(display) && !/閱卷|查閱/.test(display)) kind = 'deadline';
  // Marked papers and results; 期末報告, 期末專題: worth counting down to, but nothing to sit an exam for.
  else if (PAPER_RE.test(display) || (/期中|期末|midterm|\bfinal\b/i.test(display) && /報告|專題|project/i.test(display)) || /\S\s(?:分組|口頭|書面|上台)?報告$/.test(display)) kind = 'review';
  return { kind, uncertain, display };
}

function isSkippedCalendar(name) {
  return SKIP_CALENDAR_RE.test(String(name || ''));
}

// Raw event: { title, start, end, allDay, location?, notes?, calendar? } (Date or string times)
// kinds: what the user corrected in the app, { title: 'exam' | 'event' }; it goes before every rule.
function normalizeEvent(ev, kinds) {
  let start = T.parseTime(ev.start);
  if (!start) return null;
  const allDay = !!ev.allDay;
  let end = T.parseTime(ev.end) || start;
  if (allDay && end <= start) end = T.at(T.addDays(T.dateKey(start), 1));
  const startKey = T.dateKey(start);
  // All-day events end at 00:00 of the following day (exclusive). Some sources use 23:59:59 instead.
  let lastKey = T.dateKey(end);
  if (allDay && T.parts(end).minutes === 0 && T.parts(end).ss === 0 && lastKey > startKey) lastKey = T.addDays(lastKey, -1);
  if (allDay) end = T.at(T.addDays(lastKey, 1));
  const c = classifyTitle(ev.title);
  const own = kinds && typeof kinds === 'object' ? kinds[String(ev.title || '').trim()] : null;
  if (own === 'exam' || (own === 'event' && c.kind === 'exam')) c.kind = own === 'exam' ? 'exam' : null;
  // "作業截止 23:00–23:59": the block ends when it is due. Any other end could just be the usual hour.
  if (c.kind === 'deadline' && !allDay && end > start && end - start <= 2 * 3600000 && /:59$/.test(T.hm(end)) && T.dateKey(end) === startKey) start = end;
  return {
    title: String(ev.title || ''),
    display: c.display,
    kind: c.kind === 'exam' && allDay && lastKey > startKey ? null : c.kind,
    uncertain: c.uncertain,
    allDay,
    start,
    end,
    startKey,
    lastKey,
    location: ev.location || null,
    notes: ev.notes || null,
    calendar: ev.calendar || null,
  };
}

function urgency(days, uncertain, kind) {
  if (uncertain) return 'gray';
  if (kind === 'review') return days <= 2 ? 'orange' : 'secondary';
  if (days <= 2) return 'red';
  if (days <= 7) return 'orange';
  return 'secondary';
}

function labelFor(item, now) {
  const today = T.dateKey(now);
  const ongoing = item.start <= now && now < item.end;
  const days = T.diffDays(today, item.startKey);
  const prefix = !item.uncertain ? '' : days > 1 ? '約 ' : '可能';
  if (ongoing) return prefix + (item.allDay ? '今天' : '進行中');
  if (days === 0) return prefix + (item.allDay ? '今天' : `今天 ${T.hm(item.start)}`);
  if (days === 1) return prefix + (item.allDay ? '明天' : `明天 ${T.hm(item.start)}`);
  return `${prefix}D-${days}`;
}

// Nobody sits an all-day exam in the evening: after 18:00 it is over.
const examOver = (e, now) => e.kind === 'exam' && e.allDay && now >= T.at(e.lastKey, '18:00');

// Classified, future (or ongoing) events sorted by start; unrelated events are dropped.
function countdownItems(events, now, opts = {}) {
  const today = T.dateKey(now);
  const horizon = opts.days == null ? 45 : opts.days;
  return (events || [])
    .filter((e) => !isSkippedCalendar(e.calendar))
    .map((e) => normalizeEvent(e, opts.kinds))
    .filter((e) => e && e.kind && e.end > now && !examOver(e, now))
    .map((e) => {
      const days = Math.max(0, T.diffDays(today, e.kind === 'deadline' && e.allDay ? e.lastKey : e.startKey));
      return { ...e, days, label: labelFor(e, now), color: urgency(days, e.uncertain, e.kind) };
    })
    .filter((e) => e.days <= horizon)
    .sort((a, b) => a.start - b.start || a.display.localeCompare(b.display));
}

// Exams (with a confirmed date) starting within 48 hours, or already in progress.
function examAlerts(items, now) {
  const limit = now.getTime() + 48 * 3600 * 1000;
  return items.filter((e) => e.kind === 'exam' && !e.uncertain && e.start.getTime() <= limit && e.end > now);
}

// Exams in the Monday–Sunday week containing `key` (used during exam weeks).
function examsInWeek(items, key) {
  const from = T.weekStart(key);
  const to = T.addDays(from, 6);
  return items.filter((e) => e.kind === 'exam' && e.startKey <= to && e.lastKey >= from);
}

module.exports = {
  examOver,
  DEADLINE_RE,
  classifyTitle,
  isSkippedCalendar,
  normalizeEvent,
  countdownItems,
  examAlerts,
  examsInWeek,
  labelFor,
  urgency,
};
