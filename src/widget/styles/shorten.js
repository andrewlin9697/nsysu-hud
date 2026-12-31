'use strict';
// Small shared helpers for the drawn styles (邏輯波形、星球軌道): names that fit next to a pulse or a
// planet, "5 天" / "明天 12:00", and which colour variant comes up this time. Pure.

const { estimate } = require('../draw');

const CJK_RE = /[\u2E80-\u9FFF\uF900-\uFAFF\uFF00-\uFFEF]/;
const CJK = '[\\u2E80-\\u9FFF\\uF900-\\uFAFF]';
const CJK_GAP = new RegExp(`(${CJK}) (?=${CJK})`, 'g');
const em = (s, weight) => estimate(s, 1, weight);

// Whole titles that have a well-known shorter form.
const SAME = [[/^考試\s*[:：]\s*/, ''], [/新學期課表還沒設定/, '設定新課表'], [/期[中末]考閱卷/, '閱卷'], [/聯準會利率決議/, '利率決議'], [/^美國 (?=[A-Z])/, ''], [/車票開賣/, '開賣']];

/**
 * A shorter way to say the same thing, at most `max` characters wide (1 = one Chinese character).
 * Drops asides, uses the courses' short names, closes gaps, then keeps only the first words. What
 * still doesn't fit is returned as is, for the drawing code to shrink or cut.
 */
function brief(title, max, courses, weight = 'semibold') {
  const fits = (s) => s !== '' && em(s, weight) <= max;
  let s = String(title == null ? '' : title).replace(/\s+/g, ' ').trim();
  if (!s || fits(s)) return s;
  s = s.replace(/\s*[（(][^（）()]*[）)]\s*/g, ' ').trim() || s; // "（英文）"
  if (fits(s)) return s;
  for (const c of courses || []) {
    const name = String(c.name || '').replace(/[（(][^（）()]*[）)]\s*$/, '');
    if (name && c.short) s = s.split(name).join(c.short);
  }
  if (fits(s)) return s;
  for (const [re, to] of SAME) {
    s = s.replace(re, to);
    if (fits(s)) return s;
  }
  s = s.replace(CJK_GAP, '$1'); // "微積分 閱卷" → "微積分閱卷"
  if (fits(s)) return s;
  if (/期[中末]考$/.test(s)) return s.replace(/ ?(期[中末])考$/, '$1'); // "普物期中考" → "普物期中"
  // First words that still make sense alone: "學測報名 11/10 截止" → "學測報名", not "English Table" → "English".
  const words = String(title).replace(/\s*[（(][^（）()]*[）)]\s*/g, ' ').trim().split(' ');
  for (let n = words.length - 1; n > 0; n--) {
    const head = words.slice(0, n).join(' ');
    const latin = /[A-Za-z]$/.test(head) && /^[A-Za-z]/.test(words[n]);
    if (fits(head) && em(head) >= 2.9 && !latin && !/\d$/.test(head)) return head;
  }
  return s;
}

// Short name of a list item; an exam keeps saying which exam it is.
function itemName(i, max, courses) {
  const title = i.id === 'setup:term' ? '設定新課表' : i.title;
  const base = i.kind === 'exam' && !/考|測驗|exam|quiz/i.test(i.short) && /期[中末]考/.test(title) ? title : i.id === 'setup:term' ? title : i.short || title;
  return brief(base, max, courses);
}

// The day of something close: "今天", "明天", and "今晚" for what starts between midnight and 05:00.
const dayOf = (i) => (i.days <= 0 ? '今天' : i.tonight ? '今晚' : '明天');

// "今天 14:00" / "明天" / "今晚 00:00" / "5 天" / "約 5 天" / "可能明天"
function whenShort(i) {
  if (i.until || i.from) return i.until || i.from;
  if (i.days >= 2) return `${i.tentative ? '約 ' : ''}${i.days} 天`;
  return `${i.tentative ? '可能' : ''}${dayOf(i)}${i.time ? ` ${i.time}` : ''}`;
}

// What the hero's `when` adds to its label: "明天第一堂" + "明天 09:10–12:00" → "09:10–12:00"; '' when nothing.
function whenLeft(h) {
  const s = h.day && h.label.startsWith(h.day) && h.when.startsWith(`${h.day} `) ? h.when.slice(h.day.length + 1) : h.when;
  return s === h.big ? '' : s;
}

// Which of `n` looks a style wears this time: env.day counts how often it has come back.
const variantOf = (env, n) => Math.abs(env.day || 0) % n;

module.exports = { brief, itemName, dayOf, whenShort, whenLeft, variantOf, em, CJK_RE };
