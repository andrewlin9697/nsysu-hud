'use strict';
// Drawings for the page as SVG text: weather icons, charts, pixel treasures and one small scene per style.
// Runs inside the web view (see kit.js), so it only uses its parameters. K = kit(), PX = styles/rpg-loot.json.

module.exports = function draw(K, PX) {
  const { raw, esc, clamp } = K;
  const f1 = (n) => Math.round(n * 10) / 10;

  // ------------------------------------------------------------ weather icons

  const rays = (x, y, a, b, w) => Array.from({ length: 8 }, (_, i) => { const r = (i * Math.PI) / 4; return `M${f1(x + a * Math.cos(r))} ${f1(y + a * Math.sin(r))}L${f1(x + b * Math.cos(r))} ${f1(y + b * Math.sin(r))}`; }).join('').replace(/^/, `<path stroke="#FFC933" stroke-width="${w}" stroke-linecap="round" d="`) + '"/>';
  const sun = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#FFC933"/>${rays(x, y, r * 1.5, r * 2, r * 0.34)}`;
  const moon = (x, y, k) => `<path transform="translate(${x} ${y}) scale(${k})" fill="#F3E3A8" d="M3-14.500A14.800 14.800 0 1 0 14.500 4 12.200 12.200 0 0 1 3-14.500Z"/>`;
  const CLOUD = 'M20 50a10.500 10.500 0 0 1-1.500-20.900 14.500 14.500 0 0 1 28-2.600A11.800 11.800 0 0 1 46 50z';
  const drops = (xs, y, len, w, c) => `<path stroke="${c}" stroke-width="${w}" stroke-linecap="round" d="${xs.map((x) => `M${x} ${y}l${f1(-len * 0.35)} ${len}`).join('')}"/>`;

  function wxBody(name) {
    const n = String(name || 'cloud.fill');
    const has = (x) => n.includes(x);
    const wet = /rain|drizzle|snow|fog|bolt/.test(n);
    if (!has('cloud')) return has('moon') ? `${moon(31, 32, 1.35)}${has('stars') ? '<path fill="#fff" d="M46 14l1.600 4.400L52 20l-4.400 1.600L46 26l-1.600-4.400L40 20l4.400-1.600ZM53 32l1 2.700 2.700 1-2.700 1L53 39.400l-1-2.700-2.700-1 2.700-1Z"/>' : ''}` : sun(32, 32, 12.5);
    let o = has('sun') ? sun(23, wet ? 16 : 23, 8.6) : has('moon') ? moon(24, wet ? 16 : 23, 0.92) : '';
    o += `<path transform="translate(${/sun|moon/.test(n) ? 4 : 0} ${wet ? -9 : 2})" fill="#EEF3F9" d="${CLOUD}"/>`;
    if (has('drizzle')) o += drops([22, 33, 44], 48, 4, 4, '#5CC8FF');
    else if (has('heavyrain')) o += drops([19, 28, 37, 46], 47, 12, 4.2, '#3FB2FF');
    else if (has('bolt')) o += `<path fill="#FFC933" d="M35 44h-9l-4 11h6l-3 9 13-13h-7Z"/>${drops([17, 47], 47, 9, 4, '#3FB2FF')}`;
    else if (has('rain')) o += drops([22, 33, 44], 47, 9, 4.2, '#5CC8FF');
    else if (has('snow')) o += '<g fill="#fff"><circle cx="21" cy="50" r="3"/><circle cx="32" cy="55" r="3"/><circle cx="43" cy="50" r="3"/></g>';
    else if (has('fog')) o += '<path stroke="#C5D0DC" stroke-width="4" stroke-linecap="round" d="M14 48h36M20 56h26"/>';
    return o;
  }
  const wx = (name, size, at) => raw(`<svg class="wx" ${at ? `x="${at[0]}" y="${at[1]}" ` : ''}width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true">${wxBody(name)}</svg>`);

  // ------------------------------------------------------------ charts

  // A smooth line through the points that never overshoots (monotone cubic).
  function smooth(p) {
    const n = p.length;
    if (n < 2) return '';
    const d = p.slice(1).map((q, i) => (q[1] - p[i][1]) / (q[0] - p[i][0] || 1));
    const m = p.map((_, i) => (i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i])));
    return p.slice(1).reduce((s, q, i) => { const k = (q[0] - p[i][0]) / 3; return `${s}C${f1(p[i][0] + k)} ${f1(p[i][1] + m[i] * k)} ${f1(q[0] - k)} ${f1(q[1] - m[i + 1] * k)} ${f1(q[0])} ${f1(q[1])}`; }, `M${f1(p[0][0])} ${f1(p[0][1])}`);
  }

  const TREND = { up: '#FF5A50', down: '#30D158', flat: '#98989F' };

  // Closing prices. id keeps gradients apart; dots = mark every close (the large chart).
  function spark(values, o) {
    if (!values || values.length < 3) return raw('');
    const { w, h, id } = o;
    const pad = o.pad == null ? 5 : o.pad;
    const lo = Math.min(...values);
    const hi = Math.max(...values);
    const y = (v) => pad + (h - 2 * pad) * (hi === lo ? 0.5 : (hi - v) / (hi - lo));
    const p = values.map((v, i) => [pad + ((w - 2 * pad) * i) / (values.length - 1), y(v)]);
    const c = TREND[o.dir] || TREND.flat;
    const line = smooth(p);
    const end = p[p.length - 1];
    return raw(`<svg class="spark" width="100%" height="${h}" viewBox="0 0 ${w} ${h}" ${o.stretch ? 'preserveAspectRatio="none" ' : ''}aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}" stop-opacity=".42"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient></defs><path d="${line}L${f1(end[0])} ${h}L${pad} ${h}Z" fill="url(#${id})"/><path d="${line}" fill="none" stroke="${c}" stroke-width="${o.line || 2}" stroke-linecap="round" stroke-linejoin="round"/>${o.dots ? p.map((q) => `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="2.200" fill="${c}"/>`).join('') : ''}${o.end === false ? '' : `<circle cx="${f1(end[0])}" cy="${f1(end[1])}" r="6" fill="${c}" opacity=".3"/><circle cx="${f1(end[0])}" cy="${f1(end[1])}" r="3.200" fill="${c}"/>`}</svg>`);
  }

  const uvColor = (u) => (u >= 11 ? '#BF5AF2' : u >= 8 ? '#FF453A' : u >= 6 ? '#FF9F0A' : u >= 3 ? '#FFD60A' : u >= 1 ? '#30D158' : 'rgba(255,255,255,.16)');

  // 24 hours in one picture: icons, temperature, hours, chance of rain, UV. xs() is shared with the finger.
  const hourXs = (n, w) => Array.from({ length: n }, (_, i) => 14 + ((w - 28) * i) / Math.max(1, n - 1));
  function dayChart(hours, w) {
    const n = hours.length;
    const xs = hourXs(n, w);
    const t = hours.map((x) => x.t);
    const lo = Math.min(...t);
    const hi = Math.max(...t);
    const y = (v) => 60 + 58 * (hi === lo ? 0.5 : (hi - v) / (hi - lo));
    const p = hours.map((x, i) => [xs[i], y(x.t)]);
    const line = smooth(p);
    const mark = (i, dy) => `<circle cx="${f1(xs[i])}" cy="${f1(p[i][1])}" r="4" fill="#fff"/><text x="${f1(clamp(xs[i], 16, w - 16))}" y="${f1(p[i][1] + dy)}" text-anchor="middle" class="ct b">${Math.round(t[i])}°</text>`;
    const a = t.indexOf(hi);
    const b = t.indexOf(lo);
    const step = w / n;
    const top = Math.max(...hours.map((x) => x.pop));
    const wet = hours.findIndex((x) => x.pop === top);
    let o = `<defs><linearGradient id="tl" gradientUnits="userSpaceOnUse" x1="0" y1="56" x2="0" y2="122"><stop offset="0" stop-color="#FFB84D"/><stop offset=".55" stop-color="#FFE08A"/><stop offset="1" stop-color="#7CCBFF"/></linearGradient><linearGradient id="tf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFC668" stop-opacity=".38"/><stop offset="1" stop-color="#7CCBFF" stop-opacity="0"/></linearGradient></defs>`;
    hours.forEach((x, i) => {
      if (i % 3 === 0) {
        if (i < n - 1 || n < 4) o += wx(x.icon, 24, [f1(clamp(xs[i] - 12, 0, w - 24)), 4]).html;
        o += `<text x="${f1(clamp(xs[i], 12, w - 8))}" y="158" text-anchor="middle" class="ct">${i ? x.h : '現在'}</text>`;
      }
      if (x.h === 0 && i) o += `<path d="M${f1(xs[i])} 34V142" stroke="rgba(255,255,255,.22)" stroke-dasharray="2 4"/>`;
      const bh = Math.max(2, (x.pop / 100) * 34);
      o += `<rect x="${f1(xs[i] - step * 0.31)}" y="${f1(208 - bh)}" width="${f1(step * 0.62)}" height="${f1(bh)}" rx="${f1(Math.min(step * 0.31, 3, bh / 2))}" fill="${x.wet ? '#4DB8FF' : 'rgba(120,200,255,.5)'}"/>`;
      if (x.uv != null) o += `<rect x="${f1(xs[i] - step * 0.42)}" y="216" width="${f1(step * 0.84)}" height="6" rx="3" fill="${uvColor(x.uv)}"/>`;
    });
    o += `<path d="${line}L${f1(xs[n - 1])} 130L${f1(xs[0])} 130Z" fill="url(#tf)"/><path d="${line}" fill="none" stroke="url(#tl)" stroke-width="3.200" stroke-linecap="round"/>${mark(a, -11)}${b !== a ? mark(b, 19) : ''}`;
    if (top >= 20) o += `<text x="${f1(clamp(xs[wet], 16, w - 16))}" y="${f1(202 - Math.max(2, (top / 100) * 34))}" text-anchor="middle" class="ct b" fill="#8FD6FF">${top}%</text>`;
    return raw(`<svg class="day" width="100%" height="226" viewBox="0 0 ${w} 226" aria-hidden="true">${o}<g class="cur" style="display:none"><path d="M0 34V224" stroke="#fff" stroke-width="1.500"/><circle cx="0" cy="0" r="6" fill="#fff" stroke="rgba(0,0,0,.4)" stroke-width="2"/></g></svg>`);
  }
  const dayY = (hours, i) => { const t = hours.map((x) => x.t); const lo = Math.min(...t); const hi = Math.max(...t); return 60 + 58 * (hi === lo ? 0.5 : (hi - t[i]) / (hi - lo)); };

  // A ring from the top, clockwise. Inside: any HTML the caller puts over it.
  function ring(p, o) {
    const r = (o.size - o.w) / 2;
    const c = 2 * Math.PI * r;
    return raw(`<svg class="ring" width="${o.size}" height="${o.size}" viewBox="0 0 ${o.size} ${o.size}" aria-hidden="true"><defs><linearGradient id="${o.id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${o.from}"/><stop offset="1" stop-color="${o.to}"/></linearGradient></defs><g transform="rotate(-90 ${o.size / 2} ${o.size / 2})" fill="none" stroke-width="${o.w}"><circle cx="${o.size / 2}" cy="${o.size / 2}" r="${r}" stroke="${o.track || 'rgba(120,120,128,.24)'}"/><circle ${o.live ? `data-ring="${o.live}" ` : ''}cx="${o.size / 2}" cy="${o.size / 2}" r="${r}" stroke="url(#${o.id})" stroke-linecap="round" stroke-dasharray="${f1(c)}" stroke-dashoffset="${f1(c * (1 - clamp(p, 0, 1)))}"${p <= 0 ? ' opacity="0"' : ''}/></g></svg>`);
  }

  // The way of the sun from sunrise to sunset; p = 0–1, or null at night.
  function arc(p, w) {
    const r = w / 2 - 16;
    const [cx, cy] = [w / 2, 78];
    const k = 58 / r;
    const at = (q) => { const a = Math.PI * (1 - q); return [cx + r * Math.cos(a), cy - r * k * Math.sin(a)]; };
    const [x, y] = at(p == null ? 0 : p);
    const path = `M${f1(cx - r)} ${cy}A${f1(r)} 58 0 0 1 ${f1(cx + r)} ${cy}`;
    const len = 400;
    return raw(`<svg width="100%" height="92" viewBox="0 0 ${w} 92" aria-hidden="true"><path d="M0 ${cy}H${w}" stroke="rgba(255,255,255,.18)"/><path d="${path}" fill="none" stroke="rgba(255,255,255,.22)" stroke-width="3" stroke-dasharray="1 7" stroke-linecap="round"/>${p == null ? '' : `<path d="${path}" pathLength="${len}" fill="none" stroke="#FFC933" stroke-width="3" stroke-linecap="round" stroke-dasharray="${f1(len * p)} ${len}"/><circle cx="${f1(x)}" cy="${f1(y)}" r="15" fill="#FFC933" opacity=".22"/><circle cx="${f1(x)}" cy="${f1(y)}" r="8" fill="#FFC933"/>`}</svg>`);
  }

  // ------------------------------------------------------------ pixel treasures

  function pixel(id, size) {
    const map = PX.maps[id] || PX.maps.gem;
    const side = Math.max(map.length, ...map.map((r) => r.length));
    let o = '';
    map.forEach((row, y) => { for (let x = 0; x < row.length;) { let e = x; while (e < row.length && row[e] === row[x]) e++; if (PX.colors[row[x]]) o += `<path fill="${PX.colors[row[x]]}" d="M${x} ${y}h${e - x}v1h${x - e}z"/>`; x = e; } });
    return raw(`<svg width="${size}" height="${size}" viewBox="${(Math.max(...map.map((r) => r.length)) - side) / 2} ${map.length - side} ${side} ${side}" shape-rendering="crispEdges" aria-hidden="true">${o}</svg>`);
  }

  // ------------------------------------------------------------ one scene per style
  // The previews in the settings, and the background of the big card while there is no picture.

  const grad = (id, stops, xy) => `<linearGradient id="${id}" ${xy || 'x1="0" y1="0" x2="0" y2="1"'}>${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a == null ? '' : ` stop-opacity="${a}"`}/>`).join('')}</linearGradient>`;
  const glow = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w * 3.2}" opacity=".2" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"/>`;
  const stars = (list, c) => `<g fill="${c || '#fff'}">${list.map(([x, y, r, a]) => `<circle cx="${x}" cy="${y}" r="${r}" opacity="${a || 0.8}"/>`).join('')}</g>`;
  const house = (x, y, w, d, hh) => { // a lit block seen from above
    const [a, b] = [w * 0.5, d * 0.5];
    let win = '';
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) win += `M${f1(x - w + a * 0.55 * (i + 0.5))} ${f1(y - hh + a * 0.3 * (i + 0.5) + 1.6 + j * hh * 0.42)}h2.200v1.500h-2.200z`;
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) win += `M${f1(x + 2 + b * 0.75 * i)} ${f1(y - hh + w * 0.5 - b * 0.42 * i + 1.6 + j * hh * 0.42)}h2.200v1.500h-2.200z`;
    return `<path fill="#24405a" d="M${x - w} ${y}L${x} ${y + a}V${y + a - hh}L${x - w} ${y - hh}Z"/><path fill="#1a3148" d="M${x} ${y + a}L${x + d} ${y + a - b}V${y + a - b - hh}L${x} ${y + a - hh}Z"/><path fill="#48637c" d="M${x - w} ${y - hh}L${x} ${y + a - hh}L${x + d} ${y + a - b - hh}L${x + d - w} ${y - b - hh}Z"/><path fill="#FFD98A" d="${win}"/>`;
  };

  const SCENES = {
    aurora: (u) => `<defs>${grad(`${u}a`, [[0, '#051320'], [0.55, '#0a3a3c'], [1, '#03100f']])}${grad(`${u}b`, [[0, '#2affc0', 0], [0.55, '#2affa8', 0.75], [1, '#46ffc4', 0]])}</defs><rect width="100" height="100" fill="url(#${u}a)"/>${stars([[12, 9, 0.5], [31, 14, 0.4], [58, 7, 0.5], [81, 12, 0.4], [92, 22, 0.5]])}${[[4, 9, 0.35], [15, 12, 0.6], [30, 7, 0.45], [40, 14, 0.8], [57, 9, 0.5], [68, 13, 0.75], [84, 10, 0.4]].map(([x, w, a]) => `<path d="M${x} 0q7 30-3 60h${w}q8-30 3-60z" fill="url(#${u}b)" opacity="${a}"/>`).join('')}<path d="M0 63 12 55l10 6 15-12 14 12 12-8 13 9 12-10 12 7v41H0Z" fill="#06191b"/><path d="M0 75l20-7 26 8 24-9 30 8v25H0Z" fill="#030c0d"/>`,
    wave: (u) => `<defs>${grad(`${u}a`, [[0, '#0b2028'], [1, '#050e14']])}</defs><rect width="100" height="100" fill="url(#${u}a)"/><path d="M20 0V100M40 0V100M60 0V100M80 0V100M0 20H100M0 40H100M0 60H100M0 80H100" stroke="#8fd3e6" stroke-width=".4" opacity=".16"/><path d="${u === 'hero' ? 'M38 28V18' : 'M8 28V18h6v10h6V18h6v10h6V18h6v10h6V18'}h6v10h6V18h6v10h6V18h6v10h6V18h6v10h6V18h6" fill="none" stroke="#7f9ba6" stroke-width="1.200"/>${glow('M8 46H38V34H60V46H94', '#FF3D77', 1.7)}${glow('M8 62H30V50H72V62H94', '#FFC24B', 1.7)}${glow('M8 78V66H66V78H94', '#3FE0C8', 1.7)}<path d="M38 10V92" stroke="#FF3D77" stroke-width=".8" stroke-dasharray="2 2"/>`,
    orbit: (u) => `<defs><radialGradient id="${u}a" cx=".75" cy=".25" r=".9"><stop offset="0" stop-color="#274a9c"/><stop offset=".5" stop-color="#2a1550"/><stop offset="1" stop-color="#070512"/></radialGradient><radialGradient id="${u}b" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#FFE9A0"/><stop offset=".6" stop-color="#FF9D2E"/><stop offset="1" stop-color="#D4480F"/></radialGradient><radialGradient id="${u}c" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#ffb19a"/><stop offset="1" stop-color="#5b1420"/></radialGradient></defs><rect width="100" height="100" fill="url(#${u}a)"/>${stars([[14, 16, 0.6], [32, 30, 0.4], [57, 11, 0.5], [88, 14, 0.7], [71, 45, 0.4], [92, 62, 0.6], [44, 52, 0.4]])}<g fill="none" stroke="#fff" stroke-dasharray="1.500 2.500" opacity=".35"><circle cx="8" cy="96" r="48"/><circle cx="8" cy="96" r="74"/></g><circle cx="8" cy="96" r="38" fill="#FF9D2E" opacity=".16"/><circle cx="8" cy="96" r="26" fill="url(#${u}b)"/><circle cx="47" cy="66" r="10" fill="url(#${u}c)"/><circle cx="74" cy="34" r="6" fill="#e9d2a6"/><ellipse cx="74" cy="34" rx="12" ry="3" fill="none" stroke="#cfae78" stroke-width="1.600" transform="rotate(-18 74 34)"/>`,
    campus: (u) => `<defs>${grad(`${u}a`, [[0, '#0b2430'], [1, '#061019']])}${grad(`${u}b`, [[0, '#FFD98A', 0], [1, '#FFE7A8', 0.75]])}</defs><rect width="100" height="100" fill="url(#${u}a)"/><path d="M0 52Q24 60 42 74T70 100H0Z" fill="#0b2340"/><path d="M0 52Q24 60 42 74T70 100" fill="none" stroke="#C79A5B" stroke-width="2.400"/><path d="M0 56Q22 64 39 77T64 100" fill="none" stroke="#fff" stroke-width=".6" opacity=".4"/>${house(26, 34, 14, 12, 11)}${house(76, 28, 15, 13, 10)}${house(84, 62, 14, 14, 11)}<path d="M50 0h7v38h-7z" fill="url(#${u}b)"/>${house(54, 48, 16, 15, 14)}<circle cx="17" cy="84" r="1.300" fill="#FFD98A"/><path d="M12 86h11l-2 3h-7z" fill="#2c3f52"/>`,
    metro: (u) => `<rect width="100" height="100" fill="#101d3a"/><g transform="translate(0 ${u === 'hero' ? -9 : 0})"><path d="M0 74H34L62 110H0Z" fill="#16305c"/><g fill="none" stroke-width="8" stroke-linejoin="round"><path d="M-6 34H16L74 92V110" stroke="#13B37E"/><path d="M78 110V62L110 30" stroke="#F0384F"/><path d="M62 110L88 78H110" stroke="#2E7BFF"/><path d="M-6 58H12L30 40H46L70 70H110" stroke="#FF9F1C" stroke-width="10"/></g><g fill="#fff" stroke="#101d3a" stroke-width="2.200"><circle cx="38" cy="40" r="7.500"/><circle cx="60" cy="57.500" r="4.600"/><circle cx="83" cy="70" r="4.600"/></g><circle cx="38" cy="40" r="3.400" fill="#101d3a"/></g>`,
    neon: (u) => `<defs>${grad(`${u}a`, [[0, '#1d0d33'], [0.62, '#0b0716'], [1, '#150a28']])}${grad(`${u}b`, [[0, '#FF3D9A', 0.55], [1, '#FF3D9A', 0]])}${grad(`${u}c`, [[0, '#29E6E0', 0.5], [1, '#29E6E0', 0]])}</defs><rect width="100" height="100" fill="url(#${u}a)"/><path d="M0 0h16l22 62H0ZM100 0H84L62 62h38Z" fill="#160b28"/><path d="M36 62h28l24 38H12Z" fill="#0a0613"/><path d="M12 66h13v34H12z" fill="url(#${u}c)"/><path d="M46 66h34v30H46z" fill="url(#${u}b)"/>${glow('M12 13h12v42H12z', '#29E6E0', 1.6)}${glow('M42 12h42v18H42z', '#FF3D9A', 1.8)}${glow('M70 38h9v20h-9z', '#FFB13D', 1.4)}${glow('M34 40h8v14h-8z', '#7CFF6B', 1.2)}<path d="M8 6l-3 9M30 20l-3 9M54 36l-3 9M66 8l-3 9M92 40l-3 9M20 62l-3 9M86 70l-3 9M58 80l-3 9" stroke="#cfe6ff" stroke-width=".7" opacity=".45"/>`,
    bay: (u) => `<defs>${grad(`${u}a`, [[0, '#26235e'], [0.45, '#a2446f'], [0.62, '#ff9b5c'], [0.63, '#33376d'], [1, '#0d1330']])}</defs><rect width="100" height="100" fill="url(#${u}a)"/><circle cx="68" cy="54" r="7" fill="#FFE1A3"/><circle cx="68" cy="54" r="15" fill="#FFC477" opacity=".28"/><path d="M61 66h14M58 71h20M62 76h12M60 82h16M64 88h8" stroke="#FFD08A" stroke-width="1.600" stroke-linecap="round" opacity=".75"/><path d="M0 63c8-9 18-14 27-14 6 0 14 8 22 14Z" fill="#1c1733"/><path d="M22 50l1-8h3l1 8Z" fill="#efe5f0"/><circle cx="24.500" cy="41" r="2" fill="#FFF1B8"/><path d="M24.500 41 0 34v11z" fill="#FFF1B8" opacity=".3"/><path d="M0 92q26-7 50-3t50-2v13H0Z" fill="#070918"/>`,
    rpg: () => `<rect width="100" height="100" fill="#2f1f5c"/><path d="M0 14H100M0 30H100M0 46H100M0 62H100M20 0V14M62 0V14M40 14V30M84 14V30M18 30V46M64 30V46M42 46V62M86 46V62" stroke="#1b1138" stroke-width="2"/><rect y="68" width="100" height="32" fill="#1a1035"/><ellipse cx="50" cy="80" rx="38" ry="8" fill="#7a3cf0" opacity=".5"/><svg x="21" y="16" width="60" height="60" viewBox="0 0 16 16" shape-rendering="crispEdges">${pixel('chest', 16).html.replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg><path d="M8 88h84v6H8z" fill="#fff"/><path d="M10 90h52v2H10z" fill="#FF3B5C"/>`,
    play: (u) => `<defs>${grad(`${u}a`, [[0, '#e5452f'], [0.5, '#7a25c9'], [1, '#1c6fc4']], 'x1="0" y1="0" x2="1" y2="1"')}</defs><rect width="100" height="100" fill="url(#${u}a)"/><rect x="22" y="12" width="56" height="56" rx="7" fill="#FF6A3D"/><circle cx="50" cy="42" r="19" fill="#221a5e"/><circle cx="50" cy="42" r="12" fill="#FFC21F"/><circle cx="50" cy="42" r="5" fill="#FF5533"/><path d="M14 78H86" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".35"/><path d="M14 78H56" stroke="#fff" stroke-width="2" stroke-linecap="round"/><circle cx="56" cy="78" r="2.800" fill="#fff"/><path d="M46 85v11l9-5.500z" fill="#fff"/>`,
    poster: (u, t) => { const m = /^(\d{1,2}):(\d\d)$/.exec(t || ''); const [a, b] = m ? [K.p2(Number(m[1])), m[2]] : ['23', '日']; return `<rect width="100" height="100" fill="#FF3B1C"/><g font-family="Impact,ui-rounded,-apple-system,Inter,sans-serif" font-weight="900" font-size="62" letter-spacing="-4"><text x="3" y="51" fill="#0c0a09">${esc(a)}</text><text x="97" y="94" text-anchor="end" fill="#FFF4E4">${esc(b)}</text></g><path d="M66 12h28M66 18h20M8 66h24M8 72h16" stroke="#0c0a09" stroke-width="2.600"/>`; },
    bento: (u) => `<defs>${grad(`${u}a`, [[0, '#7d1420'], [1, '#ff8a2b']], 'x1="0" y1="0" x2="1" y2="1"')}${grad(`${u}b`, [[0, '#2b6fd8'], [1, '#6fb2f5']])}</defs><rect width="100" height="100" fill="#0b0b0d"/><rect x="7" y="7" width="54" height="40" rx="9" fill="url(#${u}a)"/><path d="M14 32h26M14 38h16" stroke="#fff" stroke-width="3" stroke-linecap="round"/><rect x="66" y="7" width="27" height="40" rx="9" fill="#232327"/><circle cx="79.500" cy="24" r="8" fill="none" stroke="#5a2a2c" stroke-width="3"/><path d="M79.500 16a8 8 0 1 1-8 8" fill="none" stroke="#FF453A" stroke-width="3" stroke-linecap="round"/><rect x="7" y="52" width="41" height="41" rx="9" fill="url(#${u}b)"/><circle cx="34" cy="66" r="6" fill="#FFC933"/><path d="M20 80h15a5 5 0 0 0 0-10 7 7 0 0 0-13-1 5.500 5.500 0 0 0-2 11z" fill="#fff"/><rect x="53" y="52" width="40" height="18" rx="7" fill="#232327"/><rect x="53" y="75" width="40" height="18" rx="7" fill="#232327"/><circle cx="62" cy="61" r="2.600" fill="#FFD60A"/><circle cx="62" cy="84" r="2.600" fill="#30D158"/><path d="M69 61h16M69 84h12" stroke="#6a6a70" stroke-width="2.600" stroke-linecap="round"/>`,
    night: () => `<rect width="100" height="100" fill="#030304"/>${stars([[12, 16, 0.6, 0.5], [22, 10, 0.5, 0.4], [20, 27, 0.6, 0.5], [30, 20, 0.5, 0.4], [55, 12, 0.5, 0.4], [90, 46, 0.6, 0.4], [68, 60, 0.5, 0.3]])}<path d="M12 16l10-6 8 10-10 7z" fill="none" stroke="#55555c" stroke-width=".5"/><path d="M-4 62Q50 14 104 46" fill="none" stroke="#3a3a40" stroke-width="1"/><circle cx="74" cy="34" r="12" fill="#8d8d92"/><g fill="#6c6c72"><circle cx="70" cy="30" r="3"/><circle cx="78" cy="37" r="2.200"/><circle cx="72" cy="40" r="1.600"/><circle cx="79" cy="29" r="1.500"/></g>`,
    xmas: (u) => `<defs>${grad(`${u}a`, [[0, '#26315a'], [1, '#5a2f1d']])}</defs><rect width="100" height="100" fill="url(#${u}a)"/><g fill="#FFCB6B" opacity=".5"><circle cx="12" cy="18" r="6"/><circle cx="30" cy="10" r="4"/><circle cx="80" cy="14" r="7"/><circle cx="92" cy="34" r="5"/><circle cx="8" cy="46" r="4"/></g><circle cx="50" cy="46" r="29" fill="#3f5c94" stroke="#dfe9ff" stroke-width="1.600"/><path d="M22 54a29 29 0 0 0 56 0q-14-6-28-4t-28 4Z" fill="#fff"/><path d="M50 22 62 40h-5l9 13H34l9-13h-5Z" fill="#1f8a4c"/><path d="M50 16l1.800 4.200 4.600.4-3.500 3 1.100 4.400-4-2.400-4 2.400 1.100-4.400-3.500-3 4.600-.4Z" fill="#FFD23F"/><path d="M26 72h48l6 13H20Z" fill="#8a4a22"/>${stars([[36, 34, 1], [64, 30, 1], [40, 26, 0.8], [66, 44, 1], [33, 46, 0.9]])}`,
    fire: (u) => `<defs>${grad(`${u}a`, [[0, '#160a2c'], [0.7, '#2a1546'], [1, '#0b0716']])}</defs><rect width="100" height="100" fill="url(#${u}a)"/>${[[30, 28, 20, '#FFC94A'], [70, 24, 17, '#FF5D8F'], [54, 46, 13, '#6BE3FF']].map(([x, y, r, c]) => `<g stroke="${c}" stroke-width="1.300" stroke-linecap="round">${Array.from({ length: 14 }, (_, i) => { const a = (i * Math.PI) / 7; return `<path d="M${f1(x + r * 0.35 * Math.cos(a))} ${f1(y + r * 0.35 * Math.sin(a))}L${f1(x + r * Math.cos(a))} ${f1(y + r * Math.sin(a))}"/>`; }).join('')}</g>`).join('')}<path d="M0 76V68h8v-5h7v7h9v-9h6v12h10V60h3V44h2v16h3v14h9v-9h8v7h10v-9h9v6h9v7Z" fill="#050309"/><path d="M0 76H100V100H0Z" fill="#0c0820"/><path d="M22 82h14M60 86h18M40 92h12" stroke="#FFC94A" stroke-width="1.200" opacity=".5"/>`,
    spring: () => `<rect width="100" height="100" fill="#C41A1A"/><circle cx="50" cy="44" r="27" fill="#DC2A22" stroke="#F2C465" stroke-width="2"/><text x="50" y="57" text-anchor="middle" font-size="38" font-weight="800" fill="#F6D27C">春</text><path d="M14 0V14M88 0V10" stroke="#F2C465"/><ellipse cx="14" cy="22" rx="9" ry="8" fill="#F0412F" stroke="#F2C465" stroke-width="1.200"/><ellipse cx="88" cy="18" rx="8" ry="7" fill="#F0412F" stroke="#F2C465" stroke-width="1.200"/><path d="M0 84q10-12 20 0 10-12 20 0 10-12 20 0 10-12 20 0 10-12 20 0v16H0Z" fill="#E8432C"/><path d="M0 84q10-12 20 0 10-12 20 0 10-12 20 0 10-12 20 0 10-12 20 0" fill="none" stroke="#F2C465" stroke-width="1.300"/>`,
    school: () => `<rect width="100" height="100" fill="#3E8EF7"/><rect x="18" y="18" width="36" height="46" rx="4" fill="#1E3A78" transform="rotate(-14 36 41)"/><rect x="27" y="29" width="18" height="10" rx="1.500" fill="#fff" transform="rotate(-14 36 41)"/><g transform="rotate(24 70 52)"><path d="M64 22h12v48l-6 11-6-11Z" fill="#FFC42E"/><path d="M64 70h12l-6 11Z" fill="#FFE7C2"/><path d="M64 16h12v7H64z" fill="#FF7B9C"/></g><g fill="#fff" opacity=".7"><circle cx="14" cy="80" r="2.200"/><circle cx="88" cy="18" r="2.600"/><circle cx="58" cy="86" r="1.800"/></g>`,
    leave: (u) => `${SCENES.campus(u)}<path d="M82 78 70 60 58 66 46 54 28 46" fill="none" stroke="#FFE0A6" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray=".1 5"/><circle cx="82" cy="78" r="4" fill="#fff"/><circle cx="28" cy="46" r="4" fill="#FFC46B"/>`,
    ticket: () => `<rect width="100" height="100" fill="#2a2622"/><g transform="rotate(-9 50 50)"><path d="M8 30h58v40H8a4 4 0 0 1-4-4V34a4 4 0 0 1 4-4Z" fill="#FBF6EC"/><path d="M68 30h22a4 4 0 0 1 4 4v32a4 4 0 0 1-4 4H68Z" fill="#FF7A1A"/><path d="M12 40h20" stroke="#D9500B" stroke-width="3.500"/><path d="M12 52h34" stroke="#1D1B18" stroke-width="6"/><path d="M12 62h14M30 62h12" stroke="#b9ab94" stroke-width="4"/><path d="M75 44h12M77 54h8" stroke="#fff" stroke-width="4"/></g>`,
  };
  const scene = (id, u, text) => raw(`<svg class="scene" viewBox="0 0 100 100" preserveAspectRatio="xMidYMin slice" aria-hidden="true">${(SCENES[id] || SCENES.bento)(u, text)}</svg>`);

  return { wx, smooth, spark, dayChart, hourXs, dayY, uvColor, ring, arc, pixel, scene, SCENES };
};
