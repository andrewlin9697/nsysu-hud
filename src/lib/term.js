'use strict';
// The school year has two sets of files: courses / semester for the running term and courses-next /
// semester-next for the following one. The next one takes over at midnight of its first day, and is
// attached to the running one before that, so that Sunday evening already knows Monday's first class.

/**
 * cfg: { courses, semester, nextCourses?, nextSemester? }, key: today
 * → { courses, semester }, each with `.next` while the following term is still ahead
 */
function terms(cfg, key) {
  const n = cfg.nextSemester;
  if (!n || !/^\d{4}-\d{2}-\d{2}$/.test(String(n.classesStart || '')) || n.semester === (cfg.semester || {}).semester) return { courses: cfg.courses, semester: cfg.semester };
  const list = (cfg.nextCourses && Array.isArray(cfg.nextCourses.courses) && cfg.nextCourses.semester === n.semester && cfg.nextCourses.courses) || [];
  const base = cfg.courses || {};
  const courses = { periods: base.periods || {}, ...(cfg.nextCourses || {}), courses: list };
  const semester = { ...n, noTimetable: !list.length };
  if (key >= n.classesStart) return { courses, semester };
  return { courses: { ...base, next: courses }, semester: { ...(cfg.semester || {}), next: semester } };
}

module.exports = { terms };
