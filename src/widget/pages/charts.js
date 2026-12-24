'use strict';
// What the 台股 and 天氣 pages share: the card their numbers stand on, and small line charts.
// DrawContext has no gradients and no round joins, so curves are sampled finely and fades are built
// up from thin layers.

const { createCanvas } = require('../draw');
const { createLook, hexOf, rgba } = require('./look');

const INK = { rgb: [24, 24, 27] }; // coloured tiles mixed into it keep their hue on any page

const hex = (color) => hexOf(rgba(color));

// The card for numbers: the skin's own. Where red or green would drown in it: a darker glass, and on
// loud pages (orange, bright blue) plain ink.
function numberPanel(L) {
  const fine = (p) => !p.loud && ['red', 'green'].every((t) => p.keeps(t));
  if (fine(L.card)) return L.card;
  for (const a of L.page.loud ? [] : [0.25, 0.4, 0.55]) {
    const p = createLook(L.ui, { ...L.skin, card: L.ui.c('#000000', a) }).card;
    if (fine(p)) return p;
  }
  return L.tile('#FFFFFF', 0.05, INK);
}

function image(ui, parent, img, w, h) {
  const i = parent.addImage(img);
  i.imageSize = new ui.sc.Size(w, h);
  return i;
}

// A smooth curve through the points that never swings past them (monotone cubic). → [[x, y], …]
function curve(xy, step = 2.5) {
  const n = xy.length;
  if (n < 3) return xy.map((p) => [...p]);
  const h = [];
  const m = [];
  for (let i = 0; i < n - 1; i++) {
    h.push(xy[i + 1][0] - xy[i][0]);
    m.push((xy[i + 1][1] - xy[i][1]) / h[i]);
  }
  const t = xy.map((_, i) => {
    if (i === 0) return m[0];
    if (i === n - 1) return m[n - 2];
    if (m[i - 1] * m[i] <= 0) return 0;
    const a = 2 * h[i] + h[i - 1];
    const b = h[i] + 2 * h[i - 1];
    return (a + b) / (a / m[i - 1] + b / m[i]);
  });
  const out = [[...xy[0]]];
  for (let i = 0; i < n - 1; i++) {
    const k = Math.max(1, Math.round(h[i] / step));
    for (let j = 1; j <= k; j++) {
      const s = j / k;
      const y = xy[i][1] * (1 + 2 * s) * (1 - s) ** 2 + h[i] * t[i] * s * (1 - s) ** 2 + xy[i + 1][1] * s * s * (3 - 2 * s) + h[i] * t[i + 1] * s * s * (s - 1);
      out.push([xy[i][0] + h[i] * s, y]);
    }
  }
  return out;
}

const path = (pts) => pts.map(([x, y], i) => [i ? 'L' : 'M', x, y]);

// Colour under a curve that fades out towards the floor: every layer reaches a little deeper.
// o: { top, floor, alpha, layers }
function shade(cv, ui, pts, color, o) {
  const layers = o.layers || 10;
  for (let i = 1; i <= layers; i++) {
    const y1 = o.top + ((o.floor - o.top) * i) / layers;
    const low = pts.map(([x, y]) => ['L', x, Math.max(y, y1)]).reverse();
    cv.fill([...path(pts), ...low, ['Z']], ui.c(hex(color), o.alpha / layers));
  }
}

// values → [[x, y], …] between left/right and top/bottom; a flat line runs through the middle.
function scale(values, box) {
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const x = (i) => box.left + (values.length < 2 ? 0 : (i / (values.length - 1)) * (box.right - box.left));
  return values.map((v, i) => [x(i), hi === lo ? (box.top + box.bottom) / 2 : box.bottom - ((v - lo) / (hi - lo)) * (box.bottom - box.top)]);
}

// Closing prices as a line with a soft fill and a dot on the latest one, `end` points from the right.
function priceLine(ui, values, w, h, color, end = 11) {
  const cv = createCanvas(ui, w, h, { scale: 3 });
  const pts = curve(scale(values, { left: 1, right: w - end - 2, top: 4, bottom: h - 8 }));
  shade(cv, ui, pts, color, { top: 0, floor: h, alpha: 0.42 });
  cv.line(path(pts), color, 1.8);
  const [x, y] = pts[pts.length - 1];
  cv.circle(x, y, 4, ui.c(hex(color), 0.3));
  cv.circle(x, y, 2.3, color);
  return cv.done();
}

module.exports = { INK, numberPanel, image, curve, path, shade, scale, priceLine, hex };
