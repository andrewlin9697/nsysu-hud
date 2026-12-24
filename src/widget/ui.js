'use strict';
// Building blocks for the large widget's styles and pages, on top of Scriptable's stacks.
//
// Things the phone does that are easy to forget:
//  - Text has no measuring API: give long text `scale` (minimumScaleFactor) and a flexible neighbour.
//  - A live timer takes all the width it is offered and starts at the left, so timer() boxes it.
//  - A tappable stack needs a background, or taps do nothing: tap() adds an invisible one.
//  - The widget is 352×351 pt on the user's phone but 338×354 or 364×382 on others, so rows use
//    spacers instead of fixed widths wherever they can.

const FONT = { ultraLight: 'ultraLight', thin: 'thin', light: 'light', regular: 'regular', medium: 'medium', semibold: 'semibold', bold: 'bold', heavy: 'heavy', black: 'black' };

// opts.actions === false: every tap opens the app instead (the user's switch if buttons don't react).
function createUi(sc, opts = {}) {
  const colors = new Map();
  const c = (hex, alpha = 1) => {
    const k = `${hex}|${alpha}`;
    if (!colors.has(k)) colors.set(k, new sc.Color(hex, alpha));
    return colors.get(k);
  };
  // design: '' | 'Rounded' | 'Monospaced'
  const font = (size, weight = 'regular', design = '') => {
    const w = FONT[weight] || 'regular';
    if (!design && w === 'regular') return sc.Font.systemFont(size);
    return sc.Font[`${w}${design}SystemFont`](size);
  };

  // o: { v, gap, pad: n | [t,l,b,r], bg, r, w, h, align: 'top'|'center'|'bottom', border, bw, gradient, image }
  function box(parent, o = {}) {
    const s = parent.addStack();
    if (o.v) s.layoutVertically();
    else {
      s.layoutHorizontally();
      if (o.align === 'bottom') s.bottomAlignContent();
      else if (o.align === 'top') s.topAlignContent();
      else s.centerAlignContent();
    }
    if (o.gap) s.spacing = o.gap;
    if (o.pad != null) s.setPadding(...(Array.isArray(o.pad) ? o.pad : [o.pad, o.pad, o.pad, o.pad]));
    if (o.bg) s.backgroundColor = o.bg;
    if (o.gradient) s.backgroundGradient = o.gradient;
    if (o.image) s.backgroundImage = o.image;
    if (o.r) s.cornerRadius = o.r;
    if (o.w || o.h) s.size = new sc.Size(o.w || 0, o.h || 0);
    if (o.border) {
      s.borderColor = o.border;
      s.borderWidth = o.bw || 1;
    }
    return s;
  }
  const row = (parent, o) => box(parent, o);
  const col = (parent, o) => box(parent, { ...o, v: true });
  const fill = (parent) => parent.addSpacer(null);
  const space = (parent, n) => parent.addSpacer(n);

  // o: { weight, design, lines, scale, shadow: { color, radius, x, y }, opacity }
  function style(t, size, color, o = {}) {
    t.font = o.font || font(size, o.weight, o.design);
    t.textColor = color;
    t.lineLimit = o.lines || 1;
    t.minimumScaleFactor = o.scale || 0.7;
    if (o.shadow) {
      t.shadowColor = o.shadow.color;
      t.shadowRadius = o.shadow.radius;
      t.shadowOffset = new sc.Point(o.shadow.x || 0, o.shadow.y || 0);
    }
    if (o.opacity != null) t.textOpacity = o.opacity;
    return t;
  }
  const text = (parent, str, size, color, o) => style(parent.addText(String(str == null ? '' : str)), size, color, o);

  function icon(parent, name, size, color) {
    let sym = sc.SFSymbol.named(name);
    if (!sym || !sym.image) sym = sc.SFSymbol.named('circle.fill');
    if (!sym || !sym.image) return null;
    sym.applyFont(sc.Font.systemFont(size));
    const img = parent.addImage(sym.image);
    img.imageSize = new sc.Size(size, size);
    img.tintColor = color;
    img.resizable = true;
    return img;
  }

  // Width a timer needs: "13:20:05" is 6 digits and 2 colons. A little slack, as digits differ in width.
  function timerWidth(date, now, size, design) {
    const s = Math.abs(date - now) / 1000;
    const digits = s >= 36000 ? 6 : s >= 3600 ? 5 : s >= 600 ? 4 : 3;
    const colons = s >= 3600 ? 2 : 1;
    return design === 'Monospaced' ? Math.ceil((digits + colons) * size * 0.62 + 2) : Math.ceil(digits * size * 0.64 + colons * size * 0.3 + 2);
  }
  // A countdown that ticks by itself. Falls back to nothing sensible only if addDate is missing.
  function timer(parent, date, now, size, color, o = {}) {
    const s = box(parent, { w: o.w || timerWidth(date, now, size, o.design), h: o.h || Math.ceil(size * 1.24) });
    const d = s.addDate(date);
    d.applyTimerStyle();
    style(d, size, color, { scale: 0.5, ...o });
    return s;
  }

  // A plain coloured shape. It gets a spacer so it is never an empty stack.
  function block(parent, w, h, bg, r = 0) {
    const s = row(parent, { w, h, r, bg });
    fill(s);
    return s;
  }

  // Linear progress with a known width. value 0–1.
  function meter(parent, value, o = {}) {
    const w = o.w || 300;
    const h = o.h || 5;
    const track = row(parent, { w, h, r: h / 2, bg: o.track || c('#FFFFFF', 0.2) });
    const v = Math.min(1, Math.max(0, value));
    if (v > 0) block(track, Math.max(h, Math.round(w * v)), h, o.color || c('#FFFFFF'), h / 2);
    fill(track);
    return track;
  }

  // Ring with content in the middle: draw(inner) fills a vertical, centred stack.
  function ring(parent, value, o = {}, draw = null) {
    const size = o.size || 64;
    const v = Math.min(1, Math.max(0, value));
    const th = o.thickness || 6;
    const color = o.color || c('#FFFFFF');
    const track = o.track || c('#FFFFFF', 0.2);
    let s;
    if (typeof parent.addProgress === 'function') {
      s = parent.addProgress(Math.round(v * 1000) / 10, { style: 'circular', progressColor: color, trackColor: track, thickness: th });
      s.size = new sc.Size(size, size);
      s.layoutVertically();
      if (draw) draw(s);
      return s;
    }
    // Before Scriptable 1.8: draw the ring as an image and put the content over it.
    s = col(parent, { w: size, h: size, image: o.image ? o.image(v) : null });
    if (draw) {
      fill(s);
      draw(s);
      fill(s);
    }
    return s;
  }

  // Centres whatever `draw` adds, in a column.
  function centered(parent, draw) {
    const r = row(parent);
    fill(r);
    draw(r);
    fill(r);
    return r;
  }

  const clear = c('#FFFFFF', 0.01);
  // what: { id } runs a widget action; { url } opens the app. `fallback` is used when actions don't exist.
  function tap(stack, what, label, fallback) {
    if (!stack.backgroundColor && !stack.backgroundImage && !stack.backgroundGradient) stack.backgroundColor = clear;
    if (what.id && opts.actions !== false && typeof stack.setAction === 'function') stack.setAction(label, { id: what.id });
    else if (what.url || fallback) stack.url = what.url || fallback;
    return stack;
  }

  function gradient(stops, dir = 'v') {
    const g = new sc.LinearGradient();
    g.colors = stops.map(([, color]) => color);
    g.locations = stops.map(([at]) => at);
    g.startPoint = new sc.Point(0, 0);
    g.endPoint = dir === 'h' ? new sc.Point(1, 0) : dir === 'd' ? new sc.Point(1, 1) : new sc.Point(0, 1);
    return g;
  }

  return { sc, c, font, box, row, col, fill, space, text, style, icon, timer, timerWidth, block, meter, ring, centered, tap, gradient };
}

module.exports = { createUi };
