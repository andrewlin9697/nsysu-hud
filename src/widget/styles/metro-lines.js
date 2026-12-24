'use strict';
// 捷運路線圖, the pure part: four maps, which things become stations, where the red line runs and where
// the names go. Every line runs at a multiple of 45°, so a shape is its extent along four axes (x, y,
// x+y, x−y), and two shapes are clear of each other when one of the four keeps them apart.

const { estimate, clip } = require('../draw');
const { itemName, whenShort, em, CJK_RE } = require('./shorten');

const W = 352;
const H = 351;
const MAIN = 24; // the orange line
const THIN = 11; // the other lines
const EDGE = 2.5; // the dark edge where lines cross
const AREA = { x0: 15, x1: 337, y0: 109, y1: 306 }; // names stay between the sign and the buttons
const WX = { y0: 283, y1: 303 };
const NAME = [12.5, 11.5]; // a long name may be a little smaller
const WHEN = 11;
const SPOT = 9.5; // radius of a station with its edge
const CROSS = 12.5; // … of one on the red line
const HERO = 25;
const TRAIN = 23; // half its length
const R2 = Math.SQRT2;
const CJK_ALL = /[\u2E80-\u9FFF\uF900-\uFAFF\uFF00-\uFFEF…]/g;
// Chinese is one em wide in every weight; only the rest has to be estimated.
function widthOf(str, size) {
  const rest = String(str).replace(CJK_ALL, '');
  return (String(str).length - rest.length) * size + estimate(rest, size, 'bold');
}

// ---------------------------------------------------------------- shapes

const box = (x0, y0, x1, y1) => [x0, x1, y0, y1, x0 + y0, x1 + y1, x0 - y1, x1 - y0];
const disc = (x, y, r) => [x - r, x + r, y - r, y + r, x + y - r * R2, x + y + r * R2, x - y - r * R2, x - y + r * R2];
const CAP = 5; // lines reach a little beyond their corners
function strip([ax, ay], [bx, by], width) {
  const h = width / 2 + EDGE;
  const [flat, tall] = [ay === by, ax === bx];
  const [gx, gy] = [flat ? CAP : tall ? h : h / R2 + CAP, tall ? CAP : flat ? h : h / R2 + CAP];
  const [gu, gv] = flat || tall ? [h + CAP, h + CAP] : (bx - ax) * (by - ay) > 0 ? [CAP * R2, h * R2] : [h * R2, CAP * R2];
  const span = (p, q, g) => [Math.min(p, q) - g, Math.max(p, q) + g];
  return [...span(ax, bx, gx), ...span(ay, by, gy), ...span(ax + ay, bx + by, gu), ...span(ax - ay, bx - by, gv)];
}
const strips = (pts, width) => pts.slice(1).map((p, i) => strip(pts[i], p, width));
const hit = (a, b, gap = 0) => a[0] < b[1] + gap && b[0] < a[1] + gap && a[2] < b[3] + gap && b[2] < a[3] + gap
  && a[4] < b[5] + gap * R2 && b[4] < a[5] + gap * R2 && a[6] < b[7] + gap * R2 && b[6] < a[7] + gap * R2;

// A line with round corners: { cmds for the canvas, pts and at[] = distance of each point from the start }
function course(points, radius) {
  const cmds = [['M', ...points[0]]];
  const pts = [points[0]];
  for (let i = 1; i < points.length - 1; i++) {
    const [p, q, r] = [points[i - 1], points[i], points[i + 1]];
    const unit = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
    const [u, v] = [unit(q, p), unit(q, r)];
    const d = radius * Math.tan((Math.PI - Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1])))) / 2);
    const [a, b] = [[q[0] + u[0] * d, q[1] + u[1] * d], [q[0] + v[0] * d, q[1] + v[1] * d]];
    cmds.push(['L', ...a], ['Q', ...q, ...b]);
    for (let k = 0; k <= 8; k++) { const t = k / 8; pts.push([0, 1].map((n) => (1 - t) * (1 - t) * a[n] + 2 * t * (1 - t) * q[n] + t * t * b[n])); }
  }
  pts.push(points[points.length - 1]);
  cmds.push(['L', ...points[points.length - 1]]);
  const at = [0];
  for (let i = 1; i < pts.length; i++) at.push(at[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { cmds, pts, at };
}

// [x, y, direction x, direction y] at a distance along a course
function along(road, s) {
  let i = 1;
  while (i < road.pts.length - 1 && road.at[i] < s) i += 1;
  const [a, b] = [road.pts[i - 1], road.pts[i]];
  const l = road.at[i] - road.at[i - 1] || 1;
  const t = (s - road.at[i - 1]) / l;
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, (b[0] - a[0]) / l, (b[1] - a[1]) / l];
}
// How far along a course a point on it lies.
function distanceTo(road, [x, y]) {
  let best = [1e9, 0];
  for (let i = 1; i < road.pts.length; i++) {
    const [a, b] = [road.pts[i - 1], road.pts[i]];
    const l = road.at[i] - road.at[i - 1] || 1;
    const t = Math.max(0, Math.min(1, ((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / (l * l)));
    const d = Math.hypot(a[0] + (b[0] - a[0]) * t - x, a[1] + (b[1] - a[1]) * t - y);
    if (d < best[0]) best = [d, road.at[i - 1] + t * l];
  }
  return best[1];
}
// '-', '/' or '\': which way the line runs there
const wayOf = ([, , dx, dy]) => (Math.abs(dy) < 0.38 ? '-' : dx * dy > 0 ? '\\' : '/');

// ---------------------------------------------------------------- the four maps

// Drawn with the hero early on the line. When several things come before it the map is mirrored, so the
// hero stands near the end. exit: the corner of the yellow sign that stays put; time: left edge and top
// of its line; near: a station before the hero; spots: 1–4 after it. Mirrored: far: 1–3 before, tail: 1–2 after;
// turned: what isn't simply mirrored then, because the corner with the weather stays at the left.
const MAPS = [
  { // up to the hero, then down to the right
    main: [[-24, 214], [62, 214], [100, 176], [174, 176], [253, 255], [376, 255]], hero: [138, 176], exit: [120, 151, 'r', 'b'], time: [168, 108],
    near: [[[81, 195]]], spots: [[[277, 255]], [[215, 217], [302, 255]], [[212, 214], [275, 255], [327, 255]], [[201, 203], [231, 233], [277, 255], [328, 255]]],
    far: [[[220, 222]], [[266, 255], [207, 209]], [[272, 255], [234, 236], [202, 204]]], tail: [[[81, 195]], [[84, 192], [30, 214]]],
    lines: [[0, [[-24, 132], [94, 132], [138, 176]]], [1, [[-24, 266], [168, 266], [200, 298], [200, 375]]]], sea: [[-2, 250], [80, 250], [181, 351], [-2, 351]],
  },
  { // a long climb, then straight along the top
    main: [[-24, 262], [66, 262], [172, 156], [376, 156]], hero: [130, 198], exit: [109, 175, 'r', 'b'], time: [170, 198],
    near: [[[85, 243]]], spots: [[[256, 156]], [[214, 156], [298, 156]], [[204, 156], [262, 156], [320, 156]], [[196, 156], [242, 156], [287, 156], [332, 156]]],
    far: [[[236, 156]], [[264, 156], [204, 156]], [[270, 156], [230, 156], [190, 156]]], tail: [[[32, 262]], [[86, 242], [28, 262]]],
    lines: [[0, [[-24, 198], [130, 198]]], [1, [[376, 279], [222, 279], [190, 311], [190, 375]]], [2, [[376, 293], [229, 293], [204, 318], [204, 375]]]], sea: [[-2, 262], [95, 262], [184, 351], [-2, 351]],
    turned: { lines: [[0, [[376, 198], [222, 198]]], [1, [[222, 198], [206, 198], [206, 375]]]], sea: [[-2, 268], [100, 268], [183, 351], [-2, 351]] },
  },
  { // low at first, then up to the right
    main: [[-24, 256], [214, 256], [304, 166], [376, 166]], hero: [142, 256], exit: [142, 229, 'c', 'b'], time: [18, 108],
    near: [[[84, 256]]], spots: [[[256, 214]], [[236, 234], [326, 166]], [[192, 256], [256, 214], [326, 166]], [[190, 256], [238, 232], [274, 196], [331, 166]]],
    far: [[[250, 220]], [[276, 194], [236, 234]], [[287, 183], [259, 211], [231, 239]]], tail: [[[80, 256]], [[92, 256], [40, 256]]],
    lines: [[0, [[-24, 190], [142, 190], [142, 256]]], [1, [[376, 284], [260, 284], [233, 311], [233, 375]]]], sea: [[-2, 256], [100, 256], [195, 351], [-2, 351]],
    turned: { lines: [[0, [[376, 190], [210, 190], [210, 256]]], [1, [[376, 290], [252, 290], [231, 311], [231, 375]]]], sea: [[-2, 264], [96, 264], [183, 351], [-2, 351]] },
  },
  { // along the top, then down
    main: [[-24, 150], [214, 150], [304, 240], [376, 240]], hero: [142, 150], exit: [142, 177, 'c', 't'], time: [18, 209],
    near: [[[84, 150]]], spots: [[[256, 192]], [[236, 172], [326, 240]], [[192, 150], [256, 192], [326, 240]], [[190, 150], [238, 174], [274, 210], [328, 240]]],
    far: [[[250, 186]], [[276, 212], [236, 172]], [[287, 223], [259, 195], [231, 167]]], tail: [[[80, 150]], [[92, 150], [40, 150]]],
    lines: [[0, [[-24, 206], [142, 206], [142, 150]]], [1, [[376, 297], [295, 297], [281, 311], [281, 375]]]], sea: [[-2, 272], [100, 272], [179, 351], [-2, 351]],
  },
];

// ---------------------------------------------------------------- what stops where

const isMarket = (i) => i.kind === 'macro' || i.kind === 'market';
const isRunning = (h) => h.kind === 'now' || h.verb === '後結束';

/** The things on the line, in order of time. → { before, after, far } */
function stops(f) {
  const h = f.hero;
  const running = isRunning(h);
  const early = (i) => i.overdue || (h.target ? i.at < h.target : i.days < h.days);
  const late = f.items.find((i) => i.overdue);
  const plain = f.items.filter((i) => !isMarket(i) && (!i.overdue || (i === late && !running)));
  // One thing from the stock market: big news first, if it is not too far away.
  const news = f.items.find((i) => i.kind === 'macro' && i.days <= 30) || f.items.find(isMarket) || null;
  const first = plain.filter((i) => !running && early(i));
  const rest = plain.filter((i) => !first.includes(i));
  const newsFirst = !!news && !running && early(news);
  const far = newsFirst || first.length >= 2; // only the long side has room for the red line
  const [a, b] = far ? [3, 2] : [1, 4];
  const line = (list, room, mine) => [...list.slice(0, room - (mine ? 1 : 0)), ...(mine ? [news] : [])].sort((x, y) => x.at - y.at || x.rank - y.rank);
  return { before: line(first, a, newsFirst), after: line(rest, b, !!news && !newsFirst), far };
}

// Shorter still, when there is no room for more.
const LESS = [[/^高鐵.*開賣$/, '高鐵開賣'], [/^選課\s*(?=初選|加退選)/, ''], [/圖書館的/, ''], [/^(\d+ 月營收).*$/, '$1']];
function cutTo(s, max) {
  const t = clip(s, max, 1, 'bold').slice(0, -1);
  const gap = t.lastIndexOf(' ');
  return `${(gap > 3 && /[A-Za-z]$/.test(t) && /^[A-Za-z]/.test(s.slice(t.length)) ? t.slice(0, gap) : t).trim()}…`; // whole English words
}

// From the longest name to the shortest that still says something: [{ text, cost }]. Cutting comes last.
function namesOf(i, courses) {
  const out = [];
  const fits = (s, max) => em(s, 'bold') <= max * 1.05 + 0.2;
  const named = i.kind === 'market' ? { ...i, short: i.title.replace(/(營收公布)期限$/, '$1') } : i;
  [8.2, 7.2, 6.2, 5.2, 4.3].forEach((max, n) => {
    let text = itemName(named, max, courses);
    if (!fits(text, max)) text = LESS.reduce((x, [re, to]) => (fits(x, max) ? x : x.replace(re, to)), text);
    const cut = !fits(text, max);
    if (cut) text = cutTo(text, max);
    if (!out.some((x) => x.text === text)) out.push({ text, cost: n * 2.2 + (cut ? 9 : 0) });
  });
  return out;
}

/** The words on the yellow sign: the room, or the date when there is none. → one or two lines, or [] */
function exitWords(h, target) {
  const width = (s) => estimate(s, 1, 'bold');
  const fold = (s) => {
    const cuts = [...s].map((ch, i) => i).filter((i) => i && (/\s/.test(s[i]) || s[i - 1] === '）'));
    const pair = cuts.map((i) => [s.slice(0, i).trim(), s.slice(i).trim()]).filter((p) => p[1]).sort((p, q) => Math.max(...p.map(width)) - Math.max(...q.map(width)))[0];
    return (width(s) <= 4.1 ? [s] : pair || [s]).map((x) => clip(x, 6, 1, 'bold'));
  };
  if (h.place) {
    const s = String(h.place).replace(/\s+/g, ' ').trim();
    if (h.placeNote === '教室有改') return [clip(s, 6, 1, 'bold'), '教室有改'];
    return fold(/^\d+\/\d+（/.test(s) ? s : s.replace(/\s*[（(][^（）()]*[）)]\s*/g, ' ').trim() || s);
  }
  const m = /(\d{1,2}\/\d{1,2})(?:（(.)）|\s+(到期))/.exec(target || h.when || '');
  return m && m[1] !== h.big ? [m[1], m[3] || `週${m[2]}`] : [];
}

// ---------------------------------------------------------------- names next to stations

// Every place a name could go: under or over a flat line, on either side of a climbing one.
function options(s) {
  const out = [];
  const off = MAIN / 2 + EDGE + 3;
  for (const { text: name, cost: loss } of s.names) for (const size of NAME) {
    for (const lines of s.when ? [2, 1] : [1]) {
      const [a, b] = [widthOf(name, size), s.when ? widthOf(s.when, lines === 2 ? WHEN : size) : 0];
      const w = Math.ceil(lines === 2 ? Math.max(a, b) : a + (b ? b + 4 : 0)) + 1;
      const h = lines === 2 ? 26 : 14;
      const base = loss + (size < NAME[0] ? 1.2 : 0) + (lines === 1 && s.when ? 4 : 0);
      const push = (side, x0, y0, align, cost) => {
        if (x0 >= AREA.x0 && x0 + w <= AREA.x1 && y0 >= AREA.y0 && y0 + h <= AREA.y1) out.push({ kind: `${name}|${lines}|${side}`, name, size, lines, align, x0, y0, w, h, cost: base + cost, shape: box(x0, y0, x0 + w, y0 + h) });
      };
      for (const way of s.ways) if (way === '-') {
        for (const [y0, c] of [[s.y + off, 0], [s.y - off - h, 0.4]]) {
          for (const part of [0, 0.2, -0.2, 0.4, -0.4]) { // centred, or moved to one side
            const x0 = Math.min(AREA.x1 - w, Math.max(AREA.x0, s.x - w / 2 + part * w));
            const moved = x0 - (s.x - w / 2);
            if (Math.abs(moved) < w / 2 - 3) push(c, x0, y0, moved > 1 ? 'left' : moved < -1 ? 'right' : 'center', c + Math.abs(moved) * 0.06);
          }
          push(c, s.x + CROSS, y0, 'left', c + 2.6); // beside a line that crosses here
          push(c, s.x - CROSS - w, y0, 'right', c + 2.6);
        }
      } else {
        const q = off * R2;
        for (const dy of [0, -5, 5, -10, 10, -15, 15, -20, 20, -26, 26, -32, 32]) {
          const y0 = s.y + dy - h / 2;
          const [right, left] = way === '\\' ? [s.x - s.y + q + y0 + h, s.x - s.y - q + y0] : [s.x + s.y + q - y0, s.x + s.y - q - y0 - h];
          const [x0, x1] = [Math.max(right, s.x + s.r + 4), Math.min(left, s.x - s.r - 4)];
          push('r', x0, y0, 'left', Math.abs(dy) * 0.13 + (x0 - s.x - 14) * 0.12);
          push('l', x1 - w, y0, 'right', Math.abs(dy) * 0.13 + (s.x - x1 - 14) * 0.12 + 0.3);
        }
      }
    }
  }
  return out;
}

const cheap = (a, b) => a.cost - b.cost;

// The cheapest set of places that keeps the names clear of `lines` and of each other; null if there is none.
// The list runs along the line, so names that could meet are tried one after the other.
function settle(choices, lines) {
  // A few of every kind (name, one or two lines, side), so that short names are tried as well.
  const lists = choices.map((c) => { const n = {}; return c.filter((o) => (n[o.kind] || 0) < 4 && !lines.some((b) => hit(o.shape, b, 2)) && (n[o.kind] = (n[o.kind] || 0) + 1)).slice(0, 60); });
  if (lists.some((l) => !l.length)) return null;
  const least = lists.map((l, i) => lists.slice(i).reduce((sum, q) => sum + q[0].cost, 0)); // the rest costs at least this
  const picked = [];
  let best = null;
  let steps = 0;
  const go = (k, cost) => {
    if (k === lists.length) { best = { cost, picked: picked.slice() }; return; }
    for (const o of lists[k]) {
      steps += 1;
      if ((best && cost + o.cost + (least[k + 1] || 0) >= best.cost) || steps > 2500) return;
      let free = true;
      for (let i = k - 1; free && i >= 0; i--) free = !hit(picked[i].shape, o.shape, 4);
      if (!free) continue;
      picked[k] = o;
      go(k + 1, cost + o.cost);
    }
  };
  go(0, 0);
  return best;
}

// ---------------------------------------------------------------- the red line

// The lower corners of the LED sign: a line may pass behind the sign, but not peep out beside it.
const CORNERS = [box(19, 90, 28, 103), box(324, 90, 333, 103)];

// Ways for the red line through a station: out of the picture on one or two sides, never through
// `solid` and never touching the orange line again. The longest come first.
function redWays(s, solid, orange) {
  const [x, y] = [s.x, s.y];
  const arms = [];
  const add = (dir, pts) => {
    const [p1, p2] = pts;
    const skip = 15 / Math.max(15, Math.hypot(p2[0] - x, p2[1] - y)); // its first bit is under the station
    const parts = strips([[x + (p2[0] - x) * skip, y + (p2[1] - y) * skip], ...pts.slice(1)], THIN);
    const own = disc(...p1, 1);
    if (parts.some((p, i) => solid.some((b) => hit(p, b, 3)) || orange.some((b) => !(i === 0 && hit(b, own)) && hit(p, b, 3)))) return;
    const seen = pts.slice(1).reduce((sum, p, i) => {
      const q = pts[i];
      const n = 12;
      const l = Math.hypot(p[0] - q[0], p[1] - q[1]) / n;
      for (let k = 0; k < n; k++) { const [a, b] = [q[0] + ((p[0] - q[0]) * k) / n, q[1] + ((p[1] - q[1]) * k) / n]; if (a > 0 && a < W && b > 106 && b < 308) sum += l; }
      return sum;
    }, 0);
    arms.push({ dir, pts, seen, bends: pts.length - 2 });
  };
  add('N', [[x, y], [x, 94]]);
  add('S', [[x, y], [x, 375]]);
  if (s.ways[0] !== '-') { add('E', [[x, y], [376, y]]); add('W', [[x, y], [-24, y]]); }
  for (const d of [26, 31, 40, 54, 68, 82, 96, 111]) {
    for (const side of [1, -1]) {
      const wide = side > 0 ? 376 - x : x + 24;
      const up = Math.min(wide, y - d - 94);
      const down = Math.min(wide, 375 - y - d);
      if (up > 20) add('N', [[x, y], [x, y - d], [x + side * up, y - d - up]]);
      if (down > 24) add('S', [[x, y], [x, y + d], [x + side * down, y + d + down]]);
    }
  }
  const ways = arms.map((a) => ({ dir: a.dir, arms: [a.pts], seen: a.seen, bends: a.bends }));
  for (const a of arms) for (const b of arms) if ((a.dir === 'N' && b.dir === 'S') || (a.dir === 'W' && b.dir === 'E')) ways.push({ dir: a.dir + b.dir, arms: [a.pts, b.pts], seen: a.seen + b.seen, bends: a.bends + b.bends });
  const kept = {}; // a few of every kind, as each leaves other places free for the names
  return ways.map((r) => ({ ...r, cost: 7 - Math.min(7, r.seen / 30) + r.bends * 0.5 })).sort((a, b) => a.cost - b.cost).filter((r) => { kept[r.dir] = (kept[r.dir] || 0) + 1; return kept[r.dir] <= 3; });
}

const heading = (a, b) => `${Math.sign(b[0] - a[0]) * Math.sign(b[1] - a[1])}${a[0] === b[0] ? 'v' : a[1] === b[1] ? 'h' : ''}`;
// Two lines on top of each other for a while, instead of crossing.
const together = (p, q) => p.some((a, i) => i && q.some((b, j) => j && heading(p[i - 1], a) === heading(q[j - 1], b) && hit(strip(p[i - 1], a, THIN), strip(q[j - 1], b, THIN), 1)));

// ---------------------------------------------------------------- the whole picture

/**
 * o: { courses, wx: width of the weather, target: "12/24（四）" of the hero }
 * → { far, road, hero, exit, time, train, now, stations, red, lines, sea, right: the weather is there, fixed } in points
 */
function plan(f, day, o = {}) {
  const spec = MAPS[day % MAPS.length];
  const h = f.hero;
  const s = stops(f);
  const turn = s.far ? ([x, y]) => [W - x, y] : (p) => p;
  const main = s.far ? spec.main.map(turn).reverse() : spec.main;
  const road = course(main, 16);
  const [hx, hy] = turn(spec.hero);
  const orange = strips(main, MAIN);

  const words = exitWords(h, o.target);
  const [ew, eh] = [Math.max(36, Math.ceil(Math.max(0, ...words.map((t) => widthOf(t, 12))) + 13)), words.length * 15 + 8];
  const [ex, ey] = turn(spec.exit);
  const exit = words.length ? { words, w: ew, h: eh, x: spec.exit[2] === 'c' ? ex - ew / 2 : s.far ? ex : ex - ew, y: spec.exit[3] === 'b' ? ey - eh : ey } : null;
  const size = CJK_RE.test(h.big) ? 46 : 54;
  const tw = Math.min(168, estimate(h.big, size, 'heavy') + (h.unit ? 28 : 0));
  const time = { x: s.far ? W - spec.time[0] - tw : spec.time[0], y: spec.time[1], w: tw, size, right: s.far };

  const place = (item, [x, y], side) => ({ item, side, x, y, market: isMarket(item), r: isMarket(item) ? CROSS : SPOT, names: namesOf(item, o.courses), when: item.overdue ? '已過期' : whenShort(item), ways: [wayOf(along(road, distanceTo(road, [x, y])))] });
  const put = (list, spots, side) => list.map((item, i) => place(item, turn(spots[list.length - 1][i]), side));
  const stations = [...put(s.before, s.far ? spec.far : spec.near, 'before'), ...put(s.after, s.far ? spec.tail : spec.spots, 'after')];

  // The train rolls towards the hero as time runs out, but not past a station before it.
  const from = main[1][0] < 60 ? 49 : 57;
  const stop = !s.far && s.before.length ? distanceTo(road, [stations[0].x, stations[0].y]) - SPOT - 3 : distanceTo(road, [hx, hy]) - HERO - 1;
  const gone = s.far ? 0 : isRunning(h) ? 1 : Math.max(0, Math.min(1, h.progress || 0));
  const train = from + Math.max(0, stop - TRAIN - 2.5 - from) * gone;
  const body = along(road, train);
  const [sea, others, right] = s.far && spec.turned ? [spec.turned.sea, spec.turned.lines, false] : [spec.sea.map(turn), spec.lines.map(([tone, pts]) => [tone, pts.map(turn)]), s.far];

  const solid = [
    box(time.x - 2, time.y + 11, time.x + time.w + 2, time.y + 55), disc(hx, hy, HERO), ...[-14, 0, 14].map((d) => disc(...along(road, train + d).slice(0, 2), 13)),
    ...(exit ? [box(exit.x - 1, exit.y - 1, exit.x + exit.w + 1, exit.y + exit.h + 1)] : []),
    ...(o.wx ? [right ? box(W - 18 - o.wx, WX.y0, W - 16, WX.y1) : box(16, WX.y0, 18 + o.wx, WX.y1)] : []),
  ];
  const dots = stations.map((q) => disc(q.x, q.y, q.r));
  const here = wayOf(body);
  const bent = here !== '-' && [-16, 16].some((d) => wayOf(along(road, train + d)) !== here);
  const now = { names: [{ text: '現在', cost: 0 }], when: '', x: body[0], y: body[1], r: 0, ways: here === '-' ? ['-'] : bent ? [here, '-'] : [here] };
  const extra = others.map(([tone, pts]) => ({ tone, pts }));
  const cross = stations.find((q) => q.market);
  const around = [...solid, ...dots.filter((d, i) => stations[i] !== cross)];
  const free = cross ? redWays(cross, [...around, ...CORNERS], orange) : [{ arms: [], cost: 0 }];
  const ways = free.length ? free : redWays(cross, around, orange);

  // Everything if it fits; then without the other lines, without 「現在」, at last with one thing less.
  const still = [...solid, ...dots, ...orange];
  const [where, ...choices] = [now, ...stations].map((q) => options(q).filter((x) => !still.some((d) => hit(x.shape, d, 2))).sort(cheap));
  const all = [where, ...choices];
  let best = null;
  for (const [lines, list] of [[extra, all], [extra.slice(0, 1), all], [extra.slice(1), all], [extra, choices], [[], all], [[], choices]]) {
    const loss = (extra.length - lines.length) * 6 + (list === all ? 0 : 9); // rather one line less than a name cut short
    if (list.some((l) => !l.length) || (best && loss >= best.cost)) continue;
    const beside = lines.flatMap((l) => strips(l.pts, THIN));
    for (const way of ways) {
      if (best && way.cost + loss >= best.cost) break; // they come cheapest first
      if (lines.some((l) => way.arms.some((a) => together(l.pts, a)))) continue;
      const red = way.arms.flatMap((a) => strips(a, THIN));
      const got = settle(list, [...beside, ...red]);
      const cost = got && got.cost + way.cost + loss;
      if (got && (!best || cost < best.cost)) best = { cost, picked: list === all ? [...got.picked.slice(1), got.picked[0]] : got.picked, red: way.arms, lines, fixed: [...still, ...beside, ...red] };
    }
  }
  if (!best) {
    const least = ways.length ? stations.map((q) => q.item).sort((x, y) => y.rank - x.rank)[0] : cross.item;
    return plan({ ...f, items: f.items.filter((i) => i !== least) }, day, o);
  }
  return {
    far: s.far, road, hero: [hx, hy], exit, time, train, now: best.picked[stations.length] || null, stations: stations.map((q, i) => ({ ...q, label: best.picked[i] })),
    red: best.red, lines: best.lines, sea, right, fixed: best.fixed,
  };
}

module.exports = { plan, stops, widthOf, exitWords, redWays, course, along, distanceTo, box, disc, strip, strips, hit, isMarket, isRunning, MAPS, W, H, MAIN, THIN, EDGE, NAME, WHEN, AREA, HERO, TRAIN };
