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
  assert.deepEqual(final.plan.filter((n) => /計概|計算機概論/.test(n)).map((n) => n.replace(/^12\/23 /, '')), ['09:33 該出門了：09:45 計算機概論 期末考']);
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
  assert.deepEqual(heroAt('2026-12-31 16:01', [paper]), ['寒假還有', '今天沒事', '53']);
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
