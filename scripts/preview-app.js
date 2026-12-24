#!/usr/bin/env node
'use strict';
// npm run preview:app — writes the in-app dashboard with demo data into one HTML file. It is alive: the real
// host code, state, calendar logic and parser run next to the page; what would reach the phone is logged.
//   node scripts/preview-app.js --out app.html
//   node scripts/preview-app.js --at 2026-10-23T10:35 --tab class
//   --style neon   wear that style   --tab add   open the form   --long / --empty / --offline   odd data

const fs = require('fs');
const path = require('path');
const T = require('../src/lib/time');
const { ROOT, demoAdapter, scenarioAdapter, loadConfigs, youbikeFeed } = require('../src/dev/scenario');
const { loadConfig, loadWidgetData } = require('../src/widget/data');
const { cleanState } = require('../src/widget/state');
const { styleFor, NAMES } = require('../src/widget/rotation');
const { demoDeps } = require('../src/dev/fake-webview');
const { appModel } = require('../src/widget/webapp/model');
const { pageHtml, json } = require('../src/widget/webapp/page');
const { bundle } = require('./bundle');

// Two weeks of made-up closes, as the phone collects them.
function history(stocks, now) {
  const out = {};
  const days = Array.from({ length: 21 }, (_, i) => T.addDays(T.dateKey(now), i - 21)).filter((k) => T.weekdayOf(k) % 6 !== 0);
  const rows = (stocks && stocks.json && stocks.json.msgArray) || [];
  days.forEach((key, i) => { out[key] = {}; for (const r of rows) { const y = Number(r.y); const seed = [...String(r.c)].reduce((a, c) => a * 31 + c.charCodeAt(0), 7); const wave = Math.sin(i * 0.9 + (seed % 7)) * 0.022 + Math.sin(i * 0.37 + (seed % 5)) * 0.03 - (days.length - 1 - i) * 0.0035; out[key][r.c] = { close: i === days.length - 1 ? y : Math.round(y * (1 + wave) * 100) / 100, prev: y }; } });
  return out;
}

const LONG = Array.from({ length: 30 }, (_, i) => ({ title: i % 3 ? `第 ${i + 1} 件事` : `計算機概論與程式設計第 ${i + 1} 次作業繳交截止（請上傳到網路大學，逾期每天扣十分，不接受紙本）`, day: 1 + Math.floor(i / 2), hour: 8 + (i % 12), location: i % 4 ? null : '國際研究大樓一樓光中廳旁邊的大教室' }));

function demoState(now) {
  const today = T.dateKey(now);
  const loot = [['disk', '計概 期中考'], ['apple', '普物 期中考'], ['gate', '數位系統設計 期中考'], ['mouse', 'C++ 期中考'], ['quill', '商務英文 期中考']].map(([item, name], i) => ({ id: `x${i}`, item, name, key: T.addDays(today, -40 + i) }));
  return { studyLog: Object.fromEntries([50, 25, 0, 75, 100, 25, 50].map((m, i) => [T.addDays(today, i - 6), m]).filter((x) => x[1])), game: { xp: 2230, last: T.addDays(today, -1), streak: 12, best: 12, loot, exams: {}, seeded: true } };
}

const uri = (name) => { const p = path.join(ROOT, 'art', name); return fs.existsSync(p) ? `data:image/${/\.png$/.test(name) ? 'png' : 'jpeg'};base64,${fs.readFileSync(p).toString('base64')}` : null; };

/** Everything the demo needs, as plain data. o: { at, style, tab, long, empty, offline, rides, state } */
async function payloadFor(o) {
  const now = T.parseTime(o.at || '2026-12-23T19:50');
  const adapter = o.empty || o.offline ? scenarioAdapter(now, { calendar: [], ...(o.offline ? { weather: false, stocks: false, notices: false, activities: false, air: false } : {}) }) : demoAdapter(now, { rides: !!o.rides });
  const cfg = await loadConfig(adapter);
  const data = JSON.parse(JSON.stringify(await loadWidgetData(adapter, cfg, { state: { ...cleanState({}, now), remindersOn: !o.empty } })));
  if (o.offline) data.stocks = { error: '離線' };
  else data.stockHistory = history(data.stocks, now);
  if (o.long) data.calendar.events = [...data.calendar.events, ...LONG.map((x) => ({ title: x.title, start: T.at(T.addDays(T.dateKey(now), x.day), x.hour * 60).toISOString(), end: T.at(T.addDays(T.dateKey(now), x.day), x.hour * 60 + 50).toISOString(), allDay: false, location: x.location, notes: '記得帶學生證\n<b>不是粗體</b>', calendar: '個人' }))];
  const state = { ...(o.empty ? {} : demoState(now)), ...(o.state || {}) };
  if (o.style) {
    for (let n = 0; n < 40; n++) if (styleFor(T.dateKey(now), cfg.styles, { style: { date: T.dateKey(now), n } }).name === o.style) { state.style = { date: T.dateKey(now), n }; break; }
    state.settings = { ...(state.settings || {}), off: { autoStyle: true, ...((state.settings || {}).off || {}) } };
  }
  return { at: now.getTime(), cfg, data, state, initialTab: o.tab || null, bikes: o.offline ? null : youbikeFeed(now, loadConfigs().youbike), lastRun: { savedAt: new Date(now.getTime() - 7 * 60000).toISOString(), json: { family: 'large', style: 'aurora', problem: null, missingArt: 0, ms: 2100 } } };
}

const modelOf = (deps) => appModel(deps.getContext(), { version: deps.version, styleName: deps.styleName(), styleReason: deps.styleReason(), flags: deps.flags(), settings: deps.settings(), lastRun: deps.lastRun() });

/** The page as a file of its own, with the host inside. */
async function appHtml(o = {}) {
  const p = await payloadFor(o);
  const deps = demoDeps({ ...p, now: () => new Date(p.at) });
  const model = modelOf(deps);
  // The pictures of every style, so that 換風格 works in the file.
  p.pictures = {};
  for (const name of Object.keys(NAMES)) { const a = appModel(deps.getContext(), { styleName: name }).style.art; for (const f of [a.back, a.front]) if (f && !p.pictures[f]) p.pictures[f] = uri(f); }
  const host = bundle({ entry: path.join(ROOT, 'src/dev/fake-webview.js'), root: ROOT, version: 'dev' }).code.replace(/<\/script/gi, '<\\/script');
  const back = model.style.art.back;
  const page = pageHtml({ model, tab: o.tab || null, at: p.at, pics: back && p.pictures[back] ? { [back]: p.pictures[back] } : {} });
  return page.replace('</body></html>', () => `<script>(function(){var module={exports:{}};${host}\nwindow.HUD_HOST=module.exports.startPreview(window,${json(p)});})();</script></body></html>`);
}

module.exports = { appHtml, payloadFor, modelOf };

if (require.main === module) {
  const arg = (name) => { const i = process.argv.indexOf(`--${name}`); return i >= 0 ? process.argv[i + 1] : null; };
  const has = (name) => process.argv.includes(`--${name}`);
  const out = arg('out') || path.join(ROOT, 'preview-app.html');
  appHtml({ at: arg('at'), style: arg('style'), tab: arg('tab'), long: has('long'), empty: has('empty'), offline: has('offline'), rides: has('rides') }).then((html) => {
    fs.writeFileSync(out, html);
    console.log(`App 內頁 → ${out}（${Math.round(html.length / 1024)} KB，用瀏覽器打開）`);
  }).catch((e) => { console.error(e); process.exitCode = 1; });
}
