// Built-in, privacy-friendly analytics.
//
// Design choices, deliberately:
//  - No cookies, no localStorage, no third-party scripts. That means no cookie
//    consent banner is required and nothing leaks to Google or Meta.
//  - Raw IP addresses are never stored. A visitor is identified by a salted
//    SHA-256 hash that includes the current date, so the identifier rotates
//    every 24h and cannot be used to track someone over time.
//  - Events append to data/events.ndjson (one JSON object per line), which is
//    gitignored and easy to back up or delete.

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { DATA_DIR } from './store.js';
import { config } from './config.js';

const EVENTS_FILE = path.join(DATA_DIR, 'events.ndjson');
const MAX_IN_MEMORY = 200_000;

let events = [];
let stream = null;

export function initAnalytics() {
  if (fs.existsSync(EVENTS_FILE)) {
    const lines = fs.readFileSync(EVENTS_FILE, 'utf8').split('\n');
    for (const line of lines) {
      if (!line.trim()) continue;
      try {
        events.push(JSON.parse(line));
      } catch {
        // Skip a torn final line rather than refusing to boot.
      }
    }
    if (events.length > MAX_IN_MEMORY) events = events.slice(-MAX_IN_MEMORY);
  }
  stream = fs.createWriteStream(EVENTS_FILE, { flags: 'a' });
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

/** Rotating, non-reversible visitor id. Never stores the IP itself. */
function visitorHash(ip, userAgent) {
  return crypto
    .createHash('sha256')
    .update(`${config.admin.sessionSecret}|${today()}|${ip}|${userAgent}`)
    .digest('hex')
    .slice(0, 16);
}

/** Reduce a referrer URL to a bare hostname, or "direct". */
function referrerHost(referrer) {
  if (!referrer) return 'direct';
  try {
    const host = new URL(referrer).hostname.replace(/^www\./, '');
    if (host === config.domain || host === 'localhost') return 'internal';
    return host;
  } catch {
    return 'direct';
  }
}

function deviceType(userAgent = '') {
  return /Mobi|Android|iPhone|iPad/i.test(userAgent) ? 'mobile' : 'desktop';
}

export function track(req, { type, path: pagePath, slug = null }) {
  if (!stream) return;

  const ua = req.get('user-agent') || '';

  // Cheap bot filter. Crawlers are useful for SEO but they are not readers,
  // and counting them makes the click-through numbers meaningless.
  if (/bot|crawl|spider|slurp|bingpreview|headless|lighthouse|curl|wget/i.test(ua)) return;

  const ip = req.headers['x-forwarded-for']?.split(',')[0].trim() || req.ip || '';

  const event = {
    t: Date.now(),
    d: today(),
    type,
    path: pagePath,
    slug,
    ref: referrerHost(req.get('referer')),
    dev: deviceType(ua),
    v: visitorHash(ip, ua),
  };

  events.push(event);
  if (events.length > MAX_IN_MEMORY) events.shift();
  stream.write(JSON.stringify(event) + '\n');
}

function lastNDays(n) {
  const days = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date();
    d.setUTCDate(d.getUTCDate() - i);
    days.push(d.toISOString().slice(0, 10));
  }
  return days;
}

function countBy(list, keyFn) {
  const map = new Map();
  for (const item of list) {
    const key = keyFn(item);
    map.set(key, (map.get(key) || 0) + 1);
  }
  return [...map.entries()].sort((a, b) => b[1] - a[1]);
}

/**
 * Everything the admin dashboard needs, in one pass.
 * @param {number} days window size
 */
export function summary(days = 30) {
  const window = lastNDays(days);
  const from = new Date(`${window[0]}T00:00:00Z`).getTime();
  const recent = events.filter((e) => e.t >= from);

  const views = recent.filter((e) => e.type === 'pageview');
  const clicks = recent.filter((e) => e.type === 'affiliate_click');

  const byDay = new Map(window.map((d) => [d, { day: d, views: 0, clicks: 0 }]));
  for (const e of recent) {
    const row = byDay.get(e.d);
    if (!row) continue;
    if (e.type === 'pageview') row.views++;
    else if (e.type === 'affiliate_click') row.clicks++;
  }

  // Per-product performance. This is the number that actually matters:
  // which review page sends the most people to Amazon.
  const productStats = new Map();
  for (const e of recent) {
    if (!e.slug) continue;
    if (!productStats.has(e.slug)) productStats.set(e.slug, { slug: e.slug, views: 0, clicks: 0 });
    const row = productStats.get(e.slug);
    if (e.type === 'pageview') row.views++;
    else if (e.type === 'affiliate_click') row.clicks++;
  }
  const products = [...productStats.values()]
    .map((r) => ({ ...r, ctr: r.views ? (r.clicks / r.views) * 100 : 0 }))
    .sort((a, b) => b.clicks - a.clicks || b.views - a.views);

  return {
    days,
    totals: {
      views: views.length,
      clicks: clicks.length,
      visitors: new Set(views.map((e) => e.v)).size,
      ctr: views.length ? (clicks.length / views.length) * 100 : 0,
    },
    today: {
      views: views.filter((e) => e.d === today()).length,
      clicks: clicks.filter((e) => e.d === today()).length,
    },
    series: [...byDay.values()],
    products,
    referrers: countBy(views, (e) => e.ref).slice(0, 12),
    pages: countBy(views, (e) => e.path).slice(0, 12),
    devices: countBy(views, (e) => e.dev),
    allTimeEvents: events.length,
  };
}

export function resetAnalytics() {
  events = [];
  if (stream) stream.end();
  fs.writeFileSync(EVENTS_FILE, '');
  stream = fs.createWriteStream(EVENTS_FILE, { flags: 'a' });
}
