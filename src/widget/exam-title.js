'use strict';
// Is a calendar title an exam to sit? Only when the thing it names is the exam itself: 「計概 期末考」.
// 「計概 期末考卷查閱」, 「期末複習」 and 「期末成績確認」 merely mention one. When in doubt it is no exam:
// a missing "考試" label costs little, a false alarm at 21:00 costs trust. Pure.

// What an exam is called, at the end of a part of the title. Bare 期中 / 期末 is common ("普物 期末").
const NOUN = '(?:(?:期中|期末|隨堂|複習|模擬|會|統|抽|補|小|段|月|週|大|學|分科|平時|上機|實作|實驗|術科|學科|筆|口|路|面)考(?:試)?|考試|測驗|檢定考|資格考|期中|期末)';
const TAIL = '(?:\\s*(?:第?\\s*[一二三四五六七八九十\\d]{1,3}\\s*[次場]?|開始|當天|[-–~]))*';
const AT_END = new RegExp(`${NOUN}${TAIL}$`);
// "期末考 微積分", "考試 機車駕照": the noun first, then a space and the subject.
const AT_START = new RegExp(`^${NOUN.replace('|期中|期末)', ')')}${TAIL}\\s+\\S`);
// "考 C++", "考駕照" and "英檢考", but not 考完, 考卷, 思考, 備考 …
const VERB = /^考(?![完慮古前後卷場察核勤究題畢週研上取試生])\s*\S/;
const LAST = /[^備思參停查大報聯]考$/;
const ENGLISH = /\b(?:quiz(?:\s*#?\d+)?|(?:midterm|final|mid-term)(?:\s+exam(?:ination)?)?(?:\s*#?\d+)?|exam(?:ination)?(?:\s*#?\d+)?)$|^(?:quiz|midterm|final|exam)(?:\s+exam)?\s*#?\d*\s+(?:of|for|in)\b/i;

// Things done around an exam. One of these in the same part, and that part is not the exam.
const AROUND = /考卷|試卷|答案卷|閱卷|查閱|調閱|看卷|複查|成績|分數|評分|對答案|解答|詳解|範圍|考古題|題目|題庫|考題|複習(?!考)|準備|衝刺|讀書|筆記|重點|整理|檢討|訂正|講解|說明|討論|公布|公告|時間表|日程|考程|座位|考場|試場|勘查|准考證|報名|登記|申請|繳費|繳交|截止|活動|派對|慶祝|聚餐|慶功|考完|考前|考後|考(?:試)?週|停考|免考|停止|取消|延期|停課|報告|專題|作業|展|發表|放假|結束後|確認|調查|問卷|心得|加分/;
const AROUND_EN = /\b(?:review|results?|grades?|scores?|prep(?:are|aration)?|study|project|presentation|party|schedule|solutions?|registration|due|deadline|finals)\b/i;
// Doing something with it: "讀期末考", "看普物期中考", "開始練小考". 寫作, 閱讀, 看護, 領導 … are subjects.
const DOING = /^(?:要|去|來|先|再|開始|繼續|記得|幫忙|幫)*(?:讀(?!書會)|念|唸|看(?!護)|查(?!核)|領(?!導|域|袖)|拿|問(?!題)|練(?!習曲)|做(?!法)|寫(?!作|生)|背(?!景)|改(?!革|善)|印(?!度|刷|象)|借|買|約|教(?!育|學|材)|聽(?!力)|解(?!析|剖))/;

const blank = (s) => s.replace(/[\u2190-\u21FF\u2300-\u27BF\u2B00-\u2BFF\uFE0F]|[\uD83C-\uD83E][\uDC00-\uDFFF]/g, ' ');
const trim = (s) => s.replace(/\s+/g, ' ').replace(/^[\s\-–—·・!！?？.。~*#]+|[\s\-–—·・!！?？.。~*#]+$/g, '');
// Rooms, clock times and dates say where and when, not what.
const plain = (s) => trim(s.replace(/[@＠].*$/, ' ').replace(/(?:[工理管西醫社海文通國圖體]\s?)?\b[A-Z]{2}\s?\d{4}\b(?!\w)/g, ' ').replace(/\d{1,2}[:：]\d{2}(?:\s*[-–~～]\s*\d{1,2}[:：]\d{2})?/g, ' ').replace(/\b\d{1,2}\/\d{1,2}\b/g, ' '));

function partIsExam(part) {
  const s = plain(part);
  if (!s || AROUND.test(s) || AROUND_EN.test(s) || DOING.test(s)) return false;
  return AT_END.test(s) || AT_START.test(s) || VERB.test(s) || LAST.test(s) || ENGLISH.test(s);
}

const ONLY_NOUN = new RegExp(`^${NOUN}${TAIL}$`);

function isExam(title) {
  const s = blank(String(title || ''));
  // What is in brackets is an aside: "(小考6 準備)", "（暫定）", "【會點名 2%】".
  const asides = [...s.matchAll(/[（(【\[]([^（()）【】\[\]]*)[）)】\]]/g)].map((m) => trim(m[1]));
  const main = trim(s.replace(/[（(【\[][^（()）【】\[\]]*[）)】\]]/g, ' '));
  // "期中考：微積分", "考試：機車駕照": both sides count together, so "期末考：範圍" isn't one.
  const colon = /^([^:：]+)[:：](?!\d)\s*(.*)$/.exec(main);
  if (colon) {
    const [head, rest] = [trim(colon[1]), trim(colon[2])];
    if (ONLY_NOUN.test(head) || /^考$/.test(head) || (partIsExam(head) && rest)) return !AROUND.test(rest) && !AROUND_EN.test(rest) && !DOING.test(rest);
  }
  if (main.split(/[+＋、，,；;／|&]|\/|\s[-–—]\s/).some(partIsExam)) return true;
  // "微積分（期末考）", "【小考】普物": the aside names it, and nothing outside says otherwise.
  return asides.some((a) => ONLY_NOUN.test(a)) && !AROUND.test(main) && !AROUND_EN.test(main) && !DOING.test(main);
}

// Going to look at a marked paper, or at the result.
const PAPER_RE = /閱卷|考卷|試卷|答案卷|看卷|查卷|調閱|成績(?:公布|公告|查詢|確認|複查)|複查成績|查成績|看成績|對分數/;

// What the app offers when it was judged wrong: { title, to: 'event' | 'exam', label }, or null when nobody
// could mean an exam by it. e: a calendar entry with its kind.
const MAYBE_RE = /考|期中|期末|測驗|\b(?:quiz|exam|midterm|final)/i;
function correction(e) {
  const title = String((e && e.title) || '').trim();
  if (!title) return null;
  if (e.kind === 'exam') return { title, to: 'event', label: '這不是考試' };
  return MAYBE_RE.test(title) ? { title, to: 'exam', label: '這是考試' } : null;
}

module.exports = { isExam, PAPER_RE, correction };
