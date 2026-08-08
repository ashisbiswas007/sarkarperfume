// Central site configuration. Values here are safe to commit.
// Secrets (admin password, session secret) come from .env only.

import 'node:process';

const env = process.env;

export const config = {
  siteName: 'Sarkar Perfumes',
  tagline: 'Premium fragrances, hand-picked',
  domain: 'sarkarperfume.com',
  siteUrl: (env.SITE_URL || 'https://sarkarperfume.com').replace(/\/$/, ''),
  port: Number(env.PORT) || 3000,

  owner: {
    name: 'Abhijit Sarkar',
    role: 'Founder',
    email: 'hello@sarkarperfume.com',
  },

  amazon: {
    tag: env.AMAZON_ASSOCIATE_TAG || '',
    marketplace: env.AMAZON_MARKETPLACE || 'amazon.in',
    currency: '₹',
  },

  // Required verbatim by the Associates Program Operating Agreement.
  amazonDisclosure: 'As an Amazon Associate I earn from qualifying purchases.',

  // Short form for use next to buy buttons, where space is tight.
  shortDisclosure: 'Affiliate link · we may earn a commission',

  // Required whenever a price is displayed. Amazon's own wording.
  priceDisclaimer:
    'Product prices and availability are accurate as of the date/time indicated and are ' +
    'subject to change. Any price and availability information displayed on Amazon at the ' +
    'time of purchase will apply.',

  // Kept short and factual. We are a storefront that links to Amazon, and we
  // do not own the brands we list.
  independenceNotice:
    'Sarkar Perfumes is an independent retailer-affiliate site run by Abhijit Sarkar. ' +
    'All brand names and trademarks belong to their respective owners and are used for ' +
    'product identification only. Purchases are completed on Amazon.',

  admin: {
    password: env.ADMIN_PASSWORD || 'change-me-now',
    sessionSecret: env.SESSION_SECRET || 'dev-only-insecure-secret',
    cookieName: 'sp_admin',
    sessionHours: 12,
  },

  // Search engine ownership verification. Paste just the content value from
  // Google Search Console's "HTML tag" method, not the whole tag.
  // (The "HTML file" method also works: drop the file into public/.)
  verification: {
    google: env.GOOGLE_SITE_VERIFICATION || '',
    bing: env.BING_SITE_VERIFICATION || '',
  },

  // Google Analytics 4. Leave empty and the site stays completely cookieless
  // with no third-party requests - which is the default, and why there is no
  // consent banner unless you switch this on.
  //
  // Setting it changes three things automatically: the CSP opens up for
  // Google's domains, a consent banner appears, and the privacy policy
  // switches to the wording that describes Google Analytics. GA only loads
  // after a visitor accepts.
  ga: {
    measurementId: (env.GA_MEASUREMENT_ID || '').trim(),
  },
};

export const gaEnabled = Boolean(config.ga.measurementId);

/**
 * Build the outbound Amazon URL for a product.
 *
 *  - Links straight to a product detail page. Amazon forbids linking to search
 *    results or bouncing through an intermediate site.
 *  - The destination is never cloaked: the href a visitor sees is the real
 *    Amazon URL.
 *  - The associate tag is appended server-side so it can never be forgotten.
 */
export function buildAmazonUrl(product) {
  const explicit = (product.amazonUrl || '').trim();
  const asin = (product.asin || '').trim();

  let base;
  if (explicit) {
    base = explicit;
  } else if (asin) {
    base = `https://www.${config.amazon.marketplace}/dp/${asin}`;
  } else {
    return null;
  }

  let url;
  try {
    url = new URL(base);
  } catch {
    return null;
  }

  if (!/(^|\.)amazon\.[a-z.]+$/i.test(url.hostname)) return null;

  if (config.amazon.tag) url.searchParams.set('tag', config.amazon.tag);
  return url.toString();
}

export function hasLiveLink(product) {
  return buildAmazonUrl(product) !== null;
}

/**
 * Product image sources we will render.
 *
 * Amazon's Operating Agreement treats product images as Program Content: they
 * must be served by Amazon, and the licensed way to obtain the URLs is the
 * Product Advertising API. Scraping them off a product page is not permitted,
 * so there is no scraper here - the admin pastes a URL and we validate the host.
 *
 * (Amazon's old SiteStripe image endpoint, ws-*.amazon-adsystem.com, has been
 * retired and no longer resolves, which is why images cannot be derived from an
 * ASIN alone.)
 */
const AMAZON_IMAGE_HOSTS = /^(m\.media-amazon\.com|images-[a-z]+\.ssl-images-amazon\.com|images-[a-z]+\.amazon\.com)$/i;

export function isAllowedImage(value) {
  const text = String(value || '').trim();
  if (!text) return true; // empty is fine - we fall back to generated artwork
  if (text.startsWith('/')) return true; // your own file under public/
  try {
    const url = new URL(text);
    return url.protocol === 'https:' && AMAZON_IMAGE_HOSTS.test(url.hostname);
  } catch {
    return false;
  }
}

/** True only for an http(s) URL on a real Amazon host. Used to reject bad admin input. */
export function isAmazonUrl(value) {
  try {
    const url = new URL(value);
    return /^https?:$/.test(url.protocol) && /(^|\.)amazon\.[a-z.]+$/i.test(url.hostname);
  } catch {
    return false;
  }
}

export function formatPrice(value) {
  if (value == null || value === '') return null;
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return null;
  return config.amazon.currency + n.toLocaleString('en-IN');
}

/**
 * Amazon permits displaying a price only alongside the time it was retrieved.
 * This renders that timestamp; if a product has a price but no recorded date,
 * we return null and the caller hides the price rather than showing a bare
 * number.
 */
export function priceAsOf(product) {
  if (!product.priceUpdatedAt) return null;
  const date = new Date(product.priceUpdatedAt);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

/** A price is only shown when both the figure and its retrieval date exist. */
export function displayPrice(product) {
  const price = formatPrice(product.price);
  const asOf = priceAsOf(product);
  if (!price || !asOf) return null;
  return { price, asOf, mrp: formatPrice(product.mrp) };
}
