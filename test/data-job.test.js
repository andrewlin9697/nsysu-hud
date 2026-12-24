'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { runDataJob } = require('../src/actions/data-job');
const { tp, readText, readJson, configs } = require('./helpers');

const BASE = 'https://pages.test/nsysu-hud';
const cfg = configs();

function res(status, body) {
  const text = typeof body === 'string' ? body : JSON.stringify(body);
  return { ok: status >= 200 && status < 300, status, text: async () => text, json: async () => JSON.parse(text) };
}

// A fake internet: Pages state (or 404), the NSYSU sites (fixtures), YouBike, NSYSUCourseAPI.
function internet(opts = {}) {
  const pages = opts.pages || {};
  const html = {
    'web.ee.nsysu.edu.tw': opts.eeHtml || readText('fixtures/rpage-403-ee.html'),
    'oaa.nsysu.edu.tw': readText('fixtures/rpage-403-oaa.html'),
    'www.nsysu.edu.tw': readText('fixtures/rpage-422-main.html'),
    'housing-osa.nsysu.edu.tw': readText('fixtures/rpage-403-oaa.html').replace(/oaa\.nsysu\.edu\.tw\/p\/406-1003/g, 'housing-osa.nsysu.edu.tw/p/406-1092'),

    'siwan.nsysu.edu.tw': readText('fixtures/rpage-403-siwan.html'),
  };
  const calls = [];
  const fetch = async (url) => {
    calls.push(url);
    const u = new URL(url);
    if (url.startsWith(`${BASE}/data/`)) {
      const name = u.pathname.split('/').pop();
      if (opts.pagesDown) throw new TypeError('fetch failed');
      return name in pages ? res(200, pages[name]) : res(404, 'Not Found');
    }
    if (u.hostname === 'apis.youbike.com.tw') {
      if (opts.youbikeDown) return res(503, 'busy');
      return res(200, readJson('fixtures/youbike-station-sample.json').map((s) => ({ ...s, available_spaces: opts.bikes == null ? s.available_spaces : opts.bikes })));
    }
    if (u.hostname === 'nsysu-opendev.github.io') {
      if (url.endsWith('version.json')) return res(200, { latest: '20261022_080000', history: {} });
      if (url.endsWith('info.json')) return res(200, { complete: true });
      return res(200, opts.courses || readJson('fixtures/course-api-sample.json'));
    }
    if (opts.downHosts && opts.downHosts.includes(u.hostname)) return res(503, 'down');
    if (u.hostname === 'emieears-siwan.nsysu.edu.tw') {
      if (u.pathname === '/api/event-types') return res(200, readJson('fixtures/eears-event-types.json'));
      if (u.pathname === '/api/events') return res(200, opts.events || readJson('fixtures/eears-events.json'));
    }
    const article = /\/p\/40[46]-\d+-(\d+)/.exec(u.pathname);
    if (article) {
      const a = (opts.articles || {})[article[1]];
      return typeof a === 'string' ? res(200, a) : res(a || 404, '找不到網頁');
    }
    if (html[u.hostname]) return res(200, html[u.hostname]);
    throw new TypeError('fetch failed');
  };
  return { fetch, calls };
}

function tmp() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'nsysu-hud-'));
}

async function run(net, now, extra = {}) {
  const dir = tmp();
  const logs = [];
  const r = await runDataJob({
    now, pagesBase: BASE, fetch: net.fetch, sleep: async () => {}, log: (m) => logs.push(m),
    outDir: path.join(dir, '_site'), pendingFile: path.join(dir, '_pending', 'pushes.json'), ...extra,
  });
  const read = (f) => {
    const p = path.join(dir, '_site', 'data', f);
    return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : null;
  };
  return { r, dir, logs, read, pending: fs.existsSync(path.join(dir, '_pending', 'pushes.json')) ? JSON.parse(fs.readFileSync(path.join(dir, '_pending', 'pushes.json'), 'utf8')) : null };
}

test('first run (Pages JSON not there yet): baseline everything, push nothing', async () => {
  const out = await run(internet(), tp('2026-10-22 08:03'), { force: new Set(['course']) });
  assert.equal(out.r.ok, true);
  assert.deepEqual(out.pending, []);
  const notices = out.read('notices.json');
  assert.equal(notices.firstRun, true);
  assert.ok(notices.items.length > 0 && notices.items.every((i) => i.quiet));
  const enabled = cfg.notices.sources.filter((s) => s.enabled).map((s) => s.id).sort();
  assert.deepEqual(notices.baselinedSources.slice().sort(), enabled);
  const yb = out.read('youbike.json');
  assert.equal(yb.stations.length, 1);
  assert.equal(yb.stations[0].bikes, 4);
  assert.equal(yb.stations[0].updated, '2026-10-22T02:55:33+08:00');
  assert.equal(yb.errors.length, cfg.youbike.stations.length - 1); // the sample feed only has one station
  assert.equal(out.read('course-state.json').dataVersion, '20261022_080000');
  assert.ok(fs.existsSync(path.join(out.dir, '_site', 'index.html')));
  assert.ok(fs.existsSync(path.join(out.dir, '_site', '.nojekyll')));
});

test('next run: new notice and course change are pushed after deploy', async () => {
  const first = await run(internet(), tp('2026-10-22 08:03'), { force: new Set(['course']) });
  const pages = { 'notices.json': first.read('notices.json'), 'youbike.json': first.read('youbike.json'), 'course-state.json': first.read('course-state.json') };
  const eeHtml = readText('fixtures/rpage-403-ee.html').replace('<div id="pageptlist">',
    '<div id="pageptlist"><div class="row listBS"><div class="mtitle"><a href="https://web.ee.nsysu.edu.tw/p/406-1203-385001,r2042.php?Lang=zh-tw" title="【公告】期中考教室安排">x</a></div></div>');
  const courses = [{ ...readJson('fixtures/course-api-sample.json')[0], room: '五5,6,7(工EC 2011)', url: 'https://selcrs.nsysu.edu.tw/menu5/showoutline.asp?x=PHY102E' }];
  const out = await run(internet({ pages, eeHtml, courses }), tp('2026-10-22 08:40'), { force: new Set(['course']) });
  assert.deepEqual(out.pending.map((p) => p.kind), ['notices', 'course']);
  assert.equal(out.pending[0].payload.title, '中山公告 1 則');
  assert.equal(out.pending[0].payload.message, '【電機系】【公告】期中考教室安排');
  assert.equal(out.pending[0].payload.click, 'https://web.ee.nsysu.edu.tw/p/406-1203-385001,r2042.php');
  assert.equal(out.pending[1].payload.message, '普物教室改到 工EC 2011');
  assert.equal(out.pending[1].payload.priority, 4);
  const state = out.read('course-state.json');
  assert.equal(state.changes[0].message, '普物教室改到 工EC 2011');
});

test('notices are skipped when checked < 25 minutes ago; the file is carried forward', async () => {
  const first = await run(internet(), tp('2026-10-22 08:03'));
  const pages = { 'notices.json': first.read('notices.json'), 'youbike.json': first.read('youbike.json') };
  const net = internet({ pages });
  const out = await run(net, tp('2026-10-22 08:13'));
  assert.ok(!net.calls.some((u) => u.includes('nsysu.edu.tw/p/')));
  assert.deepEqual(out.read('notices.json'), pages['notices.json']);
  assert.notDeepEqual(out.read('youbike.json').updatedAt, pages['youbike.json'].updatedAt);
});

test('one source failing does not fail the round', async () => {
  const out = await run(internet({ downHosts: ['housing-osa.nsysu.edu.tw'] }), tp('2026-10-22 08:03'));
  assert.equal(out.r.ok, true);
  const errs = out.read('notices.json').errors;
  assert.deepEqual(errs.map((e) => e.source).sort(), ['housing-apply', 'housing-construction', 'housing-latest']);
  assert.equal(errs[0].message, 'HTTP 503');
});

test('YouBike failure keeps the previous stations and records the error', async () => {
  const first = await run(internet(), tp('2026-10-22 08:03'));
  const pages = { 'notices.json': first.read('notices.json'), 'youbike.json': first.read('youbike.json') };
  const out = await run(internet({ pages, youbikeDown: true }), tp('2026-10-22 08:13'));
  const yb = out.read('youbike.json');
  assert.deepEqual(yb.stations, pages['youbike.json'].stations);
  assert.equal(yb.updatedAt, pages['youbike.json'].updatedAt);
  assert.equal(yb.errors[0].message, 'HTTP 503');
});

test('Pages unreachable → no deploy, no push (state is never lost)', async () => {
  const out = await run(internet({ pagesDown: true }), tp('2026-10-22 08:03'));
  assert.equal(out.r.ok, false);
  assert.equal(out.r.deploy, false);
  assert.equal(out.read('notices.json'), null);
});

test('notices.json missing while youbike.json exists is treated as a hiccup, not a first run', async () => {
  const out = await run(internet({ pages: { 'youbike.json': { stations: [] } } }), tp('2026-10-22 08:03'));
  assert.equal(out.r.ok, false);
  assert.match(out.logs.join('\n'), /暫時讀不到/);
});

test('an unparseable page explains itself in errors', async () => {
  const blank = '<html><head><title>請稍候</title></head><body><div id="app"></div></body></html>';
  const net = internet();
  const orig = net.fetch;
  net.fetch = async (url) => (url.startsWith('https://www.nsysu.edu.tw/') ? res(200, blank) : orig(url));
  const out = await run(net, tp('2026-10-22 08:03'));
  const err = out.read('notices.json').errors.find((e) => e.source === 'main-activity');
  assert.match(err.message, /^解析不到任何公告（HTML \d+ 字，標題「請稍候」，module-ptlist 0 個/);
  // the raw markup only goes to the job log, never into the published JSON
  assert.match(out.logs.join('\n'), /列表區塊開頭（除錯用）：<html><head><title>請稍候/);
  assert.ok(!JSON.stringify(out.read('notices.json')).includes('<div'));
});

test('EEARS: first run writes activities.json and schedules the opening reminders after deploy', async () => {
  const out = await run(internet(), tp('2026-10-26 10:03'), { tasks: new Set(['activities']) });
  assert.equal(out.r.ok, true);
  assert.deepEqual(out.pending.map((p) => p.kind), ['activities-open', 'activities-open', 'activities-open']);
  assert.deepEqual(out.pending.map((p) => p.payload.sequence_id), ['eears-open-20261026-1200', 'eears-eve-20261028', 'eears-open-20261028-1200']);
  const state = out.read('activities.json');
  assert.equal(state.firstRun, true);
  assert.deepEqual(Object.keys(state.types), ['english_table', 'job_talk', 'english_club', 'other']);
  assert.match(out.logs.join('\n'), /排程提醒 10\/26（一）11:55：12:00 開放預約：Job Talk（新的）/);
});

test('EEARS: next round with nothing new sends nothing; the file is carried forward by other workflows', async () => {
  const first = await run(internet(), tp('2026-10-26 10:03'), { tasks: new Set(['activities']) });
  const pages = { 'activities.json': first.read('activities.json') };
  const again = await run(internet({ pages }), tp('2026-10-26 10:13'), { tasks: new Set(['activities']) });
  assert.deepEqual(again.pending, []);
  const course = await run(internet({ pages }), tp('2026-10-26 10:20'), { tasks: new Set(['course']), force: new Set(['course']) });
  assert.deepEqual(course.read('activities.json'), pages['activities.json']);
});

test('EEARS down: keep the previous state, record the error, push nothing', async () => {
  const first = await run(internet(), tp('2026-10-26 10:03'), { tasks: new Set(['activities']) });
  const pages = { 'activities.json': first.read('activities.json') };
  const out = await run(internet({ pages, downHosts: ['emieears-siwan.nsysu.edu.tw'] }), tp('2026-10-26 10:13'), { tasks: new Set(['activities']) });
  assert.equal(out.r.ok, true);
  assert.deepEqual(out.pending, []);
  const state = out.read('activities.json');
  assert.deepEqual(state.scheduled, pages['activities.json'].scheduled);
  assert.equal(state.errors[0].message, 'HTTP 503');
});

test('a source down for 6 hours pushes one alert; the next round does not repeat it', async () => {
  const down = { downHosts: ['web.ee.nsysu.edu.tw'] };
  const only = { tasks: new Set(['notices', 'youbike']) }; // keep EEARS and course pushes out of this test
  let out = await run(internet(), tp('2026-11-06 08:03'), only);
  const carry = (o) => ({ 'notices.json': o.read('notices.json'), 'youbike.json': o.read('youbike.json') });
  out = await run(internet({ ...down, pages: carry(out) }), tp('2026-11-06 09:03'), only);
  assert.deepEqual(out.pending, []);
  assert.equal(out.read('notices.json').failing['ee-all'].since, tp('2026-11-06 09:03').toISOString());
  out = await run(internet({ ...down, pages: carry(out) }), tp('2026-11-06 15:13'), only);
  assert.equal(out.pending.length, 1);
  assert.equal(out.pending[0].kind, 'source-alert');
  assert.equal(out.pending[0].payload.title, '公告來源抓不到：電機系所有訊息');
  assert.match(out.pending[0].payload.message, /已經 6 小時抓不到（HTTP 503）/);
  assert.ok(out.logs.some((l) => /電機系所有訊息 已經 6 小時抓不到/.test(l)));
  out = await run(internet({ ...down, pages: carry(out) }), tp('2026-11-06 15:43'), only);
  assert.deepEqual(out.pending, []);
  out = await run(internet({ pages: carry(out) }), tp('2026-11-06 16:13'), only);
  assert.deepEqual(out.read('notices.json').failing, {});
});

// --- deadlines from the article behind a notice ---

const NOTICES = { tasks: new Set(['notices', 'youbike']) };
const carryOn = (o) => ({ 'notices.json': o.read('notices.json'), 'youbike.json': o.read('youbike.json') });
const eeList = (rows) => readText('fixtures/rpage-403-ee.html').replace('<div id="pageptlist">',
  `<div id="pageptlist">${rows.map(([id, title]) => `<div class="row listBS"><div class="mtitle"><a href="https://web.ee.nsysu.edu.tw/p/406-1203-${id},r2042.php?Lang=zh-tw" title="${title}">x</a></div></div>`).join('')}`);
const pagesRead = (net, id = '') => net.calls.filter((u) => new RegExp(`/p/40[46]-\\d+-${id}`).test(u));
const SCHOLARSHIP = '【公告】外交部116年（115學年度）「外交獎學金」申請資訊';

test('a deadline only the article states is in the push and in notices.json; the page is read once', async () => {
  const base = await run(internet(), tp('2026-12-17 08:03'), NOTICES);
  const eeHtml = eeList([[388060, SCHOLARSHIP]]);
  const net = internet({ pages: carryOn(base), eeHtml, articles: { 388060: readText('fixtures/article-ee.html') } });
  const out = await run(net, tp('2026-12-17 19:14'), NOTICES);
  assert.equal(out.pending.length, 1);
  assert.equal(out.pending[0].payload.message, `【電機系】${SCHOLARSHIP}（3/2 截止）`);
  const saved = (o) => o.read('notices.json').items.find((i) => i.id.endsWith(':388060'));
  assert.deepEqual([saved(out).deadline, saved(out).deadlineFrom, saved(out).pageChecked], ['2027-03-02', 'page', true]);
  assert.equal(pagesRead(net, 388060).length, 1);
  assert.ok(out.logs.some((l) => /內文截止日：看了 1 則，找到 1 則/.test(l)));
  assert.ok(out.logs.some((l) => l.endsWith(`${SCHOLARSHIP}　截止 2027-03-02`)));
  const later = internet({ pages: carryOn(out), eeHtml });
  const next = await run(later, tp('2026-12-18 08:03'), NOTICES);
  assert.equal(pagesRead(later, 388060).length, 0);
  assert.deepEqual([saved(next).deadline, saved(next).deadlineFrom], ['2027-03-02', 'page']);
  assert.deepEqual(next.pending, []);
});

test('an article that can\'t be read harms nothing: the push goes out, no error is recorded, it gives up after 3 rounds', async () => {
  const base = await run(internet(), tp('2026-12-17 08:03'), NOTICES);
  const eeHtml = eeList([[388060, SCHOLARSHIP]]);
  const down = (o) => internet({ pages: carryOn(o), eeHtml, articles: { 388060: 503 } });
  let out = await run(down(base), tp('2026-12-17 09:03'), NOTICES);
  assert.equal(out.r.ok, true);
  assert.equal(out.pending[0].payload.message, `【電機系】${SCHOLARSHIP}`);
  assert.deepEqual([out.read('notices.json').errors, out.read('notices.json').failing], [[], {}]);
  for (const t of ['2026-12-17 10:03', '2026-12-17 11:03']) out = await run(down(out), tp(t), NOTICES);
  const net = down(out);
  await run(net, tp('2026-12-17 12:03'), NOTICES);
  assert.equal(pagesRead(net, 388060).length, 0);
});

test('at most 12 articles a round; the rest follow in the next one', async () => {
  const base = await run(internet(), tp('2026-12-17 08:03'), NOTICES);
  const many = Array.from({ length: 15 }, (_, i) => [388100 + i, `【公告】第 ${i + 1} 則`]);
  const opts = { eeHtml: eeList(many), articles: Object.fromEntries(many.map(([id]) => [id, readText('fixtures/article-oaa.html')])) };
  const first = internet({ ...opts, pages: carryOn(base) });
  const out = await run(first, tp('2026-12-17 09:03'), NOTICES);
  assert.equal(pagesRead(first).length, 12);
  assert.ok(out.logs.some((l) => /看了 12 則，找到 0 則，還有 3 則下一輪再看/.test(l)));
  const second = internet({ ...opts, pages: carryOn(out) });
  await run(second, tp('2026-12-17 10:03'), NOTICES);
  assert.equal(pagesRead(second, 3881).length, 3);
});
