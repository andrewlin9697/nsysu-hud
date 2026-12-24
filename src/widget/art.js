'use strict';
// Background pictures live in the repo's art/ folder. The phone downloads the one it needs, keeps it,
// and every style still looks fine without it (a gradient instead).

const C = require('./constants');

const NAME_RE = /^[a-z0-9-]+\.(?:jpg|png)$/;

// → { 'aurora-1.jpg': Image | undefined }
async function loadArt(adapter, names, opts = {}) {
  const out = {};
  if (!adapter.image) return out;
  await Promise.all([...new Set(names || [])].filter((n) => NAME_RE.test(n)).map(async (name) => {
    try {
      const img = await adapter.image(name, `${C.RAW_BASE}/art/${name}`, opts);
      if (img) out[name] = img;
    } catch (e) {
      if (adapter.log) adapter.log(`背景圖 ${name} 讀不到：${e.message}`);
    }
  }));
  return out;
}

module.exports = { loadArt };
