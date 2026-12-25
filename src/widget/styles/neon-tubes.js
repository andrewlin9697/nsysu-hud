'use strict';
// Letters bent from one glass tube each, for 雨夜霓虹: centre lines on a grid whose capitals are 100 units
// high (baseline at 100), drawn by hand for this widget. D is a dot. Chinese characters come from the
// phone's own font; numbers, room codes and Latin words are drawn with these. Pure, except for draw().

const GLYPHS = { // width, path
  0: [58, 'M29 0C46 0 58 10 58 32L58 68C58 90 46 100 29 100C12 100 0 90 0 68L0 32C0 10 12 0 29 0Z'],
  1: [23, 'M1 22L15 7C19 3 23 3 23 10L23 100'],
  2: [58, 'M2 27C3 9 14 0 29 0C46 0 56 11 56 27C56 39 50 47 40 57L7 90C1 96 2 100 9 100L58 100'],
  3: [57, 'M3 20C7 7 16 0 28 0C43 0 53 10 53 24C53 38 43 47 30 47L22 47M30 47C46 47 57 57 57 73C57 90 45 100 29 100C14 100 4 92 1 78'],
  4: [60, 'M45 100L45 7C45 0 41 -1 37 5L4 60C0 67 1 72 8 72L60 72'],
  5: [57, 'M53 0L16 0C11 0 9 2 8 7L5 42C5 48 8 48 11 46C16 42 22 40 29 40C46 40 57 52 57 69C57 88 45 100 28 100C14 100 5 93 1 80'],
  6: [57, 'M50 9C45 3 39 0 31 0C11 0 1 17 1 52L1 68C1 88 12 100 29 100C46 100 57 88 57 70C57 52 46 41 30 41C14 41 2 52 1 68'],
  7: [57, 'M1 0L49 0C56 0 58 4 55 10L19 100'],
  8: [58, 'M29 46C14 46 5 36 5 23C5 9 15 0 29 0C43 0 53 9 53 23C53 36 44 46 29 46C12 46 1 57 1 73C1 89 12 100 29 100C46 100 57 89 57 73C57 57 46 46 29 46Z'],
  9: [58, 'M8 91C13 97 19 100 27 100C47 100 57 83 57 48L57 32C57 12 46 0 29 0C12 0 1 12 1 30C1 48 12 59 28 59C44 59 56 48 57 32'],
  ':': [8, 'D4 32D4 74'], '.': [6, 'D3 97'], '/': [36, 'M0 106L36 -6'], '-': [34, 'M0 54L34 54'], '–': [40, 'M0 54L40 54'], '+': [44, 'M0 54L44 54M22 32L22 76'], '=': [44, 'M0 42L44 42M0 66L44 66'],
  '°': [22, 'M11 0C18 0 22 5 22 11C22 17 18 22 11 22C4 22 0 17 0 11C0 5 4 0 11 0Z'], '%': [66, 'M56 0L10 100M12 0C19 0 24 6 24 14C24 22 19 28 12 28C5 28 0 22 0 14C0 6 5 0 12 0ZM54 72C61 72 66 78 66 86C66 94 61 100 54 100C47 100 42 94 42 86C42 78 47 72 54 72Z'],
  '!': [6, 'M3 0L3 68D3 97'], '?': [52, 'M1 24C4 8 13 0 26 0C42 0 51 10 51 24C51 42 27 44 27 68D27 97'], ',': [8, 'M6 92L1 114'], '\'': [4, 'M2 0L2 22'], '(': [18, 'M18 -8C2 22 2 78 18 108'], ')': [18, 'M0 -8C16 22 16 78 0 108'],
  A: [58, 'M0 100L25 5C27 -1 31 -1 33 5L58 100M10 66L48 66'], B: [54, 'M6 0L26 0C41 0 49 9 49 23C49 37 40 46 26 46L0 46M26 46C44 46 54 56 54 73C54 90 43 100 26 100L6 100Q0 100 0 94L0 6Q0 0 6 0'],
  C: [54, 'M54 22C50 8 41 0 29 0C11 0 0 18 0 50C0 82 11 100 29 100C41 100 50 92 54 78'], D: [56, 'M6 0L22 0C44 0 56 18 56 50C56 82 44 100 22 100L6 100Q0 100 0 94L0 6Q0 0 6 0Z'],
  E: [47, 'M47 0L6 0Q0 0 0 6L0 94Q0 100 6 100L47 100M0 49L41 49'], F: [46, 'M46 0L6 0Q0 0 0 6L0 100M0 50L40 50'], G: [55, 'M54 22C50 8 41 0 29 0C11 0 0 18 0 50C0 82 11 100 29 100C45 100 55 88 55 70L55 59Q55 55 51 55L34 55'],
  H: [54, 'M0 0L0 100M54 0L54 100M0 49L54 49'], I: [4, 'M2 0L2 100'], J: [38, 'M38 0L38 72C38 90 31 100 18 100C8 100 2 93 0 82'], K: [52, 'M0 0L0 100M50 0L0 58M17 40L52 100'], L: [44, 'M0 0L0 94Q0 100 6 100L44 100'],
  M: [66, 'M0 100L0 5C0 -1 4 -1 6 4L31 58Q33 63 35 58L60 4C62 -1 66 -1 66 5L66 100'], N: [54, 'M0 100L0 5C0 -1 4 -1 7 4L47 96C50 101 54 101 54 95L54 0'], O: [58, 'M29 0C47 0 58 18 58 50C58 82 47 100 29 100C11 100 0 82 0 50C0 18 11 0 29 0Z'],
  P: [52, 'M0 100L0 6Q0 0 6 0L27 0C43 0 52 11 52 28C52 45 43 56 27 56L0 56'], Q: [58, 'M29 0C47 0 58 18 58 50C58 82 47 100 29 100C11 100 0 82 0 50C0 18 11 0 29 0ZM36 76L58 104'], R: [54, 'M0 100L0 6Q0 0 6 0L27 0C43 0 52 10 52 27C52 44 43 54 27 54L0 54M29 54L54 100'],
  S: [54, 'M50 20C46 7 38 0 27 0C12 0 3 10 3 24C3 39 13 44 28 49C44 54 54 60 54 76C54 91 43 100 28 100C13 100 4 92 0 78'], T: [52, 'M0 0L52 0M26 0L26 100'], U: [54, 'M0 0L0 66C0 88 10 100 27 100C44 100 54 88 54 66L54 0'],
  V: [56, 'M0 0L25 96Q28 102 31 96L56 0'], W: [84, 'M0 0L19 95Q21 101 23 95L40 22Q42 16 44 22L61 95Q63 101 65 95L84 0'], X: [54, 'M0 0L54 100M54 0L0 100'], Y: [54, 'M0 0L27 52L54 0M27 52L27 100'], Z: [54, 'M2 0L48 0C54 0 55 4 51 9L4 91C0 96 1 100 7 100L54 100'],
  a: [40, 'M40 34L40 100M40 66C40 46 32 32 20 32C8 32 0 46 0 66C0 86 8 100 20 100C32 100 40 86 40 66'], b: [42, 'M0 0L0 100M0 66C0 46 9 32 21 32C34 32 42 46 42 66C42 86 34 100 21 100C9 100 0 86 0 66'], c: [40, 'M40 46C37 37 31 32 22 32C8 32 0 46 0 66C0 86 8 100 22 100C31 100 37 95 40 86'],
  d: [42, 'M42 0L42 100M42 66C42 46 33 32 21 32C8 32 0 46 0 66C0 86 8 100 21 100C33 100 42 86 42 66'], e: [42, 'M0 65L42 65C42 44 35 32 21 32C8 32 0 46 0 66C0 87 8 100 22 100C31 100 37 95 41 87'], f: [30, 'M30 1C17 -2 12 6 12 18L12 100M0 34L27 34'],
  g: [42, 'M42 32L42 102C42 117 34 125 21 125C12 125 5 121 2 113M42 66C42 46 33 32 21 32C8 32 0 46 0 66C0 86 8 99 21 99C33 99 42 86 42 66'], h: [40, 'M0 0L0 100M0 62C1 42 10 32 21 32C33 32 40 40 40 55L40 100'], i: [4, 'M2 34L2 100D2 9'], j: [12, 'M10 34L10 108C10 120 5 125 -4 125D10 9'],
  k: [38, 'M0 0L0 100M36 34L0 72M12 60L38 100'], l: [4, 'M2 0L2 100'], m: [64, 'M0 34L0 100M0 58C1 41 8 32 17 32C27 32 32 40 32 54L32 100M32 58C33 41 40 32 49 32C59 32 64 40 64 54L64 100'], n: [40, 'M0 34L0 100M0 62C1 42 10 32 21 32C33 32 40 40 40 55L40 100'],
  o: [43, 'M21 32C34 32 43 46 43 66C43 86 34 100 21 100C8 100 0 86 0 66C0 46 8 32 21 32Z'], p: [42, 'M0 34L0 125M0 66C0 46 9 32 21 32C34 32 42 46 42 66C42 86 34 100 21 100C9 100 0 86 0 66'], q: [42, 'M42 34L42 125M42 66C42 46 33 32 21 32C8 32 0 46 0 66C0 86 8 100 21 100C33 100 42 86 42 66'], r: [25, 'M0 34L0 100M0 62C1 42 10 32 25 33'],
  s: [38, 'M36 44C33 36 27 32 19 32C8 32 2 38 2 48C2 59 10 62 20 65C31 68 38 72 38 82C38 93 30 100 19 100C9 100 2 95 0 86'], t: [30, 'M13 12L13 82C13 95 18 101 30 99M0 34L28 34'], u: [40, 'M0 34L0 77C0 92 7 100 19 100C31 100 40 90 40 72M40 34L40 100'], v: [42, 'M0 34L19 96Q21 101 23 96L42 34'],
  w: [62, 'M0 34L14 95Q16 101 18 95L29 48Q31 43 33 48L44 95Q46 101 48 95L62 34'], x: [40, 'M0 34L40 100M40 34L0 100'], y: [42, 'M0 34L20 96M42 34L18 112C15 121 9 126 0 124'], z: [40, 'M1 34L35 34C40 34 41 37 38 41L3 93C0 97 1 100 6 100L40 100'],
};
const GAP = 30; // between the lines of neighbouring letters
const SPACE = 34;

const parsed = new Map();
function commands(ch) {
  if (!parsed.has(ch)) parsed.set(ch, (GLYPHS[ch][1].match(/[MLCQZD][^MLCQZD]*/g) || []).map((s) => [s[0], ...(s.slice(1).match(/-?\d+/g) || []).map(Number)]));
  return parsed.get(ch);
}
const isTube = (ch) => Object.prototype.hasOwnProperty.call(GLYPHS, ch);

// Width in units, from the first line's middle to the last one's.
function units(str) {
  let w = 0;
  let n = 0;
  for (const ch of str) {
    if (ch === ' ') w += SPACE;
    else if (isTube(ch)) { w += GLYPHS[ch][0] + (n ? GAP : 0); n += 1; }
  }
  return w;
}

/** Bends `str`; at(x, y) turns units into points. → { cmds, ends: [[end, the point before it]], dots } */
function bend(str, at) {
  const out = { cmds: [], ends: [], dots: [] };
  let x = 0;
  let n = 0;
  for (const ch of str) {
    if (ch === ' ') { x += SPACE; continue; }
    if (!isTube(ch)) continue;
    if (n) x += GAP;
    let s = null; // the open line: { first, second, before, last }
    const close = (open) => { if (s && s.second && open) out.ends.push([s.first, s.second], [s.last, s.before]); s = null; };
    for (const [k, ...a] of commands(ch)) {
      if (k === 'D') { out.dots.push(at(x + a[0], a[1])); continue; }
      if (k === 'Z') { out.cmds.push(['Z']); close(false); continue; }
      const p = [];
      for (let i = 0; i < a.length; i += 2) p.push(at(x + a[i], a[i + 1]));
      if (k === 'M') { close(true); s = { first: p[0], second: null, before: p[0], last: p[0] }; } else {
        if (!s.second) s.second = p[0];
        s.before = p.length > 1 ? p[p.length - 2] : s.last;
        s.last = p[p.length - 1];
      }
      out.cmds.push([k, ...p.reduce((q, [u, v]) => q.concat(u, v), [])]);
    }
    close(true);
    x += GLYPHS[ch][0];
    n += 1;
  }
  return out;
}

// DrawContext ends every line flat, so the round ends are half discs of their own. `back`: overlap with
// the line, for opaque colours; without it two half-transparent parts would add up.
function ends(list, dots, r, back) {
  const cmds = [];
  const half = (x, y, dx, dy, q) => {
    const [nx, ny, k] = [-dy * q, dx * q, 0.5523];
    const [ex, ey] = [dx * q, dy * q];
    const [bx, by] = [dx * back, dy * back];
    cmds.push(['M', x + nx - bx, y + ny - by], ['L', x + nx, y + ny], ['C', x + nx + ex * k, y + ny + ey * k, x + ex + nx * k, y + ey + ny * k, x + ex, y + ey], ['C', x + ex - nx * k, y + ey - ny * k, x - nx + ex * k, y - ny + ey * k, x - nx, y - ny], ['L', x - nx - bx, y - ny - by], ['Z']);
  };
  for (const [[x, y], [px, py]] of list) {
    const d = Math.hypot(x - px, y - py) || 1;
    half(x, y, (x - px) / d, (y - py) / d, r);
  }
  for (const [x, y] of dots) { half(x, y, 1, 0, r * 1.18); half(x, y, -1, 0, r * 1.18); }
  return cmds;
}

/** The bent lines as short straight pieces, about `step` points long: [[[x, y], …], …]. */
function flatten(bent, step = 2) {
  const out = [];
  let line = null;
  const go = (p, n) => { const k = Math.max(1, Math.ceil(n / step)); for (let i = 1; i <= k; i++) line.push(p(i / k)); };
  for (const [k, ...a] of bent.cmds) {
    if (k === 'M') { line = [[a[0], a[1]]]; out.push(line); continue; }
    const [x, y] = line[line.length - 1];
    if (k === 'Z') { const [x1, y1] = line[0]; go((t) => [x + (x1 - x) * t, y + (y1 - y) * t], Math.hypot(x1 - x, y1 - y)); } else if (k === 'L') go((t) => [x + (a[0] - x) * t, y + (a[1] - y) * t], Math.hypot(a[0] - x, a[1] - y));
    else {
      const [x1, y1, x2, y2, x3, y3] = k === 'C' ? a : [x + (a[0] - x) * 2 / 3, y + (a[1] - y) * 2 / 3, a[2] + (a[0] - a[2]) * 2 / 3, a[3] + (a[1] - a[3]) * 2 / 3, a[2], a[3]];
      go((t) => { const u = 1 - t; const [p, q, r, s] = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]; return [p * x + q * x1 + r * x2 + s * x3, p * y + q * y1 + r * y2 + s * y3]; }, Math.hypot(x1 - x, y1 - y) + Math.hypot(x2 - x1, y2 - y1) + Math.hypot(x3 - x2, y3 - y2));
    }
  }
  return out;
}

/** One coat of light: the whole word as one line of this width, round at its ends. */
function draw(cv, bent, width, color, opaque) {
  if (bent.cmds.length) cv.line(bent.cmds, color, width);
  const caps = ends(bent.ends, bent.dots, width / 2, opaque ? 0.3 : 0);
  if (caps.length) cv.fill(caps, color);
}

module.exports = { GLYPHS, GAP, SPACE, isTube, units, bend, flatten, draw };
