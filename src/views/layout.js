import { config } from '../config.js';

/** Escape untrusted text for HTML interpolation. */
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

const NAV = [
  { href: '/', label: 'Home' },
  { href: '/sarkar-perfumes', label: 'All Sarkar Perfumes' },
  { href: '/compare', label: 'Compare' },
  { href: '/buying-guide', label: 'Buying Guide' },
  { href: '/about', label: 'About' },
];

/**
 * The Amazon Associates disclosure.
 *
 * The FTC requires this to be "clear and conspicuous" and placed where a
 * reader will see it BEFORE they click an affiliate link - not buried in a
 * footer. So it renders sitewide at the top of every page, and again
 * immediately above every Buy button.
 */
function disclosureBar() {
  return `
  <div class="disclosure-bar" role="note">
    <div class="wrap">
      <strong>Affiliate disclosure:</strong> ${esc(config.amazonDisclosure)}
      We earn a commission on qualifying purchases made through links on this page,
      at no extra cost to you.
      <a href="/affiliate-disclosure">Full disclosure</a>
    </div>
  </div>`;
}

function header(current) {
  const links = NAV.map(
    (item) =>
      `<a href="${item.href}"${item.href === current ? ' aria-current="page"' : ''}>${esc(item.label)}</a>`
  ).join('');

  return `
  <header class="site-header">
    <div class="wrap header-inner">
      <a class="brand" href="/">
        <span class="brand-mark">SP</span>
        <span class="brand-text">
          <span class="brand-name">Sarkar Perfume Review</span>
          <span class="brand-sub">Independent · Fan-run · Not the official store</span>
        </span>
      </a>
      <button class="nav-toggle" aria-label="Menu" aria-expanded="false">☰</button>
      <nav class="site-nav">${links}</nav>
    </div>
  </header>`;
}

function footer() {
  const year = new Date().getFullYear();
  return `
  <footer class="site-footer">
    <div class="wrap">
      <div class="footer-grid">
        <div>
          <h3>${esc(config.siteName)}</h3>
          <p class="muted">
            An independent review site covering Sarkar — the fragrance brand founded by
            Bhuvan Bam, Neel Gogia, Rohit Raj and Jag Chima — and other perfumes worth
            knowing about in the same price bracket.
          </p>
          <p class="muted">Written by ${esc(config.owner.name)}, ${esc(config.owner.role)}.</p>
        </div>
        <div>
          <h3>Reviews</h3>
          <ul class="plain">
            <li><a href="/perfume/sarkar-orion">Sarkar Orion review</a></li>
            <li><a href="/perfume/sarkar-noble">Sarkar Noble review</a></li>
            <li><a href="/perfume/sarkar-throne">Sarkar Throne review</a></li>
            <li><a href="/perfume/sarkar-regal">Sarkar Regal review</a></li>
            <li><a href="/compare">Compare all four</a></li>
          </ul>
        </div>
        <div>
          <h3>Legal</h3>
          <ul class="plain">
            <li><a href="/affiliate-disclosure">Affiliate disclosure</a></li>
            <li><a href="/disclaimer">Disclaimer &amp; trademarks</a></li>
            <li><a href="/privacy">Privacy policy</a></li>
            <li><a href="/terms">Terms of use</a></li>
            <li><a href="/about">About &amp; contact</a></li>
          </ul>
        </div>
      </div>

      <div class="legal-block">
        <p><strong>Affiliate disclosure.</strong> ${esc(config.amazonDisclosure)}
        This site participates in the Amazon Associates Program, an affiliate advertising
        programme designed to provide a means for sites to earn advertising fees by
        advertising and linking to Amazon. Commissions cost you nothing extra.</p>

        <p><strong>Not the official store.</strong> ${esc(config.independenceNotice)}</p>

        <p><strong>Prices.</strong> We deliberately do not publish prices. Amazon pricing
        changes constantly, and the price and availability shown on Amazon at the time of
        your purchase is the one that applies.</p>

        <p><strong>Trademarks.</strong> Sarkar and all product names, brand names and
        trademarks referenced on this site are the property of their respective owners.
        They are used here purely to identify and editorially review the products
        concerned. No affiliation or endorsement is claimed or implied.</p>
      </div>

      <p class="copyright">© ${year} ${esc(config.domain)} · Built and written by ${esc(config.owner.name)}</p>
    </div>
  </footer>`;
}

/**
 * @param {object} opts
 * @param {string} opts.title      <title> - keep under ~60 chars
 * @param {string} opts.description meta description - keep under ~155 chars
 * @param {string} opts.canonical  path, e.g. "/perfume/sarkar-orion"
 * @param {string} opts.body       page HTML
 * @param {object[]} [opts.schemas] JSON-LD objects
 * @param {string} [opts.ogType]
 */
export function layout({ title, description, canonical, body, schemas = [], ogType = 'website' }) {
  const url = config.siteUrl + canonical;
  const ogImage = `${config.siteUrl}/img/og-sarkar-perfume.svg`;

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
<link rel="stylesheet" href="/css/site.css">
${schemas.map(jsonLd).join('\n')}
</head>
<body>
${disclosureBar()}
${header(canonical)}
<main id="main">${body}</main>
${footer()}
<script src="/js/site.js" defer></script>
</body>
</html>`;
}
