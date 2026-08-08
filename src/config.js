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
};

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
