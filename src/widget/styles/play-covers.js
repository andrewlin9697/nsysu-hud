'use strict';
// Album covers for 正在播放: one per course, plus one per kind of thing that can be "played".
// Each cover is a few flat shapes on a 120×120 sheet, drawn through a small painter, so the same
// drawing becomes the textured picture in art/ (scripts/art/play.js), the 34 pt covers in the queue,
// and the big cover whenever its picture hasn't been downloaded yet.

const RAD = Math.PI / 180;
const at = (cx, cy, r, deg) => [cx + r * Math.cos(deg * RAD), cy + r * Math.sin(deg * RAD)];

// Circular arc as Bézier curves; angles in degrees, clockwise from 3 o'clock.
function arc(cx, cy, r, a0, a1) {
  const n = Math.max(1, Math.ceil(Math.abs(a1 - a0) / 90 - 1e-9));
  const d = (a1 - a0) / n;
  const k = (4 / 3) * Math.tan((d * RAD) / 4) * r;
  const out = [];
  for (let i = 0; i < n; i++) {
    const [s, e] = [a0 + d * i, a0 + d * (i + 1)];
    const [x0, y0] = at(cx, cy, r, s);
    const [x1, y1] = at(cx, cy, r, e);
    out.push(['C', x0 - k * Math.sin(s * RAD), y0 + k * Math.cos(s * RAD), x1 + k * Math.sin(e * RAD), y1 - k * Math.cos(e * RAD), x1, y1]);
  }
  return out;
}

// Everything is built from the painter's fill / circle / ring / rect.
function kit(p) {
  const poly = (pts, color, a) => p.fill([...pts.map(([x, y], i) => [i ? 'L' : 'M', x, y]), ['Z']], color, a);
  return {
    ...p,
    poly,
    // Straight bar with round (default) or square ends.
    bar(x0, y0, x1, y1, w, color, square) {
      const len = Math.hypot(x1 - x0, y1 - y0) || 1;
      const [nx, ny] = [(-(y1 - y0) / len) * (w / 2), ((x1 - x0) / len) * (w / 2)];
      poly([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]], color);
      if (!square) { p.circle(x0, y0, w / 2, color); p.circle(x1, y1, w / 2, color); }
    },
    // Part of a disc from angle a0 to a1; a half disc is cut straight, a quarter goes to the centre.
    slice(cx, cy, r, a0, a1, color, a) {
      const [x, y] = at(cx, cy, r, a0);
      const start = Math.abs(a1 - a0) === 180 ? [['M', x, y]] : [['M', cx, cy], ['L', x, y]];
      p.fill([...start, ...arc(cx, cy, r, a0, a1), ['Z']], color, a);
    },
    // Thick arc between two radii.
    band(cx, cy, r0, r1, a0, a1, color, a) {
      p.fill([['M', ...at(cx, cy, r1, a0)], ...arc(cx, cy, r1, a0, a1), ['L', ...at(cx, cy, r0, a1)], ...arc(cx, cy, r0, a1, a0), ['Z']], color, a);
    },
    plus(cx, cy, size, w, color) {
      p.rect(cx - w / 2, cy - size / 2, w, size, color);
      p.rect(cx - size / 2, cy - w / 2, size, w, color);
    },
  };
}

const COVERS = {
  // ---- courses
  cpp: { // C++: the C is the ring, with its two plus signs
    glow: ['#FF5A36', '#7B2FF0', '#1180A6', '#4A149A', '#2A0F48'],
    draw(p) {
      p.bg('#FF4F2E');
      p.circle(30, 96, 62, '#1B1464');
      p.band(30, 96, 18, 41, 34, 326, '#FFB400');
      p.circle(30, 96, 18, '#FF4F2E');
      p.plus(90, 34, 40, 12, '#FFF4E0');
      p.plus(90, 86, 40, 12, '#FFF4E0');
    },
  },
  calc: { // an integral sign over the bars of its sum
    glow: ['#F0566C', '#A8184E', '#2C4BB4', '#2A1450', '#2A0B24'],
    draw(p) {
      p.bg('#F3EADB');
      [18, 27, 39, 52, 62, 68, 70, 67].forEach((h, i) => p.rect(i * 15, 120 - h, 15.2, h, i % 2 ? '#2B3FBF' : '#16204F'));
      p.stroke([['M', 82, 25], ['C', 76, 9, 61, 12, 57.5, 34], ['C', 54.5, 53, 53, 67, 50.5, 86], ['C', 47.5, 108, 32, 111, 26, 95]], '#E4263D', 12.5);
      p.circle(82, 25, 9.4, '#E4263D');
      p.circle(26, 95, 9.4, '#E4263D');
    },
  },
  digital: { // a NAND gate
    glow: ['#4A6BFF', '#0E93B4', '#4B22C8', '#0C1F78', '#0A1140'],
    draw(p) {
      p.bg('#2742F5');
      p.rect(0, 35, 40, 11, '#FFD23F');
      p.rect(0, 74, 40, 11, '#FFD23F');
      p.fill([['M', 28, 16], ['L', 52, 16], ...arc(52, 60, 44, -90, 90), ['L', 28, 104], ['Z']], '#FFF6E6');
      p.fill([['M', 41, 35], ['L', 52, 35], ...arc(52, 60, 25, -90, 90), ['L', 41, 85], ['Z']], '#0D1440');
      p.circle(103, 60, 10, '#FF5A3C');
      p.rect(112, 55, 8, 10, '#FF5A3C');
    },
  },
  chem: { // a flask at work
    glow: ['#FF7DA3', '#7E3CC4', '#0E8496', '#5A1650', '#2C0B38'],
    draw(p) {
      p.bg('#FF9DB4');
      p.circle(96, 26, 15, '#FFD23F');
      p.poly([[48, 16], [72, 16], [72, 46], [106, 106], [14, 106], [48, 46]], '#FFF6EA');
      p.poly([[37.8, 64], [82.2, 64], [106, 106], [14, 106]], '#0B6E78');
      p.rect(42, 10, 36, 9, '#0D2E3E');
      p.circle(52, 88, 9, '#FFD23F');
      p.circle(73, 80, 5.5, '#FF9DB4');
      p.circle(80, 95, 4, '#FFF6EA');
      p.circle(61, 72, 3.4, '#FFF6EA');
    },
  },
  chinese: { // 「」 around two halves of one question
    glow: ['#8C2418', '#D0301C', '#86143A', '#260A0C', '#1C080A'],
    draw(p) {
      p.bg('#16130F');
      p.rect(16, 16, 46, 14, '#F5EBD8');
      p.rect(16, 16, 14, 60, '#F5EBD8');
      p.rect(58, 90, 46, 14, '#F5EBD8');
      p.rect(90, 44, 14, 60, '#F5EBD8');
      p.slice(60, 55, 21, 90, 270, '#F0452F');
      p.slice(60, 65, 21, -90, 90, '#B4281B');
    },
  },
  business: { // collar and tie
    glow: ['#21A070', '#0F6E92', '#0C6A52', '#06362A', '#07281F'],
    draw(p) {
      p.bg('#0E4A39');
      p.poly([[22, 0], [98, 0], [60, 92]], '#FFF3DF');
      p.poly([[0, 0], [22, 0], [60, 92], [60, 120], [0, 120]], '#0A372B');
      p.poly([[22, 0], [46, 0], [60, 20], [38, 44]], '#F4C9A8');
      p.poly([[98, 0], [74, 0], [60, 20], [82, 44]], '#F4C9A8');
      p.poly([[50, 17], [70, 17], [66, 33], [54, 33]], '#D94F30');
      p.poly([[54, 33], [66, 33], [75, 92], [60, 108], [45, 92]], '#FF7A55');
      p.poly([[52.3, 44], [68, 51.5], [69.2, 59.5], [51.1, 52]], '#FFD27A');
      p.poly([[49.6, 62], [71.3, 71], [72.5, 79], [48.4, 70]], '#FFD27A');
    },
  },
  computer: { // 0 1 / 1 0
    glow: ['#FFA51E', '#E4461C', '#9A2078', '#5C1430', '#38101C'],
    draw(p) {
      p.bg('#FFC814');
      p.rect(60, 0, 60, 60, '#141210');
      p.rect(0, 60, 60, 60, '#F6EFE2');
      p.rect(60, 60, 60, 60, '#F0502B');
      p.ring(30, 30, 15.5, 11, '#141210');
      p.rect(84.5, 9, 11, 42, '#FFC814');
      p.rect(24.5, 69, 11, 42, '#141210');
      p.ring(90, 90, 15.5, 11, '#F6EFE2');
    },
  },
  physics: { // one swing of a pendulum
    glow: ['#7E52FF', '#E23E80', '#2458E6', '#2A1078', '#1C0C48'],
    draw(p) {
      p.bg('#5B2CEB');
      const swing = [-38, -25.5, -12.8, 0, 12.8, 25.5, 38];
      swing.forEach((d) => p.bar(60, 14, ...at(60, 14, 77, 90 - d), 1.6, '#C9B6FF', true));
      ['#7C55F2', '#9A5CE8', '#BE5FD0', '#E063A8', '#F96E7C', '#FF8A55', '#FFC93C'].forEach((color, i) => p.circle(...at(60, 14, 77, 90 - swing[i]), 10.8, color));
      p.rect(34, 9, 52, 6.5, '#FFF4E0');
      p.circle(60, 16, 5, '#FFF4E0');
    },
  },
  // ---- everything else
  exam: { // an answer sheet
    glow: ['#FF5266', '#7A22BC', '#B0123A', '#3C0820', '#2C0714'],
    draw(p) {
      p.bg('#DB2340');
      const marked = [1, 3, 0, 2, 4];
      for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) p.circle(18 + x * 21, 18 + y * 21, 8.4, marked[y] === x ? '#1A0A10' : '#FFEDE3');
      p.circle(18 + 4 * 21, 18 + 4 * 21, 8.4, '#FFC93C');
    },
  },
  deadline: { // the sand is running
    glow: ['#FF9A30', '#E03418', '#962070', '#521030', '#340D18'],
    draw(p) {
      p.bg('#FF8E1C');
      p.poly([[22, 18], [98, 18], [64, 60], [98, 102], [22, 102], [56, 60]], '#241208');
      p.poly([[42, 31], [78, 31], [60, 53.5]], '#FFF1DA');
      p.rect(59, 50, 2, 40, '#FFF1DA');
      p.slice(60, 95, 22, 180, 360, '#FFF1DA');
      p.rect(16, 11, 88, 9, '#FFF1DA');
      p.rect(16, 100, 88, 9, '#FFF1DA');
    },
  },
  table: { // a round table seen from above, also a speech bubble
    glow: ['#5FB6F4', '#4657E6', '#0F8494', '#0C2A6C', '#0A1C48'],
    draw(p) {
      p.bg('#7CC9F8');
      p.poly([[109, 42], [84, 68], [111, 88]], '#17317C');
      p.circle(77, 42, 32, '#17317C');
      p.poly([[10, 69], [40, 97], [8, 112]], '#FFF6E6');
      p.circle(45, 69, 35, '#FFF6E6');
      ['#FF5A3C', '#FFC02E', '#17317C'].forEach((color, i) => p.circle(27 + i * 18, 69, 6.4, color));
    },
  },
  todo: { // done!
    glow: ['#32CF8C', '#0E86AA', '#17804A', '#074030', '#062C1E'],
    draw(p) {
      p.bg('#13B36B');
      p.circle(60, 60, 47, '#0B3B2A');
      p.bar(35, 61, 53, 79, 14, '#FFF3DC');
      p.bar(53, 79, 87, 42, 14, '#FFF3DC');
    },
  },
  notice: { // megaphone
    glow: ['#FF55A8', '#7D32F2', '#CC1C66', '#4A0838', '#34072C'],
    draw(p) {
      p.bg('#E32B82');
      for (const r of [22, 38, 54]) p.band(64, 56, r, r + 8, -36, 36, '#FFC93C');
      p.poly([[34, 78], [50, 78], [56, 106], [42, 106]], '#2A0B2E');
      p.poly([[24, 42], [76, 18], [76, 94], [24, 70]], '#FFF3E4');
      p.rect(12, 42, 18, 28, '#2A0B2E');
    },
  },
  market: { // bars and a line
    glow: ['#5AA2FF', '#2B50CC', '#0F7486', '#0C2458', '#0A1838'],
    draw(p) {
      p.bg('#10204A');
      [58, 40, 66, 48, 74, 54].forEach((h, i) => p.rect(9 + i * 18, 120 - h, 12, h, i % 2 ? '#F2B63D' : '#FFF1D6'));
      p.stroke([['M', 15, 46], ['L', 33, 24], ['L', 51, 40], ['L', 69, 18], ['L', 87, 34], ['L', 105, 22]], '#5AA2FF', 5);
      p.circle(15, 46, 5, '#5AA2FF');
      p.circle(105, 22, 7.5, '#5AA2FF');
    },
  },
  train: { // high-speed rail, coming in
    glow: ['#4C8CDC', '#3A4FCC', '#0F7C9A', '#0C2C5C', '#0A1C38'],
    draw(p) {
      p.bg('#17365C');
      p.circle(84, 44, 27, '#FF8129');
      p.fill([['M', 0, 46], ['L', 50, 46], ['C', 80, 46, 103, 64, 113, 84], ['C', 116, 91, 112, 96, 104, 96], ['L', 0, 96], ['Z']], '#FFF8EE');
      p.fill([['M', 60, 53], ['C', 76, 55, 87, 62, 95, 71], ['L', 71, 71], ['C', 64, 71, 60, 67, 60, 61], ['Z']], '#0C1E36');
      p.rect(6, 56, 15, 13, '#0C1E36');
      p.rect(28, 56, 15, 13, '#0C1E36');
      p.fill([['M', 0, 79], ['L', 110, 79], ['C', 112, 82, 113.5, 85, 114, 88], ['L', 0, 88], ['Z']], '#FF8129');
      p.rect(0, 102, 120, 4, '#FFF8EE');
      p.rect(0, 14, 40, 3.4, '#6F93BE');
      p.rect(14, 24, 34, 3.4, '#6F93BE');
    },
  },
  school: { // a new book
    glow: ['#B49CFF', '#D64A92', '#3F54DC', '#2A1C7C', '#1C144C'],
    draw(p) {
      p.bg('#C3B1FF');
      p.circle(60, 40, 25, '#FF7A3D');
      p.poly([[60, 52], [12, 38], [12, 94], [60, 108]], '#FFF6E6');
      p.poly([[60, 52], [108, 38], [108, 94], [60, 108]], '#1C2261');
      for (const k of [0, 1, 2]) {
        p.poly([[21, 55 + k * 13], [51, 63.75 + k * 13], [51, 69.75 + k * 13], [21, 61 + k * 13]], '#1C2261');
        p.poly([[99, 55 + k * 13], [69, 63.75 + k * 13], [69, 69.75 + k * 13], [99, 61 + k * 13]], '#C3B1FF');
      }
    },
  },
  break: { // 西子灣, evening
    glow: ['#1BB2B2', '#EC4E78', '#0E70A8', '#064C64', '#063048'],
    draw(p) {
      p.bg('#0E8A92');
      p.circle(60, 72, 34, '#FFD166');
      p.rect(0, 76, 120, 44, '#073B4C');
      [[84, 60], [92, 44], [100, 28], [108, 14]].forEach(([y, w]) => p.rect(60 - w / 2, y - 1.6, w, 3.2, '#FFD166'));
      p.rect(0, 26, 34, 3.4, '#BDEBE4');
      p.rect(12, 34, 44, 3.4, '#BDEBE4');
      p.rect(84, 18, 36, 3.4, '#BDEBE4');
    },
  },
  free: { // a cup of coffee from above
    glow: ['#F07A40', '#C2302C', '#84225A', '#481420', '#2C0F16'],
    draw(p) {
      p.bg('#D9603B');
      p.circle(57, 63, 48, '#FFF3E0');
      p.bar(80, 40, 91, 29, 13, '#1E5F5B');
      p.circle(57, 63, 34, '#1E5F5B');
      p.circle(57, 63, 27, '#3A1C10');
      p.band(57, 63, 14, 20, 150, 285, '#C98550');
    },
  },
  // ---- patterns for courses that aren't listed above, and for ordinary events
  mix0: {
    glow: ['#FF6B6E', '#C62C7C', '#2F6FE8', '#201C68', '#181844'],
    draw(p) {
      p.bg('#FFF1DC');
      p.rect(0, 0, 60, 60, '#1B2A6B');
      p.slice(60, 60, 60, 180, 270, '#FF5A5F');
      p.circle(90, 30, 22, '#FFB92E');
      p.slice(0, 120, 60, -90, 0, '#2D7DD2');
      p.slice(0, 120, 28, -90, 0, '#FFF1DC');
      p.rect(60, 60, 60, 60, '#FF5A5F');
      p.slice(60, 90, 30, -90, 90, '#1B2A6B');
      p.slice(90, 90, 30, -90, 90, '#FFB92E');
    },
  },
  mix1: {
    glow: ['#21B7A8', '#3560DC', '#A82C8C', '#0C3458', '#0A2440'],
    draw(p) {
      p.bg('#0FA396');
      for (const [r, color] of [[104, '#FFF1DC'], [82, '#F2578A'], [60, '#1C2561'], [38, '#FFC233'], [17, '#FFF1DC']]) p.slice(0, 120, r, -90, 0, color);
      p.circle(96, 24, 14, '#1C2561');
    },
  },
  mix2: {
    glow: ['#4660F0', '#7E32CC', '#D22C60', '#2A1258', '#1E0E40'],
    draw(p) {
      p.bg('#F4B02E');
      p.poly([[0, 0], [120, 0], [0, 120]], '#1D2B8C');
      p.circle(60, 60, 34, '#FFF1DC');
      p.slice(60, 60, 34, -45, 135, '#E23D5C');
      p.circle(20, 20, 9, '#F4B02E');
      p.circle(100, 100, 9, '#1D2B8C');
    },
  },
  mix3: {
    glow: ['#7FCB3C', '#1F8FD6', '#7A3FE8', '#143470', '#10224C'],
    draw(p) {
      p.bg('#FFF1DC');
      const petal = (x, y, dx, dy, color) => p.fill([['M', x, y], ...(dx * dy > 0 ? arc(x + dx * 52, y, 52, dx > 0 ? 180 : 0, dx > 0 ? 90 : -90) : arc(x + dx * 52, y, 52, dx > 0 ? 180 : 0, dx > 0 ? 270 : 90)), ...(dx * dy > 0 ? arc(x, y + dy * 52, 52, dx > 0 ? 0 : 180, dx > 0 ? -90 : 90) : arc(x, y + dy * 52, 52, dx > 0 ? 0 : 180, dx > 0 ? 90 : 270)), ['Z']], color);
      petal(60, 60, -1, -1, '#6C3BE4');
      petal(60, 60, 1, -1, '#1F8FE0');
      petal(60, 60, 1, 1, '#17B07A');
      petal(60, 60, -1, 1, '#FF5A5F');
      p.circle(60, 60, 13, '#FFB92E');
    },
  },
};

module.exports = { COVERS, kit, arc };
