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
 * The Amazon smile mark.
 *
 * Associates are permitted to use Amazon's marks, but only unaltered and with
 * reasonable spacing - so this is the smile arrow on its own beside the words
 * "Buy on Amazon", rather than a redrawn wordmark. A wonky reproduction of a
 * logo is worse than none. Associates Central provides official button assets
 * if you want the exact branding: drop one in and swap this out.
 */
export function amazonMark() {
  return `<svg class="amz-icon" viewBox="0 0 26 12" aria-hidden="true" focusable="false">
    <path d="M1.4 8.2c3.6 2.3 7.7 3.4 12.2 3.4 3 0 6.2-.6 9.4-1.9.5-.2.9.3.5.7-2.8 2.3-6.4 3.5-9.7 3.5-4.6 0-8.8-1.7-12-4.6-.3-.2-.1-.6.3-.4z"
          fill="currentColor" transform="translate(0,-3)"/>
    <path d="M20.6 5.3c-.5-.6-3-.3-4.1-.1-.3 0-.4-.2-.1-.4 2-1.4 5.2-1 5.6-.5.4.5-.1 3.7-2 5.2-.3.2-.6.1-.4-.2.4-1 1.4-3.3.9-4z"
          fill="currentColor" transform="translate(0,-3)"/>
  </svg>`;
}
