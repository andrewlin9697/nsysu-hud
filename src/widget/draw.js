'use strict';
// Drawing on a DrawContext in points, for pictures the stack layout can't make. Everything takes
// widget points; the canvas renders at SCALE× to stay sharp without using much of the widget's 30 MB.

const SCALE = 2.6;

// Rough text width in points — Scriptable can't measure. CJK is 1 em, digits and letters less.
function estimate(str, size, weight = 'regular') {
  const k = /bold|heavy|black/i.test(weight) ? 1.05 : /thin|light/i.test(weight) ? 0.97 : 1;
  let w = 0;
  for (const ch of String(str)) {
    const p = ch.codePointAt(0);
    if (p >= 0x2e80) w += 1;
    else if (/[0-9]/.test(ch)) w += 0.63;
    else if (/[A-Z]/.test(ch)) w += 0.68;
    else if (/[a-z]/.test(ch)) w += 0.53;
    else if (/[:.,;'|!il ]/.test(ch)) w += 0.29;
    else w += 0.5;
  }
  return w * size * k;
}

// Largest size ≤ `size` (not below `min`) at which the text fits `max` points.
function fitSize(str, max, size, min = 8, weight) {
  const w = estimate(str, size, weight);
  return w <= max ? size : Math.max(min, Math.floor((size * max * 2) / w) / 2);
}

// Cuts text to `max` points at a size, with an ellipsis.
function clip(str, max, size, weight) {
  const s = String(str);
  if (estimate(s, size, weight) <= max) return s;
  let out = '';
  for (const ch of s) {
    if (estimate(`${out + ch}…`, size, weight) > max) break;
    out += ch;
  }
  return `${out}…`;
}

function createCanvas(ui, w, h, o = {}) {
  const { sc } = ui;
  const S = o.scale || SCALE;
  const g = new sc.DrawContext();
  g.size = new sc.Size(Math.max(1, Math.round(w * S)), Math.max(1, Math.round(h * S)));
  g.respectScreenScale = false;
  g.opaque = !!o.opaque;
  const rect = (x, y, rw, rh) => new sc.Rect(x * S, y * S, rw * S, rh * S);
  const pt = (x, y) => new sc.Point(x * S, y * S);

  const api = {
    w, h, g, S,
    rect(x, y, rw, rh, color) { g.setFillColor(color); g.fillRect(rect(x, y, rw, rh)); },
    // iOS aborts the whole widget when a corner is larger than half a side, so it is limited here.
    round(x, y, rw, rh, r, color) {
      if (!(rw > 0 && rh > 0)) return;
      const k = Math.max(0, Math.min(r, rw / 2, rh / 2) * S - 0.01);
      const p = new sc.Path();
      p.addRoundedRect(rect(x, y, rw, rh), k, k);
      g.addPath(p);
      g.setFillColor(color);
      g.fillPath();
    },
    circle(x, y, r, color) { g.setFillColor(color); g.fillEllipse(rect(x - r, y - r, r * 2, r * 2)); },
    circleLine(x, y, r, color, line = 1) { g.setStrokeColor(color); g.setLineWidth(line * S); g.strokeEllipse(rect(x - r, y - r, r * 2, r * 2)); },
    // cmds: [['M',x,y], ['L',x,y], ['C',x1,y1,x2,y2,x,y], ['Q',cx,cy,x,y], ['Z']]
    path(cmds) {
      const p = new sc.Path();
      for (const [k, ...a] of cmds) {
        if (k === 'M') p.move(pt(a[0], a[1]));
        else if (k === 'L') p.addLine(pt(a[0], a[1]));
        else if (k === 'C') p.addCurve(pt(a[4], a[5]), pt(a[0], a[1]), pt(a[2], a[3]));
        else if (k === 'Q') p.addQuadCurve(pt(a[2], a[3]), pt(a[0], a[1]));
        else if (k === 'Z') p.closeSubpath();
      }
      return p;
    },
    fill(cmds, color) { g.addPath(api.path(cmds)); g.setFillColor(color); g.fillPath(); },
    line(cmds, color, width = 1) { g.addPath(api.path(cmds)); g.setStrokeColor(color); g.setLineWidth(width * S); g.strokePath(); },
    // A bright line with a soft halo: DrawContext has no blur, so wider, fainter strokes go underneath.
    glow(cmds, hex, width = 1.6, strength = 1) {
      for (const [k, a] of [[5.2, 0.07], [3.4, 0.1], [2.1, 0.18]]) api.line(cmds, ui.c(hex, a * strength), width * k);
      api.line(cmds, ui.c(hex), width);
    },
    // o: { size, color, weight, design, align: 'left'|'center'|'right', w, min } → clips or shrinks to w
    text(str, x, y, t) {
      const max = t.w || 1000;
      const size = t.min ? fitSize(str, max, t.size, t.min, t.weight) : t.size;
      const s = clip(str, max, size, t.weight);
      g.setFont(ui.font(size * S, t.weight, t.design));
      g.setTextColor(t.color);
      if (t.align === 'center') g.setTextAlignedCenter();
      else if (t.align === 'right') g.setTextAlignedRight();
      else g.setTextAlignedLeft();
      const left = t.align === 'center' ? x - max / 2 : t.align === 'right' ? x - max : x;
      g.drawTextInRect(s, rect(left, y, max + 2, size * 1.6));
      return size;
    },
    image(img, x, y, iw, ih) { g.drawImageInRect(img, rect(x, y, iw, ih)); },
    done() { return g.getImage(); },
  };
  return api;
}

// Small filled line chart as one image; tint it with a colour. points: numbers, oldest first.
function sparkline(ui, points, w, h) {
  const p = (points || []).filter((n) => Number.isFinite(n));
  if (p.length < 2) return null;
  const lo = Math.min(...p);
  const hi = Math.max(...p);
  const cv = createCanvas(ui, w, h, { scale: 3 });
  const xy = p.map((v, i) => [2.5 + (i / (p.length - 1)) * (w - 5), hi === lo ? h / 2 : 3 + (1 - (v - lo) / (hi - lo)) * (h - 7)]);
  const top = xy.map(([x, y], i) => [i ? 'L' : 'M', x, y]);
  cv.fill([...top, ['L', w - 2.5, h], ['L', 2.5, h], ['Z']], ui.c('#FFFFFF', 0.18));
  cv.line(top, ui.c('#FFFFFF'), 1.8);
  const [ex, ey] = xy[xy.length - 1];
  cv.circle(ex, ey, 2.4, ui.c('#FFFFFF'));
  return cv.done();
}

// Ring as an image (lock screen, and Scriptable versions without addProgress).
function ringImage(ui, value, size, o = {}) {
  const th = o.thickness || 6;
  const r = (size - th) / 2;
  const m = size / 2;
  const cv = createCanvas(ui, size, size, { scale: 3 });
  cv.circleLine(m, m, r, o.track || ui.c('#FFFFFF', 0.25), th);
  const v = Math.min(1, Math.max(0, value));
  if (v > 0) {
    const n = Math.max(2, Math.ceil(v * 72));
    const at = (i) => { const a = -Math.PI / 2 + (i / n) * v * 2 * Math.PI; return [m + r * Math.cos(a), m + r * Math.sin(a)]; };
    const color = o.color || ui.c('#FFFFFF');
    cv.line(Array.from({ length: n + 1 }, (_, i) => [i ? 'L' : 'M', ...at(i)]), color, th);
    for (const i of [0, n]) cv.circle(...at(i), th / 2, color); // round ends
  }
  return cv.done();
}

module.exports = { SCALE, createCanvas, sparkline, ringImage, estimate, fitSize, clip };
