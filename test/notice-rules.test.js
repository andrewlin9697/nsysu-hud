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
  assert.equal(V.shortTitle('外交部116年（115學年度）外交獎學金（校內甄選116/3/2截止）'), '外交部116年外交獎學金');
  assert.equal(V.shortTitle('【公告】'), '【公告】');
});

// --- wording found in notice texts; all posted on Monday 2026-12-14 ---

const checkAll = (rows) => {
  for (const [text, want] of rows) assert.equal(R.findDeadline(text, '2026-12-14'), want, text);
};

test('deadlines in article text', () => checkAll([
  // the end of an application period
  ['申請期限：自即日起至116年1月15日止，請於期限內將申請表送至本處。', '2027-01-15'],
  ['申請日期：115年12月15日10:00 ~ 115年12月30日17:00', '2026-12-30'],
  ['第一階段申請期間：115年12月1日至15日', '2026-12-15'],
  ['繳費期限：116年1月5日至116年2月22日', '2027-02-22'],
  ['初選（一）：116年1月29日09:00至2月1日17:00', '2027-02-01'],
  ['申請日期\t115/12/21~115/12/31\t活動日期\t116/1/10', '2026-12-31'],
  ['二、申請期間：\n(一)一般生：115年12月15日至116年1月10日止\n(二)僑生：115年12月15日至116年1月5日止\n三、活動日期：116年1月2日', '2027-01-05'],
  ['報名時間：\n即日起至12/20(日)止\n活動日期：\n12/26(六)', '2026-12-20'],
  ['12/14(一)~12/18(五)受理現場報名', '2026-12-18'],
  ['★施測期間：115.12.6（日）~115.12.20（日）\n填答問卷可抽獎', '2026-12-20'],
  // a closing date
  ['收件截止日：115/12/25（五）17:00', '2026-12-25'],
  ['報名連結：https://forms.gle/2026/12/15 （12/22 23:59 截止）', '2026-12-22'],
  ['報名截止日期：\n12月20日(日)\n活動地點：體育館', '2026-12-20'],
  ['報名至１２月３０日止', '2026-12-30'],
  ['繳交學習歷程反思，期限為12/31 23:59', '2026-12-31'],
  ['12/1起開始報名，至12/20(日)截止', '2026-12-20'],
  // "請於 … 前"
  ['請於116年1月8日前將申請資料逕送國際事務處', '2027-01-08'],
  ['五、請有意申請同學於115年12月25日（五）中午12時前，將報名表E-mail至承辦人信箱', '2026-12-25'],
  ['請於12/20前完成報名並繳費，逾期取消資格', '2026-12-20'],
  ['請配合將您的機車於115/12/19前移至其他停車區域', '2026-12-19'],
  // several dates: the earliest one that is really a deadline
  ['依教育部函，受理申請至116年3月31日止；校內申請者請於116年3月2日前向本處提出。', '2027-03-02'],
  ['報名原訂12/20截止，延長至12/27', '2026-12-27'],
  ['招募志工：活動日期 1/25-1/29，報名至 1/10 或額滿為止', '2027-01-10'],
]));

test('dates in article text that are not a deadline', () => checkAll([
  // events, exams, repairs, opening hours
  '活動日期：115年12月20日至12月22日', '考試日期：116年1月9日至1月10日', '停電時間：12/19 08:00至12/20 17:00', '入住日期：116年2月15日起開放入住', '申請自12月15日起開始受理',
  '圖書館自即日起至116年1月3日止延長開放時間', '展覽即日起至12/31止，歡迎參觀', '選課系統關閉時間：12/25 17:00~12/28 9:00', '申請出國研修期間：116年6月26日至116年8月28日', '本辦法有效期限至116年7月31日',
  '寒假英語營 日期: 2027/1/18-1/22 報名: 請洽系辦', '校慶路跑報名人數眾多，物資領取延長至12/20', '培力英檢施測期間：12/19~12/20',
  // the office's own plans, letters to other offices, teachers
  '本處將於12月31日前公布錄取名單', '主辦單位預計於12/28前完成書面審查，並於12/30前寄發錄取通知', '請同學留意，本組於12/31前完成分發', '請各單位於12月25日前彙整名單送本處', '請貴校於116年1月5日前函報推薦名單',
  '請於12/25前轉知所屬學生踴躍報名', '授課教師請於116年1月15日前上傳學期成績', '116年度教師出國研習補助申請公告(12/15~12/30)',
  // "前" that isn't "before", perks, calling off
  '請於12/20前往電資大樓集合報到', '請於12/22(二)前一日完成線上測試', '12/18(五)12:00前報名且參與者，將提供餐點', '報名費：早鳥(12/20前)報名1000元，一般1200元', '如需取消，請於12/21前email通知承辦人',
  // letters, phone numbers, posting dates, years we don't read, a weekday that doesn't fit
  '依據教育部115年12月16日臺教高(四)字第1150001234號函辦理', '更新日期：115/12/16 公告單位：教務處', '【公告截止日期 2026/12/31】', '須於民國97年9月1日前出生者始得報名', '請於12月24日(五)前完成填報', '出席率達2/3以上者',
  // over already
  '報名已於12月11日截止', '報名期間：9月7日至9月11日', '即日起至12/27***已截止，意者請洽系辦',
].map((t) => [t, null])));

test('a closed application is not replaced by a follow-up date; the day asked for decides what is ahead', () => {
  const text = '申請時間：115年11月30日10時起 至 12月11日17時止。\n已完成退宿申請之同學，最遲應於116年1月31日中午12時前完成離宿流程。';
  assert.equal(R.findDeadline(text, '2026-11-10'), '2026-12-11');
  assert.equal(R.findDeadline(text, '2026-11-10', '2026-12-24'), null);
  assert.equal(R.findDeadline(text.split('\n')[1], '2026-12-18', '2026-12-24'), '2027-01-31');
  const stages = '優先註冊截止日期至2026/12/23（星期三）。\n第二輪註冊將於2027/1/4（星期一）至1/19（星期二）進行。';
  assert.equal(R.findDeadline(stages, '2026-12-01'), '2026-12-23');
  assert.equal(R.findDeadline(stages, '2026-12-01', '2026-12-24'), '2027-01-19');
});

test('the same thing posted by two offices is listed once, and different things never are merged', () => {
  const { deadlines } = require('../src/widget/notice-view');
  const post = (id, title, deadline) => ({ id, title, url: `https://x/${id}`, deadline });
  // Real titles from 2026-12-24.
  const list = deadlines({ items: [
    post('a', '【公告】116年本校學生赴加州大學聖地牙哥分校（UCSD）暑期研究計畫，受理申請截止日為116年1月4日中午12時', '2027-01-04'),
    post('b', '2027年加州大學聖地牙哥分校暑期研究計畫(校內申請至1/4中午截止)', '2027-01-04'),
    post('c', '【轉知】SID-TP 2027 I-Zone智慧資訊光電專區—創新技術競賽(2027年1月11日報名截止)', '2027-01-11'),
    post('d', '【競賽】第27屆旺宏金矽獎🔔報名至2027/1/11下午三點', '2027-01-11'),
    post('e', '外交部116年（115學年度）外交獎學金（校內甄選116/1/20截止）', '2027-01-20'),
    post('f', '【公告】外交部116年（115學年度）「外交獎學金」申請資訊', '2027-01-20'),
    post('g', '【獎學金】甲基金會獎學金申請公告', '2027-01-25'),
    post('h', '【獎學金】乙文教基金會獎學金申請公告', '2027-01-25'),
    post('i', '國立中山大學機車停車證申請', '2027-01-25'),
    post('j', '國立中山大學宿舍申請', '2027-01-25'),
  ] }, '2026-12-24');
  assert.deepEqual(list.map((n) => [n.id, n.same.join()]).sort(), [['b', 'a'], ['c', ''], ['d', ''], ['e', 'f'], ['g', ''], ['h', ''], ['i', ''], ['j', '']].sort());
});

test('short titles start with what the notice is about (real titles, 2026-12-24)', () => {
  const { shortTitle } = require('../src/widget/notice-view');
  const cases = {
    '公告_115學年度第1學期本校學生申請跨領域學士修讀輔系及雙主修事宜。': '申請跨領域學士修讀輔系及雙主修',
    '【115學年度第2學期 H／L棟換宿申請】-限大學部女生': 'H／L棟換宿申請 限大學部女生',
    '【競賽】第27屆旺宏金矽獎🔔報名至2027/1/11下午三點': '第27屆旺宏金矽獎',
    '【公告】外交部116年（115學年度）「外交獎學金」申請資訊': '外交部116年「外交獎學金」申請資訊',
    '【住退宿申請】115學年度第2學期：住／退宿申請及寒假注意事項': '住／退宿申請及寒假注意事項',
    '【活動】國立中山大學－南部旗艦女性工程科普活動報名資訊': '南部旗艦女性工程科普活動報名資訊',
    'TNDA 臺灣未來設計創業家培力聯盟計畫 115-2學期學員甄選已正式開放報名！': 'TNDA 臺灣未來設計創業家培力聯盟計畫學員甄選已正式開放報名',
    '【115-1期末教學意見調查12/20截止】敬請抽空上網填答!!': '期末教學意見調查 敬請抽空上網填答',
    '【公告】115學年度第2學期學生選課須知': '選課須知',
    '【公告】機車駕訓補助宣導(-115/12/31)': '機車駕訓補助宣導',
    '115-1 English Table 徵求活動影片拍攝同學': 'English Table 徵求活動影片拍攝同學',
    '【公告】水塔清洗公告': '水塔清洗公告',
    '【公告】12/9冰箱清潔公告': '12/9冰箱清潔公告',
    '2027 TSMC IT CareerHack 台積電校園黑客松': '2027 TSMC IT CareerHack 台積電校園黑客松',
    '【公告】': '【公告】',
  };
  for (const [long, short] of Object.entries(cases)) assert.equal(shortTitle(long), short);
});
