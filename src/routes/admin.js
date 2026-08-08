import express from 'express';
import {
  allProducts, getProduct, updateProduct, createProduct, deleteProduct, slugify,
} from '../store.js';
import { summary } from '../analytics.js';
import { checkPassword, requireAuth, setSessionCookie, clearSessionCookie } from '../auth.js';
import { isAmazonUrl, isAllowedImage } from '../config.js';
import { getSettings, saveSettings } from '../settings.js';
import {
  loginPage, dashboardPage, productsPage, productEditPage, helpPage, codePage,
} from '../views/admin.js';

export const adminRouter = express.Router();
adminRouter.use(express.urlencoded({ extended: false, limit: '512kb' }));

function send(res, html) {
  res.set('Content-Type', 'text/html; charset=utf-8').send(html);
}

/* ------------------------------------------------------------ auth */

// Simple in-memory throttle so the admin password cannot be brute-forced.
const attempts = new Map();
const MAX_ATTEMPTS = 8;
const WINDOW_MS = 15 * 60_000;

function throttled(ip) {
  const record = attempts.get(ip);
  if (!record) return false;
  if (Date.now() - record.first > WINDOW_MS) {
    attempts.delete(ip);
    return false;
  }
  return record.count >= MAX_ATTEMPTS;
}

function recordFailure(ip) {
  const record = attempts.get(ip);
  if (!record || Date.now() - record.first > WINDOW_MS) {
    attempts.set(ip, { first: Date.now(), count: 1 });
  } else {
    record.count++;
  }
}

adminRouter.get('/login', (req, res) => send(res, loginPage()));

adminRouter.post('/login', (req, res) => {
  const ip = req.ip;
  if (throttled(ip)) {
    return send(res, loginPage('Too many attempts. Wait 15 minutes and try again.'));
  }
  if (!checkPassword(req.body.password)) {
    recordFailure(ip);
    return send(res, loginPage('Incorrect password.'));
  }
  attempts.delete(ip);
  setSessionCookie(res);
  res.redirect('/admin');
});

adminRouter.post('/logout', (req, res) => {
  clearSessionCookie(res);
  res.redirect('/admin/login');
});

// Everything below this line requires a valid session.
adminRouter.use(requireAuth);

/* ------------------------------------------------------- dashboard */

adminRouter.get('/', (req, res) => {
  const days = [7, 30, 90].includes(Number(req.query.days)) ? Number(req.query.days) : 30;
  send(res, dashboardPage(summary(days), allProducts(), days));
});

adminRouter.get('/help', (req, res) => send(res, helpPage()));

/* -------------------------------------------------- custom code */

adminRouter.get('/code', (req, res) => {
  send(res, codePage(getSettings(), { flash: req.query.saved ? 'Custom code saved.' : '' }));
});

adminRouter.post('/code', (req, res) => {
  saveSettings({ headerCode: req.body.headerCode, footerCode: req.body.footerCode });
  res.redirect('/admin/code?saved=1');
});

/* -------------------------------------------------------- products */

adminRouter.get('/products', (req, res) => {
  send(res, productsPage(allProducts(), req.query.saved ? 'Changes saved.' : ''));
});

const BLANK_PRODUCT = {
  slug: '', name: '', brand: '', isSarkar: false, published: false, order: 50,
  tagline: '', family: '', size: '100 ml', concentration: '', origin: '',
  longevity: '', season: '', summary: '', bestFor: '', asin: '', amazonUrl: '',
  handsOnReview: '', rating: null,
  price: null, mrp: null, priceUpdatedAt: '', image: '', color: '',
  notes: { top: [], heart: [], base: [] },
  occasions: [], analysis: [], pros: [], cons: [], faq: [],
};

adminRouter.get('/products/new', (req, res) => {
  send(res, productEditPage(BLANK_PRODUCT, { isNew: true }));
});

/* -------- form parsing helpers -------- */

const lines = (text) =>
  String(text || '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

const csv = (text) =>
  String(text || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

/** FAQ format: question line, answer line, blank line between pairs. */
function parseFaq(text) {
  return String(text || '')
    .split(/\r?\n\s*\r?\n/)
    .map((block) => {
      const rows = block.split(/\r?\n/).map((r) => r.trim()).filter(Boolean);
      if (rows.length < 2) return null;
      return { q: rows[0], a: rows.slice(1).join(' ') };
    })
    .filter(Boolean);
}

function parseRating(value) {
  const text = String(value ?? '').trim();
  if (!text) return null;
  const n = Number(text);
  if (!Number.isFinite(n) || n < 1 || n > 5) return null;
  return Math.round(n * 10) / 10;
}

/**
 * Reject anything that would produce a dead or dangerous buy button, so the
 * editor finds out at save time rather than by noticing a missing button later.
 * This site links to Amazon only - that is a deliberate constraint, not an
 * oversight.
 */
function validate(patch) {
  if (patch.amazonUrl && !isAmazonUrl(patch.amazonUrl)) {
    return 'The Amazon URL must be a link to an amazon.* address. This site links to Amazon only, so anything else is rejected.';
  }
  if (patch.asin && !/^[A-Z0-9]{10}$/i.test(patch.asin)) {
    return 'An ASIN is exactly 10 letters and digits — the part of an Amazon URL after /dp/. Check what you pasted.';
  }
  if (!isAllowedImage(patch.image)) {
    return 'The image must be either a path to your own file (starting with /) or an https URL on Amazon’s image CDN (m.media-amazon.com). Images from anywhere else are blocked by the site’s content security policy and would not load anyway.';
  }
  return null;
}

function parseMoney(value) {
  const text = String(value ?? '').replace(/[₹,\s]/g, '').trim();
  if (!text) return null;
  const n = Number(text);
  if (!Number.isFinite(n) || n <= 0) return null;
  return Math.round(n);
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Amazon requires any displayed price to carry the time it was retrieved, so
 * the date is stamped here rather than typed by hand.
 *
 * It re-stamps only when the figure actually changes, or when the editor ticks
 * "re-checked" - so saving an unrelated text edit six weeks later does not
 * silently claim a stale price is fresh.
 */
function priceDate(newPrice, existing, forceRefresh) {
  if (newPrice == null) return '';
  const changed = Number(existing?.price ?? NaN) !== Number(newPrice);
  if (changed || forceRefresh || !existing?.priceUpdatedAt) return today();
  return existing.priceUpdatedAt;
}

function bodyToPatch(body, existing = null) {
  const price = parseMoney(body.price);
  return {
    price,
    mrp: parseMoney(body.mrp),
    priceUpdatedAt: priceDate(price, existing, body.refreshPrice === 'on'),
    image: String(body.image || '').trim(),
    color: String(body.color || '').trim(),
    name: String(body.name || '').trim(),
    brand: String(body.brand || '').trim(),
    tagline: String(body.tagline || '').trim(),
    family: String(body.family || '').trim(),
    size: String(body.size || '').trim(),
    concentration: String(body.concentration || '').trim(),
    origin: String(body.origin || '').trim(),
    longevity: String(body.longevity || '').trim(),
    season: String(body.season || '').trim(),
    summary: String(body.summary || '').trim(),
    bestFor: String(body.bestFor || '').trim(),
    asin: String(body.asin || '').trim(),
    amazonUrl: String(body.amazonUrl || '').trim(),
    handsOnReview: String(body.handsOnReview || '').trim(),
    rating: parseRating(body.rating),
    published: body.published === 'on',
    isSarkar: body.isSarkar === 'on',
    order: Number(body.order) || 50,
    notes: {
      top: csv(body.notesTop),
      heart: csv(body.notesHeart),
      base: csv(body.notesBase),
    },
    occasions: csv(body.occasions),
    analysis: lines(body.analysis),
    pros: lines(body.pros),
    cons: lines(body.cons),
    faq: parseFaq(body.faq),
  };
}

adminRouter.post('/products/new', (req, res) => {
  const patch = bodyToPatch(req.body);
  const slug = slugify(req.body.slug || `${patch.brand} ${patch.name}`);

  const error = !slug || !patch.name ? 'A name and a URL slug are both required.' : validate(patch);
  if (error) {
    return send(res, productEditPage({ ...BLANK_PRODUCT, ...patch, slug }, { isNew: true, error }));
  }

  try {
    createProduct({ ...BLANK_PRODUCT, ...patch, slug });
  } catch (err) {
    return send(
      res,
      productEditPage({ ...BLANK_PRODUCT, ...patch, slug }, { isNew: true, error: err.message })
    );
  }
  res.redirect(`/admin/products/${slug}?saved=1`);
});

adminRouter.get('/products/:slug', (req, res, next) => {
  const product = getProduct(req.params.slug);
  if (!product) return next();
  send(res, productEditPage(product, { flash: req.query.saved ? 'Changes saved.' : '' }));
});

adminRouter.post('/products/:slug', (req, res, next) => {
  const product = getProduct(req.params.slug);
  if (!product) return next();

  const patch = bodyToPatch(req.body, product);
  const error = validate(patch);
  if (error) {
    // Re-render with what was submitted so nothing typed is lost.
    return send(res, productEditPage({ ...product, ...patch }, { error }));
  }

  updateProduct(req.params.slug, patch);
  res.redirect(`/admin/products/${req.params.slug}?saved=1`);
});

adminRouter.post('/products/:slug/delete', (req, res) => {
  deleteProduct(req.params.slug);
  res.redirect('/admin/products?saved=1');
});
