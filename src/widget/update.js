'use strict';
// New versions arrive by themselves. Every two hours the phone reads one tiny file that names the newest
// build; only when that changed it downloads the program, and the next refresh runs it. The loader's own
// check (once a day) stays as a second way in. A file that isn't complete is never kept.

const T = require('../lib/time');
const C = require('./constants');

const EVERY_MIN = 120;
const RETRY_MIN = 20; // GitHub's copies can be a few minutes apart: look again soon
const LAST_LINE = /module\.exports = __hudRequire\("[^"]+"\);\s*$/;

// want: { hash, size } from dist/version.json
const isWhole = (body, want) => body.length === want.size && body.slice(0, 160).includes(`build ${want.hash}`) && LAST_LINE.test(body.slice(-160));

/**
 * o: { path: where the loader keeps the program, hash: of the build that is running, save(text),
 *      every: minutes between two looks }
 * → 'new' (it is on the phone and runs next time) | 'same' | 'waiting' (looked not long ago) | 'failed'
 */
async function checkUpdate(adapter, o) {
  if (!o.path || !o.hash || o.hash === 'dev') return 'waiting';
  const now = adapter.now();
  const last = adapter.readCache('update');
  const had = (last && last.json) || {};
  const at = last && T.parseTime(last.savedAt);
  const age = at ? now - at : Infinity;
  if (age >= 0 && age < (o.every == null ? EVERY_MIN : o.every) * 60000) return had.ready && had.ready !== o.hash ? 'new' : 'waiting';
  const note = (json, when = now) => adapter.writeCache('update', { savedAt: when.toISOString(), json });
  note(had); // first, so a run that iOS ends in the middle of this doesn't try again right away
  try {
    const v = await adapter.fetch(C.VERSION_URL, { timeout: 6 });
    if (v.status !== 200) throw new Error(`HTTP ${v.status}`);
    const want = JSON.parse(v.body);
    if (!want || !/^[0-9a-f]{6,64}$/.test(want.hash) || !(want.size > 0)) throw new Error('版本檔格式不對');
    if (want.hash === o.hash) { note({}); return 'same'; }
    if (had.ready === want.hash) return 'new';
    const b = await adapter.fetch(C.BUNDLE_URL, { timeout: 15 });
    if (b.status !== 200 || !isWhole(String(b.body), want)) throw new Error('下載的檔案不完整');
    o.save(b.body);
    note({ ready: want.hash });
    return 'new';
  } catch (e) {
    note(had, T.addMinutes(now, RETRY_MIN - EVERY_MIN));
    if (adapter.log) adapter.log(`檢查新版本失敗：${(e && e.message) || e}`);
    return 'failed';
  }
}

module.exports = { EVERY_MIN, RETRY_MIN, isWhole, checkUpdate };
