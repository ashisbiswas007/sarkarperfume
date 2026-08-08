// Product artwork.
//
// We cannot use a brand's own product photography - that is copyright
// infringement, and it is a completely separate issue from being allowed to
// name the brand. So every product gets generated bottle artwork derived from
// its own colour, which means the catalogue looks like a shop from day one and
// any product added later automatically has an image.
//
// A product with a real `image` path (your own photo, or an Amazon PA-API
// image) uses that instead.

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
 * Inline SVG bottle. Inline rather than a file so it costs no extra request
 * and inherits the product's colour without a build step.
 *
 * @param {object} product
 * @param {'card'|'hero'} size
 */
export function bottleArt(product, size = 'card') {
  if (product.image) {
    return `<img class="product-photo" src="${esc(product.image)}"
      alt="${esc(product.brand)} ${esc(product.name)} perfume bottle"
      loading="lazy" width="400" height="400">`;
  }

  const base = colourFor(product);
  const light = shade(base, 1.35);
  const dark = shade(base, 0.6);
  const id = `g-${(product.slug || 'x').replace(/[^a-z0-9]/gi, '')}`;
  const initial = esc((product.name || '?').charAt(0).toUpperCase());
  const isHero = size === 'hero';

  return `
<svg class="bottle ${isHero ? 'bottle-hero' : ''}" viewBox="0 0 200 260"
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

  <!-- cap -->
  <rect x="79" y="10" width="42" height="34" rx="5" fill="${dark}"/>
  <rect x="79" y="10" width="42" height="34" rx="5" fill="url(#${id}-glass)"/>
  <rect x="86" y="44" width="28" height="12" fill="${shade(base, 0.45)}"/>

  <!-- body -->
  <rect x="46" y="56" width="108" height="176" rx="16" fill="url(#${id})"/>
  <rect x="46" y="56" width="108" height="176" rx="16" fill="url(#${id}-glass)"/>
  <rect x="46" y="56" width="108" height="176" rx="16" fill="none"
        stroke="#ffffff" stroke-opacity="0.22" stroke-width="1.5"/>

  <!-- label -->
  <rect x="66" y="122" width="68" height="60" rx="4"
        fill="#0c0a0d" fill-opacity="0.55" stroke="#ffffff" stroke-opacity="0.28"/>
  <text x="100" y="157" text-anchor="middle" font-family="Georgia, serif"
        font-size="26" fill="#ffffff" fill-opacity="0.92">${initial}</text>
  <text x="100" y="174" text-anchor="middle" font-family="Helvetica, Arial, sans-serif"
        font-size="7" letter-spacing="1.6" fill="#ffffff" fill-opacity="0.6">PARFUM</text>

  <!-- highlight -->
  <rect x="58" y="72" width="11" height="140" rx="6" fill="#ffffff" fill-opacity="0.16"/>
</svg>`;
}

/**
 * Amazon buy-button mark.
 *
 * A cart glyph plus the word "Amazon" in text. Deliberately not a redrawn
 * Amazon logo: an inaccurate reproduction of a trademark is worse than none,
 * and Associates Central provides official button assets if you want the real
 * branding - drop one in and swap this out.
 */
export function amazonMark() {
  return `<svg class="amz-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d="M3 4h2.2l.9 3M7.1 7H21l-1.9 8.2a2 2 0 0 1-2 1.5H9.6a2 2 0 0 1-2-1.6L6.1 7z"
          fill="none" stroke="currentColor" stroke-width="1.9"
          stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="10" cy="20" r="1.5" fill="currentColor"/>
    <circle cx="17.5" cy="20" r="1.5" fill="currentColor"/>
  </svg>`;
}
