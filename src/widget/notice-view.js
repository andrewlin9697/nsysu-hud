'use strict';
// Notices as the widget shows them: hidden ones left out, deadlines picked up. The Actions job
// decides what is hidden and finds the deadlines (src/actions/notice-rules.js).

const T = require('../lib/time');
const F = require('./feeds');

// "【公告】機車駕訓補助宣導(-115/12/31)" → "機車駕訓補助宣導". Small tiles show the first few words only,
// so what every title starts with goes: tags, the school year, "本校學生".
const TAG_RE = /^\s*(?:[【\[［（(〔][^】\]］）)〕]{1,8}[】\]］）)〕]|(?:公告|轉知|重要|通知)\s*[_＿:：\-－]+)\s*/;
const TERM_RE = /(?:國立中山大學|中山大學|本校)?\s*1\d\d\s*(?:學年度?)?\s*(?:第\s*[12一二]\s*學期|上學期|下學期|[-－][12]\s*(?:學期)?(?![\d.\/-]))|\b1\d\d學年度(?:第\s*[12一二]\s*學期)?/;
function shortTitle(title) {
  const whole = String(title || '').trim();
  let s = whole.replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF\uFE0F]/gu, ' ');
  while (TAG_RE.test(s)) s = s.replace(TAG_RE, '');
  s = s
    .replace(/^\s*[【\[［〔]([^】\]］〕]+)[】\]］〕]\s*[-－—:：]?\s*/, '$1 ') // the title itself in brackets
    .replace(/[（(][^（()）]*(?:截止|\d{2,4}\s*[\/.]\s*\d{1,2}|\d{1,2}\s*\/\s*\d{1,2})[^（()）]*[）)]/g, '')
    .replace(/\d{0,4}[\/.]?\d{1,2}\/\d{1,2}\s*截止/g, '')
    .replace(/[，,、\s]*(?:報名|申請|收件|受理)?(?:日期|時間|期限)?(?:自|從|至|到)\s*(?:民國)?\s*\d{2,4}\s*[\/.年]\s*\d{1,2}\s*[\/.月]\s*\d{1,2}.*$/, '')
    .replace(TERM_RE, '')
    .replace(/[（(]\s*[）)]/g, '')
    .replace(/^\s*(?:國立中山大學|中山大學|本校)?(?:學生|同學)?\s*(?=\S)/, '')
    .replace(/(?:相關)?事宜[。.]?$/, '')
    .replace(/[!！~～。\s]+$/g, '')
    .replace(/^[\s:：,，、\-－—]+/, '')
    .replace(/\s+/g, ' ')
    .trim();
  return s.length >= 2 ? s : whole;
}

function recentVisible(feed, now) {
  return F.recentNotices(feed, now).filter((n) => !n.hidden).map((n) => ({ ...n, short: shortTitle(n.title) }));
}

// What a title is about, without numbers, punctuation and words every notice uses.
const GENERIC = /國立中山大學|中山大學|本校|校內|學年度|獎學金|申請|公告|截止|報名|甄選|受理|資訊|計畫|活動|簡章|[年月日第屆次]/g;
const topic = (title) => String(title || '').toLowerCase().replace(/[^a-z\u3400-\u9fff]/g, '').replace(GENERIC, '');

// Two offices often post the same thing: same deadline and mostly the same words.
function sameThing(a, b) {
  if (a.deadline !== b.deadline) return false;
  const [x, y] = [topic(a.title), topic(b.title)].sort((p, q) => p.length - q.length);
  const enough = Math.max(5, Math.ceil(x.length / 2));
  for (let i = 0; i + enough <= x.length; i++) if (y.includes(x.slice(i, i + enough))) return true;
  return false;
}

// Visible notices whose deadline is still ahead, soonest first; the same thing posted twice is listed
// once, with the other post's id in `same`.
function deadlines(feed, today, days = 45) {
  const items = feed && Array.isArray(feed.items) ? feed.items : [];
  const out = [];
  const list = items
    .filter((n) => n && n.title && n.url && !n.hidden && /^\d{4}-\d{2}-\d{2}$/.test(String(n.deadline || '')) && n.deadline >= today && T.diffDays(today, n.deadline) <= days)
    .map((n) => ({ ...n, short: shortTitle(n.title) }))
    .sort((a, b) => a.deadline.localeCompare(b.deadline) || a.short.length - b.short.length);
  for (const n of list) {
    const twin = out.find((x) => sameThing(x, n));
    if (twin) twin.same.push(n.id);
    else out.push({ ...n, same: [] });
  }
  return out;
}

module.exports = { shortTitle, recentVisible, deadlines };
