// Flat-file JSON store. No database needed - this site has a handful of
// products and one editor. Writes are atomic (temp file + rename) so a crash
// mid-write cannot corrupt products.json.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DATA_DIR = path.join(__dirname, '..', 'data');
const PRODUCTS_FILE = path.join(DATA_DIR, 'products.json');

let cache = null;
let cacheMtime = 0;

function readFile() {
  const raw = fs.readFileSync(PRODUCTS_FILE, 'utf8');
  const parsed = JSON.parse(raw);
  if (!Array.isArray(parsed.products)) throw new Error('products.json: "products" must be an array');
  return parsed;
}

function writeFile(doc) {
  const tmp = PRODUCTS_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(doc, null, 2) + '\n', 'utf8');
  fs.renameSync(tmp, PRODUCTS_FILE);
  cache = doc;
  cacheMtime = fs.statSync(PRODUCTS_FILE).mtimeMs;
}

/**
 * Cached read, invalidated by mtime - so hand-edits to products.json are
 * picked up without a restart, and normal requests still cost no disk read.
 */
function load() {
  const mtime = fs.statSync(PRODUCTS_FILE).mtimeMs;
  if (!cache || mtime !== cacheMtime) {
    cache = readFile();
    cacheMtime = mtime;
  }
  return cache;
}

/** All products, including unpublished drafts. Admin use. */
export function allProducts() {
  return load().products.slice().sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
}

/** Only products that should appear on the public site. */
export function publishedProducts() {
  return allProducts().filter((p) => p.published);
}

/** The four Sarkar fragrances, in order. The core of the site. */
export function sarkarProducts() {
  return publishedProducts().filter((p) => p.isSarkar);
}

/** Everything else - other brands we review and compare against. */
export function otherProducts() {
  return publishedProducts().filter((p) => !p.isSarkar);
}

export function getProduct(slug) {
  return load().products.find((p) => p.slug === slug) || null;
}

/* ------------------------------------------------------------- brands */

export function brandSlug(name) {
  return slugify(name);
}

/**
 * Every brand that has published products, with its product count.
 * Drives the /brand/:slug pages and the "shop by brand" links, so adding a
 * product for a new brand creates its collection page automatically.
 */
export function brands() {
  const map = new Map();
  for (const product of publishedProducts()) {
    const slug = brandSlug(product.brand);
    if (!map.has(slug)) {
      map.set(slug, { slug, name: product.brand, count: 0, order: product.order ?? 99 });
    }
    const entry = map.get(slug);
    entry.count++;
    entry.order = Math.min(entry.order, product.order ?? 99);
  }
  return [...map.values()].sort((a, b) => a.order - b.order);
}

export function getBrand(slug) {
  return brands().find((b) => b.slug === slug) || null;
}

export function productsByBrand(slug) {
  return publishedProducts().filter((p) => brandSlug(p.brand) === slug);
}

/**
 * Merge a partial update into one product and persist.
 * Only whitelisted fields can be written, so a malformed admin POST can never
 * inject arbitrary keys into the data file.
 */
const WRITABLE = new Set([
  'name', 'brand', 'isSarkar', 'published', 'order', 'tagline', 'family',
  'size', 'concentration', 'origin', 'longevity', 'season', 'summary',
  'bestFor', 'asin', 'amazonUrl', 'handsOnReview', 'rating',
  'notes', 'occasions', 'analysis', 'pros', 'cons', 'faq',
  'price', 'mrp', 'priceUpdatedAt', 'image', 'color',
]);

export function updateProduct(slug, patch) {
  const doc = load();
  const product = doc.products.find((p) => p.slug === slug);
  if (!product) return null;

  for (const [key, value] of Object.entries(patch)) {
    if (WRITABLE.has(key)) product[key] = value;
  }
  writeFile(doc);
  return product;
}

export function createProduct(product) {
  const doc = load();
  if (doc.products.some((p) => p.slug === product.slug)) {
    throw new Error(`A product with slug "${product.slug}" already exists`);
  }
  doc.products.push(product);
  writeFile(doc);
  return product;
}

export function deleteProduct(slug) {
  const doc = load();
  const i = doc.products.findIndex((p) => p.slug === slug);
  if (i === -1) return false;
  doc.products.splice(i, 1);
  writeFile(doc);
  return true;
}

export function slugify(text) {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}
