'use strict';
// Course codes → a timetable for config/courses-next.json, from the NSYSU-OpenDev course data. Pure.

const { parseRooms, buildingOf, courseBlocks, periodTable } = require('../widget/schedule');
const T = require('../lib/time');

const DAYS = '一二三四五六日';
// How people call them; anything else keeps its own name, cut to what a small tile can show.
const SHORT = [[/^微積分/, '微積分'], [/^普通物理實驗/, '普物實驗'], [/^普通物理/, '普物'], [/^普通化學/, '普化'], [/^計算機概論/, '計概'], [/^線性代數/, '線代'], [/^工程數學/, '工數'], [/^電子學實驗/, '電子實驗'], [/^機率與統計|^機率/, '機率'], [/^離散數學/, '離散'], [/^物件導向/, '物件導向'], [/^資料結構/, '資料結構'], [/^體育/, '體育'], [/^服務學習/, '服務學習'], [/^中文思辨/, '中文思辨']];

const clean = (name) => String(name || '').split('\n')[0].trim();

function shortName(name) {
  const base = clean(name).replace(/[（(][^（()）]*[）)]\s*$/, '').trim();
  const hit = SHORT.find(([re]) => re.test(base));
  if (hit) return hit[1];
  const part = base.split(/[：:]/)[0].trim(); // "學術英語：化學實驗寫作與表達"
  return (part.length >= 2 ? part : base).slice(0, 5);
}

// "一2,3,4(工EC 3009)三5(工EC 1001)" → { 1: '工EC 3009', 3: '工EC 1001' }
function roomsByDay(room) {
  const out = {};
  for (const m of String(room || '').matchAll(/([一二三四五六日])\s*[\dA-Z,、\s]*\(([^()]+)\)/g)) out[DAYS.indexOf(m[1]) + 1] = m[2].trim();
  return out;
}

/** → { courses, missing: [codes], untimed: [names], clashes: [text], lines: [text] } */
function buildTimetable(all, codes, periods) {
  const byId = new Map((all || []).map((c) => [String(c.id).toUpperCase(), c]));
  const wanted = [...new Set((Array.isArray(codes) ? codes : String(codes || '').split(/[\s,，、;；]+/)).map((c) => c.trim().toUpperCase()).filter(Boolean))];
  const courses = [];
  const missing = [];
  const untimed = [];
  for (const code of wanted) {
    const c = byId.get(code);
    if (!c) { missing.push(code); continue; }
    const rooms = roomsByDay(c.room);
    const only = parseRooms(c.room);
    const days = (Array.isArray(c.classTime) ? c.classTime : []).map((p, i) => [i + 1, String(p || '').trim()]).filter(([, p]) => p);
    if (!days.length) untimed.push(`${c.id} ${clean(c.name)}`);
    const nameEn = String(c.name || '').split('\n').slice(1).join(' ').trim();
    for (const [weekday, list] of days) {
      const room = rooms[weekday] || (only.length === 1 ? only[0] : '') || '';
      courses.push({ id: c.id, name: clean(c.name), short: shortName(c.name), ...(nameEn ? { nameEn } : {}), teacher: clean(c.teacher), weekday, periods: list, room, building: buildingOf(room) || null });
    }
  }
  courses.sort((a, b) => a.weekday - b.weekday || a.periods.localeCompare(b.periods));
  const table = periodTable(periods);
  const unknown = courses.filter((c) => [...c.periods].some((p) => !table.some((t) => t.key === p))).map((c) => `${c.short} 週${DAYS[c.weekday - 1]} ${c.periods}`);
  const blocks = courses.flatMap((c) => courseBlocks(c, table));
  const clashes = [];
  blocks.forEach((a, i) => blocks.slice(i + 1).forEach((b) => { if (a.weekday === b.weekday && a.course.id !== b.course.id && a.startMin < b.endMin && b.startMin < a.endMin) clashes.push(`週${DAYS[a.weekday - 1]} ${a.course.short} 和 ${b.course.short}`); }));
  const lines = blocks.map((b) => `週${DAYS[b.weekday - 1]} ${b.start}–${b.end}　${b.course.name}　${b.course.room || '（教室未定）'}`);
  return { courses, missing, untimed, unknown, clashes, lines };
}

module.exports = { shortName, roomsByDay, buildTimetable, stamp: (now) => `${T.dateKey(now)} ${T.hm(now)}` };
