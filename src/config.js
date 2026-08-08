// Central site configuration. Values here are safe to commit.
// Secrets (admin password, session secret) come from .env only.

import 'node:process';

const env = process.env;

export const config = {
  siteName: 'Sarkar Perfume Review',
  domain: 'sarkarperfume.com',
  siteUrl: (env.SITE_URL || 'https://sarkarperfume.com').replace(/\/$/, ''),
  port: Number(env.PORT) || 3000,

  // The person behind the site. Shown on About / author bylines / JSON-LD.
  // Google's E-E-A-T signals reward a named, real reviewer.
  owner: {
    name: 'Abhijit Sarkar',
    role: 'Independent fragrance reviewer',
    email: 'hello@sarkarperfume.com',
  },

  // Amazon Associates
  amazon: {
    tag: env.AMAZON_ASSOCIATE_TAG || '',
    marketplace: env.AMAZON_MARKETPLACE || 'amazon.in',
  },

  // The exact disclosure Amazon requires under the Associates Program
  // Operating Agreement. Do not reword this string.
  amazonDisclosure: 'As an Amazon Associate I earn from qualifying purchases.',

  // Independence notice. This site reviews a brand it does not own.
  independenceNotice:
    'sarkarperfume.com is an independent, fan-run review site. It is not affiliated with, ' +
    'authorised by, endorsed by or sponsored by Sarkar, IPLIX Media, Bhuvan Bam, Amazon, ' +
    'or any perfume brand featured here. All purchases happen on Amazon, not on this site.',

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
 * Compliance notes baked in here:
 *  - We link straight to a product detail page. Amazon forbids linking to
 *    search-results pages or bouncing through an intermediate site.
 *  - We never cloak the destination. The href the user sees is the real
 *    Amazon URL, so hovering a Buy button shows amazon.in.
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
    return null; // No link set yet - the UI renders a disabled state.
  }

  let url;
  try {
    url = new URL(base);
  } catch {
    return null;
  }

  // Only ever emit links to a real Amazon host.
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
