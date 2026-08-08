import { esc } from './layout.js';
import { buildAmazonUrl, config } from '../config.js';

/**
 * The affiliate call-to-action. Every route to Amazon on this site goes
 * through this one component, so the compliance rules live in exactly one
 * place and cannot drift:
 *
 *  1. The disclosure sits ABOVE the button, not after it. The FTC requires
 *     the disclosure to be visible before the reader acts on the link.
 *  2. rel="sponsored nofollow noopener" - "sponsored" is Google's required
 *     attribute for paid/affiliate links. Omitting it risks a manual action.
 *  3. The href is the real, uncloaked Amazon URL. Amazon's Operating
 *     Agreement forbids obscuring the destination, so no /go/ redirects.
 *     Click tracking happens via a beacon in site.js, which does not change
 *     where the link points.
 *  4. NO PRICE. Amazon only permits displaying prices served live through its
 *     own API with a retrieval timestamp; a hardcoded or scraped price is a
 *     material breach of the agreement and a common cause of account closure.
 *     "Check price on Amazon" is the compliant pattern.
 */
export function buyBox(product, { variant = 'full' } = {}) {
  const url = buildAmazonUrl(product);
  const label = `${product.brand} ${product.name}`;

  if (!url) {
    return `
    <div class="buybox buybox-empty">
      <p class="buybox-note">No Amazon link has been set for ${esc(label)} yet.
      Add one in the admin panel to activate the buy button.</p>
    </div>`;
  }

  const button = `
    <a class="btn btn-buy"
       href="${esc(url)}"
       target="_blank"
       rel="sponsored nofollow noopener noreferrer"
       data-affiliate="${esc(product.slug)}">
      Check price on Amazon
      <span class="btn-sub">Opens ${esc(config.amazon.marketplace)} in a new tab</span>
    </a>`;

  if (variant === 'compact') {
    return `<div class="buybox buybox-compact">
      <p class="ad-label"><span class="ad-tag">Ad</span> Affiliate link — we may earn a commission</p>
      ${button}
    </div>`;
  }

  return `
  <aside class="buybox" aria-label="Where to buy ${esc(label)}">
    <p class="ad-label"><span class="ad-tag">Ad</span> Affiliate link</p>
    <h3>Buy ${esc(label)}</h3>
    <p class="buybox-note">
      ${esc(config.amazonDisclosure)} If you buy ${esc(label)} through the button below,
      we earn a small commission from Amazon — <strong>at no extra cost to you</strong>.
      It is what pays for this site. We are not the seller: your order, payment,
      delivery, warranty and returns are all handled by Amazon and the seller listed there.
    </p>
    ${button}
    <p class="buybox-price-note">
      We do not display prices. Amazon's prices change frequently, and the price and
      availability shown on ${esc(config.amazon.marketplace)} at the time of purchase
      is the one that applies.
    </p>
  </aside>`;
}

export function breadcrumbs(trail) {
  const items = trail
    .map((crumb, i) => {
      const isLast = i === trail.length - 1;
      return isLast
        ? `<li aria-current="page">${esc(crumb.label)}</li>`
        : `<li><a href="${esc(crumb.href)}">${esc(crumb.label)}</a></li>`;
    })
    .join('');
  return `<nav class="breadcrumbs" aria-label="Breadcrumb"><ol>${items}</ol></nav>`;
}

export function noteList(notes) {
  const row = (label, values) => `
    <div class="note-row">
      <span class="note-label">${esc(label)}</span>
      <span class="note-values">${(values || []).map((n) => `<span class="chip">${esc(n)}</span>`).join('')}</span>
    </div>`;
  return `
  <div class="notes">
    ${row('Top', notes.top)}
    ${row('Heart', notes.heart)}
    ${row('Base', notes.base)}
  </div>`;
}

export function productCard(product) {
  return `
  <article class="card">
    <a class="card-link" href="/perfume/${esc(product.slug)}">
      <div class="card-head">
        <span class="card-brand">${esc(product.brand)}</span>
        <h3 class="card-name">${esc(product.name)}</h3>
      </div>
      <p class="card-tagline">${esc(product.tagline)}</p>
      <p class="card-family">${esc(product.family)}</p>
      <p class="card-best"><strong>Best for:</strong> ${esc(product.bestFor)}</p>
      <span class="card-cta">Read the full review →</span>
    </a>
  </article>`;
}

export function faqBlock(faq, heading = 'Frequently asked questions') {
  if (!faq || !faq.length) return '';
  const items = faq
    .map(
      (item) => `
    <details class="faq-item">
      <summary>${esc(item.q)}</summary>
      <div class="faq-answer"><p>${esc(item.a)}</p></div>
    </details>`
    )
    .join('');
  return `<section class="faq"><h2>${esc(heading)}</h2>${items}</section>`;
}

/**
 * Shown on every review. Sets honest expectations about what the review is
 * based on, which is both an FTC matter (no fabricated testimonials) and a
 * ranking matter (Google rewards content that is straight about its sourcing).
 */
export function methodologyNote(product) {
  const hasHandsOn = Boolean((product.handsOnReview || '').trim());
  if (hasHandsOn) {
    return `<p class="methodology"><strong>How we reviewed this:</strong>
      Hands-on wear testing by ${esc(config.owner.name)}, alongside analysis of the
      official composition published by the brand.</p>`;
  }
  return `<p class="methodology"><strong>How we reviewed this:</strong>
    This is a composition analysis, not a wear test. It is based on the official note
    pyramid, concentration and specifications published by the brand, plus how those
    materials typically behave. We will add hands-on impressions once we have worn it
    properly — we would rather say so than invent them.</p>`;
}
