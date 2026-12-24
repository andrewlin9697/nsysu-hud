'use strict';
// Notice watcher: merge freshly parsed lists with the previous Pages state and decide what is new.

const T = require('../lib/time');
const R = require('./notice-rules');

const MAX_ITEMS = 200;
const OLD_DAYS = 14; // an unseen item dated older than this is recorded quietly (e.g. a pinned old post)
const MAX_PUSH_LINES = 8;
const FAIL_ALERT_HOURS = 6; // a source failing this long is announced once (it used to be silent)

// An edited title usually comes with an edited text ("延長至…"): let the article be read once more.
function forgetPage(item) {
  delete item.pageChecked;
  delete item.pageTries;
  if (item.deadlineFrom !== 'page') return;
  delete item.deadline;
  delete item.deadlineFrom;
}

// results: [{ source, items }] or [{ source, error }]; prev: previous notices.json or null (first run).
function mergeNotices(prev, results, now, filter) {
  const nowIso = now.toISOString();
  const today = T.dateKey(now);
  const firstRun = !prev;
  const prevItems = new Map(((prev && prev.items) || []).map((i) => [i.id, i]));
  const baselined = new Set(firstRun ? [] : prev.baselinedSources || []);
  const seen = new Map();
  const newItems = [];
  const errors = [];
  const alerts = [];
  const prevFailing = (prev && prev.failing) || {};
  const failing = {};
  const okSources = [];
  const counts = {};

  for (const r of results) {
    const src = r.source;
    if (r.error) {
      errors.push({ source: src.id, name: src.name, message: String(r.error), at: nowIso });
      // Remember when this outage started; announce it once when it has lasted FAIL_ALERT_HOURS.
      const f = prevFailing[src.id] && T.parseTime(prevFailing[src.id].since) ? { ...prevFailing[src.id] } : { since: nowIso };
      const hours = Math.floor((now - T.parseTime(f.since)) / 3600000);
      if (!f.alertedAt && hours >= FAIL_ALERT_HOURS) {
        f.alertedAt = nowIso;
        alerts.push({ source: src.id, name: src.name, hours, message: String(r.error), url: src.url });
      }
      failing[src.id] = f;
      continue;
    }
    okSources.push(src.id);
    counts[src.id] = r.items.length;
    // A source we've never fetched successfully only sets a baseline (no flood of pushes).
    const quietSource = firstRun || !baselined.has(src.id);
    for (const it of r.items) {
      if (!it.id) continue;
      if (seen.has(it.id)) {
        const ex = seen.get(it.id);
        if (!ex.sources.includes(src.id)) ex.sources.push(src.id);
        continue;
      }
      const old = prevItems.get(it.id);
      if (old) {
        const sources = old.sources ? old.sources.slice() : [old.source];
        if (!sources.includes(src.id)) sources.push(src.id);
        const next = { ...old, title: it.title || old.title, url: it.url || old.url, date: it.date || old.date || null, sources };
        if (next.title !== old.title) forgetPage(next);
        seen.set(it.id, next);
        continue;
      }
      const tooOld = !!it.date && T.diffDays(it.date, today) > OLD_DAYS;
      const item = {
        id: it.id,
        source: src.id,
        group: src.group,
        title: it.title,
        url: it.url,
        date: it.date || null,
        firstSeen: nowIso,
        sources: [src.id],
      };
      if (it.unit) item.unit = it.unit;
      if (quietSource || tooOld) item.quiet = true;
      seen.set(it.id, item);
      if (!item.quiet) newItems.push(item);
    }
  }

  // Keep everything visible right now first, then the most recently seen older items.
  const rest = [...prevItems.values()].filter((i) => !seen.has(i.id));
  const byRecent = (a, b) => String(b.firstSeen || '').localeCompare(String(a.firstSeen || '')) ||
    String(b.date || '').localeCompare(String(a.date || ''));
  const kept = [...[...seen.values()].sort(byRecent), ...rest.sort(byRecent)].slice(0, MAX_ITEMS);
  const rules = R.compileRules(filter);
  const items = kept.sort(byRecent).map((i) => {
    const out = R.annotate(i, rules);
    if (!out.sources || out.sources.length <= 1) delete out.sources;
    return out;
  });
  const flags = new Map(items.map((i) => [i.id, i]));
  const fresh = newItems.map((i) => flags.get(i.id) || R.annotate(i, rules));

  const enabled = new Set(results.map((r) => r.source.id));
  const baselinedSources = [...new Set([...[...baselined].filter((id) => enabled.has(id)), ...okSources])];

  return {
    state: {
      version: 1,
      updatedAt: nowIso,
      checkedAt: nowIso,
      firstRun,
      baselinedSources,
      counts,
      items,
      errors,
      failing, // { sourceId: { since, alertedAt? } } — only sources failing right now
    },
    newItems: fresh.filter((i) => !i.hidden),
    hiddenItems: fresh.filter((i) => i.hidden),
    alerts,
  };
}

// Due when the last check is ≥ 25 minutes old (robust to delayed or skipped cron runs).
function noticesDue(prev, now, minMinutes = 25) {
  const t = prev && T.parseTime(prev.checkedAt);
  return !t || now - t >= minMinutes * 60000;
}

function noticesPayload(newItems) {
  if (!newItems || !newItems.length) return null;
  const n = newItems.length;
  // A title that says 截止 has the date already, unless the date had to come from the article.
  const due = (i) => (i.deadline && (i.deadlineFrom === 'page' || !i.title.includes('截止')) ? `（${T.md(i.deadline)} 截止）` : '');
  const lines = newItems.slice(0, MAX_PUSH_LINES).map((i) => `【${i.group}】${i.title}${due(i)}`);
  if (n > MAX_PUSH_LINES) lines.push(`…還有 ${n - MAX_PUSH_LINES} 則，打開小工具看完整列表`);
  return {
    title: `中山公告 ${n} 則`,
    message: lines.join('\n'),
    click: newItems[0].url,
    tags: ['loudspeaker'],
    priority: 3,
  };
}

// One push for the sources that have just crossed FAIL_ALERT_HOURS of continuous failure.
function sourceAlertPayload(alerts) {
  if (!alerts || !alerts.length) return null;
  return {
    title: alerts.length === 1 ? `公告來源抓不到：${alerts[0].name}` : `公告來源抓不到 ${alerts.length} 個`,
    message: alerts.map((a) => `${a.name}：已經 ${a.hours} 小時抓不到（${a.message}）`).join('\n'),
    click: alerts[0].url || undefined,
    tags: ['warning'],
    priority: 3,
  };
}

module.exports = { MAX_ITEMS, OLD_DAYS, FAIL_ALERT_HOURS, mergeNotices, noticesDue, noticesPayload, sourceAlertPayload };
