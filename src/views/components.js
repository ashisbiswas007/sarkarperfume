import { esc } from './layout.js';
import { bottleArt, amazonMark } from './bottle.js';
import { buildAmazonUrl, config, displayPrice } from '../config.js';

/**
 * Price block.
 *
 * Only renders when the product has BOTH a figure and the date it was
 * checked. Amazon permits displaying a price only alongside the time it was
 * retrieved, so a price with no date is treated as no price at all and the
 * caller falls back to "Check price on Amazon".
 */
export function priceBlock(product, { compact = false } = {}) {
  const shown = displayPrice(product);

  if (!shown) {
    return `<p class="price price-unknown">Check price on Amazon</p>`;
  }

  const off =
    product.mrp && Number(product.mrp) > Number(product.price)
      ? Math.round((1 - Number(product.price) / Number(product.mrp)) * 100)
      : null;

  return `
  <div class="price">
    <span class="price-now">${esc(shown.price)}</span>
    ${shown.mrp && off ? `<span class="price-mrp">${esc(shown.mrp)}</span><span class="price-off">${off}% off</span>` : ''}
    ${compact ? '' : `<span class="price-asof">as of ${esc(shown.asOf)}</span>`}
  </div>`;
}

/**
 * The buy button. Every route to Amazon on this site goes through here, so
 * the rules live in one place:
 *
 *  - rel="sponsored nofollow noopener" — Google's required marking for
 *    affiliate links.
 *  - The href is the real, uncloaked Amazon URL. No /go/ redirect: the
 *    Operating Agreement forbids obscuring a link's destination. Click
 *    tracking happens via a beacon in site.js and does not change the target.
 *  - A short affiliate label sits directly beside it, which is what satisfies
 *    the FTC's "clear and conspicuous" test — adjacency to the link matters
 *    more than length.
 */
export function buyButton(product, { size = 'normal' } = {}) {
  const url = buildAmazonUrl(product);

  if (!url) {
    return `<span class="btn btn-buy btn-disabled" aria-disabled="true">Coming soon</span>`;
  }

  // "Buy on" + the Amazon logo reads as "Buy on Amazon" to both sighted users
  // and screen readers, since the logo carries alt="Amazon".
  return `
  <a class="btn btn-buy ${size === 'large' ? 'btn-buy-lg' : ''}"
     href="${esc(url)}"
     target="_blank"
     rel="sponsored nofollow noopener noreferrer"
     data-affiliate="${esc(product.slug)}">
    <span class="btn-buy-text">Buy on</span>${amazonMark()}
  </a>`;
}

/** Tiny affiliate marker shown next to buy buttons. */
export function adLabel() {
  return `<span class="ad-note"><span class="ad-tag">Ad</span> ${esc(config.shortDisclosure)}</span>`;
}

/** Catalogue tile: image, name, price, and a direct buy button. */
export function productCard(product) {
  return `
  <article class="card">
    <a class="card-media" href="/perfume/${esc(product.slug)}" aria-label="${esc(product.brand)} ${esc(product.name)}">
      ${bottleArt(product)}
      ${product.isSarkar ? '<span class="badge">Sarkar</span>' : ''}
    </a>
    <div class="card-body">
      <span class="card-brand">${esc(product.brand)}</span>
      <h3 class="card-name"><a href="/perfume/${esc(product.slug)}">${esc(product.name)}</a></h3>
      <p class="card-meta">${esc(product.family)}${product.size ? ` · ${esc(product.size)}` : ''}</p>
      ${priceBlock(product, { compact: true })}
      ${buyButton(product)}
      ${adLabel()}
    </div>
  </article>`;
}

export function breadcrumbs(trail) {
  const items = trail
    .map((crumb, i) =>
      i === trail.length - 1
        ? `<li aria-current="page">${esc(crumb.label)}</li>`
        : `<li><a href="${esc(crumb.href)}">${esc(crumb.label)}</a></li>`
    )
    .join('');
  return `<nav class="breadcrumbs" aria-label="Breadcrumb"><ol>${items}</ol></nav>`;
}

export function noteList(notes) {
  const row = (label, values) =>
    values && values.length
      ? `<div class="note-row">
           <span class="note-label">${esc(label)}</span>
           <span class="note-values">${values.map((n) => `<span class="chip">${esc(n)}</span>`).join('')}</span>
         </div>`
      : '';
  return `<div class="notes">${row('Top', notes?.top)}${row('Heart', notes?.heart)}${row('Base', notes?.base)}</div>`;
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
  return `<section class="section faq"><h2>${esc(heading)}</h2>${items}</section>`;
}
