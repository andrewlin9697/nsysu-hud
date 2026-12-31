'use strict';
// Small helpers for the page. Runs inside the web view: page.js embeds the function's source, so it must
// not use anything from outside itself.

module.exports = function kit() {
  const esc = (s) => String(s).replace(/[&<>"'`]/g, (c) => `&#${c.charCodeAt(0)};`);
  // h`…${value}…`: every value is escaped unless it is itself made with h or raw. Missing ones leave nothing.
  const show = (v) => (v == null || v === true || v === false || v !== v ? '' : Array.isArray(v) ? v.map(show).join('') : typeof v === 'object' ? String(v.html || '') : esc(v));
  const raw = (s) => ({ html: String(s == null ? '' : s) });
  const h = (s, ...v) => raw(s.reduce((a, t, i) => a + t + (i < v.length ? show(v[i]) : ''), ''));

  const p2 = (n) => String(n).padStart(2, '0');
  const TPE = 8 * 3600000; // the page thinks in Taiwan time, wherever the phone is
  const clock = (t) => { const d = new Date(t + TPE); return { key: d.toISOString().slice(0, 10), min: d.getUTCHours() * 60 + d.getUTCMinutes(), hm: `${p2(d.getUTCHours())}:${p2(d.getUTCMinutes())}` }; };
  const wd = (key) => '日一二三四五六'[new Date(`${key}T00:00:00Z`).getUTCDay()] || '';
  const md = (key) => `${Number(key.slice(5, 7))}/${Number(key.slice(8, 10))}`;
  // 1:02:03, or 2:03 in the last hour
  const left = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); const hh = Math.floor(s / 3600); return `${hh ? `${hh}:${p2(Math.floor((s % 3600) / 60))}` : Math.floor(s / 60)}:${p2(s % 60)}`; };
  const rel = (ms) => { const m = Math.round(ms / 60000); return m < 1 ? '現在' : m < 60 ? `${m} 分後` : `${Math.floor(m / 60)} 小時${m % 60 >= 30 && m < 600 ? '半' : ''}後`; };
  const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  const ratio = (t, a, b) => (b > a ? clamp((t - a) / (b - a), 0, 1) : 0);

  const ic = (name, size, cls) => raw(`<svg class="i${cls ? ` ${cls}` : ''}" width="${size || 24}" height="${size || 24}" viewBox="0 0 56 56" aria-hidden="true"><use href="#i-${name}"/></svg>`);
  const slug = (file) => String(file || '').replace(/[^a-z0-9]+/gi, '-');
  // Is dark text easier to read on this colour?
  const light = (hex) => { const n = parseInt(String(hex).slice(1), 16); return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) > 145; };
  // From x to `to`, starting at v points per second. → stop(), with the speed it has right now in .speed, so
  // that whatever takes over can go on from there. Critically damped unless a flick started it.
  function springs(win, calm) {
    const still = () => Object.assign(() => {}, { speed: 0 });
    function spring(x, to, v, set, done, o = {}) {
      if (calm || !win.requestAnimationFrame) { set(to); if (done) done(); return still(); }
      const w = (2 * Math.PI) / (o.response || 0.38);
      const z = o.damping || 1;
      const d0 = x - to;
      const wd = w * Math.sqrt(Math.max(0, 1 - z * z));
      const from = win.performance.now();
      let id = 0;
      let was = [0, d0];
      const stop = () => win.cancelAnimationFrame(id);
      stop.speed = v;
      const step = (t) => {
        const s = Math.max(0, (t - from) / 1000);
        const e = Math.exp(-z * w * s);
        const d = z < 1 ? e * (d0 * Math.cos(wd * s) + ((v + z * w * d0) / wd) * Math.sin(wd * s)) : e * (d0 + (v + w * d0) * s);
        if (s > was[0]) stop.speed = (d - was[1]) / (s - was[0]);
        was = [s, d];
        if (s > 0.12 && Math.abs(d) < 0.5 && e < 0.02) { stop.speed = 0; set(to); if (done) done(); return; }
        set(to + d);
        id = win.requestAnimationFrame(step);
      };
      id = win.requestAnimationFrame(step);
      return stop;
    }
    return { spring, still };
  }

  return { h, raw, esc, show, ic, clock, wd, md, left, rel, clamp, ratio, slug, light, p2, springs };
};
