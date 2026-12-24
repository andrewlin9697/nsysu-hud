'use strict';
// What the 工具 page and the 打王 style say about the study timer, today's pick and the score. Pure.

const T = require('../../lib/time');
const { ITEMS } = require('../game');
const { fitSize } = require('../draw');
const { brief, em, CJK_RE } = require('../styles/shorten');

// 75 → "75 分鐘", 150 → "2 小時 30 分"
const duration = (n) => (n < 120 ? `${n} 分鐘` : n % 60 ? `${Math.floor(n / 60)} 小時 ${n % 60} 分` : `${n / 60} 小時`);

/**
 * Which exam it was, at most `max` characters wide: "計算機概論/計算機程式 期中考" → "計概期中".
 * A long name loses its end, never the part that says which exam.
 */
function examShort(name, max, courses) {
  for (const room of [0.1, max]) { // as short as it gets, so that all of them look alike; else the first words
    const b = brief(name, room, courses);
    if (em(b) <= max) return b;
  }
  const s = brief(name, 0.1, courses);
  const m = /^(.+?)\s*(期[中末]|小考)考?\s*\d*$/.exec(s);
  const tail = m ? m[2] : '';
  const head = (m ? m[1] : s).split(/[/／、]/)[0].trim();
  let out = '';
  for (const ch of head) {
    if (em(out + ch + tail) > max + 0.05) break;
    out += ch;
  }
  // "數位設計" loses two characters rather than one.
  if (out.length === 3 && head.length === 4 && CJK_RE.test(head[0])) out = out.slice(0, 2);
  return `${out.trim()}${tail}` || s;
}

const opens = (days, long) => (days <= 0 ? '今天打開' : days === 1 ? '明天打開' : days === 2 ? '後天打開' : `${days} 天後${long ? '打開' : ''}`);

/**
 * The shelf: the latest treasures from old to new, then the chest of the next exam, then shadows of
 * treasures that are still out there. → [{ kind: 'loot' | 'chest' | 'empty', item, name, exam, when }]
 * o: { n: how many, fill: with shadows, max: the width of the exam's name in characters }
 */
function shelf(game, courses, o = {}) {
  const n = o.n || 4;
  const max = o.max || 6;
  const out = game.loot.slice(0, game.chest ? n - 1 : n).reverse().map((x) => ({ kind: 'loot', item: x.item, name: x.label, exam: x.name ? examShort(x.name, max, courses) : T.parseTime(x.key) ? T.md(x.key) : '' }));
  if (game.chest) out.push({ kind: 'chest', item: 'chest', name: game.chest.name, exam: examShort(game.chest.name, max, courses), when: opens(game.chest.days, o.fill) });
  const rest = o.fill ? ITEMS.filter((i) => !game.loot.some((x) => x.item === i.id)) : [];
  while (rest.length && out.length < n) out.push({ kind: 'empty', item: rest.shift().id });
  return out;
}

function studyPart(s) {
  const top = Math.max(50, ...s.week.map((d) => d.minutes));
  const sum = s.week.reduce((a, d) => a + d.minutes, 0);
  return {
    running: s.running, endsAt: s.endsAt, progress: s.progress, until: s.running ? `到 ${T.hm(s.endsAt)}` : '',
    starts: s.lengths.map((n) => ({ id: `study:${n}`, label: `${n} 分鐘` })),
    bars: s.week.map((d, i) => ({ day: d.day.slice(-1), today: i === s.week.length - 1, value: d.minutes ? Math.max(0.12, d.minutes / top) : 0 })),
    week: sum ? `一週共 ${sum < 120 ? `${sum} 分鐘` : `${Math.round(sum / 6) / 10} 小時`}` : '',
  };
}

// room: points for the name of the place. One line if it can stay big, else two.
function foodPart(f, room) {
  const size = f.pick ? fitSize(f.pick, room, 19, 10, 'bold') : 19;
  const two = size < 15;
  return {
    pick: f.pick, title: `${f.meal}吃${f.pick ? '' : '什麼'}`, button: f.pick ? '再抽一次' : '抽一間', hint: f.count >= 2 ? `第 ${f.count} 次抽` : '', none: !f.list.length,
    size: two ? Math.min(17, fitSize(f.pick, room * 1.8, 17, 11, 'bold')) : size, lines: two ? 2 : 1,
  };
}

function scorePart(g, courses, max) {
  return {
    level: `Lv.${g.level}`, xp: `${g.have}/${g.need}`, value: g.need ? g.have / g.need : 0,
    streak: g.streak, alive: g.alive, days: g.streak ? `連續 ${g.streak} 天` : '打勾點火',
    shelf: shelf(g, courses, { n: 4, fill: true, max }),
  };
}

function toolsModel(ctx, o = {}) {
  const courses = (ctx.courses && ctx.courses.courses) || [];
  return {
    today: ctx.study.today > 0 ? `今天讀了 ${duration(ctx.study.today)}` : '',
    study: studyPart(ctx.study), food: foodPart(ctx.food, o.foodRoom || 90), score: scorePart(ctx.game, courses, o.examRoom || 6.05),
  };
}

module.exports = { toolsModel, shelf, examShort, duration, opens };
