// Product artwork and the Amazon mark.

import { esc } from './layout.js';

/** Deterministic fallback colour so a product without one still looks intentional. */
function colourFor(product) {
  if (product.color) return product.color;
  const palette = ['#c9a227', '#7a9e7e', '#8c6239', '#6b5b95', '#b5651d', '#4f6d7a', '#a63d40'];
  let hash = 0;
  for (const ch of product.slug || product.name || '') hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return palette[hash % palette.length];
}

function shade(hex, amount) {
  const n = parseInt(hex.slice(1), 16);
  const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
  const r = clamp(((n >> 16) & 255) * amount);
  const g = clamp(((n >> 8) & 255) * amount);
  const b = clamp((n & 255) * amount);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

/**
 * Generated bottle SVG, used when a product has no real photograph.
 *
 * We cannot use a brand's own product photography - that is copyright
 * infringement, and a separate issue from being allowed to name the brand. So
 * the fallback is drawn from the product's own colour, which means the
 * catalogue looks like a shop from day one and anything added later
 * automatically has an image.
 */
export function generatedBottle(product, size = 'card') {
  const base = colourFor(product);
  const light = shade(base, 1.35);
  const dark = shade(base, 0.6);
  const id = `g-${(product.slug || 'x').replace(/[^a-z0-9]/gi, '')}`;
  const initial = esc((product.name || '?').charAt(0).toUpperCase());

  return `
<svg class="bottle ${size === 'hero' ? 'bottle-hero' : ''}" viewBox="0 0 200 260"
     role="img" aria-label="${esc(product.brand)} ${esc(product.name)} bottle"
     xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${light}"/>
      <stop offset="55%" stop-color="${base}"/>
      <stop offset="100%" stop-color="${dark}"/>
    </linearGradient>
    <linearGradient id="${id}-glass" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.30"/>
      <stop offset="35%" stop-color="#ffffff" stop-opacity="0.04"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0.16"/>
    </linearGradient>
    <radialGradient id="${id}-shadow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#000" stop-opacity="0.42"/>
      <stop offset="100%" stop-color="#000" stop-opacity="0"/>
    </radialGradient>
  </defs>

  <ellipse cx="100" cy="243" rx="62" ry="11" fill="url(#${id}-shadow)"/>

  <rect x="79" y="10" width="42" height="34" rx="5" fill="${dark}"/>
  <rect x="79" y="10" width="42" height="34" rx="5" fill="url(#${id}-glass)"/>
  <rect x="86" y="44" width="28" height="12" fill="${shade(base, 0.45)}"/>

  <rect x="46" y="56" width="108" height="176" rx="16" fill="url(#${id})"/>
  <rect x="46" y="56" width="108" height="176" rx="16" fill="url(#${id}-glass)"/>
  <rect x="46" y="56" width="108" height="176" rx="16" fill="none"
        stroke="#ffffff" stroke-opacity="0.22" stroke-width="1.5"/>

  <rect x="66" y="122" width="68" height="60" rx="4"
        fill="#0c0a0d" fill-opacity="0.55" stroke="#ffffff" stroke-opacity="0.28"/>
  <text x="100" y="157" text-anchor="middle" font-family="Georgia, serif"
        font-size="26" fill="#ffffff" fill-opacity="0.92">${initial}</text>
  <text x="100" y="174" text-anchor="middle" font-family="Helvetica, Arial, sans-serif"
        font-size="7" letter-spacing="1.6" fill="#ffffff" fill-opacity="0.6">PARFUM</text>

  <rect x="58" y="72" width="11" height="140" rx="6" fill="#ffffff" fill-opacity="0.16"/>
</svg>`;
}

/**
 * Product image.
 *
 * When a real photograph is set we render it with the generated bottle sitting
 * behind as a fallback: if the URL 404s or Amazon stops serving it, site.js
 * swaps them so the catalogue never shows a broken image icon.
 *
 * `alt` text is written for search as well as screen readers - brand, product,
 * size and category, which is what image search matches on.
 */
export function productImage(product, size = 'card') {
  const generated = generatedBottle(product, size);
  if (!product.image) return generated;

  const alt = [product.brand, product.name, product.size, 'perfume bottle']
    .filter(Boolean)
    .join(' ');

  return `
  <span class="product-image">
    <img class="product-photo ${size === 'hero' ? 'product-photo-hero' : ''}"
         src="${esc(product.image)}"
         alt="${esc(alt)}"
         loading="${size === 'hero' ? 'eager' : 'lazy'}"
         decoding="async"
         data-fallback>
    <span class="photo-fallback" hidden>${generated}</span>
  </span>`;
}

// Kept for callers that specifically want the drawn bottle.
export const bottleArt = productImage;

/**
 * The official Amazon logo.
 *
 * `public/img/amazon-logo.png` is the genuine mark, taken unaltered from
 * Amazon's own navigation sprite on amazon.in - the white "amazon" wordmark
 * with the orange smile, at its native proportions. Associates are licensed to
 * use Amazon Marks, but only unaltered: do not recolour it, restretch it, or
 * pull the smile out on its own.
 *
 * It is served from our own domain rather than hotlinked, because Amazon's
 * sprite URL carries a cache-busting token that they rotate - a hotlink would
 * silently break the button one day.
 *
 * The wordmark is white, which is why the buy button uses Amazon's dark navy
 * rather than the yellow one: white-on-yellow fails contrast, and recolouring
 * the mark to fix that is not permitted.
 */
export function amazonMark() {
  return `<img class="amz-logo" src="/img/amazon-logo.png" alt="Amazon"
    width="98" height="34" loading="lazy" decoding="async">`;
}
