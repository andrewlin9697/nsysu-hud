#!/usr/bin/env node
'use strict';
// Draws the pictures of 正在播放 into art/: album covers (play-*.jpg) from src/widget/styles/play-covers.js
// with paper-cut shadows and print grain, and the blurred colour fields behind them (play-bg-*.jpg).
// Run it again only after changing a cover:
//   NODE_PATH=$(npm root -g) node scripts/art/play.js [id,id,…] [--out dir]
// Needs Playwright and python3 with Pillow and numpy; not used by the tests or the widget.

const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const { COVERS, kit } = require('../../src/widget/styles/play-covers');

const SIZE = 354; // 118 pt at 3×
const r2 = (n) => Math.round(n * 100) / 100;
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const hex = (v) => `#${v.map((n) => Math.round(Math.min(255, Math.max(0, n))).toString(16).padStart(2, '0')).join('')}`;
const lighter = (c) => hex(rgb(c).map((n) => n + (255 - n) * 0.1));
const deeper = (c) => hex(rgb(c).map((n) => n * (n / 255) ** 0.32 * 0.92)); // darker and a little more saturated

// SVG painter: neighbouring shapes of one colour are one piece of paper, lit from the top left.
function coverSvg(id) {
  const groups = [];
  const defs = new Map();
  const paint = (color) => {
    const key = `g${color.slice(1)}`;
    if (!defs.has(key)) defs.set(key, `<linearGradient id="${key}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="105" y2="120"><stop offset="0" stop-color="${lighter(color)}"/><stop offset=".55" stop-color="${color}"/><stop offset="1" stop-color="${deeper(color)}"/></linearGradient>`);
    return `url(#${key})`;
  };
  const put = (color, body) => {
    const last = groups[groups.length - 1];
    if (last && last.color === color) last.body.push(body);
    else groups.push({ color, body: [body] });
  };
  const d = (cmds) => cmds.map(([k, ...v]) => k + v.map(r2).join(' ')).join('');
  const painter = {
    bg: (c) => groups.push({ color: c, flat: true, body: [`<rect x="-2" y="-2" width="124" height="124" fill="${paint(c)}"/>`] }),
    rect: (x, y, w, h, c) => put(c, `<rect x="${r2(x)}" y="${r2(y)}" width="${r2(w)}" height="${r2(h)}" fill="${paint(c)}"/>`),
    circle: (x, y, r, c) => put(c, `<circle cx="${r2(x)}" cy="${r2(y)}" r="${r2(r)}" fill="${paint(c)}"/>`),
    ring: (x, y, r, w, c) => put(c, `<circle cx="${r2(x)}" cy="${r2(y)}" r="${r2(r)}" fill="none" stroke="${paint(c)}" stroke-width="${w}"/>`),
    fill: (cmds, c) => put(c, `<path d="${d(cmds)}" fill="${paint(c)}"/>`),
    stroke: (cmds, c, w) => put(c, `<path d="${d(cmds)}" fill="none" stroke="${paint(c)}" stroke-width="${w}" stroke-linejoin="round"/>`),
  };
  COVERS[id].draw(kit(painter));
  const shadow = '<filter id="sh" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB"><feDropShadow dx=".5" dy="1.3" stdDeviation="1.5" flood-color="#0A0414" flood-opacity=".34"/></filter>';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}" viewBox="0 0 120 120"><defs>${shadow}${[...defs.values()].join('')}</defs>${groups.map((g) => `<g${g.flat ? '' : ' filter="url(#sh)"'}>${g.body.join('')}</g>`).join('')}</svg>`;
}

async function main() {
  const { chromium } = require('playwright');
  const argOut = process.argv.indexOf('--out');
  const out = argOut > 0 ? process.argv[argOut + 1] : path.join(__dirname, '..', '..', 'art');
  const only = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2].split(',') : Object.keys(COVERS);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'play-art-'));
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: SIZE, height: SIZE }, deviceScaleFactor: 2 });
  const covers = [];
  const fields = [];
  for (const id of only) {
    await page.setContent(`<body style="margin:0">${coverSvg(id)}</body>`);
    const png = path.join(tmp, `${id}.png`);
    await page.screenshot({ path: png });
    covers.push({ png, jpg: path.join(out, `play-${id}.jpg`), seed: 7 + Object.keys(COVERS).indexOf(id) });
    fields.push({ glow: COVERS[id].glow, jpg: path.join(out, `play-bg-${id}.jpg`) });
  }
  await browser.close();
  const job = path.join(tmp, 'job.json');
  fs.writeFileSync(job, JSON.stringify({ size: SIZE, covers, fields }));
  execFileSync('python3', [path.join(__dirname, 'play_finish.py'), job], { stdio: 'inherit' });
  fs.rmSync(tmp, { recursive: true });
  let total = 0;
  for (const f of fs.readdirSync(out).filter((n) => n.startsWith('play-'))) { const k = fs.statSync(path.join(out, f)).size / 1024; total += k; console.log(`${f}  ${k.toFixed(1)} KB`); }
  console.log(`total ${total.toFixed(0)} KB`);
}

if (require.main === module) main().catch((e) => { console.error(e); process.exitCode = 1; });
