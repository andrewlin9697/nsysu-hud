'use strict';
// New versions arrive by themselves, and a broken download never replaces a working program.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const T = require('../src/lib/time');
const C = require('../src/widget/constants');
const { checkUpdate } = require('../src/widget/update');
const { bundle } = require('../scripts/bundle');
const { runBundle } = require('../src/dev/run-bundle');
const { scenarioAdapter } = require('../src/dev/scenario');
const { ROOT } = require('./helpers');

const tp = (s) => T.parseTime(s.replace(' ', 'T'));
const program = (hash) => `// NSYSU-HUD 主程式 v1.0.0（build ${hash}）\nmodule.exports = {};\nmodule.exports = __hudRequire("src/widget/main.js");\n`;

function phone(when, hash = 'aaaaaaaaaa') {
  const p = { now: tp(when), cache: {}, asked: [], saved: null, online: { hash, body: program(hash) } };
  p.adapter = {
    now: () => p.now,
    readCache: (k) => p.cache[k] || null,
    writeCache: (k, v) => { p.cache[k] = JSON.parse(JSON.stringify(v)); },
    fetch: async (url) => {
      p.asked.push(url === C.VERSION_URL ? 'version' : url === C.BUNDLE_URL ? 'program' : url);
      if (!p.online) throw new Error('offline');
      return { status: 200, body: url === C.VERSION_URL ? JSON.stringify({ version: '1.0.0', hash: p.online.hash, size: p.online.size || p.online.body.length }) : p.online.body };
    },
  };
  p.look = (running, o = {}) => checkUpdate(p.adapter, { path: '/x.js', hash: running, save: (t) => { p.saved = t; }, ...o });
  p.wait = (min) => { p.now = T.addMinutes(p.now, min); };
  return p;
}

test('the same build: one tiny request every two hours and nothing else', async () => {
  const p = phone('2026-10-21 08:00');
  assert.equal(await p.look('aaaaaaaaaa'), 'same');
  p.wait(60);
  assert.equal(await p.look('aaaaaaaaaa'), 'waiting');
  p.wait(61);
  assert.equal(await p.look('aaaaaaaaaa'), 'same');
  assert.deepEqual([p.asked, p.saved], [['version', 'version'], null]);
});

test('a new build is downloaded once and runs next time', async () => {
  const p = phone('2026-10-21 08:00', 'bbbbbbbbbb');
  assert.equal(await p.look('aaaaaaaaaa'), 'new');
  assert.equal(p.saved, program('bbbbbbbbbb'));
  p.wait(121);
  assert.equal(await p.look('aaaaaaaaaa'), 'new'); // the old one is still running somewhere: no second download
  assert.deepEqual(p.asked, ['version', 'program', 'version']);
  p.wait(121);
  assert.equal(await p.look('bbbbbbbbbb'), 'same');
});

test('a cut-off file, a mismatch or no network keep the working program; it looks again after 20 minutes', async () => {
  for (const spoil of [(p) => { p.online.size = p.online.body.length; p.online.body = p.online.body.slice(0, 90); }, (p) => { p.online.body = program('cccccccccc'); }, (p) => { p.online = null; }]) {
    const p = phone('2026-10-21 08:00', 'bbbbbbbbbb');
    spoil(p);
    assert.equal(await p.look('aaaaaaaaaa'), 'failed');
    assert.equal(p.saved, null);
    p.wait(10);
    assert.equal(await p.look('aaaaaaaaaa'), 'waiting');
    p.online = { hash: 'bbbbbbbbbb', body: program('bbbbbbbbbb') };
    p.wait(11);
    assert.equal(await p.look('aaaaaaaaaa'), 'new');
  }
});

test('a run that is cut off in the middle does not try again on the next refresh', async () => {
  const p = phone('2026-10-21 08:00', 'bbbbbbbbbb');
  p.adapter.fetch = () => new Promise(() => {});
  p.look('aaaaaaaaaa');
  p.wait(15);
  assert.equal(await p.look('aaaaaaaaaa'), 'waiting');
});

test('without a place to keep the program, or in development, nothing is asked', async () => {
  const p = phone('2026-10-21 08:00');
  assert.equal(await p.look('aaaaaaaaaa', { path: undefined }), 'waiting');
  assert.equal(await p.look('dev'), 'waiting');
  assert.deepEqual(p.asked, []);
});

test('dist/version.json belongs to dist/NSYSU-HUD.js', () => {
  const v = JSON.parse(fs.readFileSync(path.join(ROOT, 'dist/version.json'), 'utf8'));
  const code = fs.readFileSync(path.join(ROOT, 'dist/NSYSU-HUD.js'), 'utf8');
  assert.equal(v.size, code.length);
  assert.ok(code.slice(0, 160).includes(`build ${v.hash}`));
});

test('the real program fetches the next one during a widget refresh, and never after a tap', async () => {
  const { code, hash } = bundle({ entry: path.join(ROOT, 'src/widget/main.js'), root: ROOT, version: 'test' });
  const next = code.split(hash).join('0123456789');
  const now = tp('2026-10-21 10:00');
  const a = scenarioAdapter(now);
  const asked = [];
  const fetch = async (url) => {
    if (url === C.VERSION_URL) { asked.push('version'); return { status: 200, body: JSON.stringify({ hash: '0123456789', size: next.length }) }; }
    if (url === C.BUNDLE_URL) { asked.push('program'); return { status: 200, body: next }; }
    return a.fetch(url);
  };
  const at = '/Library/NSYSU-HUD.js';
  const go = (files, extra = {}) => runBundle({ code, now, runsInWidget: true, family: 'large', events: [], files, fetch, runOpts: { path: at }, ...extra });
  const r = await go({});
  assert.equal(r.record.completed, true);
  assert.equal(r.files[at].content, next);
  assert.deepEqual(asked, ['version', 'program']);
  asked.length = 0;
  const tapped = { '/Library/nsysu-hud-cache/state.json': { content: JSON.stringify({ savedAt: now.toISOString(), json: { tappedAt: now.toISOString() } }), mtime: now } };
  assert.equal((await go(tapped)).record.completed, true);
  assert.deepEqual(asked, []);
});
