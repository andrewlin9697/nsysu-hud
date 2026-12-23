'use strict';
// Which notices are worth showing to an undergraduate, and which deadline they mention. Pure.

const T = require('../lib/time');

function toRegex(list) {
  const parts = (Array.isArray(list) ? list : []).filter((x) => typeof x === 'string' && x.trim());
  if (!parts.length) return null;
  // A typo in one pattern must not take the whole notice job down: treat it as plain text.
  const safe = parts.map((x) => {
    try {
      RegExp(x);
      return `(?:${x})`;
    } catch (e) {
      return x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }
  });
  return new RegExp(safe.join('|'), 'i');
}

function compileRules(filter) {
  const f = filter || {};
  return { hide: toRegex(f.hide), keep: toRegex(f.keep), important: toRegex(f.important) };
}

// --- deadlines ---
// "12/20" alone may just as well be an exam, a lecture or a power cut. So: find every date first,
// then judge each one by the words around it. A wrong deadline ends up in the countdown and is worse
// than none, which is why anything unclear is skipped.

const YEAR = '(?:(?:民國\\s*)?(?<y>1[12]\\d|20[23]\\d)\\s*[年./-]\\s*)?';
// Not in the middle of a number, a clock time, an IP address or "97年9月1日" (a year we don't read).
const DATE = new RegExp(`(?<!\\d|\\d[.:/]|\\d\\s*年\\s*)${YEAR}(?<m>1[0-2]|0?[1-9])\\s*(?<sep>[月./-])\\s*(?<d>3[01]|[12]\\d|0?[1-9])(?![\\d:])\\s*[日號]?`, 'g');
const TIME = '(?:上午|下午|中午|午夜|晚上|晚間|凌晨|早上|傍晚|[AP]M)?\\s*(?:\\d{1,2}\\s*(?::\\s*\\d{2}|[點時](?:\\s*\\d{1,2}\\s*分|[整半])?)|[一二三四五六七八九十]{1,3}[點時][整半]?)|中午|午夜';
// What may follow a date and still belong to it: weekday, a short remark in brackets, time of day.
const TAIL = new RegExp(`(?:\\s*(?:\\((?![^()]*截止)[^()]{0,12}\\)|(?:星期|週)[一二三四五六日天]|${TIME}|含))*`, 'y');
const WEEKDAY = /(?:\(\s*|星期|週)([一二三四五六日天])(?=\s*\)|\s|$)/;
const RANGE = /^\s*(?:起|開始)?\s*(?:至|到|迄|[-~–—〜─])+\s*$/;

// What students do by a deadline …
const APPLY = '(?<!不|未|免|無須|無需|不必|不用|已|尚未)(?:報名|申請|申辦|受理|收件|送件|繳交|繳件|繳費|繳款|投稿|徵稿|徵件|登記|註冊|填寫|填答|填報|選填|施測|調查|訂購|預購|選課|初選|加退選|加選|退選|棄選)';
const DONE = '完成(?!學業|學位|碩士|學士|博士|畢業|修業|課程|實習|計畫|報到|入座|簽到|集合|核銷|結報)';
const ACT = `(?:${APPLY}|${DONE}|回覆|回傳|寄(?!發)|送|上網|上傳|登入|提出|提交|遞交|交(?:至|到|回|件)|繳|移[至置走除]|自行移|搬離|清空|確認|補[件正交繳]|更正|e-?mail)`;
// … and what a period or an announcement can be about instead.
const EVENT = '(?:活動|演講|講座|考試|測驗|競賽|比賽|決賽|面試|口試|上課|課程|營隊|研習|研修|工作坊|展|參訪|施工|停[電水]|入住|進住|住宿|離宿|結果|名單|錄取|審查|評選|抽籤|公布|公佈|報到|實習|執行|有效|查詢|通知|維護|系統|關閉|暫停)';
const ANNOUNCE = '(?:公布|公佈|公告|通知|寄發|發布|核發|發放|放榜|揭曉|撥款|退款|入帳|匯入|轉知|周知|宣導)';
const STAFF = /教師|老師|教授|教職員|職員|同仁|助教|導師|單位|系所|[各每](?:系|院|所|學院|學系)|各校|貴校/;
const STUDENT = /學生|同學|師生|員工?生|申請[人者]|報名者|住宿生|[新舊僑]生|有意/;

// "申請期間：", "即日起受理報名至": the words between what students do and the date. They may not
// change the subject, and a comma usually does ("報名踴躍，展覽延長至 …").
const LABEL = `(?:(?!${EVENT}|成功|資格|對象|額滿|者|(?<!延)後|(?<![起始]),(?!\\s*(?:至|到|直|延|順|展)))[^。;])`;
const TO = '(?:至|到|迄|[~〜]|起\\s*[-–—])\\s*$';
const PERIOD_LABEL = new RegExp(`${APPLY}${LABEL}{0,18}$`);
const UNTIL_LABEL = new RegExp(`(?:${APPLY}|(?<!公告|張貼|刊登)截止)${LABEL}{0,24}${TO}`);
const FROM_NOW = new RegExp(`即日起(?:(?!${EVENT})[^。;]){0,14}${TO}|即日${TO}`);
const THEN_APPLY = new RegExp(`^(?:止|前)?\\s*(?:,\\s*)?(?:請|歡迎|可|開放|接受|線上|網路|上網|\\s){0,3}${APPLY}(?![^。;,]{0,6}者)`);
const CLOSING_LABEL = new RegExp(`(?:(?<!公告|張貼|刊登|活動)(?:截止|截稿|截件)|deadline|(?:${APPLY}|最後)[^。;,:]{0,4}期限|最後${APPLY}|(?:^|[\\s(、,])期限)(?:${APPLY}|日期|時間|日|期限)*\\s*(?:\\([^()]{0,8}\\))?\\s*(?:延長|順延|展延|延後|延期)?(?:[為是於至到在:(]|\\s)*$`, 'i');
// The same label on a line of its own above the date (but not the last column title of a table).
const HEADING = new RegExp(`^[^\\t]*(?:${APPLY}[^。;,:\\t]{0,8}(?:期間|時間|日期|期限|時程|日程)|截止(?:日期|時間|日)?)\\s*:?$`);
const OTHER_TOPIC = new RegExp(EVENT);
// After the date: "截止"; "受理申請" (unless that starts the next label); "前 … 繳交".
const CLOSES = new RegExp(`^\\s*\\(?(?:以?前|止)?\\s*(?:[為是]\\s*)?(?:線上|網路|校內)?${APPLY}{0,2}(?:截止|截稿|截件|止收)`);
const OPEN_FOR = /^\s*止?\s*(?:開放|接受|進行)?(?:受理|報名|申請)(?![^。;,]{0,4}:|[期時日截費表者]|方式|對象)/;
const OPENS = /^\s*(?:起|開始|至|到|迄|[-~–—〜─])/;
// "前", but not "前往" or "前一日", nor "12/20前報名者享優惠" (a perk, not the closing date).
const BEFORE = new RegExp(`^\\s*(?:以|之)?前(?!往|來|後|夕|置|瞻|半|[一二兩三幾\\d])(?:\\(含\\)|含)?\\)?(?!\\s*(?:完成)?${APPLY}(?:完成|成功|通過)?[且者即可享送])(?:(?!${ANNOUNCE})[^。;]){0,24}?${ACT}`, 'i');
const ASKED = /(?:請|須|需|應|務必|最[遲晚]|限|可|得|欲)[^。;]*$|\(\s*$|^[\s於]*$/;
// The office's own plan, and calling something off.
const PLANNED = /(?:將|預計|預定|預估|暫定|擬|訂)於?\s*$|(?:本[組處校系會院館室部]|中心|校方|廠商|學校)(?:統一|已|應|須|會)?於?\s*$|取消[^。;]*$/;
// A date that no longer counts, or was never the closing date.
const NOT_IT = /原(?:訂|定|本)?[於為]?\s*$|(?:早鳥|優惠)[^。;]*$/;

// Half-width punctuation and digits, no invisible characters; "12月1日至15日" gets its second month.
function tidy(text) {
  const s = String(text || '')
    .replace(/[\u200b-\u200d\u2060\ufeff]/g, '')
    .replace(/[\uff01-\uff5e]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
    .replace(/[\u00a0\u3000]/g, ' ')
    .replace(/https?:\/\/[\w./?=&%#~:+@!$,;-]+/gi, ' ')
    .replace(/(\d{1,2})(\s*月\s*\d{1,2}\s*日?\s*(?:\([^()]{0,6}\))?\s*起?\s*(?:至|到|[-~–—〜])\s*)(?=(?:3[01]|[12]\d|0?[1-9])\s*日)/g, '$1$2$1月');
  // 施測期間 is something to do in a questionnaire, but an exam date everywhere else.
  return /問卷|意見調查/.test(s) ? s : s.replace(/施測/g, '測驗');
}

// Taipei date for a match, or null. Without a year: the end of a range follows its start; any other
// date is the one within five months before to seven after the post ("9月11日" in October is past).
function resolveDate(g, ref, start) {
  const key = (y) => `${y}-${T.pad2(Number(g.m))}-${T.pad2(Number(g.d))}`;
  const real = (k) => T.dateKey(T.at(k)) === k;
  if (g.y) {
    const k = key(Number(g.y) < 1000 ? Number(g.y) + 1911 : Number(g.y));
    return real(k) ? k : null;
  }
  const from = start || T.addDays(ref, -150);
  const y0 = Number(from.slice(0, 4));
  return [key(y0), key(y0 + 1)].find((k) => real(k) && k >= from) || null;
}

// Every date in one line: { key, start, end, from, since } — `end` is after its weekday and time,
// `from` is where the range it closes begins (or null), `since` is where the date before it ended.
// key is null when the stated weekday doesn't fit the date.
function datesIn(s, ref) {
  const out = [];
  for (const m of s.matchAll(DATE)) {
    const g = m.groups;
    if (!g.y && !'月/'.includes(g.sep)) continue; // 5.5 or 10-12 without a year is rarely a date
    TAIL.lastIndex = m.index + m[0].length;
    const tail = TAIL.exec(s)[0];
    const prev = out[out.length - 1];
    const closes = !!prev && prev.from == null && RANGE.test(s.slice(prev.end, m.index));
    let key = resolveDate(g, ref, closes ? prev.key : null);
    const w = WEEKDAY.exec(tail);
    if (key && w && T.weekdayName(key) !== w[1].replace('天', '日')) key = null;
    out.push({ key, start: m.index, end: m.index + m[0].length + tail.length, from: closes ? prev.start : null, since: closes ? prev.since : prev ? prev.end : 0 });
  }
  return out;
}

// 2: stated as closing date or as the end of an application period; 1: "請於 … 前繳交"; 0: something else.
function weigh(s, date, heading) {
  const start = date.from == null ? date.start : date.from;
  const before = /[^。;!?]*$/.exec(s.slice(Math.max(0, start - 60), start))[0];
  const after = /^[^。;!?]*/.exec(s.slice(date.end, date.end + 60))[0];
  if (STAFF.test(before) && !STUDENT.test(before)) return 0;
  if (NOT_IT.test(before) || /^.{0,4}已截止/.test(after)) return 0;
  if (CLOSES.test(after)) return 2;
  const under = !!heading && !OTHER_TOPIC.test(before);
  if (date.from != null) {
    if (under || PERIOD_LABEL.test(s.slice(date.since, start)) || OPEN_FOR.test(after)) return 2;
  } else {
    const label = under ? `${heading}${before}` : before;
    if (CLOSING_LABEL.test(label) && !OPENS.test(after)) return 2;
    if (UNTIL_LABEL.test(label) || (FROM_NOW.test(before) && THEN_APPLY.test(after))) return 2;
    if (/\(\s*[-~至]\s*$/.test(before) && /^\s*\)/.test(after)) return 2; // "(-115/12/31)"
  }
  return BEFORE.test(after) && ASKED.test(before) && !PLANNED.test(before) ? 1 : 0;
}

// The deadline a title or an article states: the earliest one from `from` on, or null.
// `ref` is the day the notice was posted (it settles dates without a year).
function findDeadline(text, ref, from = ref) {
  const lines = tidy(text).split('\n');
  if (/教師(?!節)|教職員|職員|同仁/.test(lines[0]) && !STUDENT.test(lines[0])) return null; // not for students
  const found = [];
  let heading = '';
  for (const line of lines) {
    const dates = datesIn(line, ref);
    for (const d of dates) {
      const weight = d.key ? weigh(line, d, heading) : 0;
      if (weight) found.push({ key: d.key, weight });
    }
    if (!dates.length) heading = HEADING.test(line.trim()) ? line.trim() : '';
  }
  const open = found.filter((f) => f.key >= from && T.diffDays(ref, f.key) <= 300);
  // Once every closing date has passed, what is left are follow-up steps for those who applied.
  if (found.some((f) => f.weight === 2) && !open.some((f) => f.weight === 2)) return null;
  return open.map((f) => f.key).sort()[0] || null;
}

function annotate(item, rules) {
  const out = { ...item };
  const title = String(out.title || '');
  delete out.hidden;
  delete out.key;
  if (rules.hide && rules.hide.test(title) && !(rules.keep && rules.keep.test(title))) out.hidden = true;
  if (rules.important && rules.important.test(title)) out.key = true;
  // The title always wins; a deadline found in the article text (deadlineFrom: 'page') stays otherwise.
  const ref = out.date || T.dateKey(T.parseTime(out.firstSeen) || new Date());
  const fromTitle = findDeadline(title, ref);
  if (fromTitle) Object.assign(out, { deadline: fromTitle, deadlineFrom: 'title' });
  else if (out.deadlineFrom === 'title') { delete out.deadline; delete out.deadlineFrom; }
  return out;
}

module.exports = { compileRules, findDeadline, annotate, resolveDate };
