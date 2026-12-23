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

const Y = '(?:(?:民國\\s*)?(?<y>1\\d{2}|20\\d{2})\\s*[年./-]\\s*)?';
const DATE = `${Y}(?<m>1[0-2]|0?[1-9])\\s*[月./-]\\s*(?<d>3[01]|[12]\\d|0?[1-9])(?!\\d)\\s*日?`;
const TAIL = '\\s*(?:[（(][^）)]{0,8}[）)])?\\s*(?:(?:上午|下午|中午|晚上|凌晨|晚間)?\\s*\\d{1,2}\\s*(?:[:：]\\s*\\d{2}|[點時])(?:\\s*\\d{1,2}\\s*分)?)?\\s*';
const DOING = '(?:報名|申請|收件|繳交|繳件|繳費|投稿|登記|填寫|填答|填報|受理|徵件|徵稿|甄選|調查|送件|選填|訂購)';
const RULES = [
  `${DATE}${TAIL}(?:以?前)?\\s*(?:截止|止收|截稿)`,
  `(?:截止|截稿|期限)(?:日期|時間|日)?\\s*(?:[:：為是至到]|到)?\\s*${DATE}`,
  `${DOING}[^。；\\n]{0,26}?(?:至|到|~|～|–|—|-)\\s*${DATE}${TAIL}(?:止|前|截止|[）)，,。；\\s]|$)`,
  `即日起[^。；\\n]{0,14}?(?:至|到)\\s*${DATE}`,
  `${DATE}${TAIL}(?:以?前|之前)[^。；\\n]{0,14}?(?:${DOING}|完成|回覆|寄|送|上網)`,
  `[（(]\\s*[-~～至]\\s*${DATE}\\s*[）)]`,
].map((r) => new RegExp(r, 'g'));

// Taipei date for a match; without a year, the first such date from a week before the post on.
function resolveDate(g, ref) {
  const m = Number(g.m);
  const d = Number(g.d);
  const key = (y) => `${y}-${T.pad2(m)}-${T.pad2(d)}`;
  const real = (k) => T.dateKey(T.at(k)) === k;
  if (g.y) {
    const y = Number(g.y) < 1000 ? Number(g.y) + 1911 : Number(g.y);
    return real(key(y)) ? key(y) : null;
  }
  const from = T.addDays(ref, -7);
  for (const y of [Number(ref.slice(0, 4)), Number(ref.slice(0, 4)) + 1]) if (real(key(y)) && key(y) >= from) return key(y);
  return null;
}

// Earliest deadline mentioned in the text, counted from `ref` (the notice's date), or null.
function findDeadline(text, ref) {
  const s = String(text || '').replace(/[\u00a0\u3000]/g, ' ');
  const found = [];
  for (const re of RULES) {
    re.lastIndex = 0;
    let m;
    while ((m = re.exec(s))) {
      const k = resolveDate(m.groups, ref);
      if (k && k >= ref && T.diffDays(ref, k) <= 300) found.push(k);
      if (m.index === re.lastIndex) re.lastIndex += 1;
    }
  }
  return found.sort()[0] || null;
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
