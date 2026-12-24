'use strict';
// 星球軌道: where every planet and its name go. Pure, in points of the 352 × 351 canvas.
//
// The star (today) sits in the lower left corner. Whatever comes sooner is closer to it; distances grow
// with the logarithm of the time. Planets may stand anywhere on their orbit, so a small search looks for
// the places where no name touches another name, a planet, the title, the hero's time or the buttons.

const W = 352;
const H = 351;
const STAR = { x: 6, y: 354, r: 100 }; // same as in scripts/art/orbit.py
// Other iPhones cut up to 9 points off the left and right of the picture.
const SAFE = { x0: 18, x1: 334, y0: 87, y1: 303 };
const TITLE = { x: 0, y: 0, w: W, h: 83 };
const DRIFT = 11; // how far text laid out by iOS can be off the drawing on those phones
const NARROW = 317; // where text that starts at the left has to end on the narrowest phone
const LINE = 29; // height of a two-line label
const GAP = 5; // planet to label
const KEEP = 380; // candidate places per planet, and combinations followed at the same time
const BEAM = 36;
const RING = 7; // hero planet to its progress ring
const FAR = 392; // the last orbit that still has room
const MIN_STEP = 10; // between two orbits
// Native parts of the widget, from the top: title block, the hero's time, weather line, buttons.
const TOP = 83;
const FOOT = { bar: 40, line: 16, air: 5 };
const SLACK = 4; // above and below the hero's time; stretches on taller phones

const rad = (deg) => (deg * Math.PI) / 180;
const at = (d, deg) => ({ x: STAR.x + d * Math.cos(rad(deg)), y: STAR.y - d * Math.sin(rad(deg)) });
const grow = (days) => Math.log(1 + Math.max(0, days) / 0.35);
const dist = (p) => Math.hypot(p.x - STAR.x, STAR.y - p.y);

// Empty space between two boxes; negative when they overlap.
function gap(a, b) {
  const dx = Math.max(a.x - b.x - b.w, b.x - a.x - a.w);
  const dy = Math.max(a.y - b.y - b.h, b.y - a.y - a.h);
  return dx > 0 && dy > 0 ? Math.hypot(dx, dy) : Math.max(dx, dy);
}

// The same, but anything from `max` on counts as far enough; made for the inner loop of the search.
function closeTo(a, b, max) {
  const dx = Math.max(a.x - b.x - b.w, b.x - a.x - a.w);
  if (dx >= max) return max;
  const dy = Math.max(a.y - b.y - b.h, b.y - a.y - a.h);
  if (dy >= max) return max;
  return dx > 0 && dy > 0 ? Math.min(max, Math.sqrt(dx * dx + dy * dy)) : Math.max(dx, dy);
}

const union = (a, b) => { const x = Math.min(a.x, b.x); const y = Math.min(a.y, b.y); return { x, y, w: Math.max(a.x + a.w, b.x + b.w) - x, h: Math.max(a.y + a.h, b.y + b.h) - y }; };

// Space between a box and the round star.
function gapToStar(b) {
  const x = Math.max(b.x, Math.min(STAR.x, b.x + b.w));
  const y = Math.max(b.y, Math.min(STAR.y, b.y + b.h));
  return Math.hypot(x - STAR.x, STAR.y - y) - STAR.r;
}

const inside = (b) => b.x >= SAFE.x0 && b.x + b.w <= SAFE.x1 && b.y >= SAFE.y0 && b.y + b.h <= SAFE.y1;

// Space a planet takes; a ring makes it wider than high.
const bodyBox = (x, y, r, ringed) => { const [a, b] = ringed ? [r * 2.12, r * 1.18] : [r + 1.5, r + 1.5]; return { x: x - a, y: y - b, w: 2 * a, h: 2 * b }; };

const SIDES = { right: 0, left: 5, below: 8, above: 10 }; // what each costs
const SIDE_NAMES = Object.keys(SIDES);
function labelBox(body, side, w) {
  const mx = body.x + body.w / 2;
  const my = body.y + body.h / 2;
  if (side === 'right') return { x: body.x + body.w + GAP, y: my - LINE / 2, w, h: LINE };
  if (side === 'left') return { x: body.x - GAP - w, y: my - LINE / 2, w, h: LINE };
  return { x: mx - w / 2, y: side === 'below' ? body.y + body.h + 1 : body.y - 1 - LINE, w, h: LINE };
}

/**
 * The hero's planet and the box of its (native) big time.
 * size: { w, h } of that text; place: { d, deg, side, r }
 */
function heroAt(place, size) {
  const p = at(place.d, place.deg);
  const reach = place.r + RING + (place.side === 'left' ? 9 : 11);
  const x = place.side === 'left' ? p.x - reach - size.w : p.x + reach;
  const text = { x, y: p.y - size.h / 2 - 1, w: size.w, h: size.h };
  const body = { x: p.x - place.r - RING - 2, y: p.y - place.r - RING - 2, w: 2 * (place.r + RING + 2), h: 2 * (place.r + RING + 2) };
  // On narrower phones the text sits a little further away from the planet.
  const room = { x: place.side === 'left' ? x - DRIFT : x - 3, y: text.y - 3, w: size.w + DRIFT + 3, h: size.h + 6 };
  return { x: p.x, y: p.y, r: place.r, d: place.d, side: place.side, body, text, room };
}

// Candidate places for one planet, best first. want: the distance its time asks for.
function options(p, want, lo, hi, blocks) {
  const best = {};
  const seen = {};
  for (const off of [0, 8, -8, 17, -17, 27, -27, 38, -38, 50, -50, 64, -64, 80, 98, 118, 140, 165]) {
    const d = Math.round(Math.max(lo, Math.min(hi, want + off)));
    if (seen[d]) continue;
    seen[d] = true;
    for (let deg = 9; deg <= 88; deg += 2.2) {
      const c = at(d, deg);
      const body = bodyBox(c.x, c.y, p.r, p.ringed);
      if (!inside(body) || gapToStar(body) < 8) continue;
      let base = Math.abs(d - want) * 0.28;
      for (const b of blocks) {
        const g = closeTo(body, b, 13);
        base += g < 4 ? 1000 : (13 - g) * 0.5;
      }
      if (base >= 1000) continue;
      SIDE_NAMES.forEach((side, k) => p.widths.forEach((w, width) => {
        const label = labelBox(body, side, w);
        if (!inside(label)) return;
        let score = base + SIDES[side] + width * 7; // a shorter name costs a little
        const cell = ((Math.round(label.x / 11) * 50 + Math.round(label.y / 9)) * 4 + k) * 4 + width;
        if ((best[cell] && best[cell].score <= score) || gapToStar(label) < 9) return;
        for (const b of blocks) {
          const g = closeTo(label, b, 12);
          score += g < 4 ? 1000 : (12 - g) * 0.5;
        }
        if (score < 1000 && !(best[cell] && best[cell].score <= score)) best[cell] = { d, deg, x: c.x, y: c.y, r: p.r, body, label, all: union(body, label), side, width, group: k * 16 + Math.round(deg / 9), score };
      }));
    }
  }
  return Object.values(best).sort((a, b) => a.score - b.score).slice(0, KEEP);
}

// Best combination of places, one planet after the other from the star outwards, or null.
function search(planets, hero, first, blocks) {
  let beam = [{ placed: [], score: 0 }];
  for (let i = 0; i < planets.length; i++) {
    const p = planets[i];
    const inner = i < first; // comes before the hero
    const lo = inner ? STAR.r + p.r + 12 + i * MIN_STEP : hero.d + MIN_STEP + (i - first) * MIN_STEP;
    const hi = inner ? hero.d - MIN_STEP * (first - i) : FAR - (planets.length - 1 - i) * MIN_STEP;
    const share = inner ? grow(p.t) / Math.max(0.1, grow(hero.t)) : grow(p.t - hero.t + 0.15) / grow(60);
    const cands = hi < lo ? [] : options(p, lo + (hi - lo) * Math.min(1, share), lo, hi, blocks);
    const next = {};
    beam.forEach((s, from) => {
      const last = s.placed[s.placed.length - 1];
      for (const c of cands) {
        if (last && c.d < last.d + MIN_STEP) continue;
        // Keep different ideas alive: only the best of those that are nearly the same.
        const key = from * 64 + c.group;
        let score = s.score + c.score;
        if (last && Math.abs(c.deg - last.deg) < 15) score += (15 - Math.abs(c.deg - last.deg)) * 0.35;
        if (next[key] && next[key].score <= score) continue;
        let ok = true;
        for (const q of s.placed) {
          if (closeTo(c.all, q.all, 20) >= 20) continue;
          const g = Math.min(closeTo(c.label, q.label, 20), closeTo(c.label, q.body, 20), closeTo(c.body, q.label, 20), closeTo(c.body, q.body, 20));
          if (g < 5) { ok = false; break; }
          score += (20 - g) * 0.45;
        }
        if (ok && !(next[key] && next[key].score <= score)) next[key] = { placed: [...s.placed, c], score };
      }
    });
    beam = Object.values(next).sort((a, b) => a.score - b.score).slice(0, BEAM);
    if (!beam.length) return null;
  }
  return beam[0];
}

// Where the hero may stand: next to the star; a little further out when things come before it; or, when
// it is days away and the last of them all, far out on the right. That planet moves in as the days pass.
function heroPlaces(before, after, days, size) {
  if (days >= 3 && !after) {
    const d = 262 + 74 * Math.min(1, grow(days) / grow(60));
    const far = [];
    for (const deg of [29, 33, 26, 37, 42]) for (const less of [0, 14, 28]) {
      const p = at(d - less, deg);
      if (p.x + 38 <= SAFE.x1 && p.x - 45 - size.w - DRIFT > STAR.x + 60) far.push({ d: d - less, deg, r: 29, side: 'left' });
    }
    if (far.length) return far;
  }
  if (before === 0) return [{ d: 151, deg: 47.5, r: 27 }, { d: 153, deg: 45, r: 27 }, { d: 151, deg: 51, r: 26 }, { d: 153, deg: 56, r: 26 }];
  return [{ d: 170, deg: 47, r: 27 }, { d: 176, deg: 51, r: 27 }, { d: 182, deg: 45, r: 26 }, { d: 190, deg: 49, r: 26 }, { d: 198, deg: 46, r: 26 }, { d: 200, deg: 54, r: 26 }];
}

/**
 * planets: [{ t: days from the start of today, r, ringed, widths: [of its names, longest first] }], by time
 * hero: { t, size: { w, h } }; corner: width of the weather line above the buttons (0 = none)
 * → { hero: { x, y, r, d, side, text }, planets: [{ x, y, r, d, side, label, width: which name }] }
 * Leaves out the last planets when there is really no room for them.
 */
function layout(planets, hero, corner = 0) {
  const blocks = [TITLE];
  if (corner) blocks.push({ x: W - 14 - corner - DRIFT, y: H - FOOT.bar - FOOT.air - FOOT.line - 2, w: corner + DRIFT + 14, h: 40 });
  for (let n = planets.length; n > 0; n--) for (const shrink of [0, 3]) { // smaller planets before fewer planets
    const some = planets.slice(0, n).map((p) => ({ ...p, r: p.ringed ? p.r - shrink / 3 : Math.max(10.5, p.r - shrink) }));
    const before = some.filter((p) => p.t < hero.t).length;
    let best = null;
    for (const place of heroPlaces(before, n - before, hero.t, hero.size).slice(0, shrink ? 3 : 6)) {
      const h = { ...heroAt(place, hero.size), t: hero.t };
      if (h.text.x < SAFE.x0 || h.text.x + h.text.w > (h.side === 'left' ? SAFE.x1 : NARROW) || h.body.y < SAFE.y0 - 2 || h.body.y + h.body.h > SAFE.y1) continue;
      const found = search(some, h, before, [...blocks, h.body, h.room]);
      if (found && (!best || found.score < best.score - 6)) best = { ...found, h };
      if (best && best.score < 14 * n) break; // good enough
    }
    if (best) return { hero: best.h, planets: best.placed };
  }
  return { hero: { ...heroAt(heroPlaces(0, 0, hero.t, hero.size)[0], hero.size), t: hero.t }, planets: [] };
}

/** Where iOS puts the native parts on a phone of w × h points: { title, time, weather, bar }. */
function nativeBoxes(plan, corner, w, h) {
  const text = plan.hero.text;
  const y = Math.round(text.y) + (h - H) / 2;
  const x = plan.hero.side === 'left' ? text.x + w - W : text.x;
  return {
    title: { x: 0, y: 0, w, h: TOP },
    time: { x, y, w: text.w, h: text.h },
    weather: corner ? { x: w - 14 - corner, y: h - FOOT.bar - FOOT.air - FOOT.line, w: corner, h: FOOT.line } : null,
    bar: { x: 0, y: h - FOOT.bar, w, h: FOOT.bar },
  };
}

/** How the canvas ends up on a phone: scaled to fill, centred. → { s, x, y }: point → x + s * point */
function onPhone(w, h) {
  const s = Math.max(w / W, h / H);
  return { s, x: (w - W * s) / 2, y: (h - H * s) / 2 };
}

module.exports = { layout, nativeBoxes, onPhone, gap, gapToStar, dist, W, H, STAR, SAFE, RING, LINE, TOP, FOOT, SLACK };
