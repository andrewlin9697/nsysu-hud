'use strict';
// The article behind a notice: many state their deadline only in the text, not in the title.

const T = require('../lib/time');
const H = require('./html');
const R = require('./rpage');
const { findDeadline } = require('./notice-rules');
const { getText, errorText } = require('./http');

const PAGES_PER_RUN = 12;
const PARALLEL = 4;
const MAX_TRIES = 3; // runs, after which a page that can't be read is left alone
const BACKFILL_DAYS = 30;
const TIMEOUT_MS = 10000;

// Text as it reads on screen: block tags end a line, the cells of a table row stay on one line
// (separated by tabs), inline tags leave nothing behind ("1<b>2</b>月" is 12月).
function toLines(html) {
  const s = html.replace(/\s+/g, ' ')
    .replace(/<\/?tr\b[^>]*>/gi, '\r') // a new row ends the line even next to an empty cell
    .replace(/<\/t[dh]\s*>/gi, '\t')
    .replace(/<\/?(?:address|article|blockquote|br|caption|center|dd|div|dl|dt|figcaption|figure|h[1-6]|hr|li|ol|p|pre|section|table|ul)\b[^>]*>/gi, '\n')
    .replace(/<[^>]*>/g, '');
  return H.decodeEntities(s)
    .replace(/[\u200b-\u200d\u2060\ufeff]/g, '')
    .replace(/\s+/g, (w) => (w.includes('\r') ? '\n' : w.includes('\t') ? '\t' : w.includes('\n') ? '\n' : ' '))
    .trim();
}

// Title and body of an RPage article, or '' when the page isn't one. Attachments, view counter and
// share buttons are modules of their own after `.module-detail`, so the text ends at the next module:
// editors leave stray </div>s behind, which makes the article's own closing tag unreliable.
function articleText(html) {
  const doc = R.cleanHtml(html);
  const open = H.scanTags(doc).filter((t) => !t.close);
  const first = open.findIndex((t) => H.hasClass(t, 'module-detail'));
  if (first < 0) return '';
  const next = open.slice(first + 1).find((t) => H.hasClass(t, 'module') || /^Dyn_/.test(t.attrs.id || ''));
  const end = next ? next.start : doc.length;
  const inside = open.filter((t) => t.start > open[first].start && t.start < end);
  const title = inside.find((t) => H.hasClass(t, 'hdline'));
  const body = inside.find((t) => H.hasClass(t, 'mpgdetail'));
  const heading = title ? toLines(H.findElements(doc.slice(title.start, end), (t) => t.start === 0)[0].inner).replace(/\s+/g, ' ') : '';
  return [heading, body ? toLines(doc.slice(body.end, end)) : ''].filter(Boolean).join('\n');
}

// The day a notice was posted. Unknown for undated ones that were already there when their source
// was first read: they may be a year old, and "12/20" would land in the wrong year.
function postedOn(item) {
  if (item.date) return item.date;
  const seen = item.quiet ? null : T.parseTime(item.firstSeen);
  return seen ? T.dateKey(seen) : null;
}

function isArticle(url, hosts) {
  try {
    const u = new URL(url);
    return hosts.includes(u.hostname) && /^\/p\/40[46]-\d+-\d+/.test(u.pathname);
  } catch (e) {
    return false;
  }
}

// Visible notices without a deadline whose page hasn't been read yet: new ones first, then recent ones.
function pagesToRead(items, newItems, now, hosts) {
  const today = T.dateKey(now);
  const fresh = new Set(newItems.map((i) => i.id));
  const open = items.filter((i) => !i.hidden && !i.deadline && !i.pageChecked && postedOn(i) && isArticle(i.url, hosts));
  const recent = (i) => T.diffDays(postedOn(i), today) <= BACKFILL_DAYS;
  return [...open.filter((i) => fresh.has(i.id)), ...open.filter((i) => !fresh.has(i.id) && recent(i))];
}

/**
 * Reads up to PAGES_PER_RUN article pages and notes what they say on the items themselves: `deadline`
 * + `deadlineFrom: 'page'` when there is one still ahead, `pageChecked` so it is read only once.
 * Never throws: a page that can't be read is only counted (`pageTries`) and tried again next round.
 * opts: { now, hosts, http, log } → { read, found, gone, failed, left }
 */
async function fillDeadlines(items, newItems, opts) {
  const today = T.dateKey(opts.now);
  const all = pagesToRead(items, newItems, opts.now, opts.hosts || []);
  const queue = all.slice(0, PAGES_PER_RUN);
  const out = { read: 0, found: 0, gone: 0, failed: 0, left: all.length - queue.length };
  let why = '';
  const readNext = async () => {
    for (let item = queue.shift(); item; item = queue.shift()) {
      try {
        const text = articleText(await getText(item.url, { ...opts.http, timeoutMs: TIMEOUT_MS, retries: 1 }));
        if (!text) throw new Error('頁面裡找不到公告內文');
        const deadline = findDeadline(text, postedOn(item), today);
        if (deadline) Object.assign(item, { deadline, deadlineFrom: 'page' });
        item.pageChecked = true;
        out.read += 1;
        if (deadline) out.found += 1;
      } catch (e) {
        // The CMS answers 404 once a notice has expired: no use asking again.
        const gone = !!e && (e.status === 404 || e.status === 410);
        item.pageTries = (item.pageTries || 0) + 1;
        if (gone || item.pageTries >= MAX_TRIES) item.pageChecked = true;
        out[gone ? 'gone' : 'failed'] += 1;
        if (!gone) why = why || errorText(e);
      }
      if (item.pageChecked) delete item.pageTries;
    }
  };
  await Promise.all(Array.from({ length: PARALLEL }, readNext));
  if (all.length) {
    opts.log(`  內文截止日：看了 ${out.read} 則，找到 ${out.found} 則${out.gone ? `，已下架 ${out.gone} 則` : ''}${out.failed ? `，打不開 ${out.failed} 則（${why}）` : ''}${out.left ? `，還有 ${out.left} 則下一輪再看` : ''}`);
  }
  return out;
}

module.exports = { PAGES_PER_RUN, PARALLEL, MAX_TRIES, BACKFILL_DAYS, articleText, postedOn, pagesToRead, fillDeadlines };
