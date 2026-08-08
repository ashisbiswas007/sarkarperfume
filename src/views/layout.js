import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { config, gaEnabled } from '../config.js';
import { brands } from '../store.js';
import { getSettings } from '../settings.js';

const PUBLIC_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'public');

/**
 * Append a content version to static asset URLs, taken from the file's mtime.
 *
 * This is what lets us serve CSS and JS with a long cache lifetime in
 * production while still having an edit appear immediately - the URL changes,
 * so the browser cannot serve a stale copy.
 */
export function asset(urlPath) {
  try {
    const stat = fs.statSync(path.join(PUBLIC_DIR, urlPath));
    return `${urlPath}?v=${Math.floor(stat.mtimeMs).toString(36)}`;
  } catch {
    return urlPath;
  }
}

export function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Serialise JSON-LD safely - `</script>` inside a string would break out. */
export function jsonLd(data) {
  const json = JSON.stringify(data).replace(/</g, '\\u003c');
  return `<script type="application/ld+json">${json}</script>`;
}

/**
 * Navigation. The first two brands by sort order get their own top-level
 * entry, so featuring a brand is a matter of setting low `order` values on its
 * products rather than editing this file.
 */
function navItems() {
  const featured = brands()
    .slice(0, 2)
    .map((brand) => ({
      href: brand.slug === 'sarkar' ? '/sarkar' : `/brand/${brand.slug}`,
      label: brand.name,
    }));

  return [
    { href: '/', label: 'Shop' },
    ...featured,
    { href: '/fragrances', label: 'All Fragrances' },
    { href: '/guide', label: 'Guide' },
  ];
}

function header(current) {
  const links = navItems()
    .map(
      (item) =>
        `<a href="${item.href}"${item.href === current ? ' aria-current="page"' : ''}>${esc(item.label)}</a>`
    )
    .join('');

  return `
  <header class="site-header">
    <div class="wrap header-inner">
      <a class="brand" href="/">
        <span class="brand-mark">S</span>
        <span class="brand-text">
          <span class="brand-name">Sarkar Perfumes</span>
          <span class="brand-sub">${esc(config.tagline)}</span>
        </span>
      </a>
      <button class="nav-toggle" aria-label="Menu" aria-expanded="false">☰</button>
      <nav class="site-nav">${links}</nav>
    </div>
  </header>`;
}

/**
 * Compact footer. The Amazon disclosure is required verbatim and the price
 * disclaimer is required wherever prices appear, but both are kept to a few
 * lines here rather than filling the page - the per-button labels are what
 * carry the FTC "clear and conspicuous" requirement, because they sit right
 * next to the link a visitor is about to click.
 */
function footer() {
  const year = new Date().getFullYear();
  return `
  <footer class="site-footer">
    <div class="wrap">
      <div class="footer-grid">
        <div class="footer-brand">
          <span class="brand-mark">S</span>
          <div>
            <strong>Sarkar Perfumes</strong>
            <p>Premium fragrances, hand-picked by ${esc(config.owner.name)}.
            Every product ships from Amazon.</p>
          </div>
        </div>
        <div>
          <h3>Shop by brand</h3>
          <ul class="plain">
            ${brands()
              .map(
                (b) =>
                  `<li><a href="${b.slug === 'sarkar' ? '/sarkar' : `/brand/${b.slug}`}">${esc(b.name)} perfumes</a></li>`
              )
              .join('')}
          </ul>
        </div>
        <div>
          <h3>Browse</h3>
          <ul class="plain">
            <li><a href="/fragrances">All fragrances</a></li>
            <li><a href="/compare">Compare Sarkar</a></li>
            <li><a href="/guide">Buying guide</a></li>
          </ul>
        </div>
        <div class="footer-info">
          <h3>Info</h3>
          <ul class="plain">
            <li><a href="/about">About</a></li>
            <li><a href="/affiliate-disclosure">Affiliate disclosure</a></li>
            <li><a href="/privacy">Privacy</a></li>
            <li><a href="/terms">Terms</a></li>
            <li><a href="/disclaimer">Disclaimer</a></li>
          </ul>
        </div>
      </div>

      <div class="legal-strip">
        <p><strong>We are a reviewer and affiliate, not a brand or a shop.</strong>
        Sarkar Perfumes is an independent website run by ${esc(config.owner.name)}, reviewing new
        and trending fragrances and linking to where they are sold. The site is named after him —
        Sarkar is his family name. We do not manufacture, own, stock or sell any product listed
        here, and we take no payments; every purchase is completed on Amazon.</p>

        <p><strong>Not affiliated with any brand we cover.</strong>
        Where a brand or product name resembles this site's name, that resemblance is a
        coincidence of surname and nothing more. We are not the official website, store or
        authorised retailer of Sarkar (the fragrance brand founded by Bhuvan Bam and partners),
        Armaf, Dior, Chanel, Versace, Paco Rabanne, Jean Paul Gaultier, Davidoff, Bvlgari, or any
        other brand featured here, and we are not endorsed by or connected to any of them. All
        brand names, product names and trademarks are the property of their respective owners and
        are used only to identify the products we review.
        <a href="/disclaimer">Full disclaimer</a></p>

        <p><strong>${esc(config.amazonDisclosure)}</strong>
        This site participates in the Amazon Associates Program and earns advertising fees from
        qualifying purchases, at no extra cost to you.
        ${esc(config.priceDisclaimer)}</p>
      </div>

      <p class="copyright">© ${year} ${esc(config.domain)}</p>
    </div>
  </footer>`;
}

export function layout({
  title, description, canonical, body, schemas = [], ogType = 'website', image = null,
}) {
  const url = config.siteUrl + canonical;

  // Custom code from /admin/code. Injected raw and deliberately unescaped -
  // it is markup by definition. Only reachable by an authenticated admin, and
  // only rendered on public pages, never inside the admin panel itself.
  const settings = getSettings();

  // A product's own photograph makes a far better social card than the generic
  // site image, and gives the page a real image for Google Images to index.
  const ogImage = image
    ? image.startsWith('http') ? image : config.siteUrl + image
    : `${config.siteUrl}/img/og-sarkar-perfume.svg`;

  return `<!DOCTYPE html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(url)}">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
<meta name="author" content="${esc(config.owner.name)}">
<meta name="theme-color" content="#0d0b0f">

<meta property="og:site_name" content="${esc(config.siteName)}">
<meta property="og:type" content="${esc(ogType)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${esc(ogImage)}">
<meta property="og:locale" content="en_IN">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${esc(ogImage)}">

<link rel="icon" href="/img/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${asset('/css/site.css')}">
${config.verification.google ? `<meta name="google-site-verification" content="${esc(config.verification.google)}">` : ''}
${config.verification.bing ? `<meta name="msvalidate.01" content="${esc(config.verification.bing)}">` : ''}
${schemas.map(jsonLd).join('\n')}
${settings.headerCode}
</head>
<body>
${header(canonical)}
<main id="main">${body}</main>
${footer()}
<script src="${asset('/js/site.js')}" defer></script>
${
  gaEnabled
    ? `<script id="ga-loader" src="${asset('/js/consent.js')}"
    data-ga="${esc(config.ga.measurementId)}" defer></script>`
    : ''
}
${settings.footerCode}
</body>
</html>`;
}
