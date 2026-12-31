'use strict';
// 雨夜霓虹: which words go on which sign, and how they are set there: across, or down the way signs in
// Taiwan do it (characters upright, two columns read from the right, short numbers side by side, longer
// Latin words lying on their side). Pure: everything is worked out in points, nothing is drawn here.

const T = require('../../lib/time');
const { brief, itemName, dayOf } = require('./shorten');
const tubes = require('./neon-tubes');

const CAP = 0.74; // height of a tube letter next to a Chinese character of size 1

// ---------------------------------------------------------------- what the signs say

const digitsOnly = (s) => s.replace(/[^\d/:]/g, '');

// "5天", "明天", "14點", "剩9天": short enough for a small sign, and still exact.
function whenOf(i, today) {
  if (i.overdue) return '過期';
  if (i.until) {
    if (!/^到/.test(i.until)) return i.until;
    const left = i.at ? T.diffDays(today, T.dateKey(i.at)) : 0;
    return left > 0 ? `剩${left}天` : '今天';
  }
  if (i.from) return i.from.replace(' ', '');
  const about = i.tentative ? '約' : '';
  if (i.days >= 2) return `${about}${i.days}天`;
  if (i.days === 1) return `${about}${dayOf(i)}`;
  const m = /^(\d\d):(00|30)$/.exec(i.time || '');
  return m && i.kind !== 'todo' && i.kind !== 'deadline' ? `${Number(m[1])}點${m[2] === '30' ? '半' : ''}` : '今天';
}

/** True things for a sign that would stay dark otherwise, best first. down: for upright signs, across: for wide ones. */
function spare(f, ctx) {
  const out = [];
  const add = (id, down, across, tab, url) => { if (down) out.push({ id, down, across: across || down, tab, url: url || null }); };
  if (f.noticeCount) add('notices', `公告${f.noticeCount}則`, `新公告 ${f.noticeCount} 則`, 'agenda', f.notice && f.notice.url);
  if (f.tag && f.tag.length <= 5) add('tag', f.tag, f.tag, 'agenda');
  add('weekday', `星期${f.weekday}`, f.date, 'agenda');
  if (f.temp) add('temp', `現在${parseInt(f.temp, 10)}度`, `現在 ${f.temp}`, 'weather');
  const day = ((ctx.weather && ctx.weather.wx && ctx.weather.wx.days) || []).find((d) => d.key === ctx.today);
  const set = (day && day.sunset) || (ctx.sun && ctx.sun.sunset);
  if (set) add('sunset', `日落${T.hm(set)}`, `日落 ${T.hm(set)}`, 'weather');
  add('date', f.md, f.date, 'agenda');
  const [y] = ctx.today.split('-').map(Number);
  add('year', `今年剩${T.diffDays(ctx.today, `${y + 1}-01-01`)}天`, null, 'agenda'); // these two are always there
  add('nth', `今年第${T.diffDays(`${y}-01-01`, ctx.today) + 1}天`, null, 'agenda');
  return out;
}

function weatherWords(f) {
  const w = f.weather;
  if (w) {
    const note = w.need ? '帶傘' : String(w.text || '').length <= 3 && w.text ? w.text : w.umbrella === '不用帶傘' ? '不下雨' : '';
    return { lines: [w.range, `${w.day}${note}`], need: w.need, tab: 'weather', label: '天氣' };
  }
  if (f.temp) return { lines: [f.temp, '現在'], need: false, tab: 'weather', label: '天氣' };
  return { lines: [f.md, `星期${f.weekday}`], need: false, tab: 'agenda', label: '行程', day: true };
}

/** Everything on the signs at this moment. `led` holds a countdown when there is something to count to. */
function wordsOf(f, ctx) {
  const h = f.hero;
  const courses = (ctx.courses && ctx.courses.courses) || [];
  const open = { url: h.url, tab: h.tab, label: h.title };
  const weather = weatherWords(f);
  const left = spare(f, ctx).filter((x) => !(weather.day && (x.id === 'weekday' || x.id === 'date')));
  const said = [h.big, h.name, h.type || h.label].join(' ');
  const take = () => {
    const k = left.findIndex((x) => !said.includes(x.down) && !said.includes(x.across));
    return k < 0 ? null : left.splice(k, 1)[0];
  };

  // Where. Without a place: the day it is about, as the time is on the big sign already.
  const day = h.at ? T.mdw(T.dateKey(h.at)) : '';
  const place = h.place ? h.place.replace(/^(\d+\/\d+)（.）/, '$1 ') : '';
  const when = h.when && digitsOnly(h.when) !== digitsOnly(h.big) ? h.when : '';
  const under = h.target ? '' : [h.kind === 'exam' ? '' : h.progressLabel, when, f.date].find(Boolean); // on the countdown's panel
  let room = [place, day, when].find((x) => x && x !== under);
  let spareRoom = null;
  if (!room) { spareRoom = take(); room = spareRoom ? spareRoom.across : f.date; }

  const items = f.items.slice(0, 2).map((i) => {
    const w = whenOf(i, ctx.today);
    const short = (max) => itemName(i, max, courses).replace(/^(寒假|暑假)開始$/, '$1').trim() || '行程';
    const name = [5.8, 4.3].map((max) => {
      const n = short(max);
      return down(n, true).length > 5 || /[^\d]\/|\/[^\d]/.test(n) ? n.split(/[/、]/)[0].trim() || n : n; // "計概/C++" → "計概"
    }).find((n, k) => k === 1 || down(n, true).length + down(w).length <= 7);
    return { name, wide: short(6.6), when: w, url: i.url, tab: i.tab, label: i.title || '行程' };
  });
  while (items.length < 2) {
    const s = take();
    items.push({ name: s ? s.down : f.md, wide: s ? s.across : f.date, when: '', url: s ? s.url : null, tab: s ? s.tab : 'agenda', label: s ? s.across : f.date });
  }
  return {
    time: { big: h.big, unit: h.unit, ...open },
    led: { target: h.target, verb: h.verb, text: under, ...open },
    name: { text: String(h.name || '').trim() || h.label, ...open },
    type: { text: h.placeNote === '教室有改' ? '教室有改' : (h.type || h.label).replace(/[（(]([^（）()]*)[）)]/g, '$1'), ...open },
    room: { text: room, ...open, ...(spareRoom ? { url: spareRoom.url, tab: spareRoom.tab, label: spareRoom.across } : {}) },
    weather, item1: items[0], item2: items[1],
  };
}

// ---------------------------------------------------------------- setting type

const UPRIGHT = { '（': '︵', '）': '︶', '(': '︵', ')': '︶', '「': '﹁', '」': '﹂', '《': '︽', '》': '︾', '：': '︰', '—': '︱', '－': '︱', '～': '︴' };

const lying = (t) => ({ k: 'lie', t, len: (tubes.units(t) / 100) * CAP + 0.24 });
const DOTS = { k: 'dots', t: '…', len: 0.6 };

/** The pieces of an upright line. len: how much of the line each takes, in characters. tight: "C++" side by side too. */
function down(str, tight) {
  const out = [];
  const runs = String(str).match(/[!-~–°]+(?: [!-~–°]+)*|…|[^\s!-~–°]/g) || [];
  runs.forEach((t) => {
    if (t === '…') out.push(DOTS);
    else if (!/^[!-~–°]/.test(t)) out.push({ k: 'han', t: UPRIGHT[t] || t, len: 1 });
    else if (![...t].every((c) => c === ' ' || tubes.isTube(c))) out.push(...[...t].filter((c) => c !== ' ').map((c) => ({ k: tubes.isTube(c) ? 'up' : 'han', t: UPRIGHT[c] || c, len: 0.86 })));
    else if (/^[\d.%°-]{1,3}$/.test(t)) out.push({ k: 'side', t, len: 0.84 }); // 13, 116
    else if (t.length <= 3) out.push(...(tight ? [{ k: 'side', t, len: 0.84 }] : [...t].map((c) => ({ k: 'up', t: c, len: 0.88 })))); // C++, CPI
    else out.push(lying(t)); // BESTEP, 12/28
  });
  return out;
}

const lengthOf = (list) => list.reduce((a, x) => a + x.len, 0);
const AIR = 0.07; // least space between two characters

const sizeIn = (list, w, h, max) => Math.min(max, w, h / (lengthOf(list) + AIR * (list.length - 1)));

// Drops the end of a line until it can be set at `min`: whole Latin words first, then characters, with dots.
function shorten(list, tail, w, h, min) {
  let out = list;
  for (let i = 0; i < 60 && out.length && sizeIn([...out, ...tail], w, h, 99) < min; i++) {
    const body = out[out.length - 1].k === 'dots' ? out.slice(0, -1) : out;
    const last = body[body.length - 1];
    const words = last.k === 'lie' ? last.t.split(' ') : [];
    if (words.length > 1) out = [...body.slice(0, -1), lying(words.slice(0, -1).join(' '))];
    else if (last.k === 'lie' && last.t.length > 4) out = [...body.slice(0, -1), lying(last.t.slice(0, -1)), DOTS];
    else if (body.length > 1) out = [...body.slice(0, -1), DOTS];
    else break;
  }
  return out;
}

// One upright line in the box; `fixed` ({ gap, top }) when it stands beside another one. → { parts, size }
function setLine(list, x, y, w, h, max, fixed) {
  const n = list.length;
  if (!n) return { parts: [], size: max };
  const len = lengthOf(list);
  const size = fixed ? max : sizeIn(list, w, h, max);
  const gap = fixed ? fixed.gap : n > 1 ? Math.min(size * (n > 4 ? 0.26 : n > 3 ? 0.42 : n > 2 ? 0.6 : 0.85), (h - len * size) / (n - 1)) : 0; // few characters stand further apart
  const cx = x + w / 2;
  let top = fixed ? fixed.top : y + (h - len * size - gap * (n - 1)) / 2;
  const parts = list.map((p) => {
    const cy = top + (p.len * size) / 2;
    top += p.len * size + gap;
    if (p.k === 'han') return { str: p.t, x: cx - size / 2, y: cy, size };
    if (p.k === 'dots') return { bent: { cmds: [], ends: [], dots: [-1, 0, 1].map((i) => [cx, cy + i * size * 0.24]) }, cap: size * 0.7 };
    if (p.k === 'day') { // "13天" in one row
      const u = tubes.units(p.t);
      const s = Math.min(size * 0.92, w / ((u / 100) * CAP + 1.16));
      const cap = s * CAP;
      const all = (u / 100) * cap + s * 1.16;
      return [{ bent: tubes.bend(p.t, (a, b) => [cx - all / 2 + (a / 100) * cap, cy + (b / 100 - 0.5) * cap]), cap }, { str: '天', x: cx + all / 2 - s, y: cy, size: s }];
    }
    const u = tubes.units(p.t);
    if (p.k === 'lie') {
      const cap = Math.min(size * CAP, w * 0.72);
      return { bent: tubes.bend(p.t, (a, b) => [cx + (0.5 - b / 100) * cap, cy + ((a - u / 2) / 100) * cap]), cap };
    }
    const cap = Math.min(size * (p.k === 'up' ? 0.70 : CAP), u ? ((w - 1) * 100) / u : 99);
    return { bent: tubes.bend(p.t, (a, b) => [cx + ((a - u / 2) / 100) * cap, cy + (b / 100 - 0.5) * cap]), cap };
  });
  return { parts: parts.reduce((a, p) => a.concat(p), []), size };
}

/**
 * A text on an upright sign: one line, or two (right one first) when it is long. `day` ("13天", "明天")
 * comes last; there it may stand side by side to save room.
 */
function setDown(text, box, max, o = {}) {
  const { x, y, w, h } = box;
  let list = down(text, o.one);
  const tail = down(o.day || '');
  if (list.length + tail.length > 6 && /^\d+天$/.test(o.day || '')) tail.splice(0, tail.length, { k: 'day', t: parseInt(o.day, 10).toString(), len: 0.86 });
  const min = o.min || 9.4;
  if (o.one || lengthOf(list) + lengthOf(tail) <= 8.6) return setLine([...shorten(list, tail, w, h, min), ...tail], x, y, w, h, max);
  // Two lines: "計算機概論/計算機程式" breaks at the slash, others in the middle.
  const part = String(text).split(/\s*[/、・＋]\s*|\s+/).filter(Boolean);
  let two = null;
  for (let k = 1; k < part.length; k++) {
    const q = [down(part.slice(0, k).join(' ')), down(part.slice(k).join(' '))];
    const long = Math.max(lengthOf(q[0]), lengthOf(q[1]));
    if (long <= 8.2 && (!two || long < two.long)) two = { q, long };
  }
  if (!two) {
    list = shorten(list, [], w, h * 2, 15.4);
    if (list.length === 1) return setLine(shorten(list, [], w, h, 13), x, y, w, h, max);
    let k = 1;
    while (k < list.length - 1 && lengthOf(list.slice(0, k)) < lengthOf(list) / 2 - 0.01) k += 1;
    two = { q: [list.slice(0, k), list.slice(k)] };
  }
  const long = Math.max(...two.q.map((q) => lengthOf(q) + AIR * (q.length - 1)));
  const cw = (w - 1.5) / 2;
  const size = Math.min(cw, h / long, max);
  // Both columns start at the same height and keep the same distance between characters.
  const gap = Math.min(size * 0.62, ...two.q.filter((q) => q.length > 1).map((q) => (h - lengthOf(q) * size) / (q.length - 1)));
  const top = y + (h - Math.max(...two.q.map((q) => lengthOf(q) * size + (q.length - 1) * gap))) / 2;
  const set = (q, left) => setLine(q, left, y, cw, h, size, { gap, top });
  return { parts: [...set(two.q[0], x + w - cw).parts, ...set(two.q[1], x).parts], size };
}

// The pieces of a line across: runs of tube letters, runs of everything else.
function runs(str) {
  const out = [];
  for (const ch of String(str)) {
    const last = out[out.length - 1];
    const tube = ch === ' ' ? (last ? last.tube : false) : tubes.isTube(ch);
    if (last && last.tube === tube) last.t += ch;
    else out.push({ tube, t: ch });
  }
  for (const r of out) { r.after = /\s$/.test(r.t); r.t = r.t.trim(); }
  return out.filter((r) => r.t);
}
const hanWidth = (t) => [...t].reduce((a, ch) => a + (ch === ' ' ? 0.28 : ch.codePointAt(0) >= 0x2e80 || ch === '…' ? 1 : 0.56), 0);
const JOIN = 0.17; // between a character and a number
const across = (list) => list.reduce((a, r, i) => a + (r.tube ? (tubes.units(r.t) / 100) * CAP : hanWidth(r.t)) + (i < list.length - 1 ? (r.after ? 0.34 : JOIN) : 0), 0);

/** A text on a wide sign, centred, shrunk to fit; below `min` it is cut instead, but never its `tail` ("13天"). → { parts, size } */
function setAcross(text, box, max, min = 9, tail = '') {
  const { x, y, w, h } = box;
  const whole = (t) => runs(tail ? `${t} ${tail}` : t);
  let s = String(text);
  while (across(whole(s)) * min > w && [...s].length > 2) s = `${[...s.replace(/…$/, '')].slice(0, -1).join('').trim()}…`;
  const list = whole(s);
  const total = across(list) || 1;
  const size = Math.min(max, w / total, h);
  const cy = y + h / 2;
  let left = x + (w - total * size) / 2;
  const parts = list.map((r, i) => {
    const from = left;
    left += ((r.tube ? (tubes.units(r.t) / 100) * CAP : hanWidth(r.t)) + (i < list.length - 1 ? (r.after ? 0.34 : JOIN) : 0)) * size;
    const cap = size * CAP;
    return r.tube ? { bent: tubes.bend(r.t, (a, b) => [from + (a / 100) * cap, cy + (b / 100 - 0.5) * cap]), cap } : { str: r.t, x: from, y: cy, size };
  });
  return { parts, size };
}

/** The big one: "09:10" in tubes, "56" with a small "天" beside it, "明天" in characters. */
function setTime(big, unit, box, cap) {
  const { x, y, w, h } = box;
  const cy = y + h / 2;
  if (![...String(big)].every(tubes.isTube)) return setAcross(`${big}${unit || ''}`, box, cap * 1.18, 12);
  const u = tubes.units(big);
  const side = unit ? cap * 0.86 : 0; // room for the unit: a gap and the character
  const c = Math.min(cap, (w - 7) / (u / 100 + side / cap));
  const left = x + w / 2 - ((u / 100) * c + (side * c) / cap) / 2;
  const parts = [{ bent: tubes.bend(big, (a, b) => [left + (a / 100) * c, cy + (b / 100 - 0.5) * c]), cap: c }];
  if (unit) { const s = c * 0.62; parts.push({ str: unit, x: left + (u / 100) * c + c * 0.24, y: cy + c * 0.5 - s * 0.47, size: s }); }
  return { parts, size: c };
}

module.exports = { wordsOf, whenOf, spare, down, setDown, setAcross, setTime, CAP, brief };
