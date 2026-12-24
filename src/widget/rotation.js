'use strict';
// Which look the large widget wears today: config/styles.json lists the rotation, one per day, and
// the 換風格 button moves on to the next one until midnight. Pure.

const T = require('../lib/time');
const HIDDEN = require('./hidden');

const DEFAULT_ROTATION = ['aurora', 'wave', 'orbit', 'campus', 'metro', 'neon', 'bay', 'rpg', 'play', 'poster', 'bento'];
const NAMES = { aurora: '極光', wave: '邏輯波形', orbit: '星球軌道', bay: '西子灣', rpg: '打王', play: '正在播放', poster: '大字海報', bento: '資訊磚', campus: '校園夜景', metro: '捷運路線', neon: '雨夜霓虹', night: '深夜', classic: '原本的版面',
  leave: '該出門了', ticket: '高鐵車票', xmas: '聖誕節', fire: '跨年', spring: '春節', school: '開學' };

function rotationOf(cfg) {
  const list = (cfg && Array.isArray(cfg.rotation) ? cfg.rotation : DEFAULT_ROTATION).filter((k, i, a) => DEFAULT_ROTATION.includes(k) && !HIDDEN.has(k) && a.indexOf(k) === i);
  return list.length ? list : DEFAULT_ROTATION.filter((k) => !HIDDEN.has(k));
}

function dayNumber(dateKey) {
  return T.diffDays('2026-12-23', dateKey);
}

/**
 * → { name, index, day } — `day` counts how often the rotation has gone round, so it is one higher
 * every time a style returns and `day % variants` walks through all of its variants.
 * state.style = { date, n }: taps on 換風格 today; state.badStyles = { name: until } for ones that crashed.
 * first: a style that goes before today's (rain, exam, festival); 換風格 then continues with the usual ones.
 */
function styleFor(dateKey, cfg, state = {}, first = null) {
  const bad = state.badStyles || {};
  const fine = (k) => !(bad[k] && bad[k] >= dateKey);
  const usable = rotationOf(cfg).filter(fine);
  const n = dayNumber(dateKey);
  const len = usable.length;
  const today = usable.map((_, k) => ({ name: usable[(((n + k) % len) + len) % len], day: Math.floor((n + k) / len) }));
  const order = first && NAMES[first] && !HIDDEN.has(first) && fine(first) ? [{ name: first, day: Math.abs(n), first: true }, ...today.filter((s) => s.name !== first)] : today;
  if (!order.length) return { name: 'classic', index: 0, day: 0 };
  const taps = state.style && state.style.date === dateKey ? state.style.n || 0 : 0;
  const i = ((taps % order.length) + order.length) % order.length;
  const s = order[i];
  return { name: s.name, index: usable.indexOf(s.name), day: s.day + (s.first ? 0 : Math.floor(taps / order.length)), ...(s.first ? { first: true } : {}) };
}

module.exports = { DEFAULT_ROTATION, NAMES, rotationOf, styleFor };
