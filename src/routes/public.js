import express from 'express';
import {
  sarkarProducts, otherProducts, getProduct, publishedProducts,
  brands, getBrand, productsByBrand,
} from '../store.js';
import { track } from '../analytics.js';
import { config } from '../config.js';
import {
  homePage, productPage, sarkarPage, fragrancesPage, brandPage,
  comparePage, guidePage, notFoundPage,
} from '../views/pages.js';
import {
  affiliateDisclosurePage, disclaimerPage, privacyPage, termsPage, aboutPage,
} from '../views/legal.js';

export const publicRouter = express.Router();

function send(res, html) {
  res.set('Content-Type', 'text/html; charset=utf-8').send(html);
}

publicRouter.get('/', (req, res) => {
  track(req, { type: 'pageview', path: '/' });
  send(res, homePage(sarkarProducts(), otherProducts(), brands()));
});

publicRouter.get('/sarkar', (req, res) => {
  track(req, { type: 'pageview', path: '/sarkar' });
  send(res, sarkarPage(sarkarProducts()));
});

publicRouter.get('/fragrances', (req, res) => {
  track(req, { type: 'pageview', path: '/fragrances' });
  send(res, fragrancesPage(publishedProducts(), brands()));
});

/**
 * Brand collection pages, generated from the catalogue - adding a product for
 * a new brand creates its page, its nav entry and its sitemap row with no
 * code change. These are what rank for "<brand> perfume" searches.
 */
publicRouter.get('/brand/:slug', (req, res, next) => {
  // Sarkar has its own richer page; keep one canonical URL for it.
  if (req.params.slug === 'sarkar') return res.redirect(301, '/sarkar');

  const brand = getBrand(req.params.slug);
  if (!brand) return next();

  track(req, { type: 'pageview', path: `/brand/${brand.slug}` });
  send(res, brandPage(brand, productsByBrand(brand.slug), brands()));
});

publicRouter.get('/compare', (req, res) => {
  track(req, { type: 'pageview', path: '/compare' });
  send(res, comparePage(sarkarProducts()));
});

publicRouter.get('/guide', (req, res) => {
  track(req, { type: 'pageview', path: '/guide' });
  send(res, guidePage(sarkarProducts()));
});

// Earlier URLs from the first build. Kept so any link already shared still works.
const REDIRECTS = {
  '/sarkar-perfumes': '/sarkar',
  '/buying-guide': '/guide',
};
for (const [from, to] of Object.entries(REDIRECTS)) {
  publicRouter.get(from, (req, res) => res.redirect(301, to));
}

publicRouter.get('/perfume/:slug', (req, res, next) => {
  const product = getProduct(req.params.slug);
  if (!product || !product.published) return next();

  track(req, { type: 'pageview', path: `/perfume/${product.slug}`, slug: product.slug });

  // Suggest siblings from the same group, falling back to the wider catalogue.
  const pool = product.isSarkar ? sarkarProducts() : otherProducts();
  const related = pool.filter((p) => p.slug !== product.slug);
  const filled = related.length >= 4
    ? related
    : [...related, ...publishedProducts().filter(
        (p) => p.slug !== product.slug && !related.some((r) => r.slug === p.slug)
      )];

  send(res, productPage(product, filled));
});

const LEGAL = {
  '/affiliate-disclosure': affiliateDisclosurePage,
  '/disclaimer': disclaimerPage,
  '/privacy': privacyPage,
  '/terms': termsPage,
  '/about': aboutPage,
};

for (const [path, render] of Object.entries(LEGAL)) {
  publicRouter.get(path, (req, res) => {
    track(req, { type: 'pageview', path });
    send(res, render());
  });
}

/**
 * Affiliate click beacon.
 *
 * Buy buttons link straight to Amazon - this only records that a click
 * happened. It never redirects, so the destination is never cloaked, which
 * keeps us on the right side of the rule against obscuring where a link goes.
 */
publicRouter.post('/api/click', express.json({ limit: '1kb' }), (req, res) => {
  const slug = String(req.body?.slug || '').slice(0, 80);
  const product = getProduct(slug);
  if (product) {
    track(req, { type: 'affiliate_click', path: `/perfume/${product.slug}`, slug: product.slug });
  }
  res.status(204).end();
});

/* ------------------------------------------------------------- sitemap */

publicRouter.get('/sitemap.xml', (req, res) => {
  const today = new Date().toISOString().slice(0, 10);

  const staticPages = [
    ['/', '1.0', 'daily'],
    ['/sarkar', '0.9', 'weekly'],
    ['/fragrances', '0.9', 'weekly'],
    ['/compare', '0.8', 'weekly'],
    ['/guide', '0.7', 'monthly'],
    ['/about', '0.4', 'yearly'],
    ['/affiliate-disclosure', '0.3', 'yearly'],
    ['/disclaimer', '0.3', 'yearly'],
    ['/privacy', '0.3', 'yearly'],
    ['/terms', '0.3', 'yearly'],
  ];

  const brandPages = brands()
    .filter((b) => b.slug !== 'sarkar') // /sarkar is already listed above
    .map((b) => [`/brand/${b.slug}`, '0.8', 'weekly']);

  const productPages = publishedProducts().map((p) => [`/perfume/${p.slug}`, '0.9', 'weekly']);

  const urls = [...staticPages, ...brandPages, ...productPages]
    .map(
      ([path, priority, freq]) => `  <url>
    <loc>${config.siteUrl}${path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${freq}</changefreq>
    <priority>${priority}</priority>
  </url>`
    )
    .join('\n');

  res.set('Content-Type', 'application/xml; charset=utf-8').send(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`);
});

publicRouter.get('/robots.txt', (req, res) => {
  res.type('text/plain').send(`User-agent: *
Allow: /
Disallow: /admin
Disallow: /api/

Sitemap: ${config.siteUrl}/sitemap.xml
`);
});

export function notFoundHandler(req, res) {
  res.status(404).set('Content-Type', 'text/html; charset=utf-8').send(notFoundPage());
}
