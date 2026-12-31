'use strict';
// 大字海報: a Swiss poster. The one big value is set as large as the format allows, on flat colour, and
// a few small bold blocks hang from thick rules that line up with the edges of the digits.
//
// layout() is pure: it decides where everything goes, for any size of widget. render() draws the
// letters and colour fields on one picture and puts the text, the countdown and the taps on top.

const T = require('../../lib/time');
const { createCanvas, estimate, clip } = require('../draw');
const { brief, itemName, dayOf } = require('./shorten');
const GLYPHS = require('./poster-digits');

// The user's widget. Others are narrower for their height, so the picture is a little taller than
// this one: here its top and bottom (BLEED) are cut off, there it fits without losing the sides.
const W = 352;
const H = 351;
const BLEED = 9;
const M = 20; // margin
const FOOT = 42; // the bar along the bottom edge
const AREA = H - FOOT;
const RULE = 5;

// ---------------------------------------------------------------- colours

// field, ink (text and the first number), pop (the second number or a second field), text on pop, bar,
// and the cards of the opened pages, on which ink can be read as well. The first is the one from the mock-up.
const SCHEMES = [
  { name: '朱紅', field: '#FF3D1F', ink: '#0B0B0B', pop: '#FFF6EA', onPop: '#0B0B0B', bar: '#0B0B0B', barText: '#FFF6EA', card: '#FFF6EA' },
  { name: '鈷藍', field: '#1335E0', ink: '#FFFFFF', pop: '#FFE100', onPop: '#0B1C8C', bar: '#FFFFFF', barText: '#1335E0', card: '#0B1C8C' },
  { name: '酸黃', field: '#F4F000', ink: '#0B0B0B', pop: '#FF1C78', onPop: '#0B0B0B', bar: '#0B0B0B', barText: '#F4F000', card: '#FFFFFF' },
  { name: '深綠', field: '#004D38', ink: '#FFF1DC', pop: '#FF9FC6', onPop: '#003325', bar: '#FFF1DC', barText: '#004D38', card: '#00382A' },
  { name: '紫羅蘭', field: '#5A1EF5', ink: '#FFFFFF', pop: '#C8FF1E', onPop: '#2A0A8A', bar: '#FFFFFF', barText: '#5A1EF5', card: '#2E0C9C' },
  { name: '黑', field: '#0A0A0A', ink: '#FFFFFF', pop: '#FF331F', onPop: '#0A0A0A', bar: '#FFFFFF', barText: '#0A0A0A', card: '#1F1F1F' },
  { name: '琥珀', field: '#FFAA00', ink: '#1B0F66', pop: '#C4002F', onPop: '#FFFFFF', bar: '#1B0F66', barText: '#FFAA00', card: '#FFF4DF' },
  { name: '粉紅', field: '#FFB3D1', ink: '#74001A', pop: '#DB0022', onPop: '#FFFFFF', bar: '#74001A', barText: '#FFB3D1', card: '#FFF1F5' },
  { name: '米白', field: '#F3EBDC', ink: '#111111', pop: '#F23B1D', onPop: '#111111', bar: '#111111', barText: '#F3EBDC', card: '#FFFFFF' },
];

// Where both numbers are light, a line in the field's colour keeps them apart when they overlap.
const KEYLINE = new Set(['鈷藍', '深綠', '紫羅蘭']);

// ---------------------------------------------------------------- letters

const CAP = 700;
const KERN = -14;
// Where a digit can be made taller without touching its curves or strokes: at heights where every
// outline runs straight up. [from, to, share of the extra height]; from ≠ to is a diagonal, pulled along.
const GROW = {
  0: [[-350, -350, 1]], 1: [[-300, -300, 1]], 2: [[-504, -504, 1]], 3: [[-530, -428, 0.42], [-200, -200, 0.58]], 4: [[-680, -350, 0.8], [-90, -90, 0.2]],
  5: [[-480, -480, 0.5], [-188, -188, 0.5]], 6: [[-500, -500, 0.5], [-220, -220, 0.5]], 7: [[-525, -20, 1]], 8: [[-513, -513, 0.5], [-207, -207, 0.5]], 9: [[-480, -480, 0.5], [-200, -200, 0.5]],
  ':': [[-250, -250, 1]], '/': [[-683, -17, 1]],
};

const parsed = {};
// "M16 -206V-494Q…" → [['M', 16, -206], ['L', 16, -494], ['Q', …], ['Z']]
function outline(ch) {
  if (parsed[ch]) return parsed[ch];
  const out = [];
  let at = [0, 0];
  for (const part of GLYPHS[ch][1].match(/[MLHVQZ][^MLHVQZ]*/g)) {
    const n = (part.match(/-?\d+/g) || []).map(Number);
    const k = part[0];
    if (k === 'Z') { out.push(['Z']); continue; }
    const v = k === 'H' ? [n[0], at[1]] : k === 'V' ? [at[0], n[0]] : n;
    out.push([k === 'H' || k === 'V' ? 'L' : k, ...v]);
    at = v.slice(-2);
  }
  parsed[ch] = out;
  return out;
}

// Moves everything above `a` up by `d`. What lies between a and b is pulled along; an outline that
// turns exactly on the cut gets a straight piece there.
function raise(cmds, [a, b, share], extra) {
  const d = extra * share;
  const map = (y, up) => (y < a || (y === a && up) ? y - d : y >= b ? y : b - (b - y) * (1 + d / (b - a)));
  const out = [];
  let at = null;
  let went = null;
  for (const [k, ...v] of cmds) {
    if (k === 'Z') { out.push([k]); continue; }
    if (k === 'M') { went = map(v[1], a !== b); out.push([k, v[0], went]); at = v; continue; }
    const up = a !== b || Math.min(at[1], ...v.filter((n, i) => i % 2)) < a;
    const from = map(at[1], up);
    if (from !== went) out.push(['L', at[0], from]);
    const to = v.map((n, i) => (i % 2 ? map(n, up) : n));
    out.push([k, ...to]);
    at = v.slice(-2);
    went = to[to.length - 1];
  }
  return out;
}

const drawable = (s) => !!s && [...s].every((ch) => GLYPHS[ch]);
const isHan = (s) => /[\u2E80-\u9FFF]/.test(s);

/** Sets a word in font units. → { cmds, w, top, bottom, inks: [[left, right] of each letter] }, ink starting at x = 0 */
function set(str, extra = 0) {
  const cmds = [];
  const inks = [];
  let [x, top, bottom] = [0, 0, 0];
  for (const ch of str) {
    const c = extra && GROW[ch] ? GROW[ch].reduce((p, cut) => raise(p, cut, extra), outline(ch)) : outline(ch);
    const xs = c.flatMap(([, ...v]) => v.filter((n, i) => i % 2 === 0));
    const ys = c.flatMap(([, ...v]) => v.filter((n, i) => i % 2));
    for (const [k, ...v] of c) cmds.push([k, ...v.map((n, i) => (i % 2 ? n : n + x))]);
    inks.push([Math.min(...xs) + x, Math.max(...xs) + x]);
    if (isHan(ch)) [top, bottom] = [Math.min(top, ...ys), Math.max(bottom, ...ys)];
    x += GLYPHS[ch][0] + KERN;
  }
  if (!isHan(str)) [top, bottom] = [-CAP - extra, 0];
  const x0 = inks[0][0];
  return { cmds: cmds.map(([k, ...v]) => [k, ...v.map((n, i) => (i % 2 ? n : n - x0))]), w: inks[inks.length - 1][1] - x0, top, bottom, inks: inks.map((i) => i.map((n) => n - x0)) };
}

/**
 * A word filling a box: as wide as `w`, unless that makes it higher than `max`; digits then grow
 * taller until they are `min` high. Round letters rise a little above the line, as they should.
 * → { cmds, w, h, inks } in points, top left at 0, 0. What has no outline here comes back as { text, size, … }.
 */
function fitWord(str, { w, min = 0, max = 1000 }) {
  if (!drawable(str)) {
    const em = widthOf(str, 1, 'black');
    const size = Math.min(w / em, max / 0.94);
    return { text: str, size, w: em * size, h: 0.94 * size, inks: [[0, em * size]] };
  }
  let s = set(str);
  const han = isHan(str);
  const kx = Math.min(w / s.w, max / (s.bottom - s.top));
  let ky = kx;
  if ((s.bottom - s.top) * kx < min) {
    if (han) ky = Math.min(kx * 1.22, min / (s.bottom - s.top));
    else s = set(str, min / kx - CAP);
  }
  return { cmds: s.cmds.map(([k, ...v]) => [k, ...v.map((n, i) => (i % 2 ? (n - s.top) * ky : n * kx))]), w: s.w * kx, h: (s.bottom - s.top) * ky, inks: s.inks.map((i) => i.map((n) => n * kx)) };
}

// ---------------------------------------------------------------- small text

const CJK_ALL = /[\u2E80-\u9FFF\uF900-\uFAFF\uFF00-\uFFEF…]/g;
// Chinese is exactly one em wide in every weight; only the rest is an estimate.
function widthOf(str, size, weight = 'bold') {
  const rest = String(str).replace(CJK_ALL, '');
  const wide = (rest.match(/[+%&@MWmw]/g) || []).length * 0.2; // wider than the estimate thinks
  return (String(str).length - rest.length + wide) * size + estimate(rest, size, weight);
}

const NO_START = /^[）」』，。、！？：；／/・…%°]/;
const NO_END = /[（「『]$/;
const memo = new Map(); // emptied for every poster

// A title cut into pieces that stay whole, their widths in em, and what a break before each one costs.
function pieces(text) {
  const key = `p|${text}`;
  if (memo.has(key)) return memo.get(key);
  const atoms = String(text).replace('課表還沒', '課表\u200B還沒').match(/[A-Za-z0-9.:+#'’&%_-]+|\s+|[^\s]/g) || [];
  const run = []; // how many Chinese characters in a row end here
  atoms.forEach((x, i) => { run[i] = /^[\u2E80-\u9FFF\uF900-\uFAFF]$/.test(x) ? (run[i - 1] || 0) + 1 : 0; });
  // Free at a space, cheap between words of two characters, dear for a single one left alone.
  const cost = atoms.map((x, i) => {
    if (!i) return 0;
    const before = atoms[i - 1];
    if (NO_START.test(x) || NO_END.test(before)) return 9;
    if (/^[\s\u200B]/.test(x) || /[\s\u200B]$/.test(before) || /^[/・、，]$/.test(before)) return 0.05;
    if (!run[i] || !run[i - 1]) return /\d$/.test(before) ? 2.5 : 0.4; // "10樓"
    return (!run[i + 1] && run[i] === run[i - 1] + 1 ? 2.5 : 0) + (run[i - 1] === 1 ? 2.5 : 0) + (run[i - 1] % 2 ? 1.3 : 0.3);
  });
  const out = { atoms, cost, em: atoms.map((x) => (x === '\u200B' ? 0 : widthOf(x, 1, 'heavy'))) };
  memo.set(key, out);
  return out;
}

/** The best way to break a title into at most `max` lines. → { lines, cost }, or null if it doesn't fit */
function breakLines(text, width, size, max) {
  const key = `${text}|${width}|${size}|${max}`;
  if (memo.has(key)) return memo.get(key);
  const { atoms, cost, em } = pieces(text);
  const join = (s, e) => atoms.slice(s, e).join('').replace(/\u200B/g, '').trim();
  const best = Array.from({ length: max + 1 }, () => []);
  best[0][0] = { c: 0, from: -1 };
  let found = null;
  for (let n = 1; n <= max && !found; n++) {
    for (let e = 1; e <= atoms.length; e++) {
      let w = atoms[e - 1].trim() ? 0 : -em[e - 1] * size; // a space at the end takes no room
      for (let s = e - 1; s >= 0; s--) { // backwards: of two equal ways, the longer first line wins
        w += em[s] * size;
        if (w > width) break;
        const p = best[n - 1][s];
        if (!p || !atoms[s].trim()) continue;
        const slack = 1 - w / width;
        const c = p.c + slack * slack + (s ? cost[s] : 0);
        if (!best[n][e] || c < best[n][e].c - 1e-9) best[n][e] = { c, from: s };
      }
    }
    const end = best[n][atoms.length];
    if (!end) continue;
    found = { lines: [], cost: end.c };
    for (let k = n, e = atoms.length; k > 0; k--) { const { from } = best[k][e]; found.lines.unshift(join(from, e)); e = from; }
  }
  memo.set(key, found);
  return found;
}

const SIZES = [27, 25, 23, 21, 19, 18, 17, 16, 15, 14, 13];
/** Name and type as one tight block. o: { w, h, max, top } → { lines, size } */
function fitTitle(name, type, o) {
  let pick = null;
  for (const size of SIZES) {
    if (size > (o.top || 27)) continue;
    const a = breakLines(name, o.w, size, 4);
    const b = type ? breakLines(type, o.w, size, 2) : { lines: [], cost: 0 };
    if (!a || !b) continue;
    const lines = [...a.lines, ...b.lines];
    if (lines.length > (o.max || 3) || lines.length * lead(size) > o.h) continue;
    const score = size - 5 * (a.lines.length - 1) - 5 * (a.cost + b.cost);
    if (!pick || score > pick.score) pick = { lines, size, score };
  }
  if (pick) return pick;
  // Too long for this column: the first lines at the smallest size.
  const size = SIZES[SIZES.length - 1];
  const rows = Math.max(1, Math.min(o.max || 3, Math.floor(o.h / lead(size))) - (type ? 1 : 0));
  const lines = [];
  let line = '';
  for (const ch of String(name)) {
    if (widthOf(line + ch, size, 'heavy') > o.w) { lines.push(line.trim()); line = ''; }
    line += ch;
  }
  lines.push(line.trim());
  const cut = lines.slice(0, rows);
  if (lines.length > rows) cut[rows - 1] = `${cut[rows - 1].slice(0, -1)}…`;
  return { lines: type ? [...cut, type] : cut, size, score: 0, cut: true };
}
const lead = (size) => Math.round(size * 1.2 * 2) / 2;

// ---------------------------------------------------------------- what the poster says

// "09:10" → ["09", "10"], "56" + 天, "明天" → ["明", "天"], "2/23" → ["2/", "23"]
function split(big, unit) {
  const s = String(big);
  let m = /^(\d{1,2}):(\d{2})$/.exec(s);
  if (m) return { kind: 'time', a: m[1].padStart(2, '0'), b: m[2] };
  m = /^(\d{1,2}\/)(\d{1,2})$/.exec(s);
  if (m) return { kind: 'date', a: m[1], b: m[2], month: `${m[1].slice(0, -1)}月` };
  if (/^\d+$/.test(s)) return { kind: 'days', a: s, b: unit || null };
  if (s.length === 2 && drawable(s)) return { kind: 'word', a: s[0], b: s[1] };
  return { kind: 'other', a: s, b: unit || null };
}

function content(f, env) {
  const h = f.hero;
  const { ctx } = env;
  const courses = (ctx.courses && ctx.courses.courses) || [];
  const aside = /^(.{2,}?)\s*[（(]([^（）()]{2,})[）)]$/.exec(h.name); // 機車駕照（苓雅監理站）
  const md = h.days > 0 ? T.md(T.addDays(ctx.today, h.days)) : '';
  const rest = h.day && h.when.startsWith(`${h.day} `) ? h.when.slice(h.day.length + 1) : h.when;
  const facts = [];
  // The calendar gave no room: the one of the usual class is a guess and has to read like one.
  const place = h.place ? (h.placeNote === '平常教室' ? `平常在${h.place}` : h.place) : aside ? aside[2] : null;
  if (place) facts.push(place);
  if (h.placeNote && h.placeNote !== '平常教室') facts.push(h.placeNote);
  const p = split(h.big, h.unit);
  if (h.rest) facts.push(h.when, h.name);
  else if (p.kind === 'days') facts.push(h.when);
  else if (p.kind === 'date' && h.when !== f.date) facts.push(`${h.day} ${f.date}`.trim(), h.when);
  else if (h.kind === 'class' || h.kind === 'now') facts.push(rest);
  else if (h.kind === 'exam' && p.kind === 'time') facts.push(h.when, md ? T.mdw(T.addDays(ctx.today, h.days)) : null);
  else if (!h.target || !h.day || !h.label.startsWith(h.day)) facts.push(h.when); // "今晚 12 點" is over it already
  const type = h.type === '考試' && /考|駕照|測/.test(h.name) ? '' : h.type;
  // The number stands apart from the words here, so "寒假還有" is the headline and not a line above another one.
  const name = aside ? aside[1] : h.rest ? h.label : h.name;
  // "期末考" and "明天 09:10" already say it all; "後天的考試" is said when the day is the big word.
  const obvious = h.rest || (!!type && p.kind !== 'word') || h.kind === 'event' || h.label === '接下來';
  const kicker = obvious && h.verb !== '後結束' ? '' : h.label;
  const told = [kicker, name, ...facts].join('|');
  const plain = h.rest ? h.progressLabel : p.kind === 'days' ? `${h.big} ${h.unit}後` : (p.kind === 'word' || p.kind === 'other') && !told.includes(h.big) ? (h.big === '過期' ? '已過期' : h.big) : '';
  return {
    ...p,
    kicker, name, type, place,
    facts: facts.filter(Boolean),
    big: String(h.big), target: h.target, verb: h.verb, doing: h.verb === '後到' ? '到期' : h.verb.replace(/^後/, ''), plain,
    hero: { url: h.url || env.link(h.tab), label: h.title },
    weather: f.weather ? { a: f.weather.range, day: f.weather.day, b: f.weather.umbrella ? f.weather.umbrella.replace('不用帶傘', '免帶傘') : f.weather.text, need: f.weather.need, url: env.link('weather') } : null,
    notices: f.noticeCount && f.notice ? { a: `${f.noticeCount} 則`, b: '新公告', url: f.notice.url || env.link('agenda'), label: '新公告' } : null,
    items: f.items.slice(0, 5).map((i) => ({ ...rowOf(i), names: namesOf(i, courses), url: i.url || env.link(i.tab || 'agenda'), label: i.title })),
  };
}

// From the full name to the shortest one that still says it.
function namesOf(i, courses) {
  const names = [12, 9, 7, 5.5, 4.2].map((n) => itemName(i, n, courses));
  return [...names, names[4].replace(/公布期限$/, '公布')];
}

// First column of the timetable: "23:59", "明天", "5 天", "過期".
const rowOf = (i) => ({ a: i.overdue ? '過期' : i.until || i.from ? i.until || i.from : i.days >= 2 ? `${i.tentative ? '約 ' : ''}${i.days} 天` : i.tentative ? `可能${i.days ? '明天' : '今天'}` : i.days === 1 ? dayOf(i) : i.time || '今天' });

// ---------------------------------------------------------------- blocks of text

const SMALL = 12;
const LINE = 17.5;
const COL = 49; // first column of the timetable
const timerEm = (target, now) => { const s = Math.abs(target - now) / 1000; return s >= 36000 ? 4.86 : s >= 3600 ? 4.16 : s >= 600 ? 3.12 : 2.42; };

// The block with what, where and when. o: { w, h, max, top, rule, tw: width of the title if smaller }. Facts are worth a smaller title.
const GAIN = [0, 8, 13, 15.5, 16.5];
function titleBlock(c, o, color) {
  const line = (s) => ({ t: 'text', s, size: 13, weight: 'bold', h: 18, color });
  const kick = c.kicker ? [line(c.kicker)] : [];
  const room = o.h - RULE - 6 - 3 - kick.length * 18;
  // A long fact takes two lines when there is room for them. Otherwise a place keeps its first words;
  // anything else is said in full or not at all.
  const fits = (t) => widthOf(t, 13) <= o.w * 1.12;
  const short = (t) => (fits(t) ? [t] : t === c.place ? [clip(brief(t, o.w / 13), o.w * 1.05, 13, 'bold')] : []);
  const two = (t) => { const b = !fits(t) && breakLines(t, o.w, 13, 2); return b ? b.lines : short(t); };
  let best = null;
  for (const form of [two, short]) {
    for (let n = Math.min(c.facts.length, 4); n >= 0; n--) {
      const told = c.facts.slice(0, n).map(form).filter((t) => t.length);
      const facts = told.flat();
      const title = fitTitle(c.name, c.type, { w: o.tw || o.w, h: room - facts.length * 18, max: o.max || 3, top: o.top });
      const score = title.score + GAIN[told.length] - (title.cut ? 40 - 7 * title.lines.length : 0) - facts.filter((t) => t.endsWith('…')).length * 2 - (form === two ? 0 : 1);
      if (!best || score > best.score) best = { title, facts, score };
    }
  }
  const { title, facts } = best;
  const rows = [{ t: 'rule', h: RULE, w: o.rule || o.w, color }, { t: 'gap', h: 6 }, ...kick,
    ...title.lines.map((s) => ({ t: 'text', s, size: title.size, weight: 'heavy', h: lead(title.size), color, scale: 1 })), { t: 'gap', h: 3 }, ...facts.map(line)];
  rows.cut = !!title.cut || title.size < 15;
  return rows;
}

// The countdown, then a small timetable: weather and what comes next.
function timeBlock(c, o, color, now) {
  const rows = [{ t: 'rule', h: RULE, w: o.rule || o.w, color }, { t: 'gap', h: 5 }];
  if (c.target) {
    const size = Math.min(o.timer || 28, Math.floor((o.w / timerEm(c.target, now)) * 2) / 2);
    rows.push({ t: 'timer', size, h: Math.ceil(size * 1.2), w: Math.min(o.w, Math.ceil(size * timerEm(c.target, now))), color, at: c.target });
    if (c.verb) rows.push({ t: 'text', s: c.verb, named: `${c.big} ${c.doing}`, size: 13, weight: 'bold', h: 18, color });
  } else if (c.plain) rows.push({ t: 'text', s: c.plain, size: 19, weight: 'heavy', h: 24, color });
  let room = o.h - rows.reduce((n, r) => n + r.h, 0);
  const wide = o.w - COL;
  const table = [];
  if (c.weather) table.push({ a: c.weather.a, b: [`${c.weather.day}${c.weather.b}`, c.weather.b].find((s) => widthOf(s, SMALL) <= wide) || c.weather.b, strong: c.weather.need, url: c.weather.url, label: '天氣' });
  for (const i of c.items) table.push({ a: i.a, b: i.names.find((s) => widthOf(s, SMALL) <= wide * 1.17) || clip(i.names[i.names.length - 1], wide * 1.1, SMALL, 'bold'), url: i.url, label: i.label });
  if (c.notices) table.push(c.notices);
  for (const r of table.slice(0, o.max == null ? 9 : o.max)) {
    if (room < LINE) break;
    rows.push({ t: 'pair', h: LINE, size: SMALL, color, ...r });
    room -= LINE;
  }
  return rows;
}
const heightOf = (rows) => (rows || []).reduce((n, r) => n + r.h, 0);

// ---------------------------------------------------------------- compositions

const shape = (word, x, y, color) => ({ ...word, x, y, color });
// On the narrowest phone the picture shrinks around its middle while the columns keep to the edges:
// how far a column on the right has to stay from a letter that ends at x, and how wide one on the
// left can be next to a letter that starts at x.
const NARROW = 329 / W;
const APART = W - 329 + 6; // two columns that keep to opposite edges come this much closer
const clear = (x) => Math.max(16, W - 329 + 3 - x * (1 - NARROW));
const before = (x) => Math.min(x - M - 17, x * NARROW - M - 4, 190);


// 對角: the first part top left, the second bottom right and over it, text in the two free corners.
function diagonal(c, k, now) {
  const b = c.b || '';
  const pa = fitWord(c.a, { w: isHan(c.a) ? 166 : 190, min: 150, max: 160 });
  // Digits run on behind the bar and always reach 20 points into the first number; characters stand free.
  const tall = AREA + 13 - (M + pa.h - 20);
  const pb = b ? fitWord(b, isHan(b) ? { w: 158, max: 158 } : { w: 182, min: tall, max: tall }) : null;
  const by = pb ? (isHan(b) ? AREA - 10 : AREA + 13) - pb.h : 180;
  const bx = W - M - (pb ? pb.w : 0);
  const shapes = [shape(pa, M, M, k.ink)];
  if (pb) shapes.push({ ...shape(pb, bx, by, k.pop), line: KEYLINE.has(k.name) ? 5 : 0 });
  const right = M + pa.w;
  const edge = (pb ? pb.inks : []).map(([x]) => bx + x).reverse().find((x) => x >= right + clear(right) && W - M - x >= 92);
  const tx = edge || right + clear(right);
  const lw = Math.min(before(bx), tx - M - APART);
  const ly = M + pa.h + 14;
  return {
    shapes, fields: [],
    cols: [
      { x: M, w: lw, side: 'l', bottom: timeBlock(c, { w: lw, h: AREA - 13 - ly, rule: Math.min(lw, pa.inks[0][1]) }, k.ink, now) },
      { x: tx, w: W - M - tx, side: 'r', top: titleBlock(c, { w: W - M - tx, h: by - M - 8 }, k.ink), padTop: M },
    ],
  };
}

// 疊放: two rows of the same width, each standing on the edge of its field, all text beside them.
function stacked(c, k, now) {
  const b = c.b || '';
  const ratio = (s) => (s ? fitWord(s, { w: 100 }).h / 100 : 0);
  const gap = 14;
  const w = Math.max(118, Math.min(172, (AREA - M - gap) / (ratio(c.a) + ratio(b))));
  const pa = fitWord(c.a, { w, min: 118, max: 156 });
  const cut = Math.round(M + pa.h + (isHan(c.a) ? 8 : 0));
  const room = AREA - cut - gap;
  const pb = b ? fitWord(b, { w, min: isHan(b) ? 0 : room, max: isHan(b) ? room - 10 : room }) : null;
  const x = M + Math.max(pa.w, pb ? pb.w : 0) + 18;
  const cw = W - M - x;
  return {
    shapes: [shape(pa, M, M, k.ink), ...(pb ? [shape(pb, M, cut + gap, k.field)] : [])],
    fields: [{ y: cut, h: AREA - cut, color: k.pop }],
    cols: [{ x, w: cw, side: 'r', top: titleBlock(c, { w: cw, h: cut - M - 6 }, k.ink), padTop: M, bottom: timeBlock(c, { w: cw, h: AREA - 13 - cut - gap }, k.onPop, now), hang: cut + gap }],
    split: cut,
  };
}

// 巨字: one number as a wall from edge to edge, everything else in a narrow column.
function wall(c, k, now) {
  const [big, small] = c.month ? [c.b, c.month] : [c.a, c.b];
  const han = isHan(big);
  const pa = fitWord(big, { w: 218, min: AREA + 22, max: AREA + 22 });
  const ax = big.length === 1 && !han ? M : -8;
  const ay = han ? (AREA - pa.h) / 2 : -9;
  const x = Math.max(ax + pa.w + 13, 214);
  const cw = W - M - x;
  const pb = small ? fitWord(small, { w: cw, max: 78 }) : null;
  const top = pb ? M + pb.h + 17 : M;
  let cols;
  for (const max of [2, 1, 0]) {
    const tb = timeBlock(c, { w: cw, h: 118, max, timer: 23 }, k.ink, now);
    const tt = titleBlock(c, { w: cw, h: AREA - 13 - heightOf(tb) - 8 - top, max: 3 + 2 - max }, k.ink);
    cols = [{ x, w: cw, side: 'r', top: tt, padTop: top, bottom: tb }];
    if (!tt.cut) break;
  }
  return { shapes: [shape(pa, ax, ay, k.pop), ...(pb ? [shape(pb, x, M, k.ink)] : [])], fields: [], cols };
}

// 橫幅: the whole value on one line across the poster; under each half a block of text of its width.
function banner(c, k, now) {
  const w = W - 2 * M;
  const size = 168;
  const shapes = [];
  let bx;
  if (c.b && !isHan(c.a + c.b) && drawable(c.a + c.b)) {
    const [na, nb] = [set(c.a).w, set(c.b).w];
    const colon = c.kind === 'time';
    const gap = colon ? 236 : 22;
    const u = Math.min(w / (na + gap + nb), 0.24);
    const pa = fitWord(c.a, { w: na * u, min: size });
    const pb = fitWord(c.b, { w: nb * u, min: size });
    bx = W - M - pb.w;
    shapes.push(shape(pa, M, M, k.ink), shape(pb, bx, M, k.pop));
    if (colon) {
      const d = 150 * u;
      const x = (M + pa.w + bx - d) / 2;
      for (const y of [0.3, 0.7]) shapes.push(shape({ cmds: [['M', 0, 0], ['L', d, 0], ['L', d, d], ['L', 0, d], ['Z']], w: d, h: d, inks: [[0, d]] }, x, M + size * y - d / 2, k.ink));
    }
  } else {
    const pb = c.b ? fitWord(c.b, isHan(c.a) ? { w: (w - 12) / 2, min: size, max: size } : { w: Math.max(118, Math.min(w - fitWord(c.a, { w: 999, max: size }).w - 26, 170)) }) : null;
    const pa = fitWord(c.a, { w: w - (pb ? pb.w + 14 : 0), min: size, max: size });
    bx = pb ? W - M - pb.w : W - M - 120;
    shapes.push(shape(pa, M, M, k.ink));
    if (pb) shapes.push(shape(pb, bx, M + pa.h - pb.h, k.pop));
  }
  bx = Math.min(bx, W - M - 118);
  const y = M + Math.max(...shapes.map((s) => s.h)) + 14;
  const h = AREA - 11 - y;
  const lw = bx - M - 14;
  const cw = W - M - bx;
  return {
    shapes, fields: [],
    cols: [
      { x: M, w: lw, side: 'l', flex: true, bottom: titleBlock(c, { w: lw, tw: lw - APART, h, max: 3, rule: Math.min(lw, shapes[0].w) }, k.ink), hang: y },
      { x: bx, w: cw, side: 'r', bottom: timeBlock(c, { w: cw, h, timer: 22 }, k.ink, now), hang: y },
    ],
  };
}

const COMPS = [diagonal, stacked, wall, banner];

/**
 * Pure: everything about today's poster on the user's phone (W × H).
 * → { scheme, comp, fields: [{ y, h, color }], shapes: [{ cmds, x, y, w, h, inks, color }], cols, hero }
 * cols: [{ x, w, side, top, padTop, bottom, hang }]; top and bottom are lists of rows, `hang` is where
 * bottom starts. On other phones 'l' columns keep to the left edge, 'r' ones to the right edge, and
 * bottom blocks to the bar; a `flex` column gives way in between. 9 schemes and 4 compositions: 36 posters, neighbours differ in both.
 */
function layout(f, env) {
  memo.clear();
  const scheme = SCHEMES[env.day % SCHEMES.length];
  const c = content(f, env);
  const l = COMPS[env.day % COMPS.length](c, scheme, env.now);
  for (const col of l.cols) if (col.bottom && col.hang == null) col.hang = AREA - 13 - heightOf(col.bottom);
  // When the line "明天 09:10" found no room, the one under the countdown names the time: "09:10 開始".
  const rows = l.cols.flatMap((col) => [...(col.top || []), ...(col.bottom || [])]);
  if (!rows.some((r) => String(r.s || '').includes(c.big))) for (const r of rows) if (r.named) r.s = r.named;
  return { ...l, scheme, comp: COMPS[env.day % COMPS.length].name, hero: c.hero };
}

// ---------------------------------------------------------------- drawing

function drawPicture(ui, k, l) {
  const cv = createCanvas(ui, W, H + 2 * BLEED, { opaque: true });
  cv.rect(0, 0, W, H + 2 * BLEED, ui.c(k.field));
  for (const f of l.fields) cv.rect(0, f.y + BLEED, W, H + BLEED - f.y, ui.c(f.color));
  for (const s of l.shapes) {
    if (s.text) { cv.text(s.text, s.x, s.y + BLEED - 0.2 * s.size, { size: s.size, color: ui.c(s.color), weight: 'black', w: s.w * 1.1 }); continue; }
    const cmds = s.cmds.map(([c, ...v]) => [c, ...v.map((n, i) => (i % 2 ? n + s.y + BLEED : n + s.x))]);
    if (s.line) cv.line(cmds, ui.c(k.field), s.line);
    cv.fill(cmds, ui.c(s.color));
  }
  return cv.done();
}

function drawRow(ui, env, parent, r, w, under) {
  if (r.t === 'gap') return ui.space(parent, r.h);
  const color = ui.c(r.color);
  if (r.t === 'rule') return r.w > 0 ? ui.block(parent, r.w, r.h, color) : ui.fill(ui.row(parent, { h: r.h, bg: color }));
  if (r.t === 'timer') return ui.timer(parent, r.at, env.now, r.size, color, { weight: 'heavy', w: r.w, h: r.h });
  const line = ui.row(parent, { w, h: r.h, bg: under });
  if (r.t === 'pair') {
    ui.tap(line, { url: r.url }, r.label);
    const a = ui.row(line, { w: COL, h: r.h });
    ui.text(a, r.a, r.size, color, { weight: 'heavy', scale: 0.8 });
    ui.fill(a);
    ui.text(line, r.b, r.size, color, { weight: r.strong ? 'heavy' : 'semibold', scale: 0.75 });
  } else ui.text(line, r.s, r.size, color, { weight: r.weight, scale: r.scale || 0.72 });
  return ui.fill(line);
}

// An invisible area over the letters that opens what they are about. Its colour is the field's own.
function hit(ui, parent, l, o = {}) {
  const s = ui.col(parent, { ...o, bg: ui.c(l.scheme.field, 0.01) });
  ui.tap(s, { url: l.hero.url }, l.hero.label);
  if (!o.w) ui.fill(ui.row(s));
  ui.fill(s);
  return s;
}

function drawBlock(ui, env, parent, rows, l, w, under) {
  let part = null; // rows about the hero share one tap area
  for (const r of rows) {
    if (r.t === 'pair') { part = null; drawRow(ui, env, parent, r, w, under); continue; }
    if (!part) { part = ui.col(parent, { w, bg: under }); ui.tap(part, { url: l.hero.url }, l.hero.label); }
    drawRow(ui, env, part, r, w);
  }
}

// In a flexible column a rule of full width is as flexible.
const wide = (col) => (col.flex ? col.bottom.map((r) => (r.t === 'rule' && r.w >= col.w - 1 ? { ...r, w: 0 } : r)) : col.bottom);

function render(ui, f, env) {
  const w = new ui.sc.ListWidget();
  const l = layout(f, env);
  const k = l.scheme;
  w.backgroundColor = ui.c(k.field);
  w.backgroundImage = drawPicture(ui, k, l);
  w.setPadding(0, 0, 0, 0);
  const body = ui.row(w, { align: 'top' });
  l.cols.forEach((col, i) => {
    const prev = l.cols[i - 1];
    if (i === 0 && col.side === 'l') ui.space(body, col.x);
    else if (prev && prev.flex) ui.space(body, col.x - prev.x - prev.w);
    else hit(ui, body, l);
    const cw = col.flex ? 0 : col.w;
    const s = ui.col(body, { w: cw });
    if (col.top) { ui.space(s, col.padTop); drawBlock(ui, env, s, col.top, l, cw, ui.c(k.field, 0.01)); }
    hit(ui, s, l, { w: cw });
    if (col.bottom) { drawBlock(ui, env, s, wide(col), l, cw, ui.c(l.split ? k.pop : k.field, 0.01)); ui.space(s, AREA - col.hang - heightOf(col.bottom)); }
  });
  const last = l.cols[l.cols.length - 1];
  ui.space(body, W - last.x - last.w);
  // The buttons are cut out of a solid bar on which the letters stand.
  const bar = ui.col(w, { h: FOOT, bg: ui.c(k.bar), pad: [7, 14, 7, 14] });
  env.bar(bar, { bg: [k.bar, 0.01], fg: k.barText, onBg: k.barText, onFg: k.bar, r: 0, edge: null, line: [k.barText, 0.3] });
  return w;
}

// The opened pages: the same flat colours, square cards that everything can be read on, square buttons.
function skin(ui, env) {
  const { c } = ui;
  const k = SCHEMES[env.day % SCHEMES.length];
  return {
    bg: c(k.field), card: c(k.card), text: c(k.ink), sec: c(k.ink, 0.74), ter: c(k.ink, 0.56), accent: c(k.pop), r: 0,
    bar: { bg: k.bar, fg: k.barText, onBg: k.pop, onFg: k.onPop, r: 0, edge: null, line: [k.barText, 0.3] },
  };
}

module.exports = { render, skin, layout, fitWord, breakLines, split, widthOf, SCHEMES, COMPS, SIZE: { W, H, BLEED, M, FOOT } };
