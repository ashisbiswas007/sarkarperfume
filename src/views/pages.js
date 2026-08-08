import { layout, esc } from './layout.js';
import { bottleArt } from './bottle.js';
import {
  buyButton, adLabel, priceBlock, breadcrumbs, noteList, productCard, faqBlock,
} from './components.js';
import { config, displayPrice } from '../config.js';
import {
  websiteSchema, organizationSchema, breadcrumbSchema, faqSchema,
  productSchema, itemListSchema, articleSchema, collectionPageSchema, brandSchema,
} from '../seo.js';

/** Brand strip - internal links that spread crawl equity to every brand page. */
function brandStrip(brands, currentSlug = null) {
  const links = brands
    .filter((b) => b.slug !== currentSlug)
    .map(
      (b) => `<a class="brand-chip" href="${b.slug === 'sarkar' ? '/sarkar' : `/brand/${b.slug}`}">
        ${esc(b.name)}<span>${b.count}</span></a>`
    )
    .join('');
  return links ? `<div class="brand-strip">${links}</div>` : '';
}

/* ------------------------------------------------------------- shared */

function grid(products) {
  return `<div class="card-grid">${products.map(productCard).join('')}</div>`;
}

function comparisonTable(products) {
  const rows = products
    .map(
      (p) => `
    <tr>
      <th scope="row"><a href="/perfume/${esc(p.slug)}">${esc(p.name)}</a></th>
      <td>${esc(p.family)}</td>
      <td>${esc((p.notes.top || []).join(', '))}</td>
      <td>${esc((p.notes.base || []).join(', '))}</td>
      <td>${esc(p.longevity)}</td>
      <td>${esc(p.bestFor)}</td>
    </tr>`
    )
    .join('');

  return `
  <div class="table-scroll">
    <table class="compare-table">
      <thead>
        <tr>
          <th scope="col">Perfume</th><th scope="col">Family</th>
          <th scope="col">Opens with</th><th scope="col">Dries down to</th>
          <th scope="col">Longevity</th><th scope="col">Best for</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  </div>`;
}

/* --------------------------------------------------------------- home */

const HOME_FAQ = [
  {
    q: 'What is Sarkar perfume?',
    a: 'Sarkar is a premium Indian fragrance brand launched in August 2026 by Bhuvan Bam, Neel Gogia, Rohit Raj and Jag Chima. The collection is four unisex parfums — Orion, Noble, Throne and Regal — each 100 ml at 25% oil concentration and IFRA compliant.',
  },
  {
    q: 'Which Sarkar perfume is best?',
    a: 'It depends on the occasion. Orion is the most versatile everyday pick. Noble is the office scent. Throne is the boldest, made for evenings and cooler weather. Regal is the oud, built for weddings and formal occasions.',
  },
  {
    q: 'How long do Sarkar perfumes last?',
    a: 'Up to 8 hours for Orion and Noble, and up to 10 hours for Throne and Regal. Longevity varies with skin type, weather and how much you apply — warm resinous compositions typically outlast fresh citrus ones.',
  },
  {
    q: 'Are Sarkar perfumes unisex?',
    a: 'Yes, all four are unisex rather than split into separate men’s and women’s lines.',
  },
  {
    q: 'How do I buy from Sarkar Perfumes?',
    a: 'Every product on this site links straight to its Amazon listing. You order, pay and receive your delivery through Amazon, with Amazon’s returns and warranty applying. We do not process orders ourselves.',
  },
];

export function homePage(sarkar, others, brandList = []) {
  const featured = sarkar[0];
  const featuredPrice = featured ? displayPrice(featured) : null;

  const body = `
  <section class="hero">
    <div class="wrap hero-inner">
      <div class="hero-copy">
        <p class="eyebrow">The Sarkar collection · New in</p>
        <h1>Premium fragrances, hand-picked</h1>
        <p class="lede">
          Parfum-strength scents at prices that make sense — starting with the full Sarkar
          range, alongside the best-selling designer fragrances worth your money.
          Every bottle ships from Amazon.
        </p>
        <div class="hero-actions">
          <a class="btn btn-primary" href="#catalogue">Shop the collection</a>
          <a class="btn btn-ghost" href="/sarkar">Sarkar range</a>
        </div>
      </div>
      ${
        featured
          ? `<div class="hero-product">
               <a href="/perfume/${esc(featured.slug)}">${bottleArt(featured, 'hero')}</a>
               <div class="hero-product-info">
                 <span class="card-brand">${esc(featured.brand)}</span>
                 <strong>${esc(featured.name)}</strong>
                 ${featuredPrice ? `<span class="hero-price">${esc(featuredPrice.price)}</span>` : ''}
               </div>
             </div>`
          : ''
      }
    </div>
  </section>

  <div class="wrap">
    <section class="section" id="catalogue">
      <div class="section-head">
        <h2>The Sarkar collection</h2>
        <a class="section-link" href="/sarkar">View all →</a>
      </div>
      <p class="section-intro">Four unisex parfums at 25% oil concentration. 100 ml each.</p>
      ${grid(sarkar)}
    </section>

    ${
      others.length
        ? `<section class="section">
             <div class="section-head">
               <h2>More fragrances worth buying</h2>
               <a class="section-link" href="/fragrances">View all →</a>
             </div>
             <p class="section-intro">Designer and best-selling scents we rate, across every price point.</p>
             ${grid(others)}
           </section>`
        : ''
    }

    <section class="section">
      <h2 class="strip-head">Shop by brand</h2>
      ${brandStrip(brandList)}
    </section>

    <section class="section usp-row">
      <div class="usp"><strong>25% oil concentration</strong><span>Parfum strength, not body spray</span></div>
      <div class="usp"><strong>Ships from Amazon</strong><span>Amazon returns and warranty apply</span></div>
      <div class="usp"><strong>Hand-picked</strong><span>Every bottle chosen, not scraped</span></div>
      <div class="usp"><strong>Honest notes</strong><span>Pros and cons on every product</span></div>
    </section>

    <section class="section prose">
      <h2>What we cover</h2>
      <p>
        Sarkar Perfumes is an independent fragrance site run by
        <strong>${esc(config.owner.name)}</strong>. We review new and trending perfumes, explain
        what each one actually smells like and who it suits, and link you to the Amazon listing so
        you can buy it at the current price. <strong>We are not a brand and we do not sell
        anything ourselves</strong> — think of us as the person who has already read every listing
        so you do not have to.
      </p>

      <h3>The Sarkar range</h3>
      <p>
        Sarkar is a premium Indian fragrance label founded by Bhuvan Bam, Neel Gogia, Rohit Raj
        and Jag Chima, launched in August 2026 after roughly three years of development. The
        collection is four unisex parfums: <a href="/perfume/sarkar-orion">Orion</a>,
        <a href="/perfume/sarkar-noble">Noble</a>, <a href="/perfume/sarkar-throne">Throne</a>
        and <a href="/perfume/sarkar-regal">Regal</a>.
        <em>(The brand is unconnected to this site — we simply cover it, as we cover
        every other brand here.)</em>
      </p>
      <p>
        What makes them worth attention is the concentration. Most mainstream eau de parfum sits
        around 15–20% aromatic compound, and eau de toilette nearer 10%. A stated 25% is genuinely
        parfum territory, and concentration is the single biggest driver of how long a fragrance
        lasts on skin. It also means fewer sprays — two is usually plenty. Orion, Noble and Throne
        were formulated in France; Regal was developed in Spain, and all four are IFRA compliant
        in 100 ml bottles. <a href="/compare">Compare all four side by side →</a>
      </p>

      <h3>Everything else worth knowing about</h3>
      <p>
        A single brand is a poor way to choose a fragrance, so the catalogue runs wider.
        <a href="/brand/armaf">Armaf</a> is the value benchmark in India — the Club de Nuit line
        delivers projection that competes with bottles costing several times more.
        <a href="/brand/chanel">Chanel</a> and <a href="/brand/dior">Dior</a> sit at the polished,
        expensive end, where you are paying for blending and materials rather than performance.
        <a href="/brand/paco-rabanne">Paco Rabanne</a>,
        <a href="/brand/jean-paul-gaultier">Jean Paul Gaultier</a>,
        <a href="/brand/davidoff">Davidoff</a>, <a href="/brand/versace">Versace</a> and
        <a href="/brand/bvlgari">Bvlgari</a> fill in the classics that have earned their place.
      </p>
      <p>
        Every product gets the same treatment: what it smells like, what it costs on Amazon on the
        date we checked, who it suits, and a plain list of what does not work about it. If a
        fragrance is the wrong choice for your climate or your office, we say so — that is the
        whole point of the site. <a href="/fragrances">Browse the full catalogue →</a>
      </p>
    </section>

    ${faqBlock(HOME_FAQ, 'Common questions')}
  </div>`;

  return layout({
    title: 'Sarkar Perfumes — Buy Premium Fragrances Online',
    description:
      'Shop the full Sarkar perfume collection — Orion, Noble, Throne and Regal — plus best-selling designer fragrances. 100 ml parfums at 25% oil concentration.',
    canonical: '/',
    body,
    schemas: [
      websiteSchema(),
      organizationSchema(),
      faqSchema(HOME_FAQ),
      itemListSchema([...sarkar, ...others], 'Perfume catalogue'),
    ],
  });
}

/* ----------------------------------------------------- product detail */

export function productPage(product, related) {
  const trail = [
    { href: '/', label: 'Shop' },
    { href: product.isSarkar ? '/sarkar' : '/fragrances', label: product.isSarkar ? 'Sarkar' : 'Fragrances' },
    { label: product.name },
  ];

  const analysis = (product.analysis || []).map((p) => `<p>${esc(p)}</p>`).join('');
  const pros = (product.pros || []).map((p) => `<li>${esc(p)}</li>`).join('');
  const cons = (product.cons || []).map((c) => `<li>${esc(c)}</li>`).join('');
  const shown = displayPrice(product);

  const handsOn = (product.handsOnReview || '').trim()
    ? `<section class="section prose">
         <h2>Wearing it</h2>
         ${product.handsOnReview.split(/\n{2,}/).map((p) => `<p>${esc(p.trim())}</p>`).join('')}
       </section>`
    : '';

  const body = `
  <div class="wrap">
    ${breadcrumbs(trail)}

    <div class="pdp">
      <div class="pdp-media">${bottleArt(product, 'hero')}</div>

      <div class="pdp-buy">
        <span class="card-brand">${esc(product.brand)}</span>
        <h1>${esc(product.name)}</h1>
        <p class="pdp-tagline">${esc(product.tagline)}</p>

        ${priceBlock(product)}

        ${buyButton(product, { size: 'large' })}
        ${adLabel()}

        <ul class="pdp-facts">
          ${product.size ? `<li><span>Size</span><strong>${esc(product.size)}</strong></li>` : ''}
          ${product.concentration ? `<li><span>Concentration</span><strong>${esc(product.concentration)}</strong></li>` : ''}
          ${product.family ? `<li><span>Family</span><strong>${esc(product.family)}</strong></li>` : ''}
          ${product.longevity ? `<li><span>Longevity</span><strong>${esc(product.longevity)}</strong></li>` : ''}
          ${product.origin ? `<li><span>Origin</span><strong>${esc(product.origin)}</strong></li>` : ''}
          ${product.season ? `<li><span>Season</span><strong>${esc(product.season)}</strong></li>` : ''}
        </ul>

        <p class="pdp-ship">
          Sold and delivered by Amazon. Returns, warranty and customer service are handled by
          Amazon and the seller on the listing.
          ${shown ? `Price shown as checked on ${esc(shown.asOf)}; the price on Amazon at the time of purchase applies.` : ''}
        </p>
      </div>
    </div>

    <div class="pdp-detail">
      <div class="pdp-detail-main">
        ${
          product.notes && (product.notes.top || []).length
            ? `<section class="section"><h2>Fragrance notes</h2>${noteList(product.notes)}</section>`
            : ''
        }

        ${analysis ? `<section class="section prose"><h2>About ${esc(product.name)}</h2>${analysis}</section>` : ''}

        ${handsOn}

        ${
          pros || cons
            ? `<section class="section">
                 <h2>Pros and cons</h2>
                 <div class="proscons">
                   <div class="pros"><h3>What works</h3><ul>${pros}</ul></div>
                   <div class="cons"><h3>What doesn't</h3><ul>${cons}</ul></div>
                 </div>
               </section>`
            : ''
        }

        ${faqBlock(product.faq, `${product.name}: common questions`)}

        <section class="section buy-again">
          <h2>Ready to buy?</h2>
          ${priceBlock(product)}
          ${buyButton(product, { size: 'large' })}
          ${adLabel()}
        </section>
      </div>
    </div>

    ${
      related.length
        ? `<section class="section">
             <h2>You might also like</h2>
             ${grid(related.slice(0, 4))}
           </section>`
        : ''
    }
  </div>`;

  return layout({
    title: `${product.brand} ${product.name} — Buy Online | Sarkar Perfumes`,
    description: (product.summary || product.tagline).slice(0, 155),
    canonical: `/perfume/${product.slug}`,
    ogType: 'product',
    image: product.image || null,
    body,
    schemas: [productSchema(product), breadcrumbSchema(trail), faqSchema(product.faq)].filter(Boolean),
  });
}

/* ---------------------------------------------------------- listings */

export function sarkarPage(sarkar) {
  const trail = [{ href: '/', label: 'Shop' }, { label: 'Sarkar' }];

  const body = `
  <div class="wrap">
    ${breadcrumbs(trail)}
    <header class="page-head">
      <h1>Sarkar perfumes</h1>
      <p class="lede">The complete Sarkar collection — four unisex parfums at 25% oil
      concentration, 100 ml each. Formulated in France and Spain, IFRA compliant.</p>
    </header>
    <section class="section">${grid(sarkar)}</section>
    <section class="section">
      <h2>Compare the range</h2>
      ${comparisonTable(sarkar)}
      <p class="table-foot"><a href="/compare">Full side-by-side comparison →</a></p>
    </section>
  </div>`;

  return layout({
    title: 'Sarkar Perfumes — Orion, Noble, Throne & Regal | Buy Online',
    description:
      'The complete Sarkar perfume collection: Orion, Noble, Throne and Regal. 100 ml unisex parfums at 25% oil concentration. Check prices and buy on Amazon.',
    canonical: '/sarkar',
    body,
    schemas: [breadcrumbSchema(trail), itemListSchema(sarkar, 'Sarkar perfumes')],
  });
}

export function fragrancesPage(all, brandList) {
  const trail = [{ href: '/', label: 'Shop' }, { label: 'All fragrances' }];

  const body = `
  <div class="wrap">
    ${breadcrumbs(trail)}
    <header class="page-head">
      <h1>All fragrances</h1>
      <p class="lede">Every perfume in the catalogue — the Sarkar range plus designer and
      best-selling scents worth the money, at every price point.</p>
    </header>
    <section class="section">
      <h2 class="strip-head">Shop by brand</h2>
      ${brandStrip(brandList)}
    </section>
    <section class="section">${grid(all)}</section>
  </div>`;

  return layout({
    title: 'All Fragrances — Shop Perfumes Online | Sarkar Perfumes',
    description:
      'Browse the full perfume catalogue: the Sarkar collection plus best-selling fragrances from Armaf, Dior, Chanel, Versace and more. Check prices on Amazon.',
    canonical: '/fragrances',
    body,
    schemas: [
      breadcrumbSchema(trail),
      collectionPageSchema({
        name: 'All fragrances',
        description: 'The full perfume catalogue at Sarkar Perfumes.',
        path: '/fragrances',
        products: all,
      }),
    ],
  });
}

/* ------------------------------------------------------- brand pages */

export function brandPage(brand, products, brandList) {
  const trail = [
    { href: '/', label: 'Shop' },
    { href: '/fragrances', label: 'Fragrances' },
    { label: brand.name },
  ];

  // Written per brand so the page has genuine copy to rank on rather than a
  // template with the name swapped in.
  const intros = {
    armaf:
      'Armaf is a UAE fragrance house that has become one of the best-selling perfume brands in India, largely on the strength of the Club de Nuit line. The appeal is straightforward: performance and projection that compete with designer bottles costing several times more. The compositions are often openly inspired by well-known niche and designer scents, and the materials are thinner under close inspection — but at the price, very little else comes near.',
    dior: 'Dior is one of the most established houses in modern perfumery, and Sauvage is among the best-selling men’s fragrances in the world. Expect polished compositions, strong performance and premium pricing.',
    chanel:
      'Chanel fragrances sit at the refined end of designer perfumery — better blended, drier and more restrained than most of what competes with them, and priced accordingly.',
    versace: 'Versace fragrances are bold, sweet and built to be noticed. Eros in particular is a fixture of nights out across India.',
    sarkar:
      'Sarkar is a premium Indian fragrance brand launched in August 2026 by Bhuvan Bam, Neel Gogia, Rohit Raj and Jag Chima. Four unisex parfums at 25% oil concentration, formulated in France and Spain.',
  };

  const intro =
    intros[brand.slug] ||
    `${brand.name} fragrances available on Amazon India. Every product below links straight to its Amazon listing, where you can check the current price and buy.`;

  const faq = [
    {
      q: `Where can I buy ${brand.name} perfumes in India?`,
      a: `${brand.name} fragrances are sold on Amazon India. Every product on this page links directly to its Amazon listing, where you can check the current price and order. We are not a store — Amazon handles payment, delivery, returns and warranty.`,
    },
    {
      q: `Which ${brand.name} perfume should I buy first?`,
      a: `Start with the occasion rather than the scent. ${
        products[0] ? `${products[0].name} is the most versatile starting point — ${products[0].bestFor.toLowerCase()}.` : ''
      } Our buying guide walks through choosing by climate and skin type.`,
    },
    {
      q: `Are ${brand.name} perfumes long lasting?`,
      a: `Longevity varies by product and is listed on each one below, along with the season it suits best. As a rule, warm amber and oud compositions outlast fresh citrus ones, and higher oil concentration means longer wear.`,
    },
  ];

  const body = `
  <div class="wrap">
    ${breadcrumbs(trail)}
    <header class="page-head">
      <h1>${esc(brand.name)} perfumes</h1>
      <p class="lede">${esc(intro)}</p>
    </header>

    <section class="section">${grid(products)}</section>

    <section class="section">
      <h2 class="strip-head">Other brands</h2>
      ${brandStrip(brandList, brand.slug)}
    </section>

    ${faqBlock(faq, `${brand.name} perfumes: common questions`)}
  </div>`;

  return layout({
    title: `${brand.name} Perfumes — Buy Online in India | Sarkar Perfumes`,
    description: `Shop ${brand.name} fragrances: ${products
      .slice(0, 3)
      .map((p) => p.name)
      .join(', ')}${products.length > 3 ? ' and more' : ''}. Notes, longevity and current prices on Amazon.`.slice(0, 155),
    canonical: `/brand/${brand.slug}`,
    image: products.find((p) => p.image)?.image || null,
    body,
    schemas: [
      breadcrumbSchema(trail),
      brandSchema(brand, products),
      collectionPageSchema({
        name: `${brand.name} perfumes`,
        description: intro,
        path: `/brand/${brand.slug}`,
        products,
      }),
      faqSchema(faq),
    ],
  });
}

/* ------------------------------------------------------------ compare */

const COMPARE_FAQ = [
  {
    q: 'Sarkar Orion or Noble?',
    a: 'Both are fresh daytime scents and owning both is redundant. Orion is softer, with lavender, rose and a sandalwood base — the versatile everyday choice. Noble is drier and spicier, with eucalyptus, pepper and cedarwood — the sharper, more formal office choice.',
  },
  {
    q: 'Sarkar Throne or Regal?',
    a: 'Both are warm evening scents on a shared amber-leather-musk base. Throne opens with spiced fruit and settles into soft leather and vanilla — social evenings and dates. Regal opens with oud and labdanum and stays formal — weddings and black-tie.',
  },
  {
    q: 'Which Sarkar perfume lasts the longest?',
    a: 'Throne and Regal, both up to 10 hours versus 8 for Orion and Noble. Amber, oud, leather and patchouli are heavy, slow-evaporating materials, while citrus and aromatic notes are volatile by nature.',
  },
  {
    q: 'If I only buy one Sarkar perfume, which should it be?',
    a: 'Orion, unless you have a specific occasion in mind. It is the most versatile and the least likely to be wrong for a situation. Buy Throne or Regal only if you already know you want an evening or formal fragrance.',
  },
];

export function comparePage(sarkar) {
  const trail = [{ href: '/', label: 'Shop' }, { href: '/sarkar', label: 'Sarkar' }, { label: 'Compare' }];

  const cards = sarkar
    .map(
      (p) => `
    <div class="compare-card">
      <a class="compare-media" href="/perfume/${esc(p.slug)}">${bottleArt(p)}</a>
      <h3><a href="/perfume/${esc(p.slug)}">${esc(p.name)}</a></h3>
      <p class="compare-tagline">${esc(p.tagline)}</p>
      ${noteList(p.notes)}
      ${priceBlock(p, { compact: true })}
      ${buyButton(p)}
      ${adLabel()}
    </div>`
    )
    .join('');

  const body = `
  <div class="wrap">
    ${breadcrumbs(trail)}
    <header class="page-head">
      <h1>Sarkar perfume comparison: Orion vs Noble vs Throne vs Regal</h1>
      <p class="lede">All four side by side — notes, longevity and occasion — so you can pick
      one without smelling them first.</p>
    </header>

    <section class="section">${comparisonTable(sarkar)}</section>

    <section class="section prose">
      <h2>How the four split</h2>
      <p>
        The range divides cleanly in two. <strong>Orion and Noble</strong> are the daytime pair:
        citrus-led, dry, close-wearing, built for heat and for rooms where you should not be the
        loudest thing in them. <strong>Throne and Regal</strong> are the evening pair: warm,
        resinous, sharing an amber–leather–musk base, and rated at 10 hours rather than 8.
      </p>
      <p>
        Within each pair the difference is tone. Orion is softer and more floral; Noble is drier
        and more disciplined. Throne is the more modern and social of the evening pair, opening
        on spiced fruit; Regal is the traditional one, opening straight into oud.
      </p>
      <p>
        The practical consequence: a two-bottle rotation covering almost everything is Orion plus
        one of Throne or Regal. Buying Orion and Noble together, or Throne and Regal together,
        gives you a lot of overlap.
      </p>
    </section>

    <section class="section">
      <h2>Each one in detail</h2>
      <div class="compare-grid">${cards}</div>
    </section>

    ${faqBlock(COMPARE_FAQ, 'Choosing between them')}
  </div>`;

  return layout({
    title: 'Sarkar Perfume Comparison — Orion vs Noble vs Throne vs Regal',
    description:
      'Sarkar perfumes compared side by side: Orion vs Noble vs Throne vs Regal. Notes, longevity and which to buy for which occasion.',
    canonical: '/compare',
    body,
    schemas: [
      breadcrumbSchema(trail),
      faqSchema(COMPARE_FAQ),
      articleSchema({
        headline: 'Sarkar perfume comparison: Orion vs Noble vs Throne vs Regal',
        description: 'All four Sarkar fragrances compared by notes, longevity and occasion.',
        path: '/compare',
      }),
    ],
  });
}

/* -------------------------------------------------------------- guide */

const GUIDE_FAQ = [
  {
    q: 'How many sprays of a 25% parfum should I use?',
    a: 'Two, maybe three. At parfum concentration the four-to-six sprays people apply to an eau de toilette will be overwhelming. Neck and wrists, from about 15–20 cm, and let it dry rather than rubbing it in.',
  },
  {
    q: 'Does perfume last less on dry skin?',
    a: 'Yes, noticeably. Fragrance oil binds to moisture and skin lipids, so dry skin sheds it faster. Applying an unscented moisturiser first is the most effective way to extend longevity, and costs nothing.',
  },
  {
    q: 'Should I store perfume in the bathroom?',
    a: 'No. Heat, humidity and light degrade fragrance oils, and a bathroom shelf is the worst place in the house. A drawer away from a window keeps a bottle good for years.',
  },
  {
    q: 'Is a higher oil concentration always better?',
    a: 'It means longer wear, not better quality. A 25% concentration of a mediocre accord is still mediocre, just for longer. Concentration tells you about performance; materials and composition tell you about quality.',
  },
];

export function guidePage(sarkar) {
  const trail = [{ href: '/', label: 'Shop' }, { label: 'Buying guide' }];

  const body = `
  <div class="wrap">
    ${breadcrumbs(trail)}
    <header class="page-head">
      <h1>How to choose a perfume</h1>
      <p class="lede">Buying fragrance without smelling it first is a gamble. Here is how to
      shorten the odds — by occasion, climate and how your skin behaves.</p>
    </header>

    <div class="prose section">
      <h2>Start with the occasion, not the scent</h2>
      <p>
        The most common mistake is buying the fragrance that smells most impressive on a test
        strip, then discovering it is wrong for every situation you are actually in. A scent
        that is magnificent at a December wedding is a liability in a Mumbai office in June.
      </p>
      <p>
        Work backwards. Where will you wear this most? If the honest answer is "the commute and
        the desk", you want something dry, close-wearing and citrus-led —
        <a href="/perfume/sarkar-noble">Noble</a>, or <a href="/perfume/sarkar-orion">Orion</a>
        for the same slot with a softer edge. If it is genuinely for evenings and events,
        <a href="/perfume/sarkar-throne">Throne</a> and
        <a href="/perfume/sarkar-regal">Regal</a> earn their weight.
      </p>

      <h2>Then account for the climate</h2>
      <p>
        Heat amplifies fragrance. Every note projects harder and burns off faster as temperature
        rises, which is why a scent that reads elegant in a cold room can read overpowering on a
        humid afternoon — the default condition across much of India for a large part of the year.
      </p>
      <p>
        Fresh, aromatic and citrus compositions stay transparent in heat, which makes them the
        year-round picks. Amber, oud, leather and heavy resins bloom in warmth and can become a
        lot. Save those for evenings, air conditioning and cooler months.
      </p>

      <h2>Then your skin</h2>
      <p>
        Dry skin holds fragrance poorly. Oil gives the molecules something to bind to, so drier
        skin sheds a scent measurably faster — often the real explanation when someone says a
        perfume "disappears on me" that lasts all day on someone else.
      </p>
      <p>
        The fix is unglamorous and works: apply an unscented moisturiser to the pulse points
        first, then spray onto that. It reliably adds hours. Do not rub your wrists together —
        the friction and heat crush the top notes and shorten the opening.
      </p>

      <h2>What 25% concentration actually buys you</h2>
      <p>
        The whole Sarkar range is at 25% oil, which is parfum territory rather than eau de
        parfum. The practical effects are longer wear, a slower progression through the notes,
        and needing fewer sprays than you are probably used to.
      </p>
      <p>
        Two sprays is the right starting point. Apply a parfum the way you would a body spray and
        you will over-apply badly — and the person who notices least will be you, because your
        own nose adapts within minutes while everyone else's does not.
      </p>

      <h2>Making a bottle last</h2>
      <p>
        Light, heat and air degrade fragrance. Keep the bottle in its box, in a drawer or
        cupboard, away from windows and radiators — and specifically not in the bathroom, where
        the shower cycles heat and humidity daily. Stored properly a bottle stays good for years;
        on a sunny windowsill it can turn within months.
      </p>
    </div>

    <section class="section">
      <h2>Quick picks from the Sarkar range</h2>
      ${grid(sarkar)}
    </section>

    ${faqBlock(GUIDE_FAQ, 'Fragrance questions worth answering')}
  </div>`;

  return layout({
    title: 'How to Choose a Perfume — Buying Guide | Sarkar Perfumes',
    description:
      'A practical guide to choosing a perfume by occasion, climate and skin type, plus how to apply and store a 25% concentration parfum.',
    canonical: '/guide',
    body,
    schemas: [
      breadcrumbSchema(trail),
      faqSchema(GUIDE_FAQ),
      articleSchema({
        headline: 'How to choose a perfume',
        description: 'Choosing a fragrance by occasion, climate and skin type.',
        path: '/guide',
      }),
    ],
  });
}

export function notFoundPage() {
  const body = `
  <div class="wrap">
    <section class="section prose" style="text-align:center;padding:4rem 0">
      <h1>Page not found</h1>
      <p>That page doesn't exist. Try the <a href="/">shop</a> or browse
      <a href="/fragrances">all fragrances</a>.</p>
    </section>
  </div>`;
  return layout({
    title: 'Page not found — Sarkar Perfumes',
    description: 'The page you were looking for does not exist.',
    canonical: '/404',
    body,
  });
}
