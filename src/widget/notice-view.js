'use strict';
// Notices as the widget shows them: hidden ones left out, deadlines picked up. The Actions job
// decides what is hidden and finds the deadlines (src/actions/notice-rules.js).

const T = require('../lib/time');
const F = require('./feeds');

// "【公告】機車駕訓補助宣導(-115/12/31)" → "機車駕訓補助宣導"
function shortTitle(title) {
  const s = String(title || '')
    .replace(/^(?:\s*[【\[［（(][^】\]］）)]{1,8}[】\]］）)])+/, '')
    .replace(/[（(][^（()）]*(?:截止|\d{2,4}\s*[\/.]\s*\d{1,2}|\d{1,2}\s*\/\s*\d{1,2})[^（()）]*[）)]/g, '')
    .replace(/\d{0,4}[\/.]?\d{1,2}\/\d{1,2}\s*截止/g, '')
    .replace(/[!！~～\s]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return s || String(title || '').trim();
}

function recentVisible(feed, now) {
  return F.recentNotices(feed, now).filter((n) => !n.hidden).map((n) => ({ ...n, short: shortTitle(n.title) }));
}

// Visible notices whose deadline is still ahead, soonest first.
function deadlines(feed, today, days = 45) {
  const items = feed && Array.isArray(feed.items) ? feed.items : [];
  return items
    .filter((n) => n && n.title && n.url && !n.hidden && /^\d{4}-\d{2}-\d{2}$/.test(String(n.deadline || '')) && n.deadline >= today && T.diffDays(today, n.deadline) <= days)
    .map((n) => ({ ...n, short: shortTitle(n.title) }))
    .sort((a, b) => a.deadline.localeCompare(b.deadline));
}

module.exports = { shortTitle, recentVisible, deadlines };
