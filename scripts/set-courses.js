#!/usr/bin/env node
'use strict';
// 設定課表: node scripts/set-courses.js --codes "EE1004B PHY103E …" [--semester 1152] [--dry-run]
// Fills config/courses-next.json (config/courses.json for the running term) with names, times and rooms.
// Exits 1 when a code doesn't exist, so that a typo never ends in a timetable with a hole.

const fs = require('fs');
const path = require('path');
const { getJson } = require('../src/actions/http');
const { resolveLatest } = require('../src/actions/course-watch');
const { buildTimetable, stamp } = require('../src/actions/set-courses');

const ROOT = path.join(__dirname, '..');
const read = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, 'config', f), 'utf8'));
const arg = (n) => { const i = process.argv.indexOf(`--${n}`); return i >= 0 ? process.argv[i + 1] : null; };

async function main() {
  const now = read('courses.json');
  const semester = String(arg('semester') || read('semester-next.json').semester).trim();
  if (!/^\d{4}$/.test(semester)) throw new Error(`學期代號要四個數字，例如 1152（收到「${semester}」）`);
  const file = semester === now.semester ? 'courses.json' : 'courses-next.json';
  const base = `https://nsysu-opendev.github.io/NSYSUCourseAPI/${semester}`;
  let version;
  try {
    version = resolveLatest(await getJson(`${base}/version.json`));
  } catch (e) {
    throw new Error(`${semester} 的課程資料還沒有（${e.message}）。學校公布課程後，NSYSU-OpenDev 才會有資料`);
  }
  const all = await getJson(`${base}/${version}/all.json`, { timeoutMs: 60000 });
  const r = buildTimetable(all, arg('codes') || '', now.periods);
  const say = [`課程資料：${semester} 學期，版本 ${version}，共 ${all.length} 門課`, ...r.lines.map((l) => `  ${l}`)];
  if (r.untimed.length) say.push(`沒有固定時間：${r.untimed.join('、')}`);
  if (r.clashes.length) say.push(`⚠︎ 衝堂：${r.clashes.join('；')}`);
  if (r.unknown.length) say.push(`⚠︎ 節次表裡沒有的節次（不會顯示）：${r.unknown.join('、')}`);
  if (r.missing.length) say.push(`✗ 找不到課號：${r.missing.join('、')}`);
  console.log(say.join('\n'));
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${say.join('\n\n')}\n`);
  if (r.missing.length || !r.courses.length) throw new Error(r.missing.length ? '有課號找不到，沒有存檔' : '沒有任何課程，沒有存檔');
  const out = { _source: `NSYSU-OpenDev NSYSUCourseAPI ${semester}/${version}/all.json，${stamp(new Date())} 用 scripts/set-courses.js 產生。short 是小工具上的簡稱，可以自己改。`, semester, timezone: 'Asia/Taipei', periods: now.periods, courses: r.courses, ...(file === 'courses.json' && now.buildingToYouBike ? { buildingToYouBike: now.buildingToYouBike } : {}) };
  if (process.argv.includes('--dry-run')) { console.log(`（只看結果，沒有改 config/${file}）`); return out; }
  fs.writeFileSync(path.join(ROOT, 'config', file), `${JSON.stringify(out, null, 2)}\n`);
  console.log(`已寫入 config/${file}`);
  return out;
}

main().catch((e) => {
  console.error(`設定課表失敗：${e.message}`);
  process.exitCode = 1;
});
