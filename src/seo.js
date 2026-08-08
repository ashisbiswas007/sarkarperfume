// Structured data builders.
//
// One rule enforced throughout: we never emit a rating we did not actually
// give. Google treats fabricated review markup as spam, and since April 2024
// the FTC treats fake reviews as an unfair or deceptive practice with civil
// penalties attached. `reviewRating` only appears once an editor has recorded
// a real score in the admin panel.
//
// We also never emit `offers.price`. Amazon's Operating Agreement forbids
// publishing prices outside its own live API, so there is no compliant price
// to put in the markup.

import { config } from './config.js';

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
  logo: {
    '@type': 'ImageObject',
    url: `${config.siteUrl}/img/favicon.svg`,
  },
};

export function websiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: config.siteName,
    alternateName: 'Sarkar Perfume',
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
    disambiguatingDescription:
      'Independent review publication. Not affiliated with the Sarkar fragrance brand.',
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

export function productReviewSchema(product) {
  const reviewBody = [product.summary, ...(product.analysis || [])].join(' ');

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Review',
    url: `${config.siteUrl}/perfume/${product.slug}`,
    name: `${product.brand} ${product.name} review`,
    reviewBody,
    author,
    publisher,
    datePublished: '2026-08-08',
    itemReviewed: {
      '@type': 'Product',
      name: `${product.brand} ${product.name}`,
      brand: { '@type': 'Brand', name: product.brand },
      category: 'Perfume',
      description: product.summary,
      ...(product.size ? { size: product.size } : {}),
    },
  };

  if (typeof product.rating === 'number') {
    schema.reviewRating = {
      '@type': 'Rating',
      ratingValue: product.rating,
      bestRating: 5,
      worstRating: 1,
    };
  }

  return schema;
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
