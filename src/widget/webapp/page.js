'use strict';
// The whole page as one HTML string: styles, icons, the frame, and the functions that run in it (their
// source comes from toString(), so the bundler needs to know nothing about this). No network, no files.

const css = require('./css');
const icons = require('./icons');
const kit = require('./kit');
const draw = require('./draw');
const views = require('./views');
const client = require('./client');
const pixels = require('../styles/rpg-loot.json');

// JSON that is safe inside a <script> and in evaluateJavaScript().
const json = (v) => JSON.stringify(v === undefined ? null : v).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
// Without indentation and comment lines: about a tenth less to load.
const source = (fn) => String(fn).replace(/^\s*\/\/.*$/gm, '').replace(/\n\s+/g, '\n').replace(/<\/(?=script)/gi, '<\\/');

const TABS = [['main', '重點', 'star'], ['class', '課表', 'cal'], ['stocks', '台股', 'chart'], ['weather', '天氣', 'cloudsun'], ['more', '更多', 'grid']];
const PAGES = ['notices', 'acts', 'bikes', 'tools', 'settings'];

/** boot: { model, tab, pics: { file: data URI }, at: only in the preview, the moment to pretend it is } */
function pageHtml(boot) {
  const { ic } = kit();
  const panel = (id, cls) => `<div class="panel${cls || ''}" id="p-${id}" role="tabpanel">${id === 'weather' ? '<div class="sky"><div id="sky"><u style="left:-60px;top:70px;width:300px;height:110px"></u><u style="left:180px;top:200px;width:320px;height:120px;animation-duration:85s"></u><u style="left:-20px;top:380px;width:340px;height:120px;animation-duration:70s"></u><canvas id="fx"></canvas></div></div>' : ''}<div class="in" id="in-${id}"></div></div>`;
  return `<!doctype html><html lang="zh-Hant-TW"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="color-scheme" content="dark"><title>NSYSU HUD</title><style>${css}</style><style id="pics"></style></head><body>
<svg width="0" height="0" style="position:absolute" aria-hidden="true">${Object.entries(icons).map(([k, v]) => `<symbol id="i-${k}" viewBox="0 0 56 56">${v}</symbol>`).join('')}</svg>
<div id="app">${TABS.map(([id]) => panel(id)).join('')}${PAGES.map((id) => panel(id, ' page')).join('')}
<div id="ptr"><i></i></div><div id="edge"></div>
<header id="bar"><button id="back" data-a="back" aria-label="返回"><i>${ic('left', 21).html}</i></button><span id="bt"></span><button id="plus" data-a="add" aria-label="新增"><i>${ic('plus', 21).html}</i></button></header>
<div id="tabs"><nav role="tablist"><i id="thumb"></i>${TABS.map(([id, name, icon]) => `<button id="t-${id}" role="tab" data-a="tab" data-to="${id}">${ic(icon, 28).html}${name}</button>`).join('')}</nav></div></div>
<div id="dim"></div><div id="sheet" role="dialog" aria-modal="true"><div class="gr" id="grab"></div><div class="sb" id="body"></div></div><div id="toast" role="status"><div></div></div>
<label style="position:absolute;left:-99px;opacity:0;pointer-events:none" aria-hidden="true"><input type="checkbox" switch id="hap" tabindex="-1"></label>
<script>(function(){'use strict';var K=(${source(kit)})();var D=(${source(draw)})(K,${json(pixels)});var V=(${source(views)})(K,D);window.HUD=(${source(client)})(window,K,D,V,${json(boot)});})();</script></body></html>`;
}

module.exports = { pageHtml, json };
