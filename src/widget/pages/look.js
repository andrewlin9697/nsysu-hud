'use strict';
// Colours for the pages. A page wears the skin of the day's style, which can be near-black glass, a
// loud orange poster or cream paper, while some colours carry meaning (red = exam, red/green = up/down,
// one hue per course). So every colour is checked against the surface it lands on and nudged, or put
// on a dark chip, until it can be read. pages.js makes one look per page: L = createLook(ui, skin).
//
//   L.card, L.page           panels: a surface plus colours that can be read on it (see createLook)
//     p.text .sec .ter       text colours, strongest first; p.well = empty track, p.ring = open circle
//     p.tone('red', min?)    a meaningful colour as text (min = contrast, 3 is enough for icons)
//   L.box(parent, p, o)      a card in the panel's colour, o as in ui.box (add v: false for a row)
//   L.say(parent, str, size, p, 'red', o)   text in a meaningful colour, on a chip where it must be
//   L.tile('red' | hex, k, on = L.card)     panel of a coloured tile, k = 0–1 how strong (heat map)
//   L.dim(on)                panel of a quiet, empty cell;  L.accent = the skin's accent as hex
//   L.dimmed                 true in the night view, where nothing may outshine the text
//   hueOf(course, courses)   the colour of a course

const TONES = { red: '#FF453A', orange: '#FF9F0A', yellow: '#FFD60A', green: '#30D158', blue: '#409CFF', teal: '#64D2FF', indigo: '#7D7AFF', purple: '#BF5AF2', pink: '#FF6482', gray: '#8E8E93' };
// One hue per course, in the order of config/courses.json.
const HUES = ['#0A84FF', '#64D2FF', '#FF9F0A', '#FF6482', '#30D158', '#7D7AFF', '#FF453A', '#FFD60A', '#BF5AF2', '#63E6E2'];

const WHITE = [255, 255, 255];
const BLACK = [0, 0, 0];
const INK = [24, 24, 27];
const TEXT_MIN = 4.5; // WCAG AA for small text

// ---------------------------------------------------------------- colour maths ([r, g, b])

// "#1C1C1E", "fff" or a Scriptable Color → [r, g, b, alpha], or null.
function rgba(c) {
  const isColor = c && typeof c === 'object';
  let h = String((isColor ? c.hex : c) || '').replace('#', '');
  if (h.length === 3) h = h.split('').map((x) => x + x).join('');
  if (!/^[0-9a-f]{6}/i.test(h)) return null;
  const n = parseInt(h.slice(0, 6), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255, isColor && Number.isFinite(c.alpha) ? c.alpha : 1];
}

const mix = (a, b, t) => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t);
const over = (c, base) => mix(base, c, c[3] == null ? 1 : c[3]);
const hexOf = (c) => `#${[0, 1, 2].map((i) => Math.max(0, Math.min(255, Math.round(c[i]))).toString(16).padStart(2, '0')).join('')}`.toUpperCase();

function luminance(c) {
  const [r, g, b] = [0, 1, 2].map((i) => { const v = c[i] / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

// Moves `c` towards `to` until it has `min` contrast on `on`. → { rgb, moved: 0–1, ok }
function readable(c, on, min, to) {
  for (let t = 0; t <= 1.0001; t += 0.05) {
    const rgb = mix(c, to, t);
    if (contrast(rgb, on) >= min) return { rgb, moved: t, ok: true };
  }
  return { rgb: to.slice(0, 3), moved: 1, ok: false };
}

// Strong colour of medium brightness: red, green and orange get lost on it.
function isLoud(c) {
  const hi = Math.max(c[0], c[1], c[2]);
  const lo = Math.min(c[0], c[1], c[2]);
  const l = luminance(c);
  return hi > 0 && (hi - lo) / hi > 0.45 && l > 0.07 && l < 0.75;
}

// What a coloured tile is mixed into: the surface itself, but the stronger and brighter that is, the
// more dark ink, so eight course colours stay eight colours on a purple or orange page.
function tileBase(c) {
  const hi = Math.max(c[0], c[1], c[2]);
  const strong = hi > 0 && (hi - Math.min(c[0], c[1], c[2])) / hi > 0.45 && luminance(c) < 0.75;
  return mix(c, INK, strong ? Math.min(1, Math.max(0, (luminance(c) - 0.03) / 0.04)) : 0);
}

// ---------------------------------------------------------------- panels

/**
 * A panel is a surface plus the colours that work on it:
 * { rgb, bg, text, sec, ter, well, ring, loud, light, tone(name), keeps(name) } — Colors, except rgb
 * and wellRgb (numbers) and loud / light (booleans; light = dark text goes on it).
 */
function createLook(ui, skin) {
  const color = (rgb) => ui.c(hexOf(rgb));
  const mean = (list) => [0, 1, 2].map((i) => list.reduce((a, c) => a + c[i], 0) / list.length);
  const stops = skin.gradient ? (skin.gradient.colors || []).map(rgba).filter(Boolean) : [];
  const page = stops.length ? mean(stops.map((c) => over(c, BLACK))) : over(rgba(skin.bg) || [28, 28, 30, 1], BLACK);
  const cardRaw = over(rgba(skin.card) || [255, 255, 255, 0.09], page);
  const skinText = over(rgba(skin.text) || [255, 255, 255, 1], cardRaw);
  const lightText = luminance(skinText) >= luminance(cardRaw);
  const best = contrast(lightText ? WHITE : BLACK, cardRaw);
  // On a gradient, text has to be readable where the page is closest to its own colour.
  const hardest = stops.map((c) => over(c, BLACK)).sort((a, b) => contrast(skinText, a) - contrast(skinText, b))[0] || page;
  // The night view turns its own text down: then nothing here may shine brighter than that text.
  const dim = best > 8 && contrast(skinText, cardRaw) < best * 0.5;
  // Text that is too weak on its own card: shade the card, not the text.
  const cardRgb = contrast(skinText, cardRaw) >= TEXT_MIN ? cardRaw : shade(cardRaw, skinText, lightText ? BLACK : WHITE);

  function shade(rgb, text, to) {
    for (let t = 0; t <= 0.7; t += 0.03) if (contrast(text, mix(rgb, to, t)) >= TEXT_MIN) return mix(rgb, to, t);
    return mix(rgb, to, 0.7);
  }

  // opts.own: the skin's own surface, so its own text colours are used where they can be read.
  function panel(rgb, opts = {}) {
    const text = opts.own || dim ? skinText : contrast(WHITE, rgb) >= 3.4 || contrast(WHITE, rgb) >= contrast(BLACK, rgb) ? WHITE : [17, 17, 17];
    const light = luminance(text) < luminance(rgb);
    const to = light ? BLACK : WHITE;
    const loud = isLoud(rgb);
    const most = contrast(text, rgb);
    const fade = (c, alpha, min) => color(readable(c ? over(c, rgb) : mix(rgb, text, alpha), rgb, Math.min(min, most), text).rgb);
    const fits = {};
    const fit = (name, min = TEXT_MIN) => {
      const k = `${name}|${min}`;
      if (fits[k]) return fits[k];
      const f = readable(rgba(TONES[name] || name) || text, rgb, Math.min(min, dim ? most : 99), to);
      if (dim) for (let t = 0; t < 1 && contrast(f.rgb, rgb) > most; t += 0.05) f.rgb = mix(f.rgb, rgb, 0.08);
      fits[k] = f;
      return f;
    };
    return {
      rgb, loud, light,
      bg: opts.bg || color(rgb),
      text: color(text),
      sec: fade(opts.own ? rgba(skin.sec) : null, 0.66, TEXT_MIN),
      ter: fade(opts.own ? rgba(skin.ter) : null, 0.45, 3),
      ring: fade(null, 0.5, 3),
      // Empty tracks and cells: a little lighter on dark surfaces, a little darker on the others.
      well: ui.c(light || loud ? '#000000' : '#FFFFFF', loud && !light ? 0.22 : 0.09),
      wellRgb: mix(rgb, light || loud ? BLACK : WHITE, loud && !light ? 0.22 : 0.09),
      // A meaningful colour as text or icon; the plain text colour when the hue would be gone.
      tone: (name, min) => { const f = fit(name, min); return color(f.moved <= 0.4 ? f.rgb : text); },
      keeps: (name, min) => fit(name, min).moved <= 0.4,
    };
  }

  const L = {
    ui, skin, mix, hexOf,
    dimmed: dim,
    r: Number.isFinite(skin.r) ? skin.r : 15,
    page: { ...panel(hardest, { own: true }), rgb: page, loud: isLoud(page) },
    card: { ...panel(cardRgb === cardRaw && skin.card ? over(rgba(skin.card), hardest) : cardRgb, { own: true }), rgb: cardRgb, loud: isLoud(cardRgb), bg: cardRgb === cardRaw && skin.card ? skin.card : color(cardRgb) },
    accent: hexOf(rgba(skin.accent) || rgba(TONES.blue)),
  };
  // Coloured tile: `hue` mixed into the surface (see tileBase).
  L.tile = (hue, k, on = L.card) => panel(mix(tileBase(on.rgb), rgba(TONES[hue] || hue), dim ? k * 0.5 : k));
  // A quiet cell with nothing in it.
  L.dim = (on = L.card) => panel(mix(tileBase(on.rgb), on.light && !on.loud ? BLACK : WHITE, 0.035));
  const chips = {};
  const chipOn = (p) => { const k = hexOf(p.rgb); chips[k] = chips[k] || panel(mix(p.rgb, [10, 10, 12], 0.82)); return chips[k]; };

  // A rounded box in the panel's colour. o: like ui.box; edge: draw the skin's border here too.
  L.box = (parent, p, o = {}) => ui.box(parent, { v: true, r: L.r, bg: p.bg, ...(skin.border && (p === L.card || o.edge) ? { border: skin.border, bw: skin.bw || 1 } : {}), ...o });
  // Text whose colour means something. Where that colour can't be read, it sits on a dark chip.
  L.say = (parent, str, size, p, tone, o = {}) => {
    if (!tone || p.keeps(tone)) return ui.text(parent, str, size, tone ? p.tone(tone) : o.color || p.text, o);
    const c = chipOn(p);
    const s = ui.row(parent, { pad: [1, 5, 1, 5], r: size * 0.5, bg: c.bg });
    return ui.text(s, str, size, c.tone(tone), o);
  };
  return L;
}

const hueOf = (course, courses) => {
  const i = Math.max(0, ((courses && courses.courses) || []).findIndex((c) => c.id === (course && course.id)));
  return HUES[i % HUES.length];
};

module.exports = { TONES, HUES, createLook, hueOf, rgba, mix, over, hexOf, luminance, contrast, readable, isLoud };
