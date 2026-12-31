'use strict';
// 打王: the day as a 16-bit role-playing game. Exams are bosses (one per course), classes are stages
// with a smaller monster, a deadline is a chest, a booking a locked gate, the winter break a rest by
// the fire. Pictures come from art/rpg-*.png (scripts/art/rpg.py); one art pixel is 2 pt everywhere.

const { createCanvas, estimate, clip } = require('../draw');
const T = require('../../lib/time');
const { xpFor, EXAM_XP } = require('../game');
const { shelf } = require('../pages/tools-model');
const { dayOf } = require('./shorten');
const loot = require('./rpg-loot');
const MINI = require('./rpg-mini.json');

const PX = 2; // one art pixel in points
const CJK = /[\u2E80-\u9FFF]/;
const INNER = 285; // text width inside a window on the narrowest phone
const FILL = '#120A2A';
const BAND = '#2A1C52'; // behind the student's own line: level, experience, days in a row
const INK = '#140A26';
const C = { white: '#FFFFFF', text: '#E9E3FF', dim: '#A99CDB', yellow: '#FFD23E', red: '#FF6B7E', orange: '#FFA64D', green: '#5BE584', cyan: '#5FD8F5' };

// ---------------------------------------------------------------- who and where

// Course → monster. The words also cover next term's courses, and exams that name no course.
const CAST = [
  { id: 'EE1301B', re: /程式|C\+\+|Python|Java|資料結構|演算法/i, boss: 'cpp', mob: 'cpp' },
  { id: 'EE1300B', re: /計算機|計概|電腦|作業系統|網路/, boss: 'intro', mob: 'intro' },
  { id: 'EE1700B', re: /數位|邏輯設計|電路|電子學|晶片|微處理/, boss: 'digital', mob: 'digital' },
  { id: 'EE1003B', re: /微積分|數學|線性代數|微分方程|機率|統計/, boss: 'calculus', mob: 'calculus' },
  { id: 'PHY102E', re: /物理|普物|力學|電磁/, boss: 'physics', mob: 'physics' },
  { id: 'CHEM115', re: /化學|實驗/, boss: 'parrot', mob: 'flask' },
  { id: 'GESP408', re: /英文|英語|英聽|English|BESTEP|TOEIC|TOEFL|IELTS|多益|托福|雅思|商務/i, boss: 'book', mob: 'case' },
  { id: 'GENL0001J', re: /中文|國文|國語|思辨|文學|歷史|哲學|通識/, boss: 'ink', mob: 'drop' },
];
const BATTLE = ['dungeon', 'roof', 'ruins'];
const REST = ['camp', 'inn', 'beach'];
const SIZE = { boss: [152, 140], mob: [88, 84], thing: [128, 116] };

const hash = (s) => [...String(s)].reduce((a, ch) => (a * 31 + ch.codePointAt(0)) % 9973, 7);
const castOf = (h) => CAST.find((x) => h.course && h.course.id === x.id) || CAST.find((x) => x.re.test(h.course ? `${h.course.name} ${h.title}` : h.title)) || null;

// → { bg, who, type } — the scene, the picture on the right (or none) and its size class.
function stage(h, day) {
  const at = (list) => list[day % list.length];
  if (h.kind === 'term') return { bg: at(REST) };
  if (h.kind === 'free') return { bg: 'village' };
  const c = castOf(h);
  if (h.kind === 'exam') return { bg: at(BATTLE), who: `boss-${c ? c.boss : 'exam'}`, type: 'boss' };
  if (h.kind === 'class' || h.kind === 'now') return { bg: at(BATTLE), who: `mob-${c ? c.mob : CAST[hash(h.title) % CAST.length].mob}`, type: 'mob' };
  if (h.kind === 'opening' || /票|開賣|搶|預約/.test(h.title)) return { bg: at(['ruins', 'dungeon', 'roof']), who: 'gate', type: 'thing', open: h.big === '現在' };
  if (h.kind === 'deadline') return { bg: at(['dungeon', 'ruins', 'roof']), who: 'chest', type: 'thing' };
  if (h.kind === 'review') return { bg: at(['dungeon', 'ruins', 'roof']), who: 'prize', type: 'thing' };
  if (h.kind === 'todo') return { bg: at(['field', 'roof', 'ruins']), who: 'letter', type: 'thing' };
  return { bg: at(['field', 'ruins', 'roof']), who: 'slime', type: 'thing' };
}
const files = (s) => [`rpg-bg-${s.bg}.png`, ...(s.who ? [`rpg-${s.who}.png`] : [])];

// ---------------------------------------------------------------- pixel drawing

// 3×5 and 5×7 letters, one string per row; only what the labels need.
const SMALL = {
  0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001', 5: '111100111001111', 6: '111100111101111', 7: '111001001010010', 8: '111101111101111', 9: '111101111001111',
  L: '100100100100111', v: '000101101101010', H: '101101111101101', P: '111101111100100', E: '111100111100111', X: '101101010101101', '%': '101001010100101', '+': '000010111010000', '.': '000000000000010', '/': '001001010100100', ' ': '000000000000000',
};
const BIG = { B: '11110110111101111110110111101111110', O: '01110110111101111011110111101101110', S: '01111110001100001110000110001111110' };

// Fills art pixels: runs = [x, y, length, height = 1] in art pixels.
function pixels(ui, cv, runs, color) {
  if (!runs.length) return;
  const k = PX * cv.S;
  const p = new ui.sc.Path();
  p.addRects(runs.map(([x, y, n, m = 1]) => new ui.sc.Rect(x * k, y * k, n * k, m * k)));
  cv.g.addPath(p);
  cv.g.setFillColor(color);
  cv.g.fillPath();
}
const canvas = (ui, w, h) => createCanvas(ui, w * PX, h * PX, { scale: 3 });

function glyphRuns(str, font, w, h, x0, y0) {
  const runs = [];
  let x = x0;
  for (const ch of str) {
    const g = font[ch];
    if (!g) continue;
    for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) if (g[y * w + i] === '1') runs.push([x + i, y0 + y, 1]);
    x += ch === '.' ? 3 : w + 1;
  }
  return { runs, width: x - 1 - x0 };
}

// A label in pixel letters with a dark drop shadow, as an image.
function label(ui, parent, str, color, big = false) {
  const [font, w, h] = big ? [BIG, 5, 7] : [SMALL, 3, 5];
  const { runs, width } = glyphRuns(str, font, w, h, 0, 0);
  const cv = canvas(ui, width + 1, h + 1);
  pixels(ui, cv, runs.map(([x, y, n]) => [x + 1, y + 1, n]), ui.c('#000000', 0.55));
  pixels(ui, cv, runs, ui.c(color));
  const img = parent.addImage(cv.done());
  img.imageSize = new ui.sc.Size((width + 1) * PX, (h + 1) * PX);
  return img;
}

// Small fallback sprites (first run, before the pictures are downloaded): { w, h, colors, runs }.
function mini(ui, parent, name) {
  const s = MINI[name];
  const cv = canvas(ui, s.w, s.h);
  s.runs.forEach((list, i) => {
    const runs = [];
    for (let k = 0; k < list.length; k += 3) runs.push([list[k], list[k + 1], list[k + 2]]);
    pixels(ui, cv, runs, ui.c(s.colors[i]));
  });
  const img = parent.addImage(cv.done());
  img.imageSize = new ui.sc.Size(s.w * PX, s.h * PX);
  return img;
}

// ---------------------------------------------------------------- windows

// A menu window: dark line, white line, violet line, stepped corners. Built from pieces, so the frame
// stays whole on every widget width. rows: [{ h, bg, draw(row) }] fill it from top to bottom; the
// window is 12 pt higher than its rows.
const LINE = ['#0A0518', C.white, '#5B4A94']; // one art pixel each, from outside to inside
const CORNER = ['..DDD', '.DWWW', 'DWWVV'];

function corners(ui) {
  return [[false, false], [true, false], [false, true], [true, true]].map(([fx, fy]) => {
    const cv = canvas(ui, 5, 3);
    LINE.forEach((hex, i) => {
      const runs = [];
      CORNER.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === 'DWV'[i]) runs.push([fx ? 4 - x : x, fy ? 2 - y : y, 1]); }));
      pixels(ui, cv, runs, ui.c(hex));
    });
    return cv.done();
  });
}

function frame(ui, parent, corner, rows) {
  const { sc } = ui;
  // dir: where the outside is. The sides also carry two pixels of the row's colour.
  const edge = (p, o, dir, fill) => {
    const line = fill ? [...LINE, fill, fill] : LINE;
    const g = ui.gradient(line.flatMap((hex, i) => [[i / line.length, ui.c(hex)], [(i + 1) / line.length, ui.c(hex)]]));
    [g.startPoint, g.endPoint] = { t: [[0, 0], [0, 1]], b: [[0, 1], [0, 0]], l: [[0, 0], [1, 0]], r: [[1, 0], [0, 0]] }[dir].map(([x, y]) => new sc.Point(x, y));
    const s = ui.row(p, { ...o, gradient: g });
    ui.fill(s);
  };
  const piece = (p, img) => { const i = p.addImage(img); i.imageSize = new sc.Size(10, 6); };
  const box = ui.col(parent);
  const line = (a, b, dir) => { const r = ui.row(box, { h: 6 }); piece(r, corner[a]); edge(r, { h: 6 }, dir); piece(r, corner[b]); };
  line(0, 1, 't');
  for (const { h, bg, draw } of rows) {
    const r = ui.row(box, { h });
    edge(r, { w: 10, h }, 'l', bg);
    draw(ui.col(r, { h, bg: ui.c(bg) }));
    edge(r, { w: 10, h }, 'r', bg);
  }
  line(2, 3, 'b');
  return box;
}

// Segmented bar in a white frame. n segments of 4 pixels; two shades and a glint per segment.
const gaugeWidth = (n) => n * 5 + 3; // in art pixels
function paintGauge(ui, cv, x, value, n, ramp) {
  const c = (hex) => ui.c(hex);
  const wide = gaugeWidth(n);
  pixels(ui, cv, [[x + 1, 0, wide - 2, 6], [x, 1, wide, 4]], c(C.white));
  pixels(ui, cv, [[x + 1, 1, wide - 2, 4]], c('#05020C'));
  const on = value <= 0 ? 0 : Math.max(1, Math.round(value * n));
  const seg = (list, y, m) => list.map((i) => [x + 2 + i * 5, y, 4, m]);
  const all = Array.from({ length: n }, (_, i) => i);
  pixels(ui, cv, seg(all.slice(on), 2, 2), c('#2A1F48'));
  const parts = ramp.length > 1 ? [all.slice(0, on).filter((i) => i < n * 0.7), all.slice(0, on).filter((i) => i >= n * 0.7)] : [all.slice(0, on)];
  parts.forEach((list, k) => {
    const [lite, base, dark] = ramp[k];
    pixels(ui, cv, seg(list, 1, 1), c(lite));
    pixels(ui, cv, seg(list, 2, 2), c(base));
    pixels(ui, cv, seg(list, 4, 1), c(dark));
  });
}
function gauge(ui, parent, value, n, ramp) {
  const cv = canvas(ui, gaugeWidth(n), 6);
  paintGauge(ui, cv, 0, value, n, ramp);
  const img = parent.addImage(cv.done());
  img.imageSize = new ui.sc.Size(gaugeWidth(n) * PX, 6 * PX);
  return img;
}

// Small pixel letters with their shadow on a canvas that holds more. → width in art pixels
const lettersWidth = (str) => glyphRuns(str, SMALL, 3, 5, 0, 0).width;
function letters(ui, cv, str, x, y, color) {
  const { runs, width } = glyphRuns(str, SMALL, 3, 5, x, y);
  pixels(ui, cv, runs.map(([a, b, n]) => [a + 1, b + 1, n]), ui.c('#000000', 0.55));
  pixels(ui, cv, runs, ui.c(color));
  return width;
}

// The student thinks out loud: a pixel speech bubble whose tail points at the hero's head. 26 pt high.
function bubble(ui, parent, str) {
  const size = 11;
  const w = Math.max(24, Math.ceil((estimate(str, size, 'semibold') + 18) / PX));
  const cv = canvas(ui, w, 11);
  pixels(ui, cv, [[1, 0, w - 2, 11], [0, 1, w, 9]], ui.c(INK));
  pixels(ui, cv, [[2, 1, w - 4, 9], [1, 2, w - 2, 7], [16, 10, 3]], ui.c(C.white));
  const s = ui.row(parent, { w: w * PX, h: 22, image: cv.done() });
  ui.fill(s);
  ui.text(s, str, size, ui.c('#22123F'), { weight: 'semibold', scale: 0.7 });
  ui.fill(s);
  const tail = canvas(ui, 5, 2);
  pixels(ui, tail, [[0, 0, 5], [1, 1, 3]], ui.c(INK));
  pixels(ui, tail, [[1, 0, 3], [2, 1, 1]], ui.c(C.white));
  const r = ui.row(parent);
  ui.space(r, 15 * PX);
  const img = r.addImage(tail.done());
  img.imageSize = new ui.sc.Size(5 * PX, 2 * PX);
}

// ---------------------------------------------------------------- words

// Cuts a text that would not fit `room` points even at its smallest scale.
const fitted = (str, room, size, scale, weight = 'bold') => clip(String(str).trim(), Math.max(40, room) / scale, size, weight);

// How full the HP bar is: time left before (or in) whatever it is, or how rested you are on holiday.
const hp = (h) => Math.min(1, Math.max(0, h.kind === 'term' ? Math.max(0.02, h.progress) : h.kind === 'free' ? 1 : 1 - h.progress));
const pct = (v) => `${Math.round(v * 100)}%`;
const HEAD = { class: '關卡', now: '戰鬥中', opening: '搶票戰', event: '行程', deadline: '限時', date: '日程', todo: '任務', review: '開寶箱', term: '回血中', free: '村莊' };
const TAG = { exam: '討伐', class: '關卡', opening: '搶票', event: '行程', deadline: '限時', date: '日程', todo: '任務', review: '開獎', activity: '練功', notice: '告示', macro: '情報', market: '情報' };

const SAYS = {
  examFar: ['現在讀還來得及', '考古題在哪裡', '先存檔再說', '從第一章開始…'],
  examEve: ['今晚早點睡', '再看一章就睡', '筆放進書包了嗎', '學生證帶了沒'],
  examSoon: ['會的先寫！', '深呼吸', '手機先關靜音', '先去一趟廁所'],
  examNow: ['會的先寫！', '姓名學號寫了嗎', '還有時間，別急'],
  examMaybe: ['日期還沒定…', '先讀一點放著'],
  classToday: ['水壺裝滿了嗎', '早餐買了沒', '這關要簽到嗎', '電梯等超久的'],
  classEve: ['鬧鐘設了嗎', '明天再戰', '書包先收好'],
  nowStart: ['筆記，開！', '先撐過第一節'],
  nowMid: ['老師說這會考！', '筆記抄到哪了', '還有體力'],
  nowEnd: ['快下課了，撐住！', '等等吃什麼'],
  opening: ['網路先連好', '先登入比較快', '手指準備好了'],
  event: ['出門記得帶鑰匙', '別遲到就贏了', '路上小心'],
  deadline: ['交出去才算數', '檔名別打錯', '先交再修'],
  date: ['記在小本本了', '時間過好快'],
  todo: ['做完就能打勾', '順手做一做吧'],
  late: ['現在做還來得及', '躲不掉的，上吧'],
  review: ['拜託是好消息', '開箱！'],
  term: ['睡到自然醒', '作業？什麼作業', '今天也沒鬧鐘', '體力慢慢回來'],
  termEnd: ['書包去哪了…', '假期剩沒幾天', '準備出發！'],
  free: ['今天沒有怪', '適合發呆', '散步也算練功'],
  done: ['全部打完了！', '大睡一場吧', '今天吃好一點'],
  setup: ['新地圖還沒開', '選課選好了嗎'],
};

// Something was ticked off in the last minutes: → "+20！按我復原"
const justDone = (env) => (env.state && env.state.lastDone ? `+${xpFor(env.state.lastDone.id)}！按我復原` : null);

function saying(h, env) {
  const left = h.target ? (h.target - env.now) / 3600000 : h.days * 24;
  const late = h.big === '過期';
  const key = h.kind === 'exam' ? (h.label === '考試中' ? 'examNow' : left <= 3 && h.target ? 'examSoon' : h.days <= 1 ? 'examEve' : 'examFar')
    : h.kind === 'class' ? (h.days ? 'classEve' : 'classToday')
      : h.kind === 'now' ? (h.progress < 0.3 ? 'nowStart' : h.progress > 0.72 ? 'nowEnd' : 'nowMid')
        : h.kind === 'term' ? (h.rest ? 'term' : 'termEnd')
          : h.id === 'done:exams' ? 'done'
          : h.id === 'setup:term' ? 'setup' : late ? 'late' : SAYS[h.kind] ? h.kind : 'event';
  const list = SAYS[key];
  const p = T.parts(env.now);
  return list[(hash(p.dateKey) + Math.floor(p.hh / 3)) % list.length];
}

// First line of the message window: when, and what that means here. → [main, aside]
function order(h) {
  const at = h.place ? h.place : '';
  const note = h.placeNote || '';
  if (h.kind === 'exam' && h.label === '考試中') return [`到 ${h.big}　決戰中 ${at}`, note];
  if (h.kind === 'exam') return [`${h.when}　${at ? `決戰 ${at}` : '準備開戰'}`, note];
  if (h.kind === 'now') return [`撐到 ${h.big}　${at}`, note];
  if (h.kind === 'class') return [`${h.when}　${at ? `前往 ${at}` : ''}`, note];
  if (h.kind === 'opening') return [`${h.when} 開搶`, at];
  if (h.kind === 'review') return [`${h.when}　看考卷去`, at];
  if (h.rest) return [h.name, h.when];
  if (h.kind === 'term') return [`${h.when} ${h.name}`, h.progressLabel];
  if (h.kind === 'free') return [`${h.when}　${h.name}`, ''];
  if (h.kind === 'date' && h.at) return [`${h.day} ${h.big}`, /\//.test(h.when) ? h.when : ''];
  if (h.id === 'setup:term') return [h.when || h.label, ''];
  return [`${h.when}　${at || h.progressLabel || h.label}`, ''];
}

const NAME = {
  'mob-cpp': '程式蟲', 'mob-intro': '磁片怪', 'mob-digital': '晶片怪', 'mob-calculus': 'π 怪', 'mob-physics': '磁鐵怪', 'mob-flask': '燒瓶怪', 'mob-case': '公事包怪', 'mob-drop': '墨水精',
  chest: '限時寶箱', prize: '成績寶箱', gate: '還沒開的門', letter: '飛來的信', slime: '月曆史萊姆',
};

// "第 2／3 節" while in class, "連續 3 節" before it, '' when it can't be told.
function periodsOf(h, env) {
  const st = env.ctx.status || {};
  const b = [st.current, st.nextToday, st.next].find((x) => x && x.course && h.id === `class:${x.dateKey}:${x.course.id}`);
  const keys = b ? [...String(b.periods || '')] : [];
  if (!keys.length) return '';
  if (h.kind !== 'now') return keys.length > 1 ? `連續 ${keys.length} 節` : '只有 1 節';
  const table = (env.ctx.courses && env.ctx.courses.periods) || {};
  const min = T.parts(env.now).minutes;
  const n = keys.filter((k) => table[k] && T.toMinutes(table[k][0]) <= min).length;
  return `第 ${Math.max(1, n)}／${keys.length} 節`;
}

const isTime = (s) => /^\d{1,2}:\d{2}$/.test(s);

// What stands in the countdown's place when there is nothing to count by the second. → [big, unit, label]
function still(h) {
  const verb = { exam: '後開戰', term: '後開學', deadline: '後截止', event: '後出發', review: '後開獎', opening: '後開搶' }[h.kind] || '後到';
  if (h.unit) return [h.big, h.unit, h.rest ? '剩餘假期' : h.kind === 'free' ? '全部通關' : verb];
  if (isTime(h.big)) return [h.big, '', h.day === '今天' ? h.label : h.day];
  return [h.big, '', h.kind === 'exam' ? (/全天/.test(h.when) ? '全天考試' : '就要開戰') : h.kind === 'free' ? '和平的一天' : h.label];
}

// What finishing it is worth: an exam pays when it is over, the rest when it is ticked off.
const gainOf = (i) => (i.kind === 'exam' ? (i.tentative || /暫定/.test(i.type || '') ? 0 : EXAM_XP) : i.canDone ? xpFor(i.id) : 0);

// List item → { tag, title, when, color, done: id to tick off, gain }
function quest(i) {
  const late = i.overdue;
  const rest = i.id === 'date:break';
  const when = late ? '過期' : i.until || i.from ? i.until || i.from : i.days >= 2 ? `${i.tentative ? '約 ' : ''}${i.days} 天` : `${i.tentative ? '可能' : ''}${dayOf(i)}${i.time ? ` ${i.time}` : ''}`;
  return {
    tag: rest ? '補給' : i.id === 'date:term' ? '新章' : i.id === 'setup:term' ? '新章' : TAG[i.kind] || '任務',
    title: rest ? '寒假回血' : i.title, when,
    color: rest ? C.green : late || i.color === 'red' ? C.red : i.days <= 1 && !i.tentative ? C.orange : C.yellow,
    url: i.url, tab: i.tab, done: i.canDone ? i.id : null, gain: gainOf(i),
  };
}

// ---------------------------------------------------------------- the three parts

const BAR = { bg: '#46338F', fg: C.white, onBg: C.yellow, onFg: '#22123F', r: 4, edge: ['#EDE8FF', 0.55], bw: 1.5, line: ['#EDE8FF', 0.4] };
const RAMP = {
  enemy: [['#FF9DB0', '#FF3B5C', '#A81238'], ['#FFD0A0', '#FF8A3B', '#B24A12']],
  time: [['#FFF3A8', '#FFC93E', '#B9780F']],
  low: [['#FF9DB0', '#FF3B5C', '#A81238']],
  mid: [['#FFF3A8', '#FFC93E', '#B9780F']],
  good: [['#C8FFD2', '#46D977', '#1C8A4A']],
};

function header(ui, f, env, w, corner, plate) {
  const { c } = ui;
  const h = f.hero;
  const rest = h.kind === 'term' || h.kind === 'free';
  const draw = (q) => {
    ui.space(q, 2);
    const a = ui.row(q, { h: 21 });
    if (h.kind === 'exam') { label(ui, a, 'BOSS', C.yellow, true); ui.space(a, 9); } else {
      ui.text(a, HEAD[h.kind] || '任務', 13, c(rest ? C.green : C.yellow), { weight: 'heavy' });
      ui.space(a, 8);
    }
    ui.text(a, fitted(h.kind === 'exam' || h.kind === 'opening' ? h.title : h.rest ? (h.nth ? `${h.restName}第 ${h.nth} 天` : `${h.restName}前一晚`) : rest ? h.label : h.name, INNER - 105 - (plate ? 20 : 0), 15, 0.62), 15, c(C.white), { weight: 'bold', scale: 0.6 });
    ui.space(a, 8);
    ui.fill(a);
    const gain = gainOf(h);
    if (plate) plateText(ui, a, plate);
    else if (gain) label(ui, a, `+${gain}`, C.green);
    // HP: how much time is left (or, on holiday, how rested you are)
    const v = hp(h);
    const ramp = rest ? (v < 0.25 ? RAMP.low : v < 0.6 ? RAMP.mid : RAMP.good) : h.kind === 'exam' ? RAMP.enemy : RAMP.time;
    const b = ui.row(q, { h: 12 });
    label(ui, b, 'HP', C.text);
    ui.space(b, 6);
    gauge(ui, b, v, 21, ramp);
    ui.fill(b);
    label(ui, b, pct(v), C.text);
    ui.fill(q);
    ui.tap(q, { url: h.url || env.link(h.tab) }, h.title);
  };
  frame(ui, w, corner, [{ h: 38, bg: FILL, draw }]);
}

// The monster's name, and for a class how many periods it takes. → [name, periods]
function plateOf(h, s, env) {
  if (!s.who || s.type === 'boss') return null;
  return [s.open ? '門開了' : NAME[s.who], s.type === 'mob' ? periodsOf(h, env) : ''];
}
function plateText(ui, parent, [name, n]) {
  ui.text(parent, name, 11.5, ui.c(C.yellow), { weight: 'bold', scale: 0.7 });
  if (!n) return;
  ui.space(parent, 6);
  ui.text(parent, n, 11.5, ui.c(C.text), { weight: 'semibold', scale: 0.7 });
}

// The latest treasures and the chest of the next exam, where nothing big stands in the picture.
const SLOT = { w: 43, h: 50, gap: 4 };
const farOff = (h, env) => !!h.target && h.target - env.now >= 10 * 3600000; // "13:20:00" needs the room of the fourth
function slotsOf(h, s, env) {
  if (s.who && s.type !== 'mob') return [];
  const { courses } = env.ctx;
  return shelf(env.ctx.game, (courses && courses.courses) || [], { n: farOff(h, env) ? 3 : 4, max: 4.05 });
}
function drawSlots(ui, env, parent, list) {
  const { c } = ui;
  const line = ui.row(parent, { gap: SLOT.gap });
  for (const x of list) {
    const chest = x.kind === 'chest';
    const q = ui.col(line, { w: SLOT.w, h: SLOT.h, r: 4, bg: c(FILL, 0.84), border: c(chest ? C.yellow : '#6E5BB0'), bw: chest ? 2 : 1.5 });
    ui.space(q, 3);
    ui.centered(q, (r) => loot.picture(ui, r, x.item, PX));
    ui.fill(q);
    ui.centered(q, (r) => ui.text(r, chest ? x.when : x.exam, 9.5, c(chest ? C.yellow : C.text), { weight: 'semibold', scale: 0.7 }));
    ui.space(q, 3);
    ui.tap(q, { url: env.link('tools') }, chest ? `寶箱：${x.name}` : x.name);
  }
}

// Between the windows (144 pt on the user's phone): countdown, thought and hero left, monster right.
function picture(ui, f, env, w, s, haveBg, slots) {
  const { c, sc } = ui;
  const h = f.hero;
  const line = ui.row(w, { align: 'bottom' });
  const go = { url: h.url || env.link(h.tab) };
  const hard = { color: c(h.kind === 'exam' || h.color === 'red' ? '#D81B3C' : '#4A2FB5'), radius: 0.01, x: 2, y: 2 };
  const soft = { color: c(INK), radius: 2, x: 0, y: 1 };

  // Beside the slots the words get just the room they need.
  const left = ui.col(line, slots.length ? { w: farOff(h, env) ? 139 : 121 } : {});
  const a = ui.col(left, {});
  ui.tap(a, go, h.title);
  ui.space(a, 5);
  const t = ui.row(a, { h: 31, align: 'bottom' });
  ui.space(t, 5);
  const [big, unit, note] = still(h);
  if (h.target) ui.timer(t, h.target, env.now, 26, c(C.white), { design: 'Monospaced', weight: 'heavy', shadow: hard, h: 31 });
  else {
    ui.text(t, big, 27, c(C.white), { weight: 'heavy', design: CJK.test(big) ? '' : 'Monospaced', shadow: hard, scale: 0.6 });
    if (unit) { ui.space(t, 5); ui.text(t, unit, 17, c(C.white), { weight: 'heavy', shadow: hard }); }
  }
  ui.fill(t);
  const u = ui.row(a, { h: 17 });
  ui.space(u, 6);
  ui.text(u, h.target ? (h.kind === 'exam' && h.verb === '後開始' ? '後開戰' : h.verb) : note, 12, c(C.text), { weight: 'bold', shadow: soft, scale: 0.7 });
  ui.fill(u);
  const said = justDone(env);
  const b = ui.col(left, {});
  bubble(ui, b, said || saying(h, env));
  if (said) ui.tap(b, { id: 'undo' }, '復原', env.link('agenda'));
  else ui.tap(b, go, h.title);
  ui.fill(left); // the student is part of the picture below the bubble
  if (!haveBg) {
    const me = ui.row(left, { h: 65 });
    ui.space(me, 4);
    mini(ui, me, 'hero');
    ui.fill(me);
  }
  if (!s.who && !slots.length) return;

  const m = ui.col(line, {});
  const plate = plateOf(h, s, env);
  if (slots.length) {
    ui.space(m, 6);
    const r = ui.row(m);
    ui.fill(r);
    drawSlots(ui, env, r, slots);
  } else if (plate) {
    ui.space(m, 6);
    const r = ui.row(m, { h: 20 });
    ui.fill(r);
    plateText(ui, ui.row(r, { h: 20, pad: [0, 7, 0, 7], r: 4, bg: c(FILL, 0.78) }), plate);
  }
  ui.fill(m);
  if (!s.who) return;
  const r = ui.row(m);
  ui.tap(r, go, h.title);
  ui.fill(r);
  const img = env.art[`rpg-${s.who}.png`];
  if (img) r.addImage(img).imageSize = new sc.Size(...SIZE[s.type]);
  else mini(ui, r, 'slime');
  // Centres the smaller ones where a boss would stand.
  if (s.type !== 'boss') ui.space(r, s.type === 'mob' ? 32 : 12);
}

// The student's own line: level, experience to the next one, days in a row with something done.
function status(ui, env, q) {
  const g = env.ctx.game;
  const [lv, xp, days] = [`Lv.${g.level}`, `${g.have}/${g.need}`, String(g.streak)];
  const flame = loot.maps.flame[0].length;
  const right = g.streak ? flame + 2 + lettersWidth(days) + 1 : flame; // in art pixels, before the words
  const word = g.streak ? '天' : '打勾點火';
  const free = Math.floor((INNER - right * PX - 3 - 11 * word.length - 8) / PX) - lettersWidth(lv) - lettersWidth(xp) - 7;
  const n = Math.max(6, Math.min(14, Math.floor((free - 3) / 5)));
  const a = ui.row(q, { h: 15 });
  const width = lettersWidth(lv) + 3 + gaugeWidth(n) + 3 + lettersWidth(xp) + 1;
  const cv = canvas(ui, width, 6);
  let x = letters(ui, cv, lv, 0, 0, C.yellow) + 3;
  paintGauge(ui, cv, x, g.need ? g.have / g.need : 0, n, RAMP.good);
  x += gaugeWidth(n) + 3;
  letters(ui, cv, xp, x, 0, C.text);
  a.addImage(cv.done()).imageSize = new ui.sc.Size(width * PX, 6 * PX);
  ui.space(a, 8);
  ui.fill(a);
  const fire = canvas(ui, right, 7);
  loot.paint(ui, fire, 'flame', 0, 0, PX, g.alive ? null : ui.c('#6E5BB0'));
  if (g.streak) letters(ui, fire, days, flame + 2, 1, g.alive ? C.white : C.dim);
  a.addImage(fire.done()).imageSize = new ui.sc.Size(right * PX, 7 * PX);
  ui.space(a, 3);
  ui.text(a, word, 11, ui.c(g.alive ? C.white : C.dim), { weight: 'bold', scale: 0.8 });
  ui.tap(q, { url: env.link('tools') }, '打王記分');
}

function checkbox(ui, parent) {
  const cv = canvas(ui, 6, 6);
  pixels(ui, cv, [[0, 0, 6], [0, 5, 6], [0, 1, 1, 4], [5, 1, 1, 4]], ui.c(C.white));
  parent.addImage(cv.done()).imageSize = new ui.sc.Size(6 * PX, 6 * PX);
}

const ROW = 16.8; // a line of Chinese at 12 pt
function orders(ui, f, env, q) {
  const { c } = ui;
  const h = f.hero;
  const a = ui.row(q, { h: 20.4 });
  const cv = canvas(ui, 5, 7);
  pixels(ui, cv, [[0, 0, 1], [0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 3], [0, 5, 2], [0, 6, 1]], c(C.yellow));
  const cur = a.addImage(cv.done());
  cur.imageSize = new ui.sc.Size(10, 14);
  ui.space(a, 6);
  const [main, aside] = order(h);
  ui.text(a, fitted(main, INNER - 16 - (aside ? Math.min(110, estimate(aside, 11)) + 6 : 0), 14.5, 0.64), 14.5, c(C.white), { weight: 'bold', scale: 0.62 });
  if (aside) { ui.space(a, 6); ui.text(a, fitted(aside, 110, 11, 0.72), 11, c(h.placeNote === '教室有改' ? C.orange : C.dim), { weight: 'semibold', scale: 0.7 }); }
  ui.fill(a);
  ui.tap(a, { url: h.url || env.link(h.tab) }, h.title);

  const rows = f.items.map(quest);
  const last = [];
  const wx = f.weather;
  if (wx) last.push({ tag: wx.need ? '裝備' : '天候', title: wx.need ? `雨傘　${wx.rain || ''}` : `${wx.text}　${wx.umbrella}`, when: wx.range, color: wx.need ? C.orange : C.cyan, tab: 'weather' });
  const lines = [...rows.slice(0, 3 - last.length), ...last];
  const more = (l) => { if (lines.length < 3) lines.splice(lines.length - last.length, 0, l); };
  if (!rows.length) more({ tag: '任務', title: '目前沒有任務', when: '', color: C.yellow, tab: 'agenda' });
  if (f.notice) more({ tag: '告示', title: String(f.notice.short).split(/ [-–—] /)[0], when: f.noticeCount > 1 ? `${f.noticeCount} 則` : '', color: C.yellow, url: f.notice.url });
  const term = env.ctx.term;
  if (term) more({ tag: '旅程', title: term.text || '這學期', when: `${term.week}／${term.total} 週`, color: C.cyan, tab: 'class' });
  for (const l of lines.slice(0, 3)) {
    const r = ui.row(q, { h: ROW });
    const s = ui.row(r, { w: 30, h: ROW });
    if (l.done) {
      checkbox(ui, s);
      ui.tap(s, { id: `done:${l.done}` }, `完成：${l.title}`, env.link('agenda'));
    } else ui.text(s, l.tag, 11, c(C.dim), { weight: 'bold' });
    ui.fill(s);
    const b = ui.row(r, { h: ROW });
    ui.text(b, fitted(l.title, INNER - 38 - (l.gain ? 34 : 0) - estimate(l.when, 12, 'bold'), 12, 0.78, 'semibold'), 12, c(C.text), { weight: 'semibold', scale: 0.74 });
    ui.space(b, 6);
    ui.fill(b);
    if (l.gain) { label(ui, b, `+${l.gain}`, C.green); if (l.when) ui.space(b, 7); }
    if (l.when) ui.text(b, l.when, 12, c(l.color), { weight: 'bold' });
    ui.tap(b, { url: l.url || env.link(l.tab || 'agenda') }, l.title);
  }
  ui.fill(q);
}

function skin(ui) {
  const { c } = ui;
  return { bg: c('#150C2B'), card: c('#21143F'), text: c(C.white), sec: c('#C9BEEE'), ter: c('#9384C6'), accent: c(C.yellow), bar: BAR, border: c('#EDE8FF'), bw: 2, r: 6 };
}

function render(ui, f, env) {
  const { c } = ui;
  const s = stage(f.hero, env.day);
  const w = new ui.sc.ListWidget();
  w.setPadding(12, 12, 12, 12);
  const bg = env.art[`rpg-bg-${s.bg}.png`];
  if (bg) w.backgroundImage = bg;
  else w.backgroundGradient = ui.gradient([[0, c('#1C1140')], [0.55, c('#3B2468')], [0.56, c('#241647')], [1, c('#140B2C')]]);
  const corner = corners(ui);
  // Until its picture is here, a bigger monster stands in and needs the room of the treasures.
  const slots = s.who && !env.art[`rpg-${s.who}.png`] ? [] : slotsOf(f.hero, s, env);
  header(ui, f, env, w, corner, slots.length ? plateOf(f.hero, s, env) : null);
  picture(ui, f, env, w, s, !!bg, slots);
  frame(ui, w, corner, [{ h: 15, bg: BAND, draw: (q) => status(ui, env, q) }, { h: 71, bg: FILL, draw: (q) => orders(ui, f, env, q) }]);
  ui.space(w, 7);
  env.bar(w, BAR);
  return w;
}

module.exports = { art: (f, env) => files(stage(f.hero, env.day)), skin, render, stage, files, hp, periodsOf, gainOf, slotsOf, CAST, SIZE };
