'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('../src/widget/market');
const K = require('../src/widget/stocks');
const T = require('../src/lib/time');
const { readJson, tp, configs } = require('./helpers');

const { watchlist } = configs();
const twseEx = readJson('fixtures/twse-exdividend.json');
const tpexEx = readJson('fixtures/tpex-exdividend.json');
const openData = readJson('fixtures/twse-holidays.json'); // open-data list, saved 2026-12-23: 2027 only
const website = readJson('fixtures/twse-holidays-2026.json'); // twse.com.tw list for 2026, same day

// Rows in the feeds' own shape, for cases the real samples don't contain.
const twse = (Date, Code, Exdividend, CashDividend = '') => ({ Date, Code, Name: '證交所名稱', Exdividend, CashDividend });
const tpex = (ExRrightsExDividendDate, SecuritiesCompanyCode, ExRrightsExDividend, CashDividend = '0.00000000') =>
  ({ ExRrightsExDividendDate, SecuritiesCompanyCode, CompanyName: '櫃買名稱', ExRrightsExDividend, CashDividend });
const off = (Date, Name) => ({ Name, Date, Weekday: '', Description: '' });
const pinned = (...stocks) => ({ pinned: stocks.map(([code, name, market]) => ({ code, name, market })) });

test('rocDate: ROC calendar to an ISO key, null for anything else', () => {
  assert.equal(M.rocDate('1160107'), '2027-01-07');
  assert.equal(M.rocDate('1151231'), '2026-12-31');
  assert.equal(M.rocDate('1170229'), '2028-02-29'); // leap year
  assert.equal(M.rocDate('991231'), '2010-12-31'); // two-digit years before 2011
  assert.equal(M.rocDate(1160107), '2027-01-07');
  for (const bad of ['1160229', '1161301', '1160100', '1160230', '20270107', '116/01/07', '', 'abc', null, undefined, {}]) {
    assert.equal(M.rocDate(bad), null, String(bad));
  }
});

// --- ex-dividend / ex-rights ---

test('real feeds: only watchlist codes, named as in the watchlist, by date', () => {
  const mine = pinned(['2454', '發哥'], ['6488', '環球晶圓', 'otc'], ['4919', '新唐'], ['3265', '台星科', 'otc'], ['00940', '價值高息'], ['2330', '台積電']);
  assert.deepEqual(M.parseEx(twseEx, tpexEx, mine), [
    { code: '6488', name: '環球晶圓', key: '2026-12-29', type: '除息', cash: 6 },
    { code: '3265', name: '台星科', key: '2027-01-04', type: '除權', cash: null }, // "0.00000000"
    { code: '2454', name: '發哥', key: '2027-01-05', type: '除息', cash: 24.5 },
    { code: '4919', name: '新唐', key: '2027-01-05', type: '除權', cash: null }, // "0"
    { code: '00940', name: '價值高息', key: '2027-01-07', type: '除息', cash: null }, // "" = not announced yet
  ]);
  // None of the real watchlist's stocks had a date on 2026-12-23.
  assert.deepEqual(M.parseEx(twseEx, tpexEx, watchlist), []);
});

test('themes count too, and a stock is found in either market\'s feed', () => {
  const themed = { themes: [{ name: '800V 高壓供電', stocks: [{ code: '2308', name: '台達電', market: 'tse' }] }, { name: '玻璃基板', stocks: [{ code: '8027', name: '鈦昇', market: 'otc' }] }] };
  const ex = M.parseEx([twse('1160702', '2308', '息', '7.000000'), twse('1160701', '9999', '息', '1.0')], [tpex('1160701', '8027', '除息', '1.50000000')], themed);
  assert.deepEqual(ex, [
    { code: '8027', name: '鈦昇', key: '2027-07-01', type: '除息', cash: 1.5 },
    { code: '2308', name: '台達電', key: '2027-07-02', type: '除息', cash: 7 },
  ]);
});

test('type and cash from both feeds\' wording', () => {
  const one = (row, feed = 'twse') => M.parseEx(feed === 'twse' ? [row] : null, feed === 'tpex' ? [row] : null, pinned(['2308', '台達電']))[0];
  assert.equal(one(twse('1160702', '2308', '息')).type, '除息');
  assert.equal(one(twse('1160702', '2308', '權')).type, '除權');
  assert.equal(one(twse('1160702', '2308', '權息')).type, '除權息');
  assert.equal(one(tpex('1160702', '2308', '除權息'), 'tpex').type, '除權息');
  for (const [text, cash] of [['7.000000', 7], ['0.06200000', 0.062], ['1,234.5', 1234.5], ['', null], ['0', null], ['0.00000000', null], ['尚未公告', null], [null, null], [undefined, null], ['-1', null]]) {
    assert.equal(one({ ...twse('1160702', '2308', '息'), CashDividend: text }).cash, cash, String(text));
  }
  assert.equal(one(twse('1160702', '2308', '')), undefined); // neither 息 nor 權: nothing to announce
});

test('duplicates collapse to one entry per stock and day', () => {
  const mine = pinned(['2330', '台積電'], ['2308', '台達電']);
  const row = twse('1160702', '2308', '息', '7.000000');
  assert.equal(M.parseEx([row, row], [tpex('1160702', '2308', '除息', '7.00000000')], mine).length, 1);
  // dividend and rights listed separately → 除權息, keeping the amount
  assert.deepEqual(M.parseEx([twse('1160702', '2308', '權', '0'), row], [], mine), [{ code: '2308', name: '台達電', key: '2027-07-02', type: '除權息', cash: 7 }]);
  // another day is another entry; on the same day the pinned stock comes first
  const three = M.parseEx([row, twse('1160917', '2308', '息'), twse('1160702', '2330', '息', '6')], [], mine);
  assert.deepEqual(three.map((e) => `${e.key} ${e.name}`), ['2027-07-02 台積電', '2027-07-02 台達電', '2027-09-17 台達電']);
});

// --- closures ---

test('closures in the real 2027 list: 春節 is one stretch, weekend-only days are gone', () => {
  assert.deepEqual(M.parseHolidays(openData), [
    { start: '2027-01-01', end: '2027-01-01', name: '元旦', days: 1 },
    { start: '2027-02-02', end: '2027-02-10', name: '春節', days: 9 }, // starts with the two settlement-only days
    { start: '2027-03-01', end: '2027-03-01', name: '和平紀念日', days: 1 }, // 2/28 is a Sunday
    { start: '2027-04-05', end: '2027-04-06', name: '清明節', days: 2 },
    { start: '2027-04-30', end: '2027-04-30', name: '勞動節', days: 1 },
    { start: '2027-06-09', end: '2027-06-09', name: '端午節', days: 1 },
    { start: '2027-09-15', end: '2027-09-15', name: '中秋節', days: 1 },
    { start: '2027-09-28', end: '2027-09-28', name: '教師節', days: 1 },
    { start: '2027-10-11', end: '2027-10-11', name: '國慶日', days: 1 },
    { start: '2027-10-25', end: '2027-10-25', name: '光復節', days: 1 },
    { start: '2027-12-24', end: '2027-12-24', name: '行憲紀念日', days: 1 },
    { start: '2027-12-31', end: '2027-12-31', name: '元旦', days: 1 }, // "117年中華民國開國紀念日"
  ]);
});

test('days the market does trade are never closures', () => {
  const closed = M.parseHolidays(openData);
  for (const key of ['2027-01-04', '2027-02-01', '2027-02-11']) { // 開始交易日 / 最後交易日 rows
    assert.ok(openData.some((r) => M.rocDate(r.Date) === key), key);
    assert.ok(!closed.some((h) => h.start <= key && key <= h.end), key);
  }
});

test('a stretch runs across a weekend, whether or not the list mentions it (real 2026 list)', () => {
  const by = Object.fromEntries(M.parseHolidays(website).map((h) => [h.start, h]));
  assert.deepEqual(by['2026-02-12'], { start: '2026-02-12', end: '2026-02-20', name: '春節', days: 9 }); // Saturday 2/14 isn't listed
  assert.deepEqual(by['2026-04-03'], { start: '2026-04-03', end: '2026-04-06', name: '清明節', days: 4 });
  assert.deepEqual(by['2026-09-25'], { start: '2026-09-25', end: '2026-09-28', name: '中秋節、教師節', days: 4 });
  // a trading day in between keeps two closures apart
  assert.equal(M.parseHolidays([off('1160601', '甲'), off('1160603', '乙')]).length, 2);
});

test('weekend-only holidays, duplicates, unsorted rows and a nameless stretch', () => {
  assert.deepEqual(M.parseHolidays([off('1160501', '勞動節'), off('1160502', '勞動節')]), []); // Saturday and Sunday
  assert.deepEqual(M.parseHolidays([off('1160602', '乙'), off('1160601', '甲'), off('1160601', '甲')]), [{ start: '2027-06-01', end: '2027-06-02', name: '甲、乙', days: 2 }]);
  assert.deepEqual(M.parseHolidays([off('1160202', '市場無交易，僅辦理結算交割作業。')]), [{ start: '2027-02-02', end: '2027-02-02', name: null, days: 1 }]);
});

test('the open-data list drops the rest of the year early; the website\'s list fills it in', () => {
  assert.ok(M.parseHolidays(openData).every((h) => h.start >= '2027-01-01')); // no 2026-12-25
  const both = M.parseHolidays(openData, website);
  assert.deepEqual(both.filter((h) => h.start > '2026-12-01').slice(0, 2), [
    { start: '2026-12-25', end: '2026-12-25', name: '行憲紀念日', days: 1 },
    { start: '2027-01-01', end: '2027-01-01', name: '元旦', days: 1 },
  ]);
  assert.deepEqual(M.parseHolidays(website, openData), both); // any order
  assert.deepEqual(M.parseHolidays(openData, openData), M.parseHolidays(openData)); // the same year twice
  assert.deepEqual(M.parseHolidays(openData, null), M.parseHolidays(openData));
});

// --- monthly revenue ---

test('revenueDue: the 10th, moved past weekends, and the month it is about, across the new year', () => {
  assert.deepEqual(M.revenueDue('2026-12-23'), { key: '2027-01-11', month: 12 }); // 1/10 is a Sunday
  assert.deepEqual(M.revenueDue('2026-12-10'), { key: '2026-12-10', month: 11 }); // due today
  assert.deepEqual(M.revenueDue('2026-12-11'), { key: '2027-01-11', month: 12 });
  assert.deepEqual(M.revenueDue('2026-12-31'), { key: '2027-01-11', month: 12 });
  assert.deepEqual(M.revenueDue('2027-01-11'), { key: '2027-01-11', month: 12 }); // still due on the moved day
  assert.deepEqual(M.revenueDue('2027-01-12'), { key: '2027-02-10', month: 1 });
  assert.deepEqual(M.revenueDue('2027-09-30'), { key: '2027-10-11', month: 9 }); // 10/10 is a Sunday
  for (const bad of [null, undefined, '', '2026-13-01', 'abc', 5]) assert.equal(M.revenueDue(bad), null);
});

test('revenueDue: market closures push it back, a date set by the regulator wins', () => {
  const newYear = [{ start: '2027-02-02', end: '2027-02-10', name: '春節' }];
  assert.deepEqual(M.revenueDue('2027-01-20', newYear), { key: '2027-02-11', month: 1 });
  assert.deepEqual(M.revenueDue('2027-01-20', newYear, { '2027-02': '2027-02-15' }), { key: '2027-02-15', month: 1 });
  assert.deepEqual(M.revenueDue('2027-02-15', newYear, { '2027-02': '2027-02-15' }), { key: '2027-02-15', month: 1 });
  assert.deepEqual(M.revenueDue('2027-02-16', newYear, { '2027-02': '2027-02-15' }), { key: '2027-03-10', month: 2 });
  assert.deepEqual(M.revenueDue('2027-01-20', 'junk', { '2027-02': 'soon' }), { key: '2027-02-10', month: 1 });
  assert.deepEqual(M.revenueDue('2027-01-20', null, null), { key: '2027-02-10', month: 1 });
  // A closure that never ends cannot hang the widget.
  assert.ok(M.revenueDue('2027-01-20', [{ start: '2027-01-01', end: '2099-12-31' }]));
});

test('the shipped configuration carries the moved date for January 2027 revenue', () => {
  assert.equal(watchlist.calendar.revenueSpecial['2027-02'], '2027-02-15');
  const list = M.marketEvents({ holidays: M.parseHolidays(openData), revenueSpecial: watchlist.calendar.revenueSpecial }, tp('2027-02-03 08:00'));
  assert.deepEqual(list.filter((e) => e.kind === 'revenue').map((e) => [e.key, e.title, e.note]), [['2027-02-15', '1 月營收公布期限', '觀察清單的公司 2/15 前公布']]);
});

// --- events ---

const events = (now, data, days) => M.marketEvents(data, tp(now), days);
const holidays = M.parseHolidays(openData);

test('event wording', () => {
  const ex = [{ code: '2308', name: '台達電', key: '2027-01-06', type: '除息', cash: 7 }, { code: '2344', name: '華邦電', key: '2027-01-07', type: '除權', cash: null }];
  assert.deepEqual(events('2027-01-01 08:00', { ex, holidays }), [
    { key: '2027-01-01', title: '台股休市（元旦）', short: '元旦休市', note: '1/1（五）', kind: 'holiday', endKey: '2027-01-01' },
    { key: '2027-01-06', title: '台達電 除息', short: '台達電除息', note: '每股 7 元', kind: 'ex' },
    { key: '2027-01-07', title: '華邦電 除權', short: '華邦電除權', note: null, kind: 'ex' },
    { key: '2027-01-11', title: '12 月營收公布期限', short: '12 月營收', note: '觀察清單的公司 1/11 前公布', kind: 'revenue' },
  ]);
  assert.deepEqual(events('2027-01-25 08:00', { holidays })[0], { key: '2027-02-02', title: '台股休市（春節）', short: '春節休市', note: '2/2–2/10', kind: 'holiday', endKey: '2027-02-10' });
  assert.equal(events('2027-02-01 08:00', { holidays: [{ start: '2027-02-02', end: '2027-02-02', name: null, days: 1 }] })[0].title, '台股休市');
});

test('dividend amounts: at most three decimals, no trailing zeros', () => {
  const note = (cash) => events('2027-06-20 08:00', { ex: [{ name: 'X', key: '2027-06-21', type: '除息', cash }] })[0].note;
  assert.deepEqual([24.5, 5, 0.268, 0.062, 3.321435, 60.47193016].map(note), ['每股 24.5 元', '每股 5 元', '每股 0.268 元', '每股 0.062 元', '每股 3.321 元', '每股 60.472 元']);
});

test('window: today through `days` days ahead, crossing the year end', () => {
  const on = (key) => ({ ex: [{ name: 'X', key, type: '除息', cash: 1 }] });
  const count = (now, key, days) => events(now, on(key), days).filter((e) => e.kind === 'ex').length;
  assert.equal(count('2026-12-23 23:59', '2026-12-22'), 0); // the feeds still list past days
  assert.equal(count('2026-12-23 00:00', '2026-12-23'), 1);
  assert.equal(count('2026-12-23 23:59', '2026-12-23'), 1); // all day long
  assert.equal(count('2026-12-24 00:00', '2026-12-23'), 0);
  assert.equal(count('2026-12-23 08:00', '2027-01-06'), 1); // 14 days
  assert.equal(count('2026-12-23 08:00', '2027-01-07'), 0);
  assert.equal(count('2026-12-23 08:00', '2026-12-26', 3), 1);
  assert.equal(count('2026-12-23 08:00', '2026-12-27', 3), 0);
  assert.equal(count('2026-12-23 08:00', '2026-12-23', 0), 1);
});

test('while the market is closed, the closure stays listed under today', () => {
  const closure = (now) => events(now, { holidays }).filter((e) => e.kind === 'holiday').map((e) => [e.key, e.note]);
  assert.deepEqual(closure('2027-01-18 08:00'), []); // 15 days before
  assert.deepEqual(closure('2027-01-19 08:00'), [['2027-02-02', '2/2–2/10']]);
  assert.deepEqual(closure('2027-02-02 08:00'), [['2027-02-02', '2/2–2/10']]);
  assert.deepEqual(closure('2027-02-06 08:00'), [['2027-02-06', '2/2–2/10']]); // not a date in the past
  assert.deepEqual(closure('2027-02-10 23:59'), [['2027-02-10', '2/2–2/10']]);
  assert.deepEqual(closure('2027-02-11 00:00'), []);
});

test('sorted by date; on the same day closures, then stocks, then revenue', () => {
  const ex = [{ name: '乙', key: '2027-02-10', type: '除息' }, { name: '丁', key: '2027-02-11', type: '除息' }, { name: '甲', key: '2027-02-08', type: '除息' }];
  const list = events('2027-02-06 08:00', { ex, holidays: [{ start: '2027-02-10', end: '2027-02-10', name: '丙' }] });
  assert.deepEqual(list.map((e) => `${e.key} ${e.short}`), ['2027-02-08 甲除息', '2027-02-10 丙休市', '2027-02-10 乙除息', '2027-02-11 丁除息', '2027-02-11 1 月營收']);
});

test('a longer window repeats the revenue deadline every month; odd values never hang', () => {
  const due = (days) => events('2026-12-23 08:00', null, days).map((e) => `${e.key} ${e.short}`);
  assert.deepEqual(due(18), []); // 1/11 is 19 days away
  assert.deepEqual(due(19), ['2027-01-11 12 月營收']);
  assert.deepEqual(due(60), ['2027-01-11 12 月營收', '2027-02-10 1 月營收']);
  assert.equal(due(Infinity).length, 12);
  assert.deepEqual(due(NaN), []);
  assert.deepEqual(due(-1), []);
});

test('what the widget would list on 2026-12-23, from the real responses', () => {
  const ex = M.parseEx(twseEx, tpexEx, watchlist);
  const titles = (list) => events('2026-12-23 21:00', { ex, holidays: list }).map((e) => `${T.mdw(e.key)} ${e.title}`);
  assert.deepEqual(titles(M.parseHolidays(openData)), ['1/1（五） 台股休市（元旦）']);
  assert.deepEqual(titles(M.parseHolidays(openData, website)), ['12/25（五） 台股休市（行憲紀念日）', '1/1（五） 台股休市（元旦）']);
});

// --- robustness and rules ---

test('garbage in any argument never throws', () => {
  const garbage = [null, undefined, '', 'not json at all', 42, true, {}, [], [null, 1, 'x', [], {}], { data: 'x' }, { data: [null, [], [1, 2], ['2027-01-01'], ['2027-01-01', '  '], ['x', '元旦']] },
    { stat: '很抱歉，沒有符合條件的資料!' }, [{ Date: '1160107' }, { Date: 5, Code: 5, Name: 5, Exdividend: 5 }, { SecuritiesCompanyCode: '2330', ExRrightsExDividendDate: 'x' }]];
  const lists = [...garbage, { pinned: 'x', themes: 5 }, { pinned: [null, {}], themes: [null, {}, { stocks: 'x' }, { stocks: [null, {}] }] }];
  for (const g of garbage) {
    assert.deepEqual(M.parseHolidays(g), [], JSON.stringify(g));
    for (const w of lists) assert.deepEqual(M.parseEx(g, g, w), []);
    assert.deepEqual(M.parseEx(g, g, watchlist), []);
    assert.deepEqual(events('2026-12-23 08:00', g), []);
    assert.deepEqual(events('2026-12-23 08:00', { ex: g, holidays: g }), []);
  }
  for (const w of lists) assert.deepEqual(M.parseEx(twseEx, tpexEx, w), []);
  assert.deepEqual(M.parseHolidays(), []);
  assert.deepEqual(M.marketEvents({ ex: M.parseEx(twseEx, tpexEx, pinned(['2454', '聯發科'])), holidays }, new Date(NaN)), []);
  const half = [{ start: '2027-01-01' }, { end: '2027-01-01' }, { start: 'x', end: 'y' }, { start: '2027-01-01', end: 5 }];
  assert.deepEqual(events('2026-12-23 08:00', { ex: [{ key: 'x' }, { key: 5 }, {}], holidays: half }), []);
});

test('information only: no advice, signals or 填息 talk in any text', () => {
  const ex = M.parseEx(twseEx, tpexEx, pinned(['2454', '聯發科'], ['6488', '環球晶'], ['4919', '新唐']));
  const all = events('2026-12-23 08:00', { ex, holidays: M.parseHolidays(openData, website) }, 366);
  assert.ok(all.length > 20);
  for (const e of all) {
    assert.deepEqual(Object.keys(e), ['key', 'title', 'short', 'note', 'kind', ...(e.kind === 'holiday' ? ['endKey'] : [])]);
    assert.ok(!/undefined|NaN|null|買|賣|建議|訊號|評分|填息|填權|進場|出場|看好|看壞/.test(`${e.title}${e.short}${e.note || ''}`), e.title);
  }
});

test('the new calendar key leaves the quote request alone', () => {
  const { twseExUrl, tpexExUrl, holidayUrl } = watchlist.calendar;
  assert.equal(twseExUrl, 'https://openapi.twse.com.tw/v1/exchangeReport/TWT48U_ALL');
  assert.equal(tpexExUrl, 'https://www.tpex.org.tw/openapi/v1/tpex_exright_prepost');
  assert.equal(holidayUrl, 'https://openapi.twse.com.tw/v1/holidaySchedule/holidaySchedule');
  const { calendar, ...before } = watchlist;
  assert.deepEqual(K.symbolsOf(watchlist), K.symbolsOf(before));
  assert.equal(K.misUrl(watchlist, 1), K.misUrl(before, 1));
});
