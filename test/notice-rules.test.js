'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const R = require('../src/actions/notice-rules');
const N = require('../src/actions/notices');
const V = require('../src/widget/notice-view');
const { tp, readJson } = require('./helpers');

const filter = readJson('config/notices.json').filter;
const rules = R.compileRules(filter);
const mark = (title, date = '2026-12-14') => R.annotate({ title, date }, rules);

// Titles taken from the real Actions logs of 2026-12-09 … 12-23.
test('graduate-school, substitute-service and recruiting notices are hidden; the rest stays', () => {
  for (const t of ['【公告】中山大學電機系116學年度碩士班甄試備取生報到（第２階段）', '【徵才】聯華電子2027年度研發替代役火熱招募中！歡迎提前卡位研發職位，幫助你的職涯先馳得點！！', '[研發替代役相關]116年度研發替代役役男報名及用人單位甄選作業說明會']) assert.equal(mark(t).hidden, true, t);
  for (const t of ['【公告】機車駕訓補助宣導(-115/12/31)', '115學年度第2學期學士班學生申請五學年學碩士生甄選事宜', '【公告】誠徵工學院電機系專題競賽暨展示工讀生 - 11/19 (四)上午9時至下午5時', '【公告】水塔清洗公告']) assert.equal(mark(t).hidden, undefined, t);
  assert.equal(mark('【公告】水塔清洗公告').key, true);
});

test('deadlines from titles, in ROC, AD and month/day form', () => {
  assert.equal(mark('【115-1期末教學意見調查12/20截止】敬請抽空上網填答!!').deadline, '2026-12-20');
  assert.equal(mark('【公告】機車駕訓補助宣導(-115/12/31)').deadline, '2026-12-31');
  assert.equal(mark('外交部116年（115學年度）外交獎學金（校內甄選116/3/2截止）').deadline, '2027-03-02');
  for (const t of ['【轉知】AI 算力應用展示會(2027/1/6)', '[校園組公告]學生活動中心寒假門禁時間從1月1日起至2月15日止', '【兵役】116年上半年役男申請服一般替代役甄選作業規定（申請12/15起)']) assert.equal(mark(t).deadline, undefined, t);
});

test('deadline wording: ranges, times, year rollover, impossible dates', () => {
  const f = (t) => R.findDeadline(t, '2026-12-14');
  assert.equal(f('申請日期自115年12月15日起至116年1月5日止'), '2027-01-05');
  assert.equal(f('報名至115年12月31日（四）17:00止'), '2026-12-31');
  assert.equal(f('即日起至1/15止受理報名'), '2027-01-15');
  assert.equal(f('請於 12/28(一)中午12時前完成填報'), '2026-12-28');
  assert.equal(f('第一階段報名至 1/20 止，第二階段報名至 2/20 止'), '2027-01-20');
  assert.equal(f('截止日期為2月30日'), null);
  assert.equal(f('電話 07-5252000 分機 12/20'), null);
  assert.equal(f('活動日期：2027/1/6'), null);
});

test('a broken pattern in the config is treated as plain text, not a crash', () => {
  const r = R.compileRules({ hide: ['(', '徵才'] });
  assert.equal(R.annotate({ title: '【徵才】X', date: '2026-12-14' }, r).hidden, true);
  assert.equal(R.annotate({ title: '一般 ( 公告', date: '2026-12-14' }, r).hidden, true);
  assert.equal(R.annotate({ title: '一般公告', date: '2026-12-14' }, R.compileRules(undefined)).hidden, undefined);
});

test('hidden notices are stored but not pushed; the push names the deadline', () => {
  const src = { id: 's', group: '電機系', name: '電機系', url: 'https://x' };
  const item = (id, title) => ({ id, title, url: `https://x/${id}`, date: '2026-12-20' });
  const base = N.mergeNotices(null, [{ source: src, items: [item('1', '舊的')] }], tp('2026-12-20 10:00'), filter).state;
  const r = N.mergeNotices(base, [{ source: src, items: [item('2', '碩士班甄試備取生報到'), item('3', '機車駕訓補助宣導(-115/12/31)'), item('1', '舊的')] }], tp('2026-12-20 11:00'), filter);
  assert.deepEqual(r.newItems.map((i) => i.id), ['3']);
  assert.deepEqual(r.hiddenItems.map((i) => i.id), ['2']);
  assert.equal(r.state.items.find((i) => i.id === '2').hidden, true);
  assert.match(N.noticesPayload(r.newItems).message, /機車駕訓補助宣導\(-115\/12\/31\)（12\/31 截止）/);
  assert.equal(N.noticesPayload([]), null);
  // The widget leaves hidden ones out and lists the deadline.
  assert.deepEqual(V.recentVisible(r.state, tp('2026-12-20 12:00')).map((i) => i.short), ['機車駕訓補助宣導']);
  assert.deepEqual(V.deadlines(r.state, '2026-12-20').map((i) => i.deadline), ['2026-12-31']);
});

test('short titles drop tags, dates and shouting', () => {
  assert.equal(V.shortTitle('【公告】機車駕訓補助宣導(-115/12/31)'), '機車駕訓補助宣導');
  assert.equal(V.shortTitle('外交部116年（115學年度）外交獎學金（校內甄選116/3/2截止）'), '外交部116年（115學年度）外交獎學金');
  assert.equal(V.shortTitle('【公告】'), '【公告】');
});
