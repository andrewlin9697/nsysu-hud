'use strict';
// 快速新增: 「微積分小考 下週三早上十點」 → a calendar event. Used by the form in the app and by Siri
// (through a shortcut that hands over the dictated text). Pure.

const T = require('../lib/time');
const S = require('./schedule');
const { matchCourses, baseName } = require('./focus');

const NUM = { 零: 0, 〇: 0, 一: 1, 二: 2, 兩: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
const WEEKDAY = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 日: 7, 天: 7 };

// "十二" → 12, "二十五" → 25, "三十" → 30
function chineseNumber(s) {
  if (/^\d+$/.test(s)) return Number(s);
  const m = /^([一二兩三四五六七八九])?十([一二三四五六七八九])?$/.exec(s);
  if (m) return (m[1] ? NUM[m[1]] : 1) * 10 + (m[2] ? NUM[m[2]] : 0);
  return s.length === 1 && s in NUM ? NUM[s] : null;
}

function normalize(text) {
  return String(text || '')
    .replace(/[０-９Ａ-Ｚａ-ｚ：／]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
    .replace(/[，。、；！？]/g, ' ')
    .replace(/禮拜|星期|周(?=[一二三四五六日天])/g, '週')
    .replace(/[Cc]\s*(?:加加|plus\s*plus)|西加加/g, 'C++')
    // Chinese numbers only where a date or a time follows, so names keep theirs.
    .replace(/[零〇一二兩三四五六七八九十]{1,3}(?=\s*(?:月|號|日(?!曆|常)|點|分(?!析|子|鐘)|天後|週後|節))/g, (s) => { const n = chineseNumber(s); return n == null ? s : String(n); })
    .replace(/(\d+\s*月\s*)([一二三四五六七八九十]{1,3})(?![一二三四五六七八九十])/g, (all, m, s) => { const n = chineseNumber(s); return n == null ? all : `${m}${n}日`; })
    .replace(/(\d+\s*點\s*)([一二三四五六七八九十]{2,3})(?!\s*分)/g, (all, m, s) => { const n = chineseNumber(s); return n == null ? all : `${m}${n}分`; });
}

// A number right behind ("作業五", "小考 3") belongs to it, unless it starts a date or a time.
const NTH = '(?:\\s*(?:\\d{1,2}(?![\\d\\s]*[\\/月日號點:.天週節])(?!\\d)|[一二三四五六七八九十]{1,2}(?![月日號點天週節])))?';
const TYPES = [
  ['期中考', /期中考試?|期中(?!報告|專題|書面|口頭)|midterm/i], ['期末考', /期末考試?|期末(?!報告|專題|書面|口頭)|\bfinal\b/i], ['小考', new RegExp(`(?:小考|隨堂考|\\bquiz\\b)${NTH}`, 'i')],
  ['報告', /(?:期[中末])?(?:專題|口頭|書面|上台|分組)?(?:報告|簡報)|期[中末]專題|presentation/i], ['作業', new RegExp(`(?:作業|習題|功課|homework|\\bhw\\b|assignment)${NTH}`, 'i')],
  ['考試', /考試|測驗|段考|補考|\bexam\b|\btest\b|考(?![慮古])/i],
];

// Words a title doesn't need. "要", "有" and the like come from dictation.
const FILLER = /^(?:我|幫我|請|新增|加入|加上|加|提醒我?|記得|要|有|的|在|是|交|繳|寫|到|於|一個|一場|\s)+|(?:要|有|的|在|是|到|於|\s)+$/g;

function findCourse(text, courses) {
  const hit = matchCourses(text, courses);
  if (hit.length) return { course: hit[0], word: [hit[0].id, hit[0].name, baseName(hit[0].name), hit[0].short].filter((k) => k && text.includes(k)).sort((a, b) => b.length - a.length)[0] };
  // The first two characters, as people say them ("數位", "普物", "商務"), when only one course has them.
  const cut = (k) => String(k || '').slice(0, 2);
  const found = [];
  for (const c of courses) {
    const words = [...new Set([cut(c.short), cut(baseName(c.name)), ...(/物理/.test(c.name) ? ['物理'] : []), ...(/程式/.test(c.name) ? ['程式'] : []), ...(/化學/.test(c.name) ? ['化學'] : [])])].filter((w) => w.length === 2 && w !== '普通');
    const word = words.find((w) => text.includes(w));
    if (word) found.push({ course: c, word });
  }
  return found.length === 1 ? found[0] : { course: null, word: null };
}

// → { key, rest } — rest is the text without the words used up
function findDate(text, today) {
  const take = (m, key) => ({ key, rest: text.replace(m[0], ' ') });
  let m = /(20\d\d)\s*[-\/.年]\s*(\d{1,2})\s*[-\/.月]\s*(\d{1,2})\s*[日號]?/.exec(text);
  const build = (y, mo, d) => { const key = `${y}-${T.pad2(mo)}-${T.pad2(d)}`; return mo >= 1 && mo <= 12 && d >= 1 && d <= 31 && T.md(key) === `${mo}/${d}` && T.dateKey(T.at(key)) === key ? key : null; };
  const year = Number(today.slice(0, 4));
  if (m && build(+m[1], +m[2], +m[3])) return take(m, build(+m[1], +m[2], +m[3]));
  m = /(\d{1,2})\s*(?:[\/]|月)\s*(\d{1,2})\s*[日號]?/.exec(text);
  if (m) {
    const key = build(year, +m[1], +m[2]);
    const next = build(year + 1, +m[1], +m[2]);
    if (key && key >= today) return take(m, key);
    if (next) return take(m, next);
  }
  m = /大後天|後天|明天|明早|明晚|今天|今早|今晚|今日|明日/.exec(text);
  if (m) {
    const n = m[0] === '大後天' ? 3 : m[0] === '後天' ? 2 : /明/.test(m[0]) ? 1 : 0;
    return { key: T.addDays(today, n), rest: text.replace(m[0], /早$/.test(m[0]) ? ' 早上' : /晚$/.test(m[0]) ? ' 晚上' : ' ') };
  }
  m = /(下+個?|這個?|本)?\s*週\s*([一二三四五六日天])/.exec(text);
  if (m) {
    const day = WEEKDAY[m[2]] - 1;
    const weeks = m[1] && /^下/.test(m[1]) ? (m[1].match(/下/g) || []).length : 0;
    let key = T.addDays(T.weekStart(today), day + weeks * 7);
    if (!m[1] && key < today) key = T.addDays(key, 7);
    if (key >= today) return take(m, key);
  }
  m = /(\d{1,2})\s*(天|週)後/.exec(text);
  if (m) return take(m, T.addDays(today, +m[1] * (m[2] === '週' ? 7 : 1)));
  m = /(?<![\d\/])(\d{1,2})\s*[號日]/.exec(text);
  if (m) {
    const mo = Number(today.slice(5, 7));
    const now = build(year, mo, +m[1]);
    const next = mo === 12 ? build(year + 1, 1, +m[1]) : build(year, mo + 1, +m[1]);
    const key = now && now >= today ? now : next;
    if (key) return take(m, key);
  }
  return { key: null, rest: text };
}

const PART = '(凌晨|清晨|早上|上午|中午|下午|傍晚|晚上|晚間)?';
const CLOCK = new RegExp(`${PART}\\s*(\\d{1,2})\\s*(?::\\s*(\\d{2})|點\\s*(?:(半)|(\\d{1,2})\\s*分?|(\\d)刻)?)(?:\\s*(?:到|至|[-–~～])\\s*${PART}\\s*(\\d{1,2})\\s*(?::\\s*(\\d{2})|點\\s*(?:(半)|(\\d{1,2})\\s*分?)?))?`);

function toMinutesOf(part, h, min, before) {
  let hour = Number(h);
  if (hour > 24 || min > 59) return null;
  if (/下午|傍晚|晚/.test(part || '') && hour < 12) hour += 12;
  else if (/中午/.test(part || '') && hour < 6) hour += 12;
  else if (/凌晨/.test(part || '') && hour === 12) hour = 0;
  else if (!part && hour >= 1 && hour < 8) hour += 12; // "三點", "7 點": nobody sits an exam at three in the morning
  if (!part && before != null && hour * 60 + min <= before && hour < 12) hour += 12;
  return hour * 60 + min;
}

// → { start, end: minutes | null, rest }
function findTime(text, table) {
  let m = /第?\s*([1-9Cc])\s*(?:[-–~～到至、]\s*([1-9Cc]))?\s*節/.exec(text);
  if (m) {
    const at = (k) => table.find((p) => p.key === String(k).toUpperCase());
    const [a, b] = [at(m[1]), at(m[2] || m[1])];
    if (a && b) return { start: a.startMin, end: b.endMin, rest: text.replace(m[0], ' ') };
  }
  m = CLOCK.exec(text);
  if (m) {
    const mins = (colon, half, plain, quarter) => (colon != null ? +colon : half ? 30 : plain != null ? +plain : quarter ? 15 * +quarter : 0);
    const start = toMinutesOf(m[1], m[2], mins(m[3], m[4], m[5], m[6]), null);
    const end = m[8] != null ? toMinutesOf(m[7], m[8], mins(m[9], m[10], m[11]), start) : null;
    if (start != null) return { start, end: end != null && end > start ? end : null, rest: text.replace(m[0], ' ') };
  }
  return { start: null, end: null, rest: text };
}

const LENGTH = { 期中考: 120, 期末考: 120, 考試: 120, 小考: 50, 報告: 60, 作業: 0 };

/**
 * From the form or the parser: { course: id | null, name, type, key, time, endTime, place } → draft:
 * { ok, title, type, course, key, time, endTime, allDay, place, missing: ['date' | 'title'], say }
 */
function makeAdd(o, coursesCfg) {
  const courses = (coursesCfg && coursesCfg.courses) || [];
  const course = courses.find((c) => c.id === o.course) || null;
  const type = o.type || null;
  const name = String(o.name || '').trim() || (course ? course.short || baseName(course.name) : '');
  const missing = [];
  if (!name && !type) missing.push('title');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(o.key || ''))) missing.push('date');
  const exact = String(o.label || '').replace(/\s+/g, ''); // "作業五", "期中專題報告"
  const label = type === '作業' ? `${/[作習]/.test(exact) ? exact : '作業'}繳交` : /[\u4e00-\u9fff]/.test(exact) && exact !== '隨堂考' ? exact : type || '';
  const title = [name, label && !name.includes(type) && !(type === '考試' && /^考/.test(name)) ? label : ''].filter(Boolean).join(' ') || label;
  let { time = null, endTime = null } = o;
  let place = String(o.place || '').trim() || null;
  const block = course && !missing.includes('date') && T.weekdayOf(o.key) === course.weekday % 7 ? S.courseBlocks(course, S.periodTable(coursesCfg.periods))[0] : null;
  const exam = type !== '作業' && type !== null;
  if (block && exam && (!time || (T.toMinutes(time) >= block.startMin - 15 && T.toMinutes(time) < block.endMin))) {
    if (!time) time = block.start;
    if (!endTime && T.toMinutes(time) < block.endMin) endTime = block.end;
    if (!place) place = course.room || null;
  }
  if (time && !endTime) { const end = Math.min(24 * 60 - 1, T.toMinutes(time) + (LENGTH[type] == null ? 60 : LENGTH[type])); endTime = T.minutesToHm(end); }
  const say = missing.length ? '' : `${T.mdw(o.key)}${time ? `${time} ` : ''}${title}${place ? `，${place}` : ''}`;
  return { ok: !missing.length, title, type, course: course ? course.id : null, key: missing.includes('date') ? null : o.key, time, endTime, allDay: !time, place, missing, say };
}

function parseAdd(text, now, coursesCfg) {
  const table = S.periodTable((coursesCfg && coursesCfg.periods) || {});
  let s = normalize(text);
  const { course, word } = findCourse(s, (coursesCfg && coursesCfg.courses) || []);
  if (word) s = s.replace(word, ' ');
  const kind = TYPES.find(([, re]) => re.test(s));
  const said = kind ? kind[1].exec(s)[0] : '';
  // "考駕照" stays as it is; "微積分考試" loses the word, it comes back as the type.
  if (kind && !(said === '考' && !course)) s = s.replace(kind[1], ' ');
  const room = /(?:在|@)?\s*([工理管西醫社海文通國圖]?\s?[A-Z]{2}\s?\d{4})/.exec(s);
  if (room) s = s.replace(room[0], ' ');
  const d = findDate(s, T.dateKey(now));
  const t = findTime(d.rest, table);
  // "今晚" without a word: a time alone means the next time the clock shows it.
  if (!d.key && t.start != null) d.key = T.addDays(T.dateKey(now), t.start > T.parts(now).minutes ? 0 : 1);
  const left = t.rest.replace(/\s+/g, ' ').trim().replace(FILLER, '').trim();
  // With a course, what is left is a detail ("第三章"); without one it is the title.
  const name = course ? [course.short || baseName(course.name), left.length >= 2 && left.length <= 12 ? left : ''].filter(Boolean).join(' ') : left;
  return makeAdd({
    course: course && course.id, name, type: kind ? kind[0] : null, label: said, key: d.key, time: t.start == null ? null : T.minutesToHm(t.start), endTime: t.end == null ? null : T.minutesToHm(t.end),
    place: room ? room[1].replace(/\s/g, '').replace(/(\d{4})$/, ' $1') : null,
  }, coursesCfg);
}

// What goes into the calendar.
function toEvent(draft) {
  const start = draft.allDay ? T.at(draft.key) : T.at(draft.key, draft.time);
  const end = draft.allDay ? T.at(T.addDays(draft.key, 1)) : T.at(draft.key, draft.endTime || draft.time);
  return { title: draft.title, start, end: end < start ? start : end, allDay: draft.allDay, location: draft.place || null };
}

module.exports = { parseAdd, makeAdd, toEvent, chineseNumber };
