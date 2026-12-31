'use strict';
// Things the widget said that were wrong, as reported or found by replaying a real December.
const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../src/lib/time');
const G = require('../src/widget/game');
const { buildContext } = require('../src/widget/context');
const { reminderPlan } = require('../src/widget/reminders');
const { createScriptableEnv, widgetTexts } = require('../src/dev/fake-scriptable');
const { scenarioAdapter, loadConfigs } = require('../src/dev/scenario');
const { run } = require('../src/widget/main');
const { correction } = require('../src/widget/exam-title');
const { cleanSettings } = require('../src/widget/state');

const tp = (s) => T.parseTime(s.replace(' ', 'T'));
const files = loadConfigs();
const cfg = { ...files, macro: files.macro };
const ev = (title, start, end, location = null) => ({ title, start: tp(start), end: tp(end), allDay: !/ /.test(start), location });
const planAt = (now, events) => {
  const ctx = buildContext(tp(now), cfg, { calendar: { events }, state: { done: {}, settings: {} } });
  return { ctx, plan: reminderPlan(ctx).map((n) => `${T.md(T.dateKey(n.at))} ${T.hm(n.at)} ${n.title}`) };
};

test('looking at a marked paper sends no exam notification', () => {
  for (const title of ['計概 期末考卷查閱', '計概 期末考閱卷', '微積分期末複習', '國文 期末成績確認／作業補交截止']) {
    const { ctx, plan } = planAt('2026-12-30 20:00', [ev(title, '2026-12-31 15:00', '2026-12-31 16:00', '電資大樓 EC7018')]);
    assert.deepEqual(plan.filter((n) => /考|期末|成績/.test(n)), [], title);
    assert.equal(ctx.countdown.alerts.length, 0);
    assert.notEqual(ctx.focus.hero.kind, 'exam');
  }
  assert.ok(planAt('2026-12-30 20:00', [ev('計概 期末考', '2026-12-31 15:00', '2026-12-31 16:00', 'EC7018')]).plan.some((n) => /明天考：計算機概論 期末考/.test(n)));
});

test('a final inside its own class replaces that class; a quiz in the middle does not', () => {
  const on = (title) => planAt('2026-12-23 08:00', [ev(title, '2026-12-23 09:45', '2026-12-23 11:30', 'EC2002')]);
  const final = on('計概 期末考');
  assert.deepEqual(final.plan.filter((n) => /計概|計算機概論/.test(n)).map((n) => n.replace(/^12\/23 /, '')), ['09:23 該出門了：09:45 計算機概論 期末考']);
  assert.equal(final.ctx.focus.hero.kind, 'exam');
  assert.ok(!final.ctx.focus.items.some((i) => i.kind === 'class' && i.key === '2026-12-23' && i.time === '09:10'));
  assert.ok(on('計概 小考').plan.some((n) => /08:58 該出門了：09:10 計概/.test(n)));
});

test('an exam whose date is not certain never says "10 分鐘後考試"', () => {
  const { plan } = planAt('2026-10-28 08:00', [ev('留意公告:計概 期中考', '2026-10-28 09:10', '2026-10-28 12:00')]);
  assert.ok(!plan.some((n) => /分鐘後考試|該出門了：.*期中考/.test(n)), plan.join('\n'));
});

test('treasure given for something that was no exam is taken back with its points, once', () => {
  const now = tp('2026-12-31 17:00');
  const loot = [['cal:計概 期末考|2026-12-23', 'disk', '計概 期末考'], ['cal:微積分期末複習|2026-12-19', 'integral', '微積分期末複習']].map(([id, item, name]) => ({ id, item, name, key: id.slice(-10) }));
  const g = { ...G.emptyGame(), xp: 260, seeded: true, loot, exams: { 'cal:計概 期末考卷查閱|2026-12-31': { name: '計概 期末考', end: tp('2026-12-31 16:00').toISOString() } } };
  const r = G.settle(g, [], now, null);
  assert.deepEqual([r.game.loot.map((x) => x.name), r.game.xp, r.dropped.length, Object.keys(r.game.exams).length], [['計概 期末考'], 160, 0, 0]);
  assert.equal(G.settle(r.game, [], now, null).game, r.game);
});

const heroAt = (now, events) => { const h = planAt(now, events).ctx.focus.hero; return [h.label, h.title, h.big]; };

test('timed things go by the clock; what is going on says until when', () => {
  const paper = ev('計概 期末考卷查閱', '2026-12-31 15:00', '2026-12-31 16:00', '電資大樓 EC7018');
  assert.deepEqual(heroAt('2026-12-31 14:30', [paper]), ['今天行程', '計概 期末考卷查閱', '15:00']);
  assert.deepEqual(heroAt('2026-12-31 15:20', [paper]), ['進行中', '計概 期末考卷查閱', '16:00']);
  assert.deepEqual(heroAt('2026-12-31 16:01', [paper]), ['寒假還有', '做點喜歡的事', '53']);
  const day = planAt('2026-12-24 12:30', [ev('數位系統設計 期末考閱卷', '2026-12-24 14:00', '2026-12-24 15:00'), ev('寄包裹', '2026-12-24 16:00', '2026-12-24 16:30'), ev('去書店', '2026-12-24 17:00', '2026-12-24 18:00')]).ctx.focus;
  assert.deepEqual([day.hero.title, ...day.items.filter((i) => i.days === 0 && i.time).map((i) => i.title)], ['數位系統設計 期末考閱卷', '寄包裹', '去書店']);
});

test('after the final nobody is in that class any more', () => {
  const { ctx } = planAt('2026-12-23 11:35', [ev('計概 期末考', '2026-12-23 09:45', '2026-12-23 11:30', 'EC2002')]);
  assert.equal(ctx.status.current, null);
  assert.notEqual(ctx.focus.hero.kind, 'now');
  assert.equal(planAt('2026-12-16 11:35', []).ctx.focus.hero.kind, 'now');
});

test('a deadline block that ends at 23:59 is due at 23:59, not when the block begins', () => {
  assert.deepEqual(heroAt('2026-12-25 20:00', [ev('國文 作業補交截止', '2026-12-25 23:00', '2026-12-25 23:59')]), ['快截止了', '國文 作業補交截止', '23:59']);
  assert.equal(heroAt('2026-12-29 14:00', [ev('國文 成績確認截止', '2026-12-29 16:30', '2026-12-29 17:00')])[2], '16:30'); // not sure: the earlier one is safe
});

test('something that repeats is listed for the next day only; twice on one day stays twice', () => {
  const noon = (d) => ev('吃藥', `2027-01-${d} 12:00`, `2027-01-${d} 12:10`);
  const titles = (now, events) => { const f = planAt(now, events).ctx.focus; return [f.hero, ...f.items].filter((i) => i.title === events[0].title).map((i) => i.when); };
  assert.deepEqual(titles('2027-01-08 09:00', [noon('08'), noon('09')]), ['今天 12:00']);
  assert.deepEqual(titles('2027-01-08 13:00', [noon('08'), noon('09')]), ['明天 12:00']);
  assert.equal(titles('2027-01-08 09:00', [ev('家教', '2027-01-08 10:00', '2027-01-08 11:00'), ev('家教', '2027-01-08 19:00', '2027-01-08 20:00')]).length, 2);
  // Weekly homework: 45 days of it would fill the list.
  assert.equal(titles('2026-10-05 13:00', ['08', '15', '22', '29'].map((d) => ev('普物 作業繳交', `2026-10-${d} 23:00`, `2026-10-${d} 23:59`))).length, 1);
});

test('a window for paying says from when, not how many days are left', () => {
  const pay = planAt('2027-01-02 10:00', []).ctx.focus.items.find((i) => i.title === '繳學雜費');
  assert.deepEqual([pay.when, pay.from], ['1/15 起', '1/15 起']);
  assert.equal(planAt('2027-01-20 10:00', []).ctx.focus.items.find((i) => i.title === '繳學雜費').when, '到 2/22');
});

test('a class in ten minutes beats the quiz tonight', () => {
  const quiz = [ev('普物助教課 複習+小考3', '2026-10-19 19:00', '2026-10-19 20:00')];
  assert.deepEqual(heroAt('2026-10-19 13:00', quiz), ['下一堂', '英語化學', '13:10']);
  assert.deepEqual(heroAt('2026-10-19 16:30', quiz), ['今天的考試', '普通物理 小考3', '19:00']);
});

test('weekends and holidays say how much is left of them, then the last evening looks ahead', () => {
  const said = (now, events = []) => { const h = planAt(now, events).ctx.focus.hero; return `${h.label} ${h.big}${h.unit} ${h.name} ${h.when}`; };
  assert.equal(said('2026-11-06 17:00'), '週末還有 2天 今天沒課了 下週一 09:10 才有課'); // Friday after class
  assert.equal(said('2026-11-06 20:00'), '週末還有 2天 明天沒事 下週一 09:10 才有課');
  assert.equal(said('2026-11-07 10:00'), '週末還有 2天 今天沒事 下週一 09:10 才有課');
  assert.equal(said('2026-11-08 13:00'), '週末還有 1天 今天沒事 明天 09:10 有課');
  assert.match(said('2026-11-08 17:30'), /^明天第一堂 09:10 /);
  assert.equal(said('2026-09-25 09:00'), '連假還有 4天 今天中秋節 下週二 09:10 才有課');
  // The weekend before midterms belongs to them.
  assert.match(said('2026-10-24 10:00', [ev('微積分 期中考', '2026-10-28 19:00', '2026-10-28 21:00')]), /^下一場考試 4天 微積分/);
  // From finals straight into the break.
  assert.equal(said('2026-12-26 10:00'), '寒假還有 58天 今天沒事 放到 2/21（日）');
});

test('when the last midterm or final is over it says so; a quiz or one of several exams does not', () => {
  const final = [ev('計算機程式 期末考', '2026-12-24 09:10', '2026-12-24 12:00')];
  const h = planAt('2026-12-24 13:30', final).ctx.focus.hero;
  assert.deepEqual([h.label, h.big + h.unit, h.name, h.when], ['期末考全部', '考完了', '辛苦了', '明天開始放寒假']);
  assert.ok(!planAt('2026-12-24 13:30', final).ctx.focus.items.some((i) => i.title === '寒假開始')); // said already
  const two = [ev('數位系統設計 期末考', '2026-12-21 09:00', '2026-12-21 12:00'), ev('微積分 期末考', '2026-12-22 19:00', '2026-12-22 21:00')];
  assert.equal(planAt('2026-12-21 17:00', two).ctx.focus.hero.kind, 'exam');
  assert.notEqual(planAt('2026-11-23 20:30', [ev('普物 小考4', '2026-11-23 19:00', '2026-11-23 20:00')]).ctx.focus.hero.id, 'done:exams');
});

test('an arrow between two places stays', () => {
  assert.equal(heroAt('2026-12-30 09:00', [ev('🚆 自強 100 次 高雄→花蓮（3車20號）', '2026-12-30 10:00', '2026-12-30 14:00')])[1], '自強 100 次 高雄→花蓮（3車20號）');
});

// ---------------------------------------------------------------- a phone that doesn't answer

const never = () => new Promise(() => {});
for (const [name, patch] of Object.entries({
  '通知清單': (g) => { g.Notification.allPending = never; },
  '行事曆清單': (g) => { g.Calendar.forEvents = never; },
  '行事曆': (g) => { g.CalendarEvent.between = never; },
  '提醒事項': (g) => { g.Reminder.incompleteDueBetween = never; },
})) {
  test(`${name}一直不回應，小工具還是畫得出來`, async () => {
    const now = tp('2026-12-23 08:00');
    const a = scenarioAdapter(now);
    const env = createScriptableEnv({ runsInWidget: true, family: 'large', now: () => now, events: [], reminders: [], fetch: (u) => a.fetch(u), files: { '/Library/nsysu-hud-cache/state.json': { content: JSON.stringify({ savedAt: now.toISOString(), json: { remindersOn: true } }) } } });
    patch(env.globals);
    await run({ globals: env.globals });
    assert.equal(env.record.completed, true);
    assert.ok(widgetTexts(env.record.widget).length > 3);
  });
}

// ---------------------------------------------------------------- corrected by hand

test('"這不是考試" sticks to the title everywhere: list, reminders, treasure', () => {
  const kindsOf = (kinds) => (now, events) => { const ctx = buildContext(tp(now), cfg, { calendar: { events }, state: { done: {}, settings: { kinds } } }); return { ctx, plan: reminderPlan(ctx) }; };
  const quiz = [ev('計概 期末考', '2026-12-31 15:00', '2026-12-31 16:00', 'EC7018')];
  assert.ok(kindsOf({})('2026-12-30 20:00', quiz).plan.some((n) => /明天考/.test(n.title)));
  const off = kindsOf({ '計概 期末考': 'event' })('2026-12-30 20:00', quiz);
  assert.ok(!off.plan.some((n) => /考/.test(n.title)));
  assert.equal(off.ctx.focus.hero.kind, 'event');
  // And the other way round.
  const on = kindsOf({ '小考衝刺班開課測試': 'exam' })('2026-12-30 20:00', [ev('小考衝刺班開課測試', '2026-12-31 15:00', '2026-12-31 16:00')]);
  assert.ok(on.plan.some((n) => /明天考/.test(n.title)));
  const loot = [{ id: 'cal:計概 期末考|2026-12-23', item: 'disk', name: '計概 期末考', key: '2026-12-23' }];
  const g = { ...G.emptyGame(), xp: 160, seeded: true, loot };
  assert.equal(G.settle(g, [], tp('2026-12-31 17:00'), null, { '計概 期末考': 'event' }).game.loot.length, 0);
  assert.equal(G.settle(g, [], tp('2026-12-31 17:00'), null, {}).game, g);
});

test('the app offers a correction only where an exam is possible, and settings keep it', () => {
  assert.deepEqual(correction({ title: ' 計概 期末考 ', kind: 'exam' }), { title: '計概 期末考', to: 'event', label: '這不是考試' });
  assert.equal(correction({ title: '計概 期末考卷查閱', kind: 'review' }).label, '這是考試');
  assert.equal(correction({ title: '看牙醫', kind: null }), null);
  assert.deepEqual(cleanSettings({ kinds: { '計概 期末考': 'event', x: 'nonsense', '': 'exam' } }).kinds, { '計概 期末考': 'event' });
});
