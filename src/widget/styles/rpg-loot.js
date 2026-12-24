'use strict';
// The treasures of 打王, the chest and the flame: pixel maps (rpg-loot.json) painted by code, so the
// style and the tools page need no pictures for them. scripts/art/rpg_loot.py turns the same maps into
// art/rpg-loot-*.png for the app.

const { createCanvas } = require('../draw');
const { colors, maps } = require('./rpg-loot.json');

const runs = {};
// Rows of letters → [[colour, [[x, y, length], …]], …]: one entry, and later one fill, per colour.
function runsOf(name) {
  if (runs[name]) return runs[name];
  const by = {};
  maps[name].forEach((row, y) => {
    for (let x = 0, n = 1; x < row.length; x += n) {
      for (n = 1; row[x + n] === row[x];) n += 1;
      if (row[x] !== '.') (by[row[x]] = by[row[x]] || []).push([x, y, n]);
    }
  });
  runs[name] = Object.entries(by).map(([k, list]) => [colors[k], list]);
  return runs[name];
}

// Paints a map with its corner at x, y and `k` points per art pixel. flat: all of it in one colour,
// like the shadow of something that isn't found yet.
function paint(ui, cv, name, x, y, k, flat) {
  const layers = flat ? [[null, runsOf(name).flatMap(([, list]) => list)]] : runsOf(name);
  const u = k * cv.S;
  for (const [hex, list] of layers) {
    const p = new ui.sc.Path();
    p.addRects(list.map(([rx, ry, n]) => new ui.sc.Rect(x * cv.S + rx * u, y * cv.S + ry * u, n * u, u)));
    cv.g.addPath(p);
    cv.g.setFillColor(flat || ui.c(hex));
    cv.g.fillPath();
  }
}

// A map as an image in `parent`. k × 3 should be a whole number, so that every art pixel is sharp.
function picture(ui, parent, name, k, flat) {
  const w = maps[name][0].length * k;
  const h = maps[name].length * k;
  const cv = createCanvas(ui, w, h, { scale: 3 });
  paint(ui, cv, name, 0, 0, k, flat);
  const img = parent.addImage(cv.done());
  img.imageSize = new ui.sc.Size(w, h);
  return img;
}

module.exports = { maps, colors, runsOf, paint, picture };
