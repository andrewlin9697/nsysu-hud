'use strict';
// 星球軌道: today is the star in the corner and every coming thing a planet, the sooner the closer.
// Sky and planets are pictures (scripts/art/orbit.py, orbit_planets.py); orbits and names are drawn on
// one canvas behind the widget; title, big time, live countdown and buttons are native on top.

const { createCanvas, estimate, SCALE } = require('../draw');
const { itemName, whenShort, variantOf } = require('./shorten');
const { layout, W, H, STAR, RING, LINE, TOP, FOOT, SLACK } = require('./orbit-layout');

const PAD = { top: 16, side: 14, bottom: 12 };
const IN = 6; // text starts a little further in than the buttons
const NAME = 12.5;
const WHEN = 11;
const SHOWN = 5;

// ---------------------------------------------------------------- looks

// One sky per visit. star: colours from the edge to the middle, for when the picture is missing;
// day: the word on the star; bar: smoked glass that works on the star and on black.
const SKIES = [
  { id: 'gold', space: ['#07060F', '#141A46', '#4A1838'], star: ['#FF7A2B', '#FFC861', '#FFF6D8'], glow: '#FF7A35', day: '#3B1200', bar: ['#33233A', 0.68], accent: '#FFC36B', page: ['#12173E', '#0A0814', '#3A1420'] },
  { id: 'red', space: ['#05090D', '#0C4A4E', '#4A0E12'], star: ['#8E1408', '#E0431C', '#FF9A5A'], glow: '#F0401F', day: '#FFE9DC', bar: ['#2A2B33', 0.68], accent: '#7FE8DA', page: ['#0B3A3E', '#070A10', '#3C0D10'] },
  { id: 'blue', space: ['#040814', '#4A3413', '#0B2C6A'], star: ['#2E78F0', '#8CCBFF', '#FFFFFF'], glow: '#3F86FF', day: '#06225C', bar: ['#1C2C52', 0.70], accent: '#9CD2FF', page: ['#3A2A18', '#070A18', '#0C2A60'] },
  { id: 'violet', space: ['#0A0416', '#2B1F7A', '#5A1458'], star: ['#C23AA8', '#FF8FD0', '#FFF4FB'], glow: '#E04FC0', day: '#4A0A48', bar: ['#352052', 0.70], accent: '#FFB0E4', page: ['#241A66', '#0C0618', '#4A1048'] },
  { id: 'jade', space: ['#040B0C', '#0A4A44', '#3A3A0A'], star: ['#E0A02A', '#FFE07A', '#FFFFF4'], glow: '#C8B43A', day: '#3E2A00', bar: ['#1F3436', 0.70], accent: '#9CF0C4', page: ['#0A3C3C', '#060D10', '#2E2E0C'] },
  { id: 'eclipse', space: ['#05070E', '#14254A', '#38302C'], star: ['#101014', '#0A0A0D', '#08080A'], glow: '#FFE2BC', day: '#FFE9CF', bar: ['#2B2D3A', 0.72], accent: '#FFDDB0', page: ['#13224A', '#080A12', '#2C2624'], dark: true },
];

// ball: radius of the ball ÷ half the picture. body: [lit, middle, dark] for when the picture is missing.
const PLANETS = {
  lava: { ball: 66 / 80, glow: '#FF3A1C', tint: '#FFA28E', body: ['#FF9A7A', '#E8331F', '#3A0810'] },
  crimson: { ball: 66 / 80, glow: '#FF4A2E', tint: '#FFAA92', body: ['#FFC08A', '#D8372A', '#380810'] },
  rust: { ball: 66 / 80, glow: '#FF7A3C', tint: '#FFB78E', body: ['#FFC08A', '#C2602E', '#34140C'] },
  desert: { ball: 66 / 80, glow: '#FFB42E', tint: '#FFDB8E', body: ['#FFF0B8', '#DFA032', '#3E240A'] },
  striped: { ball: 66 / 80, glow: '#FFB070', tint: '#FFD6A8', body: ['#FFF2DC', '#D79A62', '#40200F'] },
  ringed: { ball: 34 / 80, glow: '#FFC878', tint: '#FFE0AC', body: ['#FFEBC0', '#E0AC62', '#46280E'], ringed: true },
  jade: { ball: 66 / 80, glow: '#3FE08A', tint: '#A6F2C2', body: ['#C8F5A8', '#2F9A5A', '#062A22'] },
  teal: { ball: 66 / 80, glow: '#3FE6CC', tint: '#9AF5E4', body: ['#C4FFEE', '#22A698', '#04303A'] },
  ocean: { ball: 66 / 80, glow: '#3F9BFF', tint: '#A2D3FF', body: ['#BCE6FF', '#2C7BE0', '#06184A'] },
  ice: { ball: 66 / 80, glow: '#8FDCFF', tint: '#C2ECFF', body: ['#FFFFFF', '#9CD0EC', '#1F4668'] },
  violet: { ball: 66 / 80, glow: '#A45CFF', tint: '#DABAFF', body: ['#FFD0F0', '#8E48D8', '#200A4C'] },
  moon: { ball: 66 / 80, glow: '#B8C0D8', tint: '#DCE2F0', body: ['#EDE8E0', '#8E8A86', '#201F24'] },
};

// Which planets a kind of thing can be; its id picks one, so the same thing keeps its planet every day.
const FAMILY = {
  exam: ['lava', 'crimson', 'rust'], deadline: ['desert'], review: ['moon'], todo: ['moon', 'desert'], class: ['ocean', 'jade', 'teal', 'violet', 'striped', 'ice'], now: ['ocean', 'jade', 'teal', 'violet', 'striped', 'ice'],
  event: ['jade', 'violet'], activity: ['violet', 'jade'], opening: ['ringed'], date: ['ringed', 'striped'], notice: ['ice'], market: ['striped', 'ice'], macro: ['teal'], term: ['ocean'], free: ['jade', 'violet'],
};
const FIXED = { 'date:term': 'ocean', 'date:break': 'ice', 'setup:term': 'moon' }; // back to earth; winter

const hash = (s) => [...String(s)].reduce((a, ch) => (a * 41 + ch.codePointAt(0)) % 1000003, 41);

function planetOf(o) {
  const id = String(o.id || o.title || o.kind || '');
  if (FIXED[id]) return FIXED[id];
  const key = /^class:/.test(id) ? id.split(':').pop() : id; // a course keeps its planet all term
  const list = FAMILY[o.kind] || FAMILY.event;
  return list[hash(key) % list.length];
}

const skyOf = (env) => SKIES[variantOf(env, SKIES.length)];
const mix = (a, b, t) => `#${[1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('')}`;

// ---------------------------------------------------------------- what is shown

const DAY = 86400000;
const clock = (s) => { const m = /^(\d{1,2}):(\d{2})$/.exec(s || ''); return m ? (m[1] * 60 + +m[2]) / 1440 : null; };

// Days from the start of today; things without a time count as the end of their day.
function timeOf(o, now) {
  if (o.overdue) return 0;
  const time = clock(o.time || (o.target ? o.big : null));
  if (o.target && !(o.days > 0) && o.target - now > DAY / 2 && time != null && time < 0.5) return 1 + time; // just after midnight
  return Math.max(0, o.days || 0) + (time == null ? 0.88 : time);
}

// A thing's names, longest first. A shorter one never loses the word that says what it is about.
const POINT = /作業|閱卷|期中|期末|小考|複習|截止|報名|預約|開賣|休市|營收|選課/;
function namesOf(item, courses) {
  const say = (max) => itemName(item, max, courses).replace(/營收公布期限$/, '營收');
  const names = [say(6.4)];
  const point = POINT.exec(names[0]);
  for (const max of [5.3, 4.3]) {
    const n = say(max);
    if (!names.includes(n) && estimate(n, 1) < estimate(names[names.length - 1], 1) && (!point || n.includes(point[0]))) names.push(n);
  }
  return names;
}

/** The planets of this picture, by time: [{ item, planet, t, r, ringed, names, when, widths }] */
function pick(f, env) {
  const h = f.hero;
  const t0 = h.target || h.days ? timeOf(h, env.now) : 0;
  const courses = (env.ctx && env.ctx.courses && env.ctx.courses.courses) || [];
  const far = !h.target && h.days >= 3;
  const all = (f.items || []).map((item) => ({ item, t: timeOf(item, env.now) }));
  // Two things at most fit between the star and a hero that comes soon; a hero weeks away has them all inside.
  const early = all.filter((x) => x.t < t0);
  const inner = far && early.length > 2 ? early.slice(0, SHOWN) : early.slice(0, 2);
  const outer = far && early.length > 2 ? [] : all.filter((x) => x.t >= t0).slice(0, SHOWN - inner.length);
  const list = [...inner, ...outer].sort((a, b) => a.t - b.t || a.item.at - b.item.at);
  return {
    t0,
    planets: list.map(({ item, t }, i) => {
      const planet = planetOf(item);
      const ringed = !!PLANETS[planet].ringed;
      const when = item.overdue ? '已過期' : whenShort(item);
      const names = namesOf(item, courses);
      const limit = 6.6 * NAME;
      const widths = names.map((n) => Math.ceil(Math.min(limit, Math.max(estimate(n, NAME, 'semibold'), estimate(when, WHEN, 'medium'))) + 3));
      const r = ringed ? 11 : Math.max(11, 15.5 - i * 0.9 + (item.kind === 'exam' ? 1 : 0));
      return { item, planet, t, r, ringed, names, when, widths };
    }),
  };
}

function art(f, env) {
  const { planets } = pick(f, env);
  return [`orbit-sky-${skyOf(env).id}.jpg`, ...new Set([planetOf(f.hero), ...planets.map((p) => p.planet)].map((n) => `orbit-${n}.png`))];
}

// ---------------------------------------------------------------- drawing

function dots(cv, ui, list, color) {
  if (!list.length) return;
  const p = new ui.sc.Path();
  for (const [x, y, r] of list) p.addEllipse(new ui.sc.Rect((x - r) * cv.S, (y - r) * cv.S, 2 * r * cv.S, 2 * r * cv.S));
  cv.g.addPath(p);
  cv.g.setFillColor(color);
  cv.g.fillPath();
}

// Light that fades outwards: circles of the same faint colour on top of each other.
function halo(cv, color, x, y, from, to, strength, steps = 20) {
  for (let i = 0; i < steps; i++) cv.circle(x, y, to + (from - to) * (1 - (i / (steps - 1)) ** 0.8), color(strength / steps));
}

// Without the pictures: glow, stars and a star, from circles.
function drawSky(cv, ui, sky) {
  const { c } = ui;
  const [deep, cold, warm] = sky.space;
  cv.rect(0, 0, W, H, c(deep));
  halo(cv, (a) => c(cold, a), 330, 24, 250, 20, 1.5, 26);
  halo(cv, (a) => c(warm, a), STAR.x, STAR.y, 390, STAR.r, 2.1, 44);
  halo(cv, (a) => c(sky.glow, a), STAR.x, STAR.y, STAR.r + 78, STAR.r - 4, 1.5, 56);
  let s = 11;
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const groups = [[], [], []];
  for (let i = 0; i < 130; i++) { const b = rnd() ** 2; groups[b < 0.2 ? 0 : b < 0.6 ? 1 : 2].push([rnd() * W, rnd() * H, 0.3 + b * 0.7]); }
  groups.forEach((g, i) => dots(cv, ui, g, c('#FFFFFF', [0.32, 0.5, 0.8][i])));
  const [edge, mid, core] = sky.star;
  if (sky.dark) halo(cv, (a) => c('#FFFFFF', a), STAR.x, STAR.y, STAR.r + 12, STAR.r - 1, 2.6, 26);
  for (let i = 0; i < 40; i++) {
    const t = i / 39;
    cv.circle(STAR.x, STAR.y, STAR.r * (1 - t * 0.92), c(t < 0.5 ? mix(edge, mid, t * 2) : mix(mid, core, t * 2 - 1)));
  }
}

// Without its picture: a ball lit from the lower left, from circles that shrink towards the light.
function drawBall(cv, ui, kind, x, y, r) {
  const { body, ringed } = PLANETS[kind];
  const [lit, mid, dark] = body;
  const n = Math.round(12 + r * 0.8);
  const ring = (from, to) => {
    const cmds = [];
    for (let i = 0; i <= 24; i++) {
      const a = from + ((to - from) * i) / 24;
      const [u, v] = [2.02 * r * Math.cos(a), 0.60 * r * Math.sin(a)];
      cmds.push([i ? 'L' : 'M', x + u * 0.94 + v * 0.342, y + u * 0.342 - v * 0.94]);
    }
    cv.line(cmds, ui.c(lit, 0.85), r * 0.26);
  };
  if (ringed) ring(0, Math.PI);
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const q = r * (1 - t * 0.86);
    cv.circle(x - (r - q) * 0.55, y + (r - q) * 0.50, q, ui.c(t < 0.45 ? mix(dark, mid, t / 0.45) : mix(mid, lit, (t - 0.45) / 0.55)));
  }
  if (ringed) ring(Math.PI, 2 * Math.PI);
}

function drawPlanet(cv, ui, env, kind, x, y, r) {
  const img = env.art[`orbit-${kind}.png`];
  if (!img) return drawBall(cv, ui, kind, x, y, r);
  const k = r / PLANETS[kind].ball;
  return cv.image(img, x - k, y - k, 2 * k, 2 * k);
}

// Dotted orbit, brightest around its planet; it leaves out names and planets.
function drawOrbit(cv, ui, p, avoid) {
  const groups = [[], [], [], [], [], []];
  const n = Math.floor((p.d * Math.PI) / 2 / 5.4);
  const here = Math.atan2(STAR.y - p.y, p.x - STAR.x);
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * (Math.PI / 2 + 0.02);
    const x = STAR.x + p.d * Math.cos(a);
    const y = STAR.y - p.d * Math.sin(a);
    if (x > W || y < 0) continue;
    const near = Math.min(...avoid.map((b) => Math.max(b.x - x, x - b.x - b.w, b.y - y, y - b.y - b.h)), 40);
    if (near < 2) continue;
    const k = (0.30 + 0.70 * Math.exp(-((((a - here) * p.d) / 62) ** 2))) * Math.min(1, near / 9) * Math.min(1, (y + 16) / 80);
    groups[Math.max(0, Math.min(5, Math.ceil(k * 6) - 1))].push([x, y, 0.72]);
  }
  groups.forEach((g, i) => dots(cv, ui, g, ui.c('#FFFFFF', (0.86 * (i + 1)) / 6)));
}

// The hero's orbit is a line of light, brightest around the planet.
function drawHeroOrbit(cv, ui, hero, tint, avoid) {
  const here = Math.atan2(STAR.y - hero.y, hero.x - STAR.x);
  const n = 64;
  for (let i = 0; i < n; i++) {
    const [a, b] = [(i / n) * (Math.PI / 2 + 0.04), ((i + 1) / n) * (Math.PI / 2 + 0.04)];
    const m = (a + b) / 2;
    const x = STAR.x + hero.d * Math.cos(m);
    const y = STAR.y - hero.d * Math.sin(m);
    if (x > W + 4 || y < -4 || Math.hypot(x - hero.x, y - hero.y) < hero.r + RING + 1.5) continue;
    const near = Math.min(...avoid.map((q) => Math.max(q.x - x, x - q.x - q.w, q.y - y, y - q.y - q.h)), 30);
    const alpha = 0.72 * Math.exp(-Math.abs(m - here) * 1.5) * Math.max(0, Math.min(1, (near - 1) / 12));
    if (alpha < 0.03) continue;
    const on = (t) => [STAR.x + hero.d * Math.cos(t), STAR.y - hero.d * Math.sin(t)];
    cv.line([['M', ...on(a)], ['L', ...on(m)], ['L', ...on(b)]], ui.c(tint, alpha), 1.3);
  }
}

// How far along the class or the countdown is: a ring around the planet, a small moon at its end.
function drawProgress(cv, ui, hero, tint, value) {
  const r = hero.r + RING;
  cv.circleLine(hero.x, hero.y, r, ui.c('#FFFFFF', 0.20), 1);
  const v = Math.max(0, Math.min(1, value || 0));
  if (v > 0.005) {
    const n = Math.max(2, Math.ceil(v * 60));
    const on = (i) => { const a = -Math.PI / 2 + (i / n) * v * 2 * Math.PI; return [hero.x + r * Math.cos(a), hero.y + r * Math.sin(a)]; };
    const cmds = Array.from({ length: n + 1 }, (_, i) => [i ? 'L' : 'M', ...on(i)]);
    cv.line(cmds, ui.c(tint, 0.95), 1.8);
    const [x, y] = on(n);
    for (const [q, a] of [[5.4, 0.14], [4.2, 0.22]]) cv.circle(x, y, q, ui.c(tint, a));
    cv.circle(x, y, 2.7, ui.c('#FFFFFF'));
  }
}

const URGENT = { red: '#FF9D92', orange: '#FFC98A' };

function drawLabel(cv, ui, p, place) {
  const { c } = ui;
  const { label, side } = place;
  const align = side === 'right' ? 'left' : side === 'left' ? 'right' : 'center';
  const x = align === 'left' ? label.x : align === 'right' ? label.x + label.w : label.x + label.w / 2;
  for (const k of [9, 7, 5, 3.2, 1.6]) cv.round(label.x - k, label.y - k * 0.5, label.w - 3 + 2 * k, LINE + k, LINE, c('#000000', 0.045));
  const say = (str, y, o) => {
    cv.text(str, x, y + 0.7, { ...o, color: c('#000000', 0.55), align, w: label.w });
    cv.text(str, x, y, { ...o, align, w: label.w });
  };
  say(p.names[place.width] || p.names[p.names.length - 1], label.y - 1.2, { size: NAME, min: 9.5, weight: 'semibold', color: c('#FFFFFF') });
  say(p.when, label.y + LINE - WHEN * 1.36, { size: WHEN, min: 9, weight: 'medium', design: 'Rounded', color: c(URGENT[p.item.color] || '#FFFFFF', URGENT[p.item.color] ? 1 : 0.80) });
}

function paint(ui, f, env, planets, plan) {
  const { c } = ui;
  const sky = skyOf(env);
  const cv = createCanvas(ui, W, H, { opaque: true });
  const back = env.art[`orbit-sky-${sky.id}.jpg`];
  if (back) cv.image(back, 0, 0, Math.round(W * SCALE) / SCALE, Math.round(H * SCALE) / SCALE);
  else drawSky(cv, ui, sky);
  const kind = planetOf(f.hero);
  const { tint, glow, ringed } = PLANETS[kind];
  const words = [...plan.planets.map((p) => p.label), ...plan.planets.map((p) => p.body), plan.hero.text];
  const all = [...words, plan.hero.body];
  drawHeroOrbit(cv, ui, plan.hero, tint, words);
  for (const p of plan.planets) drawOrbit(cv, ui, p, all);
  halo(cv, (a) => c(glow, a), plan.hero.x, plan.hero.y, plan.hero.r * 2.3, plan.hero.r * 0.9, 0.95, 24);
  drawPlanet(cv, ui, env, kind, plan.hero.x, plan.hero.y, ringed ? plan.hero.r * 0.62 : plan.hero.r);
  drawProgress(cv, ui, plan.hero, tint, f.hero.progress);
  plan.planets.forEach((p, i) => drawPlanet(cv, ui, env, planets[i].planet, p.x, p.y, p.r));
  plan.planets.forEach((p, i) => drawLabel(cv, ui, planets[i], p));
  halo(cv, (a) => c(sky.dark ? '#000000' : sky.star[1], a), 37, 290, 25, 8, 0.75, 14);
  cv.text('今天', 23, 281, { size: 13.5, weight: 'bold', color: c(sky.day), w: 40 });
  return cv.done();
}

// ---------------------------------------------------------------- widget

const barLook = (sky) => ({ bg: sky.bar, fg: ['#FFFFFF', 0.95], onBg: sky.accent, onFg: '#14101C' });

function skin(ui, env) {
  const { c } = ui;
  const sky = skyOf(env);
  const g = new ui.sc.LinearGradient();
  g.colors = sky.page.map((hex) => c(hex));
  g.locations = [0, 0.5, 1];
  g.startPoint = new ui.sc.Point(1, 0);
  g.endPoint = new ui.sc.Point(0, 1);
  return { gradient: g, card: c('#FFFFFF', 0.10), text: c('#FFFFFF'), sec: c('#FFFFFF', 0.76), ter: c('#FFFFFF', 0.52), accent: c(sky.accent), bar: barLook(sky), border: c('#FFFFFF', 0.10), bw: 1 };
}

// The hero's time, sized by what it is: "09:10", "56 天", "明天".
function bigText(h) {
  const cjk = /[\u2E80-\u9FFF]/.test(h.big);
  const size = cjk ? 38 : h.unit ? 50 : 44;
  return { size, unit: h.unit ? 19 : 0, w: Math.ceil(estimate(h.big, size, 'bold') + (h.unit ? 5 + estimate(h.unit, 19, 'bold') : 0)) + 4 };
}

/** Everything that decides the picture: texts with their sizes, and which planet stands where. */
function scene(ui, f, env) {
  const h = f.hero;
  const wx = f.weather;
  const rain = wx ? (wx.need ? `${wx.umbrella}${wx.rain ? ` ${wx.rain}` : ''}` : wx.umbrella || wx.text) : '';
  const corner = wx ? `${wx.day} ${wx.range}　${rain}` : f.noticeCount ? `${f.noticeCount} 則新公告` : '';
  const cornerW = corner ? Math.ceil(estimate(corner, 11.5, 'medium')) + 17 + 4 + IN : 0; // with its icon and padding
  // Beside the planet: the big time with the live countdown under it.
  const big = bigText(h);
  const under = h.target ? 'timer' : h.kind === 'term' && h.progressLabel ? 'text' : '';
  const timerW = h.target ? Math.ceil(ui.timerWidth(h.target, env.now, 17, 'Rounded')) : 0;
  const underW = h.target ? timerW + 4 + Math.ceil(estimate(h.verb, 12, 'medium')) + 3 : under ? Math.ceil(estimate(h.progressLabel, 12, 'medium')) + 4 : 0;
  const size = { w: Math.max(big.w, underW), h: 50 + (under ? 21 : 0) };
  const { t0, planets } = pick(f, env);
  const plan = layout(planets, { t: t0, size }, cornerW);
  return { corner, cornerW, big, under, timerW, size, plan, shown: planets.slice(0, plan.planets.length) };
}

function render(ui, f, env) {
  const { c } = ui;
  const sky = skyOf(env);
  const h = f.hero;
  const { tint, glow } = PLANETS[planetOf(h)];
  const open = { url: h.url || env.link(h.tab) };
  const white = (a) => c('#FFFFFF', a);
  const wx = f.weather;
  const { corner, cornerW, big, under, timerW, size, plan, shown } = scene(ui, f, env);

  const w = new ui.sc.ListWidget();
  w.backgroundColor = c(sky.space[0]);
  w.backgroundImage = paint(ui, f, env, shown, plan);
  w.setPadding(PAD.top, PAD.side, PAD.bottom, PAD.side);

  // Title block.
  const line = ui.row(w, { h: 16, pad: [0, IN, 0, IN] });
  const what = ui.row(line, { gap: 5, h: 16 });
  ui.tap(what, open, h.title);
  ui.icon(what, h.icon, 13, c(tint));
  ui.text(what, h.rest ? h.name : h.label, 12.5, c(tint), { weight: 'semibold' }); // the number is far from here: "寒假還有" stands alone as the title
  ui.fill(line);
  const right = ui.row(line, { gap: 4, h: 16 });
  ui.tap(right, { url: env.link('weather') }, '天氣');
  ui.text(right, f.date, 12, white(0.78), { weight: 'medium' });
  if (f.temp) {
    ui.space(right, 2);
    ui.icon(right, f.tempIcon || 'cloud.fill', 12, white(0.78));
    ui.text(right, f.temp, 12, white(0.9), { weight: 'semibold', design: 'Rounded' });
  }
  ui.space(w, 3);
  const title = ui.row(w, { h: 30, pad: [0, IN, 0, IN] });
  ui.tap(title, open, h.title);
  ui.text(title, h.rest ? h.label : h.type ? `${h.name} ${h.type}` : h.name, 24, white(1), { weight: 'bold', scale: 0.5, shadow: { color: c('#000000', 0.5), radius: 5 } });
  ui.fill(title);
  const sub = ui.row(w, { h: 18, gap: 10, pad: [0, IN, 0, IN] });
  ui.tap(sub, open, h.title);
  if (h.when) ui.text(sub, h.when, 13, white(0.92), { weight: 'semibold', scale: 0.7 });
  if (h.place) ui.text(sub, `${h.place}${h.placeNote ? `（${h.placeNote}）` : ''}`, 13, white(0.80), { weight: 'medium', scale: 0.6 });
  ui.fill(sub);

  // The scene: invisible rows of tap areas over the drawn planets, with the hero's time among them.
  const y0 = TOP;
  const mid = { y: Math.round(plan.hero.text.y), h: Math.round(size.h) };
  const targets = [{ url: open.url, name: h.title, boxes: [plan.hero.body, plan.hero.text] }, ...plan.planets.map((p, i) => ({ url: shown[i].item.url || env.link(shown[i].item.tab), name: shown[i].item.title, boxes: [p.body, p.label] }))];
  const strip = (parent, x0, x1, y, height, edge) => cells(ui, parent, targets, x0, x1, y, height, edge);
  const upper = mid.y - SLACK - y0;
  ui.fill(w);
  const rows = Math.max(1, Math.round(upper / 30));
  for (let i = 0; i < rows; i++) strip(w, PAD.side, W - PAD.side, y0 + (upper / rows) * (i + 0.5), upper / rows);

  const left = plan.hero.side !== 'left';
  const band = ui.row(w, { h: mid.h });
  const lead = Math.round(plan.hero.text.x) - PAD.side;
  if (left) strip(band, PAD.side, PAD.side + lead, mid.y + mid.h / 2, mid.h, 'fixed');
  else split(band, PAD.side, PAD.side + lead, false);
  const box = ui.col(band, { w: Math.ceil(size.w), h: mid.h });
  ui.tap(box, open, h.title);
  const time = ui.row(box, { h: 50, align: big.unit ? 'bottom' : 'center', gap: 4 });
  if (!left) ui.fill(time);
  ui.text(time, h.big, big.size, white(1), { weight: 'bold', design: 'Rounded', scale: 0.6, shadow: { color: c(glow, 0.95), radius: 12 } });
  if (big.unit) { const u = ui.col(time, { pad: [0, 0, 8, 0] }); ui.text(u, h.unit, big.unit, white(0.95), { weight: 'bold' }); }
  if (under) {
    const t = ui.row(box, { h: 21, gap: 4 });
    if (!left) ui.fill(t);
    if (h.target) {
      ui.timer(t, h.target, env.now, 17, c(tint), { weight: 'semibold', design: 'Rounded', w: timerW, h: 21, shadow: { color: c('#000000', 0.6), radius: 4 } });
      ui.text(t, h.verb, 12, white(0.88), { weight: 'medium', shadow: { color: c('#000000', 0.6), radius: 4 } });
    } else ui.text(t, h.progressLabel, 12, white(0.88), { weight: 'medium' });
  }
  if (left) split(band, Math.round(plan.hero.text.x + size.w), W - PAD.side, true);
  else strip(band, Math.round(plan.hero.text.x + size.w), W - PAD.side, mid.y + mid.h / 2, mid.h, 'fixed');

  // Beside the hero there can be more than one planet: two or three short rows.
  function split(parent, x0, x1, last) {
    const part = ui.col(parent, last ? { h: mid.h } : { w: x1 - x0, h: mid.h });
    const n = 3;
    for (let i = 0; i < n; i++) strip(part, x0, x1, mid.y + (mid.h / n) * (i + 0.5), mid.h / n);
  }

  ui.fill(w);
  const y1 = mid.y + mid.h + SLACK;
  const y2 = H - FOOT.bar - FOOT.air - FOOT.line; // top of the weather line
  if (y2 - y1 > 3) strip(w, PAD.side, W - PAD.side, (y1 + y2) / 2, y2 - y1);
  const foot = ui.row(w, { h: FOOT.line });
  strip(foot, PAD.side, W - PAD.side - cornerW, y2 + 8, FOOT.line);
  if (corner) {
    const s = ui.row(foot, { gap: 5, h: 16, pad: [0, 4, 0, IN] });
    ui.tap(s, { url: wx ? env.link('weather') : (f.notice && f.notice.url) || env.link('agenda') }, wx ? '天氣' : '公告');
    ui.icon(s, wx ? wx.icon : 'megaphone.fill', 12, wx && wx.need ? c('#FFC98A') : white(0.85));
    ui.text(s, corner, 11.5, wx && wx.need ? c('#FFD3A0') : white(0.85), { weight: 'medium', scale: 0.7 });
  }
  ui.space(w, FOOT.air);
  env.bar(w, barLook(sky));
  return w;
}

// One row of tap areas: every stretch belongs to the planet (or name) nearest to it.
function cells(ui, parent, targets, x0, x1, y, height, edge) {
  const row = ui.row(parent, edge === 'fixed' ? { w: x1 - x0, h: height } : { h: height });
  const owner = (x) => {
    let best = null;
    for (const t of targets) for (const b of t.boxes) {
      const d = Math.max(0, b.x - x, x - b.x - b.w) + Math.max(0, b.y - y - height / 2, y - height / 2 - b.y - b.h) * 1.5 + Math.abs(b.y + b.h / 2 - y) * 0.05;
      if (!best || d < best.d) best = { t, d };
    }
    return best && best.d < 34 ? best.t : null;
  };
  const parts = [];
  for (let x = x0 + 4; x < x1; x += 8) {
    const t = owner(x);
    if (parts.length && parts[parts.length - 1].t === t) parts[parts.length - 1].x1 = x + 4;
    else parts.push({ t, x0: x - 4, x1: x + 4 });
  }
  parts.forEach((p, i) => {
    const last = i === parts.length - 1;
    const s = ui.row(row, last ? { h: height } : { w: p.x1 - p.x0, h: height });
    if (p.t) ui.tap(s, { url: p.t.url }, p.t.name);
    ui.fill(s);
  });
  if (!parts.length) ui.fill(row);
  return row;
}

module.exports = { art, skin, render, scene, pick, planetOf, namesOf, SKIES, PLANETS };
