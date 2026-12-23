'use strict';
// Colours for the pages. A page wears the skin of the day's style, which can be near-black glass, a
// loud orange poster or cream paper, while some colours carry meaning (red = exam, red/green = up/down,
// one hue per course). So every colour is checked against the surface it lands on and nudged, or put
// on a dark chip, until it can be read.

const TONES = { red: '#FF453A', orange: '#FF9F0A', yellow: '#FFD60A', green: '#30D158', blue: '#409CFF', teal: '#64D2FF', indigo: '#7D7AFF', purple: '#BF5AF2', pink: '#FF6482', gray: '#8E8E93' };
// One hue per course, in the order of config/courses.json.
const HUES = ['#0A84FF', '#64D2FF', '#FF9F0A', '#FF6482', '#30D158', '#7D7AFF', '#FF453A', '#FFD60A', '#BF5AF2', '#63E6E2'];

const WHITE = [255, 255, 255];
const BLACK = [0, 0, 0];
const INK = [24, 24, 27]; // what coloured tiles are mixed into when the surface itself is loud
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

// ---------------------------------------------------------------- panels

/**
 * A panel is a surface plus the colours that work on it:
 * { rgb, bg, text, sec, ter, well, ring, loud, tone(name), solid(name) } — Colors, except rgb and loud.
 */
function createLook(ui, skin) {
  const color = (rgb) => ui.c(hexOf(rgb));
  const mean = (list) => [0, 1, 2].map((i) => list.reduce((a, c) => a + c[i], 0) / list.length);
  const stops = skin.gradient ? (skin.gradient.colors || []).map(rgba).filter(Boolean) : [];
  const page = stops.length ? mean(stops.map((c) => over(c, BLACK))) : over(rgba(skin.bg) || [28, 28, 30, 1], BLACK);
  const cardRaw = over(rgba(skin.card) || [255, 255, 255, 0.09], page);
  const skinText = over(rgba(skin.text) || [255, 255, 255, 1], cardRaw);
  const lightText = luminance(skinText) >= luminance(cardRaw);
  // Text the style picked but that is too weak on its own card: shade the card, not the text.
  const cardRgb = contrast(skinText, cardRaw) >= TEXT_MIN ? cardRaw : shade(cardRaw, skinText, lightText);

  function shade(rgb, text, light) {
    for (let t = 0; t <= 0.7; t += 0.03) if (contrast(text, mix(rgb, light ? BLACK : WHITE, t)) >= TEXT_MIN) return mix(rgb, light ? BLACK : WHITE, t);
    return mix(rgb, light ? BLACK : WHITE, 0.7);
  }

  // opts.skin: use the skin's own text colours (when they are readable here).
  function panel(rgb, opts = {}) {
    const own = opts.skin ? skinText : WHITE;
    const text = opts.skin || contrast(WHITE, rgb) >= 3.4 ? own : contrast(BLACK, rgb) > contrast(WHITE, rgb) ? [17, 17, 17] : WHITE;
    const to = luminance(text) >= luminance(rgb) ? WHITE : BLACK;
    const fade = (c, alpha, min) => {
      const start = c ? over(c, rgb) : mix(rgb, text, alpha);
      return readable(start, rgb, Math.min(min, contrast(text, rgb)), text).rgb;
    };
    const fitted = {};
    const fit = (name, min = TEXT_MIN) => {
      const k = `${name}|${min}`;
      if (!fitted[k]) fitted[k] = readable(rgba(TONES[name] || name) || text, rgb, min, to);
      return fitted[k];
    };
    const p = {
      rgb, loud: isLoud(rgb), light: to === BLACK,
      bg: opts.bg || color(rgb),
      text: color(text),
      sec: color(fade(opts.skin ? rgba(skin.sec) : null, 0.66, TEXT_MIN)),
      ter: color(fade(opts.skin ? rgba(skin.ter) : null, 0.45, 3)),
      well: to === WHITE ? ui.c(p2(rgb) ? '#000000' : '#FFFFFF', p2(rgb) ? 0.22 : 0.09) : ui.c('#000000', 0.09),
      wellRgb: to === WHITE ? mix(rgb, p2(rgb) ? BLACK : WHITE, p2(rgb) ? 0.22 : 0.09) : mix(rgb, BLACK, 0.09),
      ring: color(fade(null, 0.5, 3)),
      // A meaningful colour as text or icon; falls back to the text colour when the hue would be gone.
      tone: (name, min) => { const f = fit(name, min); return color(f.moved <= 0.4 ? f.rgb : text); },
      keeps: (name, min) => fit(name, min).moved <= 0.4,
    };
    return p;
  }
  const p2 = (rgb) => isLoud(rgb);

  const L = {
    ui, skin,
    r: Number.isFinite(skin.r) ? skin.r : 15,
    page: panel(page, { skin: true }),
    card: panel(cardRgb, { skin: true, bg: cardRgb === cardRaw && skin.card ? skin.card : null }),
    mix, hexOf,
  };
  const accent = rgba(skin.accent) || rgba(TONES.blue);
  L.accent = hexOf(accent);
  // Coloured tile: `hue` mixed into the surface, or into dark ink when the surface is loud itself.
  L.tile = (hue, k, on = L.card) => panel(mix(on.loud ? INK : on.rgb, rgba(TONES[hue] || hue), k));
  L.dim = (on = L.card) => panel(mix(on.loud ? INK : on.rgb, on.light ? BLACK : WHITE, 0.035));
  const chips = new Map();
  const chipOn = (p) => { const k = hexOf(p.rgb); if (!chips.has(k)) chips.set(k, panel(mix(p.rgb, [10, 10, 12], 0.82))); return chips.get(k); };

  // A rounded box with the panel's colour. o: like ui.box.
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
