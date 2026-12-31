'use strict';
// 打王記分: ticking things off gives experience, every exam that is over drops one treasure, and days
// in a row with something done make a streak. Pure; the numbers live in the widget's state.

const T = require('../lib/time');
const { classifyTitle } = require('./countdown');

const XP = { rem: 20, cal: 30, date: 30, open: 10, act: 10, notice: 10 };
const EXAM_XP = 100;
const MAX_LOOT = 60;

// Treasures. The first ones belong to a course, the rest go round.
const ITEMS = [
  { id: 'integral', name: '積分彎刀', match: /微積分|calculus/i },
  { id: 'apple', name: '牛頓蘋果', match: /普物|物理|physics/i },
  { id: 'gate', name: '邏輯閘戒指', match: /數位|邏輯|digital/i },
  { id: 'mouse', name: '指標滑鼠', match: /C\+\+|計算機程式|程式/i },
  { id: 'disk', name: '軟碟盾牌', match: /計概|計算機概論/i },
  { id: 'flask', name: '發光燒瓶', match: /化學|chem/i },
  { id: 'quill', name: '羽毛筆', match: /英文|英語|商務|中文|english/i },
  { id: 'sword', name: '長劍' }, { id: 'potion', name: '大補藥水' }, { id: 'crown', name: '皇冠' }, { id: 'gem', name: '寶石' }, { id: 'boots', name: '飛天靴' },
];

const emptyGame = () => ({ xp: 0, last: null, streak: 0, best: 0, loot: [], exams: {}, seeded: false });

function cleanGame(raw) {
  const g = raw && typeof raw === 'object' ? raw : {};
  const out = emptyGame();
  if (Number.isFinite(g.xp) && g.xp > 0) out.xp = Math.round(g.xp);
  if (/^\d{4}-\d{2}-\d{2}$/.test(String(g.last || ''))) out.last = g.last;
  for (const k of ['streak', 'best']) if (Number.isInteger(g[k]) && g[k] > 0) out[k] = g[k];
  out.loot = (Array.isArray(g.loot) ? g.loot : []).filter((x) => x && x.id && ITEMS.some((i) => i.id === x.item)).slice(-MAX_LOOT).map((x) => ({ id: String(x.id), item: x.item, name: String(x.name || ''), key: String(x.key || '') }));
  for (const [id, e] of Object.entries(g.exams && typeof g.exams === 'object' ? g.exams : {})) if (e && e.end) out.exams[id] = { name: String(e.name || ''), end: String(e.end) };
  out.seeded = g.seeded === true;
  return out;
}

// Something was done today: experience, and the streak goes on.
function gain(game, xp, now) {
  const today = T.dateKey(now);
  const g = { ...game, xp: Math.max(0, game.xp + xp) };
  if (xp > 0 && g.last !== today) {
    g.streak = g.last === T.addDays(today, -1) ? g.streak + 1 : 1;
    g.last = today;
    g.best = Math.max(g.best, g.streak);
  }
  return g;
}

const xpFor = (id) => XP[String(id).split(':')[0]] || 10;

// Level 1 needs 200, every level 50 more: { level, have, need }
function levelOf(xp) {
  let level = 1;
  let rest = xp;
  while (rest >= 150 + 50 * level && level < 99) { rest -= 150 + 50 * level; level += 1; }
  return { level, have: rest, need: 150 + 50 * level };
}

function itemFor(exam, loot) {
  const own = ITEMS.find((i) => i.match && i.match.test(exam.name));
  const count = (id) => loot.filter((x) => x.item === id).length;
  if (own && !count(own.id)) return own.id;
  const rest = ITEMS.filter((i) => !i.match);
  return rest.slice().sort((a, b) => count(a.id) - count(b.id))[0].id;
}

// "cal:計概 期末考卷查閱|2026-12-31": treasure once given for something that only mentions an exam.
function mistaken(id, kinds) {
  if (!id.startsWith('cal:')) return false;
  const title = id.slice(4).replace(/\|\d{4}-\d{2}-\d{2}$/, '');
  const own = (kinds || {})[title.trim()];
  return own ? own !== 'exam' : classifyTitle(title).kind !== 'exam';
}

/**
 * Remembers the exams ahead and turns the ones that are over into treasure.
 * exams: [{ id, name, end: Date }] seen in the calendar now; past: the same for finished ones, given
 * once so that this term's midterms count too. → { game, dropped: [loot] } (same object when nothing changed)
 */
function settle(game, exams, now, past = null, kinds = null) {
  const g = { ...game, exams: { ...game.exams }, loot: game.loot.slice() };
  const dropped = [];
  // Taken back together with its points, before anything new is counted.
  const wrong = g.loot.filter((x) => mistaken(x.id, kinds)).length;
  let changed = wrong > 0;
  if (wrong) { g.loot = g.loot.filter((x) => !mistaken(x.id, kinds)); g.xp = Math.max(0, g.xp - wrong * EXAM_XP); }
  for (const id of Object.keys(g.exams)) if (mistaken(id, kinds)) { delete g.exams[id]; changed = true; }
  const open = (id, name, end, pay) => {
    if (g.loot.some((x) => x.id === id)) return;
    const loot = { id, item: itemFor({ name }, g.loot), name, key: T.dateKey(end) };
    g.loot.push(loot);
    dropped.push(loot);
    if (pay) g.xp += EXAM_XP;
    changed = true;
  };
  if (past && !g.seeded) {
    for (const e of past) if (e.end <= now) open(e.id, e.name, e.end, true);
    g.seeded = true;
    changed = true;
  }
  for (const e of exams || []) {
    const old = g.exams[e.id];
    if (e.end > now && (!old || old.end !== e.end.toISOString() || old.name !== e.name)) { g.exams[e.id] = { name: e.name, end: e.end.toISOString() }; changed = true; }
  }
  for (const [id, e] of Object.entries(g.exams)) {
    const end = T.parseTime(e.end);
    if (!end) delete g.exams[id];
    else if (end <= now) { open(id, e.name, end, true); delete g.exams[id]; changed = true; }
    // Moved or removed from the calendar while still ahead.
    else if (exams && !exams.some((x) => x.id === id) && end - now < 40 * T.DAY_MS) { delete g.exams[id]; changed = true; }
  }
  g.loot = g.loot.slice(-MAX_LOOT);
  return { game: changed ? g : game, dropped };
}

/** What styles and pages draw: { level, have, need, total, streak, alive, loot: newest first, chest: next exam or null } */
function gameView(game, now, nextExam) {
  const g = cleanGame(game);
  const today = T.dateKey(now);
  const alive = g.last === today;
  const streak = alive || g.last === T.addDays(today, -1) ? g.streak : 0;
  return {
    ...levelOf(g.xp), total: g.xp, streak, alive, best: g.best,
    loot: g.loot.slice().reverse().map((x) => ({ ...x, label: (ITEMS.find((i) => i.id === x.item) || {}).name || '' })),
    chest: nextExam || null,
  };
}

module.exports = { ITEMS, EXAM_XP, emptyGame, cleanGame, gain, xpFor, levelOf, settle, gameView };
