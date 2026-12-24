'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { buildRequest, sendNtfy, sendAll, describe, readDeleted } = require('../src/actions/ntfy');

const TOPIC = 'secret-topic-do-not-print';
const payload = { title: '中山公告 1 則', message: '【電機系】測試', click: 'https://web.ee.nsysu.edu.tw/', tags: ['loudspeaker'], priority: 3 };

test('JSON publishing to https://ntfy.sh/ with the topic in the body', () => {
  const req = buildRequest({ ...payload, click: undefined }, TOPIC);
  assert.equal(req.url, 'https://ntfy.sh/');
  assert.equal(req.init.method, 'POST');
  assert.match(req.init.headers['Content-Type'], /application\/json/);
  const body = JSON.parse(req.init.body);
  assert.deepEqual(body, { topic: TOPIC, title: '中山公告 1 則', message: '【電機系】測試', tags: ['loudspeaker'], priority: 3 });
});

test('buttons get the topic only in the request; refused reminders are read back without logging it', async () => {
  const p = { title: 't', message: 'm', actions: [{ action: 'http', label: '這次不去', url: 'https://ntfy.sh/{topic}/eears-open-1', method: 'DELETE' }] };
  assert.equal(JSON.parse(buildRequest(p, TOPIC).init.body).actions[0].url, `https://ntfy.sh/${TOPIC}/eears-open-1`);
  assert.ok(!describe(p).includes('{topic}') && describe(p).includes('這次不去'));
  const lines = [{ event: 'message', sequence_id: 'a', time: 1 }, { event: 'message_delete', sequence_id: 'eears-open-1', time: 1798145187 }];
  const ok = await readDeleted({ topic: TOPIC, fetch: async (url) => { assert.match(url, /\/json\?poll=1&since=12h$/); return { ok: true, status: 200, text: async () => `${lines.map((l) => JSON.stringify(l)).join('\n')}\nnot json\n` }; }, log: () => {} });
  assert.deepEqual([...ok], [['eears-open-1', 1798145187000]]);
  const logs = [];
  assert.equal(await readDeleted({ topic: TOPIC, sleep: async () => {}, fetch: async () => { throw new Error(`connect ${TOPIC}`); }, log: (m) => logs.push(m) }), null);
  assert.ok(logs.length === 1 && !logs[0].includes(TOPIC));
  assert.equal((await readDeleted({})).size, 0);
});

test('sends once, never logs the topic', async () => {
  const logs = [];
  const calls = [];
  const fetch = async (url, init) => { calls.push({ url, init }); return { ok: true, status: 200 }; };
  const r = await sendNtfy(payload, { topic: TOPIC, fetch, log: (m) => logs.push(m) });
  assert.equal(r.sent, true);
  assert.equal(calls.length, 1);
  assert.equal(JSON.parse(calls[0].init.body).topic, TOPIC);
  assert.ok(!logs.join('\n').includes(TOPIC));
});

test('DRY_RUN prints the payload without the topic and does not send', async () => {
  const logs = [];
  let called = false;
  const r = await sendNtfy(payload, { topic: TOPIC, dryRun: true, fetch: async () => { called = true; }, log: (m) => logs.push(m) });
  assert.equal(r.reason, 'dry-run');
  assert.equal(called, false);
  assert.match(logs.join('\n'), /中山公告 1 則/);
  assert.ok(!logs.join('\n').includes(TOPIC));
});

test('missing topic is skipped; server errors retry twice, then sendNtfy reports the failure', async () => {
  assert.equal((await sendNtfy(payload, { log: () => {} })).reason, 'no-topic');
  let n = 0;
  const logs = [];
  const r = await sendNtfy(payload, { topic: TOPIC, fetch: async () => { n++; return { ok: false, status: 502 }; }, sleep: async () => {}, log: (m) => logs.push(m) });
  assert.equal(n, 3);
  assert.equal(r.sent, false);
  assert.ok(!logs.join('\n').includes(TOPIC));
});

test('scheduled push: delay and sequence_id go in the JSON body; logs show the delivery time, not the topic', async () => {
  const { describe } = require('../src/actions/ntfy');
  const scheduled = { ...payload, delay: String(Date.parse('2026-10-28T11:55:00+08:00') / 1000), sequence_id: 'eears-open-20261028-1200' };
  const body = JSON.parse(buildRequest(scheduled, TOPIC).init.body);
  assert.equal(body.delay, scheduled.delay);
  assert.equal(body.sequence_id, 'eears-open-20261028-1200');
  assert.match(describe(scheduled), /"deliverAt": "10\/28（三）11:55（台北時間）"/);
  const logs = [];
  await sendNtfy(scheduled, { topic: TOPIC, fetch: async () => ({ ok: true, status: 200 }), log: (m) => logs.push(m) });
  assert.deepEqual(logs, ['已排程：中山公告 1 則（10/28（三）11:55 送到手機）']);
});

test('cancelNtfy deletes the pending message by sequence ID without printing the topic', async () => {
  const { cancelNtfy } = require('../src/actions/ntfy');
  const calls = [];
  const logs = [];
  const r = await cancelNtfy('eears-open-20261028-1200', { topic: TOPIC, fetch: async (url, init) => { calls.push({ url, init }); return { ok: true, status: 200 }; }, log: (m) => logs.push(m) });
  assert.equal(r.sent, true);
  assert.equal(calls[0].url, `https://ntfy.sh/${TOPIC}/eears-open-20261028-1200`);
  assert.equal(calls[0].init.method, 'DELETE');
  assert.ok(!logs.join('\n').includes(TOPIC));
  assert.equal((await cancelNtfy('bad id!', { topic: TOPIC })).reason, 'bad-id');
  assert.equal((await cancelNtfy('eears-open-20261028-1200', { topic: TOPIC, dryRun: true, log: () => {} })).reason, 'dry-run');
});

test('sendAll counts every push that did not go out, so send-pending can fail the job', async () => {
  const quiet = { log: () => {}, sleep: async () => {} };
  const pushes = [{ kind: 'notices', payload }, { kind: 'course', payload }];
  const ok = async () => ({ ok: true, status: 200 });
  assert.deepEqual(await sendAll(pushes, { ...quiet, topic: TOPIC, fetch: ok }), { total: 2, failed: 0 });
  // ntfy answers 500, the network is down, the secret is missing: all of them are failures
  assert.equal((await sendAll(pushes, { ...quiet, topic: TOPIC, fetch: async () => ({ ok: false, status: 500 }) })).failed, 2);
  assert.equal((await sendAll(pushes, { ...quiet, topic: TOPIC, fetch: async () => { throw new Error('fetch failed'); } })).failed, 2);
  assert.equal((await sendAll(pushes, { ...quiet, topic: '', fetch: ok })).failed, 2);
  // a 403 on the first push does not stop the second one from being tried
  let n = 0;
  const flaky = async () => (++n === 1 ? { ok: false, status: 403 } : { ok: true, status: 200 });
  assert.deepEqual(await sendAll(pushes, { ...quiet, topic: TOPIC, fetch: flaky }), { total: 2, failed: 1 });
  // a dry run and an empty list are never failures; a cancel that fails is
  assert.equal((await sendAll(pushes, { ...quiet, dryRun: true })).failed, 0);
  assert.deepEqual(await sendAll([], { ...quiet, topic: TOPIC, fetch: ok }), { total: 0, failed: 0 });
  assert.equal((await sendAll([{ cancel: 'eears-open-20261111-1200' }], { ...quiet, topic: TOPIC, fetch: async () => ({ ok: false, status: 500 }) })).failed, 1);
  assert.equal((await sendAll([{ cancel: 'eears-open-20261111-1200' }], { ...quiet, topic: TOPIC, fetch: async () => ({ ok: false, status: 404 }) })).failed, 0);
});
