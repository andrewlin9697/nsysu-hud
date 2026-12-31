'use strict';
// iOS system colours that follow light and dark mode, for the medium and small widgets, the plain list
// and error messages. (The styles of the large widget bring their own.)

// [light, dark, opacity]
const PALETTE = {
  bg: ['#FFFFFF', '#1C1C1E'],
  card: ['#F2F2F7', '#2C2C2E'],
  alertCard: ['#FFECEB', '#3A1F1D'],
  primary: ['#000000', '#FFFFFF'],
  secondary: ['#3C3C43', '#EBEBF5', 0.6],
  tertiary: ['#3C3C43', '#EBEBF5', 0.35],
  gray: ['#8E8E93', '#8E8E93'],
  red: ['#FF3B30', '#FF453A'],
  orange: ['#FF9500', '#FF9F0A'],
  yellow: ['#FFCC00', '#FFD60A'],
  green: ['#34C759', '#30D158'],
  blue: ['#007AFF', '#0A84FF'],
  track: ['#E5E5EA', '#3A3A3C'],
};
const ALIASES = { up: 'red', down: 'green' };

function makeTheme(sc) {
  const cache = {};
  return (token) => {
    // "tint:red" → the same hue, translucent, for capsule and bar backgrounds.
    const tint = /^tint:(.+)$/.exec(String(token || ''));
    if (tint) {
      const base = ALIASES[tint[1]] || (PALETTE[tint[1]] ? tint[1] : 'gray');
      const k = `tint:${base}`;
      if (!cache[k]) cache[k] = sc.Color.dynamic(new sc.Color(PALETTE[base][0], 0.16), new sc.Color(PALETTE[base][1], 0.3));
      return cache[k];
    }
    const key = ALIASES[token] || (PALETTE[token] ? token : 'primary');
    if (!cache[key]) {
      const [light, dark, alpha] = PALETTE[key];
      cache[key] = sc.Color.dynamic(new sc.Color(light, alpha == null ? 1 : alpha), new sc.Color(dark, alpha == null ? 1 : alpha));
    }
    return cache[key];
  };
}

module.exports = { PALETTE, makeTheme };
