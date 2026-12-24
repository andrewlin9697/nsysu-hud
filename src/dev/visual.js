'use strict';
// Turns the widget tree recorded by the fake Scriptable API into HTML, so the real output of the real
// code can be looked at without an iPhone. Flexbox stands in for SwiftUI's stacks. Dev only.

const { icons } = require('./icons.json');

const used = new Set();
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const r2 = (n) => Math.round(n * 100) / 100;
const px = (n) => `${r2(n)}px`;

// Light/dark: Color.dynamic keeps both; the user's phone is in dark mode.
let dark = true;
function css(c) {
  if (!c) return 'transparent';
  const x = dark && c.dark ? c.dark : c;
  const n = parseInt(x.hex, 16);
  return x.alpha >= 1 ? `#${x.hex}` : `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${r2(x.alpha)})`;
}

const FAMILY = {
  system: '-apple-system,"SF Pro Text","PingFang TC",Inter,"Noto Sans TC",sans-serif',
  rounded: 'ui-rounded,"SF Pro Rounded",-apple-system,"PingFang TC",Nunito,Inter,"Noto Sans TC",sans-serif',
  mono: 'ui-monospace,"SF Mono",Menlo,"JetBrains Mono","DejaVu Sans Mono","PingFang TC","Noto Sans TC",monospace',
};
const WEIGHT = { ultraLight: 200, thin: 200, light: 300, regular: 400, medium: 500, semibold: 600, bold: 700, heavy: 800, black: 900 };
function fontCss(f) {
  const m = /^(ultraLight|thin|light|regular|medium|semibold|bold|heavy|black)?(Monospaced|Rounded)?SystemFont$/i.exec(f.name.replace(/^systemFont$/, 'regularSystemFont'));
  if (!m) return { family: `"${f.name}",${FAMILY.system}`, weight: /bold|black|heavy/i.test(f.name) ? 700 : 400 };
  return { family: m[2] === 'Monospaced' ? FAMILY.mono : m[2] === 'Rounded' ? FAMILY.rounded : FAMILY.system, weight: WEIGHT[m[1] || 'regular'] };
}

const iconId = (name) => {
  used.add(name);
  return `sf-${name.replace(/\./g, '-')}`;
};

// ---------------------------------------------------------------- images

function pathD(cmds) {
  const round = (x, y, w, h, r) => { const q = Math.min(r, w / 2, h / 2); return q ? `M${r2(x + q)} ${r2(y)}h${r2(w - 2 * q)}a${q} ${q} 0 0 1 ${q} ${q}v${r2(h - 2 * q)}a${q} ${q} 0 0 1 ${-q} ${q}h${r2(-(w - 2 * q))}a${q} ${q} 0 0 1 ${-q} ${-q}v${r2(-(h - 2 * q))}a${q} ${q} 0 0 1 ${q} ${-q}Z` : `M${r2(x)} ${r2(y)}h${r2(w)}v${r2(h)}h${r2(-w)}Z`; };
  return cmds.map((c) => (c[0] === 'R' ? round(...c.slice(1)) : c[0] === 'E' ? `M${r2(c[1])} ${r2(c[2] + c[4] / 2)}a${r2(c[3] / 2)} ${r2(c[4] / 2)} 0 1 0 ${r2(c[3])} 0a${r2(c[3] / 2)} ${r2(c[4] / 2)} 0 1 0 ${r2(-c[3])} 0Z` : `${c[0]}${c.slice(1).map(r2).join(' ')}`)).join('');
}

const CJK = /[\u2E80-\u9FFF\uF900-\uFAFF\uFF00-\uFFEF\u3000-\u303F]/;
function drawText(o) {
  const f = fontCss(o.font);
  const size = o.font.size;
  const x = o.align === 'center' ? o.r.x + o.r.width / 2 : o.align === 'right' ? o.r.x + o.r.width : o.r.x;
  const anchor = o.align === 'center' ? 'middle' : o.align === 'right' ? 'end' : 'start';
  const base = o.r.y + size * (CJK.test(o.t) ? 1.06 : 0.953);
  return o.t.split('\n').map((line, i) => `<text x="${r2(x)}" y="${r2(base + i * size * (CJK.test(o.t) ? 1.4 : 1.193))}" font-size="${r2(size)}" font-weight="${f.weight}" font-family='${f.family}' fill="${css(o.color)}" text-anchor="${anchor}" xml:space="preserve">${esc(line)}</text>`).join('');
}

const fileUrl = (src, opts) => (opts.asset ? opts.asset(src) : '');
function svgOf(src, opts, w = src.width, h = src.height) {
  const body = src.ops.map((o) => {
    if (o.op === 'text') return drawText(o);
    const paint = o.fill ? `fill="${css(o.fill)}"` : `fill="none" stroke="${css(o.stroke)}" stroke-width="${r2(o.line)}" stroke-linejoin="round"`;
    if (o.op === 'rect') return `<rect x="${r2(o.r.x)}" y="${r2(o.r.y)}" width="${r2(o.r.width)}" height="${r2(o.r.height)}" ${paint}/>`;
    if (o.op === 'ellipse') return `<ellipse cx="${r2(o.r.x + o.r.width / 2)}" cy="${r2(o.r.y + o.r.height / 2)}" rx="${r2(o.r.width / 2)}" ry="${r2(o.r.height / 2)}" ${paint}/>`;
    if (o.op === 'path') return `<path d="${pathD(o.d)}" ${paint}/>`;
    if (o.op === 'image') {
      const s = o.image._src || {};
      const at = `x="${r2(o.r.x)}" y="${r2(o.r.y)}" width="${r2(o.r.width)}" height="${r2(o.r.height)}"`;
      if (s.type === 'symbol') return `<svg ${at} viewBox="0 0 56 56" fill="#000"><use href="#${iconId(s.name)}"/></svg>`;
      if (s.type === 'draw') return `<svg ${at} viewBox="0 0 ${s.width} ${s.height}" preserveAspectRatio="none">${svgOf(s, opts, null)}</svg>`;
      return `<image ${at} preserveAspectRatio="none" href="${fileUrl(s, opts)}"${/\.png$/.test(s.path || '') ? ' style="image-rendering:auto"' : ''}/>`;
    }
    return '';
  }).join('');
  return w == null ? body : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${src.width} ${src.height}" width="${w}" height="${h}">${body}</svg>`;
}

// ---------------------------------------------------------------- tree

const isBox = (n) => n._kind === 'widget' || n._kind === 'stack';
const layoutOf = (n) => n._props.layout || (n._kind === 'widget' ? 'v' : 'h');
const flexSpacer = (c) => c._kind === 'spacer' && c.length == null;
const sized = (n, k) => n._kind === 'stack' && n.size && n.size[k] > 0;
const growH = (n) => (n._kind === 'date' && n._style === 'timer') || (isBox(n) && !sized(n, 'width') && (n._children.some(growH) || (layoutOf(n) === 'h' && n._children.some(flexSpacer))));
const growV = (n) => isBox(n) && !sized(n, 'height') && (n._children.some(growV) || (layoutOf(n) === 'v' && n._children.some(flexSpacer)));

// setPadding is top, leading, bottom, trailing; CSS wants top, right, bottom, left.
const padCss = ([top, left, bottom, right]) => [top, right, bottom, left].map(px).join(' ');

function backgroundCss(n, opts) {
  if (n.backgroundImage) {
    const s = n.backgroundImage._src || {};
    const url = s.type === 'draw' ? `data:image/svg+xml;utf8,${encodeURIComponent(svgOf(s, opts).replace(/<use href="#sf-([^"]+)"\/>/g, (m, id) => icons[Object.keys(icons).find((k) => k.replace(/\./g, '-') === id)] || ''))}` : fileUrl(s, opts);
    // This ends up inside style="…", so the quotes have to be escaped.
    return `background:${n._kind === 'widget' ? '#1c1c1e' : 'transparent'} url(&quot;${url.replace(/"/g, "'")}&quot;) center/cover;`;
  }
  if (n.backgroundGradient) {
    const g = n.backgroundGradient;
    const a = g.startPoint && g.endPoint ? (Math.atan2(g.endPoint.y - g.startPoint.y, g.endPoint.x - g.startPoint.x) * 180) / Math.PI + 90 : 180;
    return `background:linear-gradient(${r2(a)}deg,${g.colors.map((c, i) => `${css(c)} ${r2((g.locations[i] == null ? i / Math.max(1, g.colors.length - 1) : g.locations[i]) * 100)}%`).join(',')});`;
  }
  return n.backgroundColor ? `background:${css(n.backgroundColor)};` : '';
}

function timerText(d, now) {
  let s = Math.abs(Math.round((d - now) / 1000));
  const h = Math.floor(s / 3600);
  s -= h * 3600;
  const m = Math.floor(s / 60);
  const p = (x) => String(x).padStart(2, '0');
  return h ? `${h}:${p(m)}:${p(s - m * 60)}` : `${m}:${p(s - m * 60)}`;
}

function textCss(n) {
  const f = n.font ? fontCss(n.font) : { family: FAMILY.system, weight: 400 };
  let st = `font:${f.weight} ${px(n.font ? n.font.size : 17)}/1.2 ${f.family.replace(/"/g, "'")};color:${css(n.textColor)};`;
  if (n.shadowRadius) st += `text-shadow:${px(n.shadowOffset ? n.shadowOffset.x : 0)} ${px(n.shadowOffset ? n.shadowOffset.y : 0)} ${px(n.shadowRadius)} ${css(n.shadowColor)};`;
  if (n.textOpacity != null) st += `opacity:${n.textOpacity};`;
  if (n.lineLimit > 1) st += `white-space:pre-line;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:${n.lineLimit};`;
  return st;
}

function node(n, parent, opts) {
  const inH = layoutOf(parent) === 'h';
  if (n._kind === 'spacer') return n.length == null ? '<i class="hs"></i>' : `<i style="flex:none;${inH ? 'width' : 'height'}:${px(n.length)}"></i>`;
  if (n._kind === 'text') return `<span class="ht" style="${textCss(n)}"${n.minimumScaleFactor < 1 ? ` data-s="${n.minimumScaleFactor}"` : ''}>${esc(n.text.replace(/ ?（/g, ' (').replace(/） ?/g, ') ').replace(/  +/g, ' '))}</span>`;
  // A live timer takes all the width it is offered and starts at the leading edge, like on the phone.
  if (n._kind === 'date') return `<span class="ht" style="${textCss(n)}flex:1 1 0;"${n.minimumScaleFactor < 1 ? ` data-s="${n.minimumScaleFactor}"` : ''}>${n._style === 'timer' ? timerText(n.date, opts.now || new Date()) : esc(n.date.toISOString())}</span>`;
  if (n._kind === 'image') {
    const s = n.image._src || {};
    const w = n.imageSize ? n.imageSize.width : s.width || 20;
    const h = n.imageSize ? n.imageSize.height : s.height || 20;
    const col = n.tintColor ? css(n.tintColor) : '#fff';
    if (s.type === 'symbol') return `<svg class="hg" width="${w}" height="${h}" viewBox="0 0 56 56" fill="currentColor" style="color:${col}"><use href="#${iconId(s.name)}"/></svg>`;
    if (s.type === 'draw') {
      // A tinted drawing is a template on the phone: only its opacity counts.
      const inner = svgOf(s, opts, w, h);
      return `<span class="hg" style="width:${px(w)};height:${px(h)};border-radius:${px(n.cornerRadius || 0)};overflow:hidden">${n.tintColor ? inner.replace(/(fill|stroke)="(?!none)(?:#[0-9a-fA-F]{6}|rgba\([^"]*?,([\d.]+)\))"/g, (m, k, a) => `${k}="${col}"${a ? ` ${k}-opacity="${a}"` : ''}`) : inner}</span>`;
    }
    return `<img class="hg" src="${fileUrl(s, opts)}" style="width:${px(w)};height:${px(h)};border-radius:${px(n.cornerRadius || 0)};object-fit:cover" alt="">`;
  }
  if (n._kind === 'button' || n._kind === 'toggle') return `<span class="hb">${esc(n.text)}</span>`;
  const p = n._props;
  const lay = layoutOf(n);
  let st = lay === 'v' ? 'flex-direction:column;' : '';
  if (lay === 'h' && p.align && p.align !== 'top') st += `align-items:${p.align === 'bottom' ? 'flex-end' : 'center'};`;
  if (n.spacing) st += `gap:${px(n.spacing)};`;
  if (p.padding) st += `padding:${padCss(p.padding)};`;
  if (n.cornerRadius) st += `border-radius:${px(n.cornerRadius)};overflow:hidden;`;
  if (n.borderWidth) st += `box-shadow:inset 0 0 0 ${px(n.borderWidth)} ${css(n.borderColor)};`;
  st += backgroundCss(n, opts);
  if (sized(n, 'width')) st += `width:${px(n.size.width)};flex:none;`;
  if (sized(n, 'height')) st += `height:${px(n.size.height)};${sized(n, 'width') ? '' : inH ? '' : 'flex:none;'}`;
  if (inH ? growH(n) : growV(n)) st += 'flex:1 1 0;';
  if (inH ? growV(n) : growH(n)) st += 'align-self:stretch;';
  const kids = () => n._children.map((c) => node(c, n, opts)).join('');
  const tap = p.action ? ` data-action="${esc(p.action.id)}" title="${esc(p.action.title)}"` : n.url ? ` data-url="${esc(n.url)}"` : '';
  if (p.progress) {
    const g = p.progress;
    const w = n.size.width;
    if (g.style === 'linear') return `<div class="hk" style="width:${px(w)};height:${px(n.size.height || g.thickness)};border-radius:${px(g.thickness)};background:${css(g.track)};flex:none"><i style="width:${r2(g.value)}%;height:100%;border-radius:inherit;background:${css(g.color)}"></i></div>`;
    const r = (w - g.thickness) / 2;
    const L = 2 * Math.PI * r;
    const c = `cx="${w / 2}" cy="${w / 2}" r="${r2(r)}" fill="none" stroke-width="${g.thickness}"`;
    return `<div class="hk hr" style="width:${px(w)};height:${px(w)}"><svg width="${w}" height="${w}"><circle ${c} stroke="${css(g.track)}"/><circle ${c} stroke="${css(g.color)}" stroke-linecap="round" stroke-dasharray="${r2((L * g.value) / 100)} ${r2(L)}" transform="rotate(-90 ${w / 2} ${w / 2})"/></svg><div class="hk hc" style="${lay === 'v' ? 'flex-direction:column;' : ''}">${kids()}</div></div>`;
  }
  return `<div class="hk" style="${st}"${tap}>${kids()}</div>`;
}

const SIZES = { large: [352, 351], medium: [352, 164], small: [164, 164], extraLargePortrait: [352, 540], accessoryRectangular: [160, 72], accessoryCircular: [72, 72], accessoryInline: [240, 20] };

/** opts: { family, now, dark, asset(src) → url, width, height } */
function widgetHtml(w, opts = {}) {
  dark = opts.dark !== false;
  const [dw, dh] = SIZES[opts.family] || SIZES.large;
  const acc = /^accessory/.test(opts.family || '');
  const pad = w._props.padding || (acc ? [0, 0, 0, 0] : [16, 16, 16, 16]);
  const round = opts.family === 'accessoryCircular' ? 36 : acc ? 8 : opts.family === 'small' ? 26 : 34;
  return `<div class="hw" style="width:${opts.width || dw}px;height:${opts.height || dh}px;padding:${padCss(pad)};border-radius:${round}px;${w.addAccessoryWidgetBackground ? 'background:rgba(255,255,255,.14);' : ''}${w.spacing ? `gap:${px(w.spacing)};` : ''}${backgroundCss(w, opts)}${acc ? 'justify-content:center;' : ''}">${w._children.map((c) => node(c, w, opts)).join('')}</div>`;
}

const CSS = `
.hw{position:relative;display:flex;flex-direction:column;align-items:flex-start;overflow:hidden;flex:none;box-sizing:border-box;text-align:left}
.hk{display:flex;min-width:0;min-height:0;box-sizing:border-box;align-items:flex-start;flex:0 1 auto}
.ht{display:block;white-space:pre;overflow:hidden;text-overflow:ellipsis;min-width:0;max-width:100%;flex:0 1 auto}
.hs{flex:1 1 0;min-width:0;min-height:0}.hg{flex:none;display:block}.hg>svg{display:block}
.hr{position:relative;flex:none}.hr>svg{position:absolute;inset:0}.hr>.hc{position:absolute;inset:0;align-items:center;justify-content:center}
.hb{background:#555;color:#fff;border-radius:12px;padding:3px 9px;font:13px sans-serif}`;

// Shrinks lines that don't fit, down to their minimumScaleFactor; whatever is still cut gets data-cut.
// Text that fits may paint outside its box, so glows (shadows) aren't clipped.
const FIT = `for(const t of document.querySelectorAll('.ht')){const f=parseFloat(getComputedStyle(t).fontSize),m=+(t.dataset.s||1);let k=1;while(t.scrollWidth>t.clientWidth+.5&&k>m+.001){k=Math.max(m,k-.04);t.style.fontSize=f*k+'px'}if(t.scrollWidth>t.clientWidth+1)t.dataset.cut=1;else if(!t.style.webkitLineClamp)t.style.overflow='visible'}`;

const sprite = () => `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${[...used].map((n) => `<symbol id="${iconId(n)}" viewBox="0 0 56 56">${icons[n] || '<circle cx="28" cy="28" r="20" fill="none" stroke="red" stroke-width="4"/>'}</symbol>`).join('')}</svg>`;

function pageHtml(blocks, title = 'NSYSU HUD 預覽') {
  return `<!doctype html><html lang="zh-Hant-TW"><head><meta charset="utf-8"><title>${esc(title)}</title><style>body{margin:0;background:#2b2b2d;color:#ddd;font:13px/1.4 ${FAMILY.system};padding:20px;display:flex;flex-wrap:wrap;gap:22px;align-items:flex-start}figure{margin:0}figcaption{margin-top:7px;max-width:352px}${CSS}</style></head><body>${sprite()}${blocks.map((b) => `<figure>${b.html}<figcaption>${esc(b.label)}</figcaption></figure>`).join('')}<script>${FIT}</script></body></html>`;
}

module.exports = { widgetHtml, pageHtml, sprite, svgOf, CSS, FIT, SIZES, missingIcons: () => [...used].filter((n) => !icons[n]) };
