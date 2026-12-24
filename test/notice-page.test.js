'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('../src/actions/notice-page');
const N = require('../src/actions/notices');
const { findDeadline } = require('../src/actions/notice-rules');
const { tp, readText, readJson } = require('./helpers');

const HOSTS = readJson('config/notices.json').articlePages.hosts;
const article = (name) => P.articleText(readText(`fixtures/article-${name}.html`));
// The bones of an RPage article (see fixtures/article-*.html) around a body.
const page = (body, title = '標題') => `<html><body><div class="hdmenu"><a href="/">選單 報名至1/1</a></div>
  <div id="Dyn_2_1"><div class="module module-detail md_style1"><div class="module-inner"><section class="mb"><div class="mpgtitle"><h2 class="hdline">${title}</h2></div>
  <div class="mcont"><div class="mpgdetail"><div class="meditor">${body}</div></div></div></section></div></div>
  <div class="module module-ptattach"><ul class="mptattach"><li><a href="/x">報名表(截止12-30).pdf</a></li></ul></div>
  <div class="module module-misc"><div class="artctrl">瀏覽數: 12 更新日期 2027/1/2 截止</div></div></div>
  <div id="Dyn_footer">頁尾 報名至1/9</div></body></html>`;

// ---------------------------------------------------------------- text

test('real articles: title first, then the body, and nothing from menus, attachments, counters or footer', () => {
  const ee = article('ee').split('\n');
  assert.equal(ee[0], '【公告】外交部116年（115學年度）「外交獎學金」申請資訊');
  assert.equal(ee[1], '主旨：函轉外交部116年（115學年度）「外交獎學金」申請資訊，鼓勵學生踴躍報名，請查照。');
  assert.match(ee[ee.length - 1], /^四、旨揭獎學金詳細資訊.*查詢並下載。$/);
  const housing = article('housing').split('\n');
  assert.equal(housing[1], '申請日期：115年12月15日10:00 ~ 115年12月30日17:00');
  assert.equal(housing[housing.length - 1], '宿服組公告 115.12.04');
  assert.match(article('siwan'), /^115-1學期《英語文測驗獎勵要點》與《培力英檢測驗獎勵要點》受理時間\n📌115-1學期開放收件時間為2026年10月1日\(星期四\)至11月6日\(星期五\)。\n/);
  for (const name of ['ee', 'housing', 'oaa', 'siwan']) assert.doesNotMatch(article(name), /瀏覽數|字體大小|JavaScript|回首頁|網站導覽|下載\]|<|&[a-z]+;/, name);
});

test('a table keeps its rows apart, so a column title never labels the next row', () => {
  assert.match(article('oaa'), /\n課號\t課程名稱\t考試日期與時間\t試場教室\nAI50002\t【金融科技導論】\t115年12月23日\(三\)\n9時10分~11時10分\t工 EC5008\n/);
  const t = P.articleText(page('<table><tr><td></td><td>考試日期</td><td>報名時間</td></tr><tr><td></td> <td><p>1/10~1/11</p></td>\n<td><p>12/1~12/20</p></td></tr></table>'));
  assert.equal(t, '標題\n考試日期\t報名時間\n1/10~1/11\t12/1~12/20');
  assert.equal(findDeadline(t, '2026-12-14'), null);
});

test('an expired notice, a list page and an empty answer have no article', () => {
  assert.equal(article('gone'), '');
  assert.equal(P.articleText(readText('fixtures/rpage-403-ee.html')), '');
  assert.equal(P.articleText(''), '');
  assert.equal(P.articleText('<html><body>系統維護中</body></html>'), '');
});

test('messy markup: stray or missing </div>, no .meditor, split digits, entities, invisible characters, scripts', () => {
  const text = (body) => P.articleText(page(body)).split('\n').slice(1);
  assert.deepEqual(text('<p>第一段</p></div></div><p>報名至12/30止</p>'), ['第一段', '報名至12/30止']);
  assert.deepEqual(text('<div><div><p>沒有關的區塊'), ['沒有關的區塊']);
  assert.deepEqual(text('申請至<b>1</b><span>2</span>月&nbsp;2<i>0</i>日<br/>止'), ['申請至12月 20日', '止']);
  assert.deepEqual(text('12/1&ndash;12/20\u200b　報名&hellip;'), ['12/1–12/20 報名…']);
  assert.deepEqual(text('<!-- 12/1 截止 --><script>var a = "12/2 截止";</script><style>p{}</style>內文'), ['內文']);
  const bare = page('X').replace('<div class="meditor">X</div>', '<p>直接寫在外層</p>'); // 西灣學院
  assert.equal(P.articleText(bare), '標題\n直接寫在外層');
  assert.equal(P.articleText('<div class="module module-detail"><h2 class="hdline">只有<em>標題</em></h2></div>'), '只有標題');
});

test('deadlines of the real articles; exam times, move-in dates and signatures are left alone', () => {
  assert.equal(findDeadline(article('ee'), '2026-12-17'), '2027-03-02');
  assert.equal(findDeadline(article('housing'), '2026-12-04'), '2026-12-30');
  assert.equal(findDeadline(article('siwan'), '2026-04-27'), '2026-11-06');
  assert.equal(findDeadline(article('oaa'), '2026-12-16'), null);
  // Read again after it closed: no countdown to the move-in date instead.
  assert.equal(findDeadline(article('housing'), '2026-12-04', '2026-12-31'), null);
});

// ---------------------------------------------------------------- which pages

const url = (id, host = 'web.ee.nsysu.edu.tw') => `https://${host}/p/406-1203-${id},r2042.php`;
const item = (id, extra = {}) => ({ id: `web.ee.nsysu.edu.tw:${id}`, group: '電機系', title: `公告 ${id}`, url: url(id), date: '2026-12-20', firstSeen: tp('2026-12-20 10:00').toISOString(), ...extra });
const NOW = tp('2026-12-24 03:00');
const ids = (list) => list.map((i) => Number(i.id.split(':')[1]));

test('new notices are read first, then the last 30 days; hidden, dated, already read and foreign ones never', () => {
  const items = [
    item(1), item(2, { date: '2026-11-24' }), item(3, { date: '2026-11-23' }), item(4, { hidden: true }), item(5, { deadline: '2026-12-31', deadlineFrom: 'title' }),
    item(6, { pageChecked: true }), item(7, { url: url(7, 'oia.nsysu.edu.tw') }), item(8, { url: 'https://web.ee.nsysu.edu.tw/p/412-1203-8.php' }), item(9, { url: null }),
    item(10, { date: null }), item(11, { date: null, quiet: true }), item(12),
  ];
  assert.deepEqual(ids(P.pagesToRead(items, [items[11]], NOW, HOSTS)), [12, 1, 2, 10]);
  assert.deepEqual(P.pagesToRead(items, [], NOW, []), []);
});

test('the day posted: list date, else first seen; unknown for undated notices of a first run', () => {
  assert.equal(P.postedOn(item(1)), '2026-12-20');
  assert.equal(P.postedOn(item(1, { date: null, firstSeen: tp('2026-12-21 00:30').toISOString() })), '2026-12-21');
  assert.equal(P.postedOn(item(1, { date: null, quiet: true })), null);
  assert.equal(P.postedOn({ date: null, firstSeen: 'x' }), null);
});

// ---------------------------------------------------------------- reading them

function site(answer) {
  const s = { calls: [], active: 0, peak: 0, logs: [] };
  s.fetch = async (u) => {
    s.calls.push(u);
    s.active += 1;
    s.peak = Math.max(s.peak, s.active);
    await new Promise((r) => setImmediate(r));
    s.active -= 1;
    const a = answer(Number(/-(\d+),/.exec(u)[1]), u);
    if (a instanceof Error) throw a;
    const [status, body] = Array.isArray(a) ? a : [200, a];
    return { ok: status < 300, status, text: async () => body };
  };
  s.read = (items, fresh = [], now = NOW) => P.fillDeadlines(items, fresh, { now, hosts: HOSTS, http: { fetch: s.fetch, sleep: async () => {} }, log: (m) => s.logs.push(m) });
  return s;
}

test('at most 12 pages a round, 4 at a time, each page once', async () => {
  const items = Array.from({ length: 27 }, (_, i) => item(100 + i));
  const s = site((id) => page(id % 2 ? '<p>報名至12/30止</p>' : '<p>活動日期：12/30</p>'));
  assert.deepEqual(await s.read(items), { read: 12, found: 6, gone: 0, failed: 0, left: 15 });
  assert.equal(s.calls.length, 12);
  assert.equal(s.peak, 4);
  assert.equal(s.logs[0], '  內文截止日：看了 12 則，找到 6 則，還有 15 則下一輪再看');
  assert.deepEqual([items[1].deadline, items[1].deadlineFrom, items[1].pageChecked], ['2026-12-30', 'page', true]);
  assert.deepEqual([items[0].deadline, items[0].deadlineFrom, items[0].pageChecked], [undefined, undefined, true]);
  await s.read(items);
  await s.read(items);
  await s.read(items);
  assert.equal(s.calls.length, 27);
  assert.equal(new Set(s.calls).size, 27);
  assert.equal(s.logs.length, 3); // nothing to read: nothing to say
});

test('a page that fails is tried in three rounds (one retry each), then left alone; it never throws', async () => {
  const items = [item(1), item(2), item(3), item(4)];
  const s = site((id) => ({ 1: [503, 'busy'], 2: new TypeError('fetch failed'), 3: '<html>系統維護中</html>', 4: page('報名至12/30止') })[id]);
  assert.deepEqual(await s.read(items), { read: 1, found: 1, gone: 0, failed: 3, left: 0 });
  assert.deepEqual(items.map((i) => i.pageTries), [1, 1, 1, undefined]);
  assert.equal(s.calls.length, 2 + 2 + 1 + 1);
  assert.match(s.logs[0], /看了 1 則，找到 1 則，打不開 3 則（.+）$/);
  await s.read(items);
  assert.deepEqual(items.map((i) => [i.pageTries, i.pageChecked]), [[2, undefined], [2, undefined], [2, undefined], [undefined, true]]);
  await s.read(items);
  assert.deepEqual(items.map((i) => [i.pageTries, i.pageChecked]), Array(4).fill([undefined, true]));
  const before = s.calls.length;
  await s.read(items);
  assert.equal(s.calls.length, before);
});

test('an expired notice (404) is not asked for again', async () => {
  const items = [item(1)];
  const s = site(() => [404, readText('fixtures/article-gone.html')]);
  assert.deepEqual(await s.read(items), { read: 0, found: 0, gone: 1, failed: 0, left: 0 });
  assert.deepEqual([items[0].pageChecked, items[0].pageTries, s.calls.length], [true, undefined, 1]);
  assert.equal(s.logs[0], '  內文截止日：看了 0 則，找到 0 則，已下架 1 則');
});

test('only a deadline still ahead counts, and the posting date settles the year', async () => {
  const s = site(() => page('<p>第一階段報名至12/22止</p><p>第二階段報名至1/8止</p>'));
  const items = [item(1), item(2, { date: null })];
  await s.read(items);
  assert.deepEqual(items.map((i) => i.deadline), ['2027-01-08', '2027-01-08']);
  const past = [item(3)];
  await site(() => page('報名至12/22止')).read(past);
  assert.deepEqual([past[0].deadline, past[0].pageChecked], [undefined, true]);
});

// ---------------------------------------------------------------- later rounds

test('what was read survives later rounds; an edited title is read again; a date in the title wins', () => {
  const src = { id: 's', group: '電機系', name: '電機系', url: 'https://web.ee.nsysu.edu.tw/' };
  const listed = (title) => [{ source: src, items: [{ id: 'web.ee.nsysu.edu.tw:1', title, url: url(1), date: '2026-12-20' }] }];
  const state = N.mergeNotices(null, listed('獎學金申請'), tp('2026-12-20 10:00')).state;
  Object.assign(state.items[0], { deadline: '2026-12-30', deadlineFrom: 'page', pageChecked: true });
  const pick = (s) => [s.items[0].deadline, s.items[0].deadlineFrom, s.items[0].pageChecked];
  const next = N.mergeNotices(state, listed('獎學金申請'), tp('2026-12-21 10:00')).state;
  assert.deepEqual(pick(next), ['2026-12-30', 'page', true]);
  // no longer on the list, or the source is down: kept as well
  assert.deepEqual(pick(N.mergeNotices(next, [{ source: src, items: [] }], tp('2026-12-22 10:00')).state), ['2026-12-30', 'page', true]);
  assert.deepEqual(pick(N.mergeNotices(next, [{ source: src, error: 'HTTP 503' }], tp('2026-12-22 10:00')).state), ['2026-12-30', 'page', true]);
  assert.deepEqual(pick(N.mergeNotices(next, listed('【延長】獎學金申請'), tp('2026-12-22 10:00')).state), [undefined, undefined, undefined]);
  assert.deepEqual(pick(N.mergeNotices(next, listed('獎學金申請(1/8截止)'), tp('2026-12-22 10:00')).state), ['2027-01-08', 'title', undefined]);
});

test('the push names a deadline from the article even if the title only says 截止', () => {
  const push = (i) => N.noticesPayload([{ group: '電機系', url: 'https://x', ...i }]).message;
  assert.equal(push({ title: '報名即將截止', deadline: '2026-12-30', deadlineFrom: 'page' }), '【電機系】報名即將截止（12/30 截止）');
  assert.equal(push({ title: '報名12/30截止', deadline: '2026-12-30', deadlineFrom: 'title' }), '【電機系】報名12/30截止');
});
