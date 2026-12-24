#!/usr/bin/env node
'use strict';
// npm run preview:html — draws the real large widget (every style and page) into one HTML page, so it
// can be checked in a browser without an iPhone. Uses fixtures plus a few made-up calendar entries.
//   node scripts/preview-html.js --out preview.html
//   node scripts/preview-html.js --style aurora,wave --at 2026-12-23T19:50,2026-10-23T10:35
//   node scripts/preview-html.js --tab agenda,class,stocks,weather --style bento
//   node scripts/preview-html.js --family accessoryCircular,accessoryRectangular   (other sizes)
//   --size 338x354 draws it at another iPhone's size; --legacy pretends Scriptable is older than 1.8

const fs = require('fs');
const path = require('path');
const T = require('../src/lib/time');
const { ROOT, demoAdapter } = require('../src/dev/scenario');
const { createScriptableEnv, Image, Size } = require('../src/dev/fake-scriptable');
const { loadConfig, loadWidgetData } = require('../src/widget/data');
const { buildContext } = require('../src/widget/context');
const { cleanState } = require('../src/widget/state');
const { STYLES, renderLarge, neededArt } = require('../src/widget/large');
const { buildLayout } = require('../src/widget/layout');
const { renderWidget } = require('../src/widget/render-widget');
const { NAMES } = require('../src/widget/rotation');
const { renderLock } = require('../src/widget/lock');
const V = require('../src/dev/visual');

// Moments that together show every kind of hero.
const MOMENTS = [
  ['2026-12-23T19:50', '期末考前一晚'], ['2026-10-23T08:20', '早上，第一堂前'], ['2026-10-23T10:35', '上課中'], ['2026-10-23T12:20', '下課空檔，明天考試'],
  ['2026-10-21T16:30', '下課後'], ['2026-10-25T20:30', '週日晚上'], ['2026-12-28T10:00', '寒假第一天'], ['2027-01-04T23:20', '高鐵開賣前'],
];

function arg(name) {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : null;
}

// Inlined, because browsers don't load file:// pictures inside an SVG background.
const inlined = new Map();
function dataUri(src) {
  if (!inlined.has(src.path)) inlined.set(src.path, `data:image/${/\.png$/.test(src.path) ? 'png' : 'jpeg'};base64,${fs.readFileSync(src.path).toString('base64')}`);
  return inlined.get(src.path);
}

const artImage = (name) => {
  const p = path.join(ROOT, 'art', name);
  return fs.existsSync(p) ? new Image({ type: 'file', path: p }, new Size(352, 351)) : null;
};

// make(now) → adapter; the tests pass broken ones.
async function contextAt(when, state, make = demoAdapter) {
  const now = T.parseTime(when);
  const adapter = make(now);
  const cfg = await loadConfig(adapter);
  const s = { ...cleanState({}, now), remindersOn: true, ...state };
  return buildContext(now, cfg, await loadWidgetData(adapter, cfg, { state: s }));
}

/** → { html, ctx, widget }. o: { at, style, tab, family, day, width, height, legacy, noArt, state, adapter } */
async function draw(o) {
  const state = { ...cleanState({}, T.parseTime(o.at)), tab: o.tab || 'main', ...(o.state || {}) };
  const ctx = await contextAt(o.at, state, o.adapter);
  const sc = createScriptableEnv({ runsInWidget: true, legacy: o.legacy }).globals;
  let w;
  if (/^accessory/.test(o.family || '')) w = renderLock(sc, ctx, o.family, o.param);
  else if (o.family && o.family !== 'large') w = renderWidget(buildLayout(ctx, o.family), sc);
  else {
    const style = { name: o.style || 'bento', day: o.day || 0 };
    const art = {};
    for (const n of neededArt(ctx, style, state.tab, state)) { const img = o.noArt ? null : artImage(n); if (img) art[n] = img; }
    w = renderLarge(sc, ctx, { state, style, art, link: (tab) => `scriptable:///run/NSYSU%20HUD?tab=${tab}` });
  }
  const html = V.widgetHtml(w, { family: o.family || 'large', now: ctx.now, width: o.width, height: o.height, asset: dataUri });
  return { html, ctx, widget: w };
}

async function main() {
  const out = arg('out') || path.join(ROOT, 'preview.html');
  const styles = (arg('style') || Object.keys(STYLES).join(',')).split(',');
  const at = arg('at') ? arg('at').split(',').map((a) => [a, '']) : MOMENTS;
  const tabs = (arg('tab') || 'main').split(',');
  const families = (arg('family') || 'large').split(',');
  const [width, height] = (arg('size') || '').split('x').map(Number);
  const blocks = [];
  for (const family of families) {
    for (const style of family === 'large' ? styles : ['']) {
      for (const tab of family === 'large' ? tabs : ['main']) {
        for (const [a, note] of at) {
          const r = await draw({ at: a, style, tab, family, day: Number(arg('day') || 0), width: width || undefined, height: height || undefined, legacy: process.argv.includes('--legacy'), noArt: process.argv.includes('--no-art'), param: arg('param') });
          blocks.push({ html: r.html, label: `${style ? NAMES[style] || style : family}${tab !== 'main' ? `・${tab}` : ''}｜${a.replace('T', ' ')} ${note}` });
        }
      }
    }
  }
  fs.writeFileSync(out, V.pageHtml(blocks));
  const missing = V.missingIcons();
  if (missing.length) console.log(`預覽缺少的圖示（手機上會正常）：${missing.join('、')}`);
  console.log(`畫了 ${blocks.length} 張 → ${out}`);
}

module.exports = { draw, contextAt, MOMENTS, artImage };

if (require.main === module) {
  main().catch((e) => {
    console.error(e);
    process.exitCode = 1;
  });
}
