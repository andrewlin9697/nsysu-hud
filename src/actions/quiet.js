'use strict';
// GitHub runs the schedule whenever it has time: the round meant for the evening was seen at 03:50 and
// 05:09. Whatever is found then waits until morning: ntfy keeps it and delivers it at a human hour.
// Reminders with a time of their own are left alone. Pure.

const T = require('../lib/time');
const { dayInfo } = require('../widget/semester');

const FROM = 23 * 60; // 23:00
const MORNING = 7 * 60 + 30; // 07:30 on a day with classes
const DAY_OFF = 9 * 60 + 30; // 09:30 on weekends, holidays and in the breaks

const morningOf = (key, semester) => T.at(key, dayInfo(key, semester || {}).classDay ? MORNING : DAY_OFF);

/** The moment a push may ring, or null when it can go out right now. */
function wakeAt(now, semester) {
  const p = T.parts(now);
  const today = morningOf(p.dateKey, semester);
  if (p.minutes >= FROM) return morningOf(T.addDays(p.dateKey, 1), semester);
  // A day off is only quiet as long as a school day would be, plus the time slept in.
  return now < today ? today : null;
}

/** pushes: [{ kind, payload } | { cancel }] → the same list, the ones that would ring at night with a delay. */
function holdOvernight(pushes, now, semester, log = () => {}) {
  const at = wakeAt(now, semester);
  if (!at || at - now < 60000) return pushes;
  return pushes.map((p) => {
    if (!p.payload || p.payload.delay) return p;
    log(`  現在 ${T.hm(now)}，先不吵：「${p.payload.title}」${T.md(T.dateKey(at))} ${T.hm(at)} 再送到手機。`);
    return { ...p, payload: { ...p.payload, delay: String(Math.floor(at.getTime() / 1000)) } };
  });
}

module.exports = { FROM, MORNING, DAY_OFF, wakeAt, holdOvernight };
