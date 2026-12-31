'use strict';
// When the phone keeps quiet: in class and during an exam. What isn't about that class itself (the
// stock market's close, a nice sunset) waits until it is over. Pure.

const T = require('../lib/time');
const S = require('./schedule');
const { takesOver } = require('./leave');

/** Classes and exams of today and tomorrow: [{ from, to }] */
function busySpans(ctx, days = 2) {
  const exams = [...(ctx.sat || []), ...(ctx.examList || [])].filter(({ e }) => !e.allDay && !e.uncertain);
  const out = exams.map(({ e }) => ({ from: e.start, to: e.end }));
  for (let i = 0; i < days; i++) {
    const key = T.addDays(ctx.today, i);
    for (const b of S.blocksForDate(key, ctx.courses, ctx.cfg.semester || {})) {
      const span = { course: b.course, startAt: T.at(key, b.startMin), endAt: T.at(key, b.endMin) };
      if (!exams.some((x) => takesOver(x, span))) out.push({ from: span.startAt, to: span.endAt });
    }
  }
  return out;
}

/** `at`, or a minute after the class or exam it would fall into. */
function afterBusy(at, spans) {
  let t = at;
  for (let i = 0; i <= spans.length; i++) {
    const s = spans.find((x) => t >= x.from && t < x.to);
    if (!s) break;
    t = T.addMinutes(s.to, 1);
  }
  return t;
}

module.exports = { busySpans, afterBusy };
