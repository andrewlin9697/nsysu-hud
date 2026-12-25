'use strict';
// 雨夜霓虹: a wet street at night (scripts/art/neon.py) whose neon signs are empty; what stands on them is
// today's. The words are drawn on the picture, so they sit on their signs on every phone; only the
// countdown is native, in a box placed over its panel.

const { createCanvas } = require('../draw');
const { addBar } = require('../bar');
const { variantOf } = require('./shorten');
const tubes = require('./neon-tubes');
const { wordsOf, setDown, setAcross, setTime } = require('./neon-signs');
const BOARDS = require('./neon-boards.json');

const W = 352;
const H = 351;
const BAR = { h: 28, side: 16, bottom: 12 };

// What burns in a tube: the light around it, the coloured glass, the white-hot middle.
const HUES = {
  red: ['#FF1744', '#FF4F6E', '#FFF1F3'], pink: ['#FF2FB0', '#FF6CC8', '#FFF0FA'], cyan: ['#00D8F0', '#45E6F8', '#EEFEFF'], yellow: ['#FFAE00', '#FFC637', '#FFFAE6'], green: ['#14F08A', '#52F5AA', '#EEFFF7'],
  orange: ['#FF5A1F', '#FF8A54', '#FFF4EC'], blue: ['#5C8DFF', '#8CAEFF', '#F3F7FF'], teal: ['#00E5B8', '#4CF2D0', '#EDFFFA'], violet: ['#A24DFF', '#BE86FF', '#F9F2FF'], white: ['#CFE0FF', '#E2ECFF', '#FFFFFF'], amber: ['#FF9A1F', '#FFB347', '#FFE9C2'],
};

// Per picture: colours of the opened pages, and of the street while the picture isn't on the phone yet.
const LOOKS = {
  alley: { sky: ['#0A0820', '#2B1448', '#0B0716'], page: ['#0B0820', '#1D0F3A', '#0A0616'], tint: '#FF6EC8', accent: '#4FE3F2', horizon: 226, vanish: 176 },
};
const ORDER = ['alley'];
const boardOf = (env) => ORDER[variantOf(env, ORDER.length)];

// ---------------------------------------------------------------- light

const ring = (n, r) => Array.from({ length: n }, (_, i) => [r * Math.cos((i / n) * 2 * Math.PI), r * Math.sin((i / n) * 2 * Math.PI)]);
const glassOf = (cap) => 0.9 + 0.135 * cap; // how thick the tube is
const coreOf = (cap) => 0.5 + 0.066 * cap;
const spreadOf = (cap) => 2.1 + 0.2 * cap; // how far its light reaches

/**
 * Lights up what neon-signs.js has set. DrawContext can't blur: the glow of a tube is a few wide, faint
 * coats under it, that of a character a few faint copies around it. `fine` 2, 1, 0: how many copies.
 */
function light(cv, ui, parts, hue, fine = 1) {
  const { c } = ui;
  const [glow, glass, core] = HUES[hue];
  const write = (p, dx, dy, color) => cv.text(p.str, p.x + dx, p.y + dy - p.size * 0.68, { size: p.size, color, weight: 'semibold', w: p.size * (p.str.length + 1) });
  const copies = [[8, 0, 0], [8, 8, 0], [10, 12, 12]][fine];
  for (const p of parts) {
    const far = spreadOf(p.cap || p.size * 0.74);
    if (p.bent) for (const [k, a] of [[2.5, 0.055], [1.65, 0.085], [1, 0.13], [0.48, 0.2]]) tubes.draw(cv, p.bent, glassOf(p.cap) + far * k, c(glow, a));
    else [[0.62, copies[2], 0.05], [0.36, copies[1], 0.1], [0.19, copies[0], 0.2]].forEach(([k, n, a]) => { for (const [dx, dy] of ring(n, far * k)) write(p, dx, dy, c(glow, a)); });
  }
  for (const p of parts) {
    if (p.bent) tubes.draw(cv, p.bent, glassOf(p.cap), c(glass), true);
    else for (const [dx, dy] of ring(p.size > 17 ? 8 : 6, 0.24 + p.size * 0.017)) write(p, dx, dy, c(glass, 0.62));
  }
  for (const p of parts) {
    if (p.bent) { tubes.draw(cv, p.bent, coreOf(p.cap) * 1.5, c(core, 0.5), true); tubes.draw(cv, p.bent, coreOf(p.cap), c(core), true); } else write(p, 0, 0, c(core));
  }
}

/**
 * The big time once more, upside down in the wet road: the falling rain shifts it a little in every row
 * and tears it open here and there. top, tall: where on the road.
 */
function mirror(cv, ui, set, sign, hue, { top, tall }) {
  const { c } = ui;
  const cmds = [];
  let cap = 0;
  for (const p of set.parts) {
    if (!p.bent) continue;
    cap = p.cap;
    const turn = (x, y) => { const v = top + ((sign.y + sign.h / 2 + p.cap / 2 - y) / p.cap) * tall; return [x + Math.sin(v * 0.83 + x * 0.05) * (0.7 + (v - top) * 0.05), v]; };
    for (const line of [...tubes.flatten(p.bent), ...p.bent.dots.map(([x, y]) => [[x, y - 2.5], [x, y + 2.5]])]) {
      let on = false;
      line.forEach(([x, y], i) => {
        const q = turn(x, y);
        const torn = Math.sin(q[1] * 1.31 + x * 0.021) > 0.80;
        if (i && !torn) cmds.push([on ? 'L' : 'M', ...q]);
        on = !torn;
      });
    }
  }
  if (cmds.length) for (const [w, k, a] of [[2.3, 0, 0.07], [1.35, 0, 0.13], [0.7, 1, 0.24]]) cv.line(cmds, c(HUES[hue][k], a), glassOf(cap) * w);
}

const frame = (x, y, w, h, r) => [['M', x + r, y], ['L', x + w - r, y], ['Q', x + w, y, x + w, y + r], ['L', x + w, y + h - r], ['Q', x + w, y + h, x + w - r, y + h], ['L', x + r, y + h], ['Q', x, y + h, x, y + h - r], ['L', x, y + r], ['Q', x, y, x + r, y], ['Z']];
const mix = (a, b, t) => `#${[1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('')}`;

// The street without its picture: night, two rows of houses, the signs and their light on the wet road.
function street(cv, ui, look, signs) {
  const { c } = ui;
  const hz = look.horizon;
  const N = 30;
  for (let i = 0; i < N; i++) { const y = (H / N) * (i + 0.5); cv.rect(0, (H / N) * i, W, H / N + 1, c(y < hz ? mix(look.sky[0], look.sky[1], (y / hz) ** 1.6) : mix(look.sky[1], look.sky[2], Math.min(1, ((y - hz) / (H - hz)) * 1.7)))); }
  const v = look.vanish;
  for (const s of [-1, 1]) cv.fill([['M', v + s * 200, -40], ['L', v + s * 34, hz - 66], ['L', v + s * 34, hz + 8], ['L', v + s * 200, hz + 100], ['Z']], c('#05030C', 0.5));
  for (const s of Object.values(signs)) {
    if (s.hue === 'amber') continue;
    for (let k = 0; k < 7; k++) cv.round(s.x + s.w * 0.08 + ((k * 37) % 7) - 3, hz + 34 + k * 9, s.w * 0.84, 5, 2.5, c(HUES[s.hue][0], 0.15 - k * 0.012));
  }
  for (const s of Object.values(signs)) {
    cv.round(s.x, s.y, s.w, s.h, 7, c('#0B0814', 0.94));
    cv.round(s.x + 4, s.y + 4, s.w - 8, s.h - 8, 5, c(HUES[s.hue][0], s.hue === 'amber' ? 0.05 : 0.1));
    const path = { cmds: frame(s.x + 2.5, s.y + 2.5, s.w - 5, s.h - 5, Math.min(5, s.h * 0.24)), ends: [], dots: [] };
    if (s.hue === 'amber') tubes.draw(cv, path, 0.8, c(HUES.amber[0], 0.5));
    else { for (const [k, a] of [[9, 0.06], [5.5, 0.1], [3, 0.18]]) tubes.draw(cv, path, k, c(HUES[s.hue][0], a)); tubes.draw(cv, path, 1.7, c(HUES[s.hue][1])); tubes.draw(cv, path, 0.7, c(HUES[s.hue][2])); }
  }
}

const inset = (s, dx, dy = dx) => ({ x: s.x + dx, y: s.y + dy, w: s.w - dx * 2, h: s.h - dy * 2 });

function writeSigns(cv, ui, signs, say, road) {
  const put = (role, set, fine, hue) => light(cv, ui, set.parts, hue || signs[role].hue, fine);
  const time = setTime(say.time.big, say.time.unit, inset(signs.time, 8, 7), signs.time.cap || 41);
  if (road) mirror(cv, ui, time, signs.time, signs.time.hue, road);
  put('time', time, 2);
  const long = [...say.name.text].length;
  if (signs.name.v) put('name', setDown(say.name.text, inset(signs.name, 6, 8), signs.name.size || (long > 4 ? 24 : 27)), long > 8 ? 0 : long > 5 ? 1 : 2);
  else put('name', setAcross(say.name.text, inset(signs.name, 9, 5), signs.name.size || 22, 11), long > 8 ? 0 : long > 5 ? 1 : 2);
  if (signs.type.v) put('type', setDown(say.type.text, inset(signs.type, 6, 8), signs.type.size || 22, { limit: 7 }), say.type.text.length > 4 ? 1 : 2);
  else put('type', setAcross(say.type.text, inset(signs.type, 7, 4), signs.type.size || 15), 1);
  put('room', setAcross(say.room.text, inset(signs.room, 8, 5), signs.room.size || 16), 1);
  const [a, b] = say.weather.lines;
  const box = inset(signs.weather, 6, 5);
  put('weather', setAcross(a, { ...box, h: box.h * 0.54 }, 14.5, 7), 1);
  put('weather', setAcross(b, { ...box, y: box.y + box.h * 0.56, h: box.h * 0.44 }, 11, 7), 0, say.weather.need ? 'yellow' : null);
  for (const r of ['item1', 'item2']) {
    if (signs[r].v) put(r, setDown(say[r].name, inset(signs[r], 5, 7), signs[r].size || 16, { day: say[r].when, limit: 7.4 }), 0);
    else put(r, setAcross(`${say[r].name} ${say[r].when}`.trim(), inset(signs[r], 7, 4), signs[r].size || 14), 0);
  }
}

// ---------------------------------------------------------------- widget

const barLook = (look) => ({ bg: ['#0B0818', 0.76], fg: '#FFE9F7', onBg: look.tint, onFg: '#160A1E', r: 9, border: [look.tint, 0.5] });
// The buttons get the thin outline of a sign; bar.js has no option for that.
const rimmed = (ui, color) => ({ ...ui, row: (parent, o) => ui.row(parent, o && o.bg && o.r ? { ...o, border: color, bw: 1 } : o) });

function skin(ui, env) {
  const { c } = ui;
  const look = LOOKS[boardOf(env)];
  return {
    gradient: ui.gradient([[0, c(look.page[0])], [0.5, c(look.page[1])], [1, c(look.page[2])]]), card: c(look.tint, 0.09), text: c('#FFF4FB'), sec: c('#F6DDF2', 0.8), ter: c('#F6DDF2', 0.56),
    accent: c(look.accent), r: 12, border: c(look.tint, 0.3), bw: 1, bar: barLook(look),
  };
}

// Invisible fields over the signs. Rows share the height left over by the countdown and the buttons, so
// they grow with the picture on a larger phone; across, everything keeps its distance from the middle.
const EDGE = 26;
function fields(ui, w, signs, say, env, y0, y1, n) {
  const roles = Object.keys(signs).filter((r) => r !== 'led');
  for (let i = 0; i < n; i++) {
    const [top, bottom] = [y0 + ((y1 - y0) / n) * i, y0 + ((y1 - y0) / n) * (i + 1)];
    const at = (x) => roles.find((r) => { const s = signs[r]; return x > s.x - 5 && x < s.x + s.w + 5 && Math.min(bottom, s.y + s.h + 5) - Math.max(top, s.y - 5) > (bottom - top) * 0.36; }) || null;
    const parts = [];
    for (let x = EDGE; x < W - EDGE; x += 4) {
      const r = at(x + 2);
      const last = parts[parts.length - 1];
      if (last && last.r === r) last.w += 4;
      else parts.push({ r, w: 4 });
    }
    const line = ui.row(w);
    ui.fill(line);
    for (const p of parts) {
      const s = ui.col(line, { w: p.w });
      const q = p.r && say[p.r];
      if (q) ui.tap(s, { url: q.url || env.link(q.tab) }, q.label);
      ui.fill(s);
    }
    ui.fill(line);
  }
}

function render(ui, f, env) {
  const { c } = ui;
  const id = boardOf(env);
  const { file, signs, rows, road } = BOARDS[id];
  const look = LOOKS[id];
  const say = wordsOf(f, env.ctx);
  const cv = createCanvas(ui, W, H, { opaque: true });
  const picture = env.art[file];
  if (picture) cv.image(picture, 0, 0, Math.round(W * cv.S) / cv.S, Math.round(H * cv.S) / cv.S);
  else street(cv, ui, look, signs);
  writeSigns(cv, ui, signs, say, road);

  const w = new ui.sc.ListWidget();
  w.backgroundColor = c(look.sky[2]);
  w.backgroundImage = cv.done();
  w.setPadding(0, 0, 0, 0);
  const led = signs.led;
  const floor = H - BAR.bottom - BAR.h;
  fields(ui, w, signs, say, env, 0, led.y, rows[0]);

  // The countdown on its panel.
  const strip = ui.row(w, { h: led.h });
  const off = Math.round((led.x + led.w / 2 - W / 2) * 2);
  ui.fill(strip);
  if (off > 0) ui.space(strip, off);
  const box = ui.row(strip, { w: led.w, h: led.h, gap: 4 });
  ui.tap(box, { url: say.led.url || env.link(say.led.tab) }, say.led.label);
  const amber = c('#FFC065');
  const o = { weight: 'semibold', shadow: { color: c('#FF8A00', 0.9), radius: 4 } };
  ui.fill(box);
  if (say.led.target) {
    ui.timer(box, say.led.target, env.now, 13, amber, { ...o, design: 'Monospaced' });
    ui.text(box, say.led.verb, 11.5, amber, o);
  } else ui.text(box, say.led.text, 12.5, amber, { ...o, scale: 0.6 });
  ui.fill(box);
  if (off < 0) ui.space(strip, -off);
  ui.fill(strip);

  fields(ui, w, signs, say, env, led.y + led.h, floor, rows[1]);
  const foot = ui.col(w, { pad: [0, BAR.side, BAR.bottom, BAR.side] });
  addBar(rimmed(ui, c(look.tint, 0.5)), foot, env, barLook(look));
  return w;
}

module.exports = { art: (f, env) => [BOARDS[boardOf(env)].file], skin, render, boardOf, ORDER, HUES, LOOKS };
