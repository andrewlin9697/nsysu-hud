'use strict';
// Background pictures: the phone downloads them by name, and iOS leaves a widget blank when a picture
// is much larger than the widget, so names, sizes and references are checked here.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { ROOT } = require('./helpers');
const { STYLES, neededArt } = require('../src/widget/large');
const { contextAt, MOMENTS } = require('../scripts/preview-html');

const DIR = path.join(ROOT, 'art');
const files = fs.existsSync(DIR) ? fs.readdirSync(DIR).filter((f) => !f.startsWith('.')) : [];

// Width and height from the file's header (PNG and JPEG).
function dimensions(buf) {
  if (buf.readUInt32BE(0) === 0x89504e47) return [buf.readUInt32BE(16), buf.readUInt32BE(20)];
  assert.equal(buf.readUInt16BE(0), 0xffd8, 'neither PNG nor JPEG');
  for (let i = 2; i < buf.length;) {
    const marker = buf.readUInt16BE(i);
    const isFrame = marker >= 0xffc0 && marker <= 0xffcf && ![0xffc4, 0xffc8, 0xffcc].includes(marker);
    if (isFrame) return [buf.readUInt16BE(i + 7), buf.readUInt16BE(i + 5)];
    i += 2 + buf.readUInt16BE(i + 2);
  }
  throw new Error('no size in this JPEG');
}

test('every picture has a safe name and is small enough for a widget', () => {
  let total = 0;
  for (const f of files) {
    assert.match(f, /^[a-z0-9-]+\.(jpg|png)$/, f);
    const buf = fs.readFileSync(path.join(DIR, f));
    const [w, h] = dimensions(buf);
    total += buf.length;
    // iOS allows 1.44 × the widget's own pixels per picture; one screenful (1056×1053) is plenty.
    assert.ok(w * h <= 1060 * 1060, `${f}: ${w}×${h}`);
    assert.ok(buf.length <= 150 * 1024, `${f}: ${Math.round(buf.length / 1024)} KB`);
  }
  assert.ok(total <= 9 * 1024 * 1024, `${Math.round(total / 1024)} KB altogether`);
});

test('every picture a style asks for is in the repository, and none is left over', async () => {
  const used = new Set();
  const times = [...MOMENTS.map(([at]) => at), ...['00:30', '05:40', '06:20', '07:30', '09:30', '12:00', '14:30', '16:50', '17:20', '17:40', '18:05', '18:40', '21:00', '23:30'].map((t) => `2026-11-12T${t}`)];
  for (const at of times) {
    const ctx = await contextAt(at, {});
    for (const name of Object.keys(STYLES)) for (let day = 0; day < 12; day++) for (const n of name === 'play' ? [0, 1, 2, 3, 5, 8] : [0]) for (const f of neededArt(ctx, { name, day }, 'main', { done: {}, play: n ? { n } : null })) used.add(f);
  }
  const missing = [...used].filter((f) => !files.includes(f));
  assert.deepEqual(missing, [], `not in art/: ${missing.join(', ')}`);
});
