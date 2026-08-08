import express from 'express';
import { sarkarProducts, otherProducts, getProduct, publishedProducts } from '../store.js';
import { track } from '../analytics.js';
import { config } from '../config.js';
import {
  homePage, productPage, collectionPage, comparePage, buyingGuidePage, notFoundPage,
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
  send(res, homePage(sarkarProducts(), otherProducts()));
});

publicRouter.get('/sarkar-perfumes', (req, res) => {
  track(req, { type: 'pageview', path: '/sarkar-perfumes' });
  send(res, collectionPage(sarkarProducts(), otherProducts()));
});

publicRouter.get('/compare', (req, res) => {
  track(req, { type: 'pageview', path: '/compare' });
  send(res, comparePage(sarkarProducts()));
});

publicRouter.get('/buying-guide', (req, res) => {
  track(req, { type: 'pageview', path: '/buying-guide' });
  send(res, buyingGuidePage(sarkarProducts()));
});

publicRouter.get('/perfume/:slug', (req, res, next) => {
  const product = getProduct(req.params.slug);
  if (!product || !product.published) return next();

  track(req, { type: 'pageview', path: `/perfume/${product.slug}`, slug: product.slug });

  const siblings = product.isSarkar ? sarkarProducts() : publishedProducts();
  send(res, productPage(product, siblings));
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
 * The buy button links straight to Amazon - this endpoint only records that a
 * click happened. It never redirects, so the destination is never cloaked,
 * which keeps us on the right side of the Operating Agreement's rule against
 * obscuring where a link goes.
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
    ['/sarkar-perfumes', '0.9', 'weekly'],
    ['/compare', '0.9', 'weekly'],
    ['/buying-guide', '0.7', 'monthly'],
    ['/about', '0.4', 'yearly'],
    ['/affiliate-disclosure', '0.3', 'yearly'],
    ['/disclaimer', '0.3', 'yearly'],
    ['/privacy', '0.3', 'yearly'],
    ['/terms', '0.3', 'yearly'],
  ];

  const productPages = publishedProducts().map((p) => [`/perfume/${p.slug}`, '0.9', 'weekly']);

  const urls = [...staticPages, ...productPages]
    .map(
      ([path, priority, freq]) => `  <url>
    <loc>${config.siteUrl}${path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${freq}</changefreq>
    <priority>${priority}</priority>
  </url>`
    )
    .join('\n');

  res
    .set('Content-Type', 'application/xml; charset=utf-8')
    .send(`<?xml version="1.0" encoding="UTF-8"?>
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
