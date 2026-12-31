'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { draw, MOMENTS } = require('../scripts/preview-html');
const { widgetTexts } = require('../src/dev/fake-scriptable');
const { circleContent, inlineText, nextHoliday } = require('../src/widget/lock');

const kinds = (n, out = []) => { out.push(n._kind); for (const c of n._children || []) kinds(c, out); return out; };

test('every lock-screen size draws at every moment, with a live timer whenever there is a time to wait for', async () => {
  for (const [at] of MOMENTS) for (const legacy of [false, true]) for (const family of ['accessoryCircular', 'accessoryRectangular', 'accessoryInline']) {
    const r = await draw({ at, family, legacy });
    const text = widgetTexts(r.widget).join('|');
    assert.ok(text && !/undefined|NaN|null/.test(text), `${at} ${family}: ${text}`);
    if (family !== 'accessoryInline') assert.equal(kinds(r.widget).includes('date'), !!r.ctx.focus.hero.target, `${at} ${family}`);
  }
});

test('the circle can count something else through its parameter', async () => {
  const { ctx } = await draw({ at: '2026-12-23T19:50', family: 'accessoryCircular' });
  assert.equal(circleContent(ctx, '').small, '開始');
  assert.deepEqual([circleContent(ctx, '放假').big, circleContent(ctx, '放假').small], ['2', '天放假']);
  assert.deepEqual([circleContent(ctx, '開學').big, circleContent(ctx, '開學').small], ['61', '天開學']);
  assert.deepEqual([circleContent(ctx, '學期').big, circleContent(ctx, '學期').small], ['16', '／16 週']);
  assert.deepEqual([circleContent(ctx, '考試').big, circleContent(ctx, '考試').small], ['1', '天後考']);
  assert.match(circleContent(ctx, '天氣').big, /^\d+°$/);
  assert.equal(nextHoliday(ctx).name, '行憲');
});

test('inline text is one short sentence', async () => {
  const at = async (t) => inlineText((await draw({ at: t, family: 'accessoryInline' })).ctx);
  assert.equal(await at('2026-12-23T19:50'), '明天 09:10 計算機程式');
  assert.equal(await at('2026-10-23T10:35'), '12:00 下課 · 微積分');
  assert.equal(await at('2026-10-23T08:20'), '09:10 微積分 工EC 2011');
  assert.equal(await at('2026-10-18T20:30'), '明天 09:10 數位系統設計');
  assert.equal(await at('2026-12-28T10:00'), '今天 14:00 跟同學吃飯');
  assert.equal(await at('2027-01-20T10:00'), '寒假還有 33 天');
  assert.equal(await at('2027-02-19T10:00'), '3 天後開學');
});
