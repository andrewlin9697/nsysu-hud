'use strict';
// Everything on the calendar today and tomorrow, plus iPhone reminders that are due. Pure.

const T = require('../lib/time');
const C = require('./countdown');

// "工EC 3014" style noise that calendars sometimes add; keep locations short enough for one line.
function shortPlace(text) {
  const s = String(text || '').split(/[\n,，]/)[0].trim();
  return s.length > 16 ? `${s.slice(0, 15)}…` : s || null;
}

// A calendar entry that just repeats a class from courses.json (many people import their timetable).
function isClassCopy(ev, blocks) {
  if (ev.allDay || ev.kind || C.classifyTitle(ev.title).kind || /停課|調課|補課|報告|作業|討論|demo/i.test(ev.title)) return false;
  return (blocks || []).some((b) => {
    const c = b.course;
    const names = [c.name, c.short, c.nameEn, c.id].filter(Boolean);
    return Math.abs(ev.start - b.startAt) <= 15 * 60000 && names.some((n) => ev.title.includes(n));
  });
}

// events: raw calendar events; blocks: class blocks (with startAt) of that day.
function eventsOn(events, dateKey, now, blocks, kinds) {
  return (Array.isArray(events) ? events : [])
    .filter((e) => e && !C.isSkippedCalendar(e.calendar))
    .map((e) => C.normalizeEvent(e, kinds))
    .filter((e) => e && e.end > now && e.startKey <= dateKey && e.lastKey >= dateKey && !isClassCopy(e, blocks))
    .map((e) => ({ ...e, place: shortPlace(e.location), ongoing: e.start <= now }))
    .sort((a, b) => Number(b.allDay) - Number(a.allDay) || a.start - b.start || a.display.localeCompare(b.display));
}

// reminders: [{ id, title, due, hasTime, list }] → due today or earlier first, then tomorrow.
function dueReminders(reminders, now) {
  const today = T.dateKey(now);
  const tomorrow = T.addDays(today, 1);
  return (Array.isArray(reminders) ? reminders : [])
    .map((r) => {
      const due = r && T.parseTime(r.due);
      if (!r || !r.title || !due) return null;
      const key = T.dateKey(due);
      if (key > tomorrow) return null;
      return { id: String(r.id || r.title), title: String(r.title).trim(), due, hasTime: !!r.hasTime, dateKey: key, overdue: key < today || (!!r.hasTime && due < now), list: r.list || null };
    })
    .filter(Boolean)
    .sort((a, b) => a.due - b.due || a.title.localeCompare(b.title));
}

module.exports = { eventsOn, dueReminders, shortPlace, isClassCopy };
