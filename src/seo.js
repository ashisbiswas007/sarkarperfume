// Structured data builders.
//
// Two honesty rules enforced here:
//
//  1. `offers` is emitted only when a product has both a price and the date it
//     was checked. Google requires price data in Product markup to match what
//     the user sees, and Amazon requires any displayed price to carry its
//     retrieval time - so no date means no price, in the markup as on the page.
//     The offer names Amazon as the seller, because that is who sells it.
//
//  2. No rating is emitted unless an editor recorded a real one. Fabricated
//     review markup is treated as spam by Google, and since 2024 the FTC's
//     Rule on Consumer Reviews makes fake reviews an unfair or deceptive
//     practice with civil penalties attached.

import { config, buildAmazonUrl, displayPrice } from './config.js';

const author = {
  '@type': 'Person',
  name: config.owner.name,
  jobTitle: config.owner.role,
  url: `${config.siteUrl}/about`,
};

const publisher = {
  '@type': 'Organization',
  name: config.siteName,
  url: config.siteUrl,
  logo: { '@type': 'ImageObject', url: `${config.siteUrl}/img/favicon.svg` },
};

export function websiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: config.siteName,
    url: config.siteUrl,
    publisher,
    inLanguage: 'en-IN',
  };
}

export function organizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: config.siteName,
    url: config.siteUrl,
    founder: author,
    description: config.independenceNotice,
  };
}

export function breadcrumbSchema(trail) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((crumb, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: crumb.label,
      ...(crumb.href ? { item: config.siteUrl + crumb.href } : {}),
    })),
  };
}

export function faqSchema(faq) {
  if (!faq || !faq.length) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  };
}

export function productSchema(product) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: `${product.brand} ${product.name}`,
    url: `${config.siteUrl}/perfume/${product.slug}`,
    brand: { '@type': 'Brand', name: product.brand },
    category: 'Perfume',
    description: product.summary || product.tagline,
    ...(product.size ? { size: product.size } : {}),
    ...(product.image ? { image: config.siteUrl + product.image } : {}),
  };

  const shown = displayPrice(product);
  const amazonUrl = buildAmazonUrl(product);

  if (shown && amazonUrl) {
    schema.offers = {
      '@type': 'Offer',
      url: amazonUrl,
      priceCurrency: 'INR',
      price: Number(product.price),
      availability: 'https://schema.org/InStock',
      seller: { '@type': 'Organization', name: 'Amazon' },
    };
  }

  if (typeof product.rating === 'number') {
    schema.review = {
      '@type': 'Review',
      author,
      reviewRating: {
        '@type': 'Rating',
        ratingValue: product.rating,
        bestRating: 5,
        worstRating: 1,
      },
    };
  }

  return schema;
}

/**
 * CollectionPage wrapping an ItemList. Category and brand pages are the
 * highest-value pages to get indexed after the products themselves - they are
 * what rank for "<brand> perfume" queries - so they get their own page type
 * rather than being left as generic WebPages.
 */
export function collectionPageSchema({ name, description, path, products }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name,
    description,
    url: config.siteUrl + path,
    isPartOf: { '@type': 'WebSite', name: config.siteName, url: config.siteUrl },
    inLanguage: 'en-IN',
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: products.length,
      itemListElement: products.map((product, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        url: `${config.siteUrl}/perfume/${product.slug}`,
        name: `${product.brand} ${product.name}`,
      })),
    },
  };
}

/** Brand entity page. Helps Google connect the collection page to the brand. */
export function brandSchema(brand, products) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Brand',
    name: brand.name,
    url: `${config.siteUrl}/brand/${brand.slug}`,
    description: `${brand.name} fragrances available on Amazon India — ${products.length} product${products.length === 1 ? '' : 's'} listed.`,
  };
}

export function itemListSchema(products, listName) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: listName,
    numberOfItems: products.length,
    itemListElement: products.map((product, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      url: `${config.siteUrl}/perfume/${product.slug}`,
      name: `${product.brand} ${product.name}`,
    })),
  };
}

export function articleSchema({ headline, description, path, dateModified }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline,
    description,
    url: config.siteUrl + path,
    author,
    publisher,
    datePublished: '2026-08-08',
    dateModified: dateModified || '2026-08-08',
    inLanguage: 'en-IN',
  };
}
