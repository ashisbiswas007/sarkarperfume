import { layout, esc } from './layout.js';
import { buyBox, breadcrumbs, noteList, productCard, faqBlock, methodologyNote } from './components.js';
import { config, hasLiveLink } from '../config.js';
import {
  websiteSchema, organizationSchema, breadcrumbSchema, faqSchema,
  productReviewSchema, itemListSchema, articleSchema,
} from '../seo.js';

const BRAND_FACTS = {
  founders: 'Bhuvan Bam, Neel Gogia, Rohit Raj and Jag Chima',
  launched: 'August 2026',
  concentration: '25% oil concentration',
};

/** Compact comparison table reused on several pages. */
function comparisonTable(products) {
  const rows = products
    .map(
      (p) => `
    <tr>
      <th scope="row"><a href="/perfume/${esc(p.slug)}">${esc(p.name)}</a></th>
      <td>${esc(p.family)}</td>
      <td>${esc((p.notes.top || []).join(', '))}</td>
      <td>${esc((p.notes.base || []).join(', '))}</td>
      <td>${esc(p.longevity.replace('Brand states up to ', ''))}</td>
      <td>${esc(p.bestFor)}</td>
    </tr>`
    )
    .join('');

  return `
  <div class="table-scroll">
    <table class="compare-table">
      <caption>Sarkar perfumes compared — scent family, key notes and what each is for</caption>
      <thead>
        <tr>
          <th scope="col">Perfume</th>
          <th scope="col">Family</th>
          <th scope="col">Opens with</th>
          <th scope="col">Dries down to</th>
          <th scope="col">Longevity<span class="th-note">(brand claim)</span></th>
          <th scope="col">Best for</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  </div>`;
}

const HOME_FAQ = [
  {
    q: 'What is Sarkar perfume?',
    a: `Sarkar is a premium Indian fragrance brand launched in ${BRAND_FACTS.launched} by ${BRAND_FACTS.founders}. Its debut collection is four unisex parfums — Orion, Noble, Throne and Regal — each at ${BRAND_FACTS.concentration} and compliant with IFRA standards. Orion, Noble and Throne were formulated in France; Regal was developed in Spain.`,
  },
  {
    q: 'Is Sarkar perfume by Bhuvan Bam?',
    a: 'Yes. Bhuvan Bam is a co-founder of Sarkar alongside Neel Gogia, Rohit Raj and Jag Chima. The brand was developed over roughly three years before launching, and is positioned between mass-market body sprays and high-priced niche perfumery.',
  },
  {
    q: 'Which Sarkar perfume is best?',
    a: 'It depends on the occasion, not on quality. Orion is the most versatile everyday pick and the safest blind buy. Noble is the office and meetings scent. Throne is the boldest, built for evenings and cooler weather. Regal is the oud, made for weddings and formal occasions.',
  },
  {
    q: 'How many Sarkar perfumes are there?',
    a: 'Four in the launch collection: Orion, Noble, Throne and Regal. All are 100 ml unisex parfums at 25% oil concentration.',
  },
  {
    q: 'Are Sarkar perfumes unisex?',
    a: 'Yes — all four are marketed as unisex rather than split into men’s and women’s lines.',
  },
  {
    q: 'Where can I buy Sarkar perfume?',
    a: 'Sarkar perfumes are sold on the brand’s own website, on Amazon and on Flipkart. This site links to Amazon listings, where you can check current price and availability. We are not a store and do not sell perfume ourselves.',
  },
  {
    q: 'How long do Sarkar perfumes last?',
    a: 'The brand states up to 8 hours for Orion and Noble, and up to 10 hours for Throne and Regal. Real longevity always varies with skin type, weather and how much you apply — the warm, resinous compositions (Throne, Regal) typically outlast the fresh citrus ones.',
  },
];

/* ------------------------------------------------------------------ home */

export function homePage(sarkar, others) {
  const cards = sarkar.map(productCard).join('');
  const othersSection = others.length
    ? `
    <section class="section">
      <h2>Other perfumes we rate in this price range</h2>
      <p class="section-intro">Sarkar is not the only option at this price. These are the
      alternatives worth putting on your shortlist before you decide.</p>
      <div class="card-grid">${others.map(productCard).join('')}</div>
    </section>`
    : '';

  const body = `
  <section class="hero">
    <div class="wrap">
      <p class="eyebrow">Independent review · Updated August 2026</p>
      <h1>Sarkar Perfume: all four fragrances from Bhuvan Bam's brand, reviewed</h1>
      <p class="lede">
        Sarkar launched in ${esc(BRAND_FACTS.launched)} with four unisex parfums —
        <a href="/perfume/sarkar-orion">Orion</a>, <a href="/perfume/sarkar-noble">Noble</a>,
        <a href="/perfume/sarkar-throne">Throne</a> and <a href="/perfume/sarkar-regal">Regal</a> —
        each 100 ml at ${esc(BRAND_FACTS.concentration)}. This is an independent breakdown of
        what each one actually smells like, who it suits, and which to buy first.
      </p>
      <div class="hero-actions">
        <a class="btn btn-primary" href="#which">Which one should I buy?</a>
        <a class="btn btn-ghost" href="/compare">Compare all four</a>
      </div>
      <p class="hero-note">
        Independent and fan-run. Not the official Sarkar store — we review, we don't sell.
      </p>
    </div>
  </section>

  <div class="wrap">
    <section class="section answer-box" id="which">
      <h2>Which Sarkar perfume should you buy?</h2>
      <p class="answer-lead">Short answer, by occasion:</p>
      <ul class="answer-list">
        <li><strong><a href="/perfume/sarkar-orion">Orion</a></strong> — buy this first if you
          want one perfume for everything. Lemon and lavender over sandalwood and musk. The
          safest blind buy of the four.</li>
        <li><strong><a href="/perfume/sarkar-noble">Noble</a></strong> — the work scent. Dry
          citrus, pepper and cardamom over cedarwood. Composed, and it holds up in humidity.</li>
        <li><strong><a href="/perfume/sarkar-throne">Throne</a></strong> — the statement one,
          and the priciest. Spiced fruit into soft leather and vanilla. Evenings and cold weather.</li>
        <li><strong><a href="/perfume/sarkar-regal">Regal</a></strong> — the oud. Saffron,
          labdanum, amber and leather. Weddings and black-tie.</li>
      </ul>
      <p class="answer-foot">Still deciding? The <a href="/buying-guide">buying guide</a> walks
      through it by skin type, climate and occasion.</p>
    </section>

    <section class="section">
      <h2>Sarkar perfumes at a glance</h2>
      ${comparisonTable(sarkar)}
      <p class="table-foot">Longevity figures are the brand's own claims, not measured results.
      <a href="/compare">See the full side-by-side comparison →</a></p>
    </section>

    <section class="section">
      <h2>The four Sarkar fragrances, reviewed</h2>
      <div class="card-grid">${cards}</div>
    </section>

    <section class="section prose">
      <h2>What is Sarkar, and why does it matter?</h2>
      <p>
        Sarkar is a premium Indian fragrance label founded by ${esc(BRAND_FACTS.founders)}, and
        launched publicly in ${esc(BRAND_FACTS.launched)} after roughly three years of quiet
        development. Bhuvan Bam is the name that gets the attention, but the more interesting
        part of the story is the positioning.
      </p>
      <p>
        The Indian fragrance market has a well-known gap in the middle. At the budget end you are
        buying deodorants and body sprays with low oil content that disappear within an hour. At
        the top end you are into imported designer and niche territory, priced accordingly.
        Between those two poles there has historically been very little that is genuinely well made.
      </p>
      <p>
        Sarkar aims directly at that gap: parfum-strength concentration at ${esc(BRAND_FACTS.concentration)},
        formulations developed in France and Spain, IFRA compliance, and 100 ml bottles pitched
        well below imported designer territory. Whether the execution matches the ambition is what
        the individual reviews on this site work through, fragrance by fragrance.
      </p>
      <p>
        The concentration claim is the one worth understanding. Most mainstream "eau de parfum"
        sits around 15–20% aromatic compound; eau de toilette is nearer 10%. A stated 25% is
        genuinely parfum territory, and it is the single biggest driver of how long a fragrance
        lasts on skin. It also means you need fewer sprays — two is usually plenty.
      </p>
    </section>

    ${othersSection}

    ${faqBlock(HOME_FAQ, 'Sarkar perfume: common questions')}

    <section class="section trust">
      <h2>Who writes this site</h2>
      <p>
        ${esc(config.siteName)} is written by ${esc(config.owner.name)}, an independent fragrance
        reviewer. This is a fan-run editorial site, not a shop and not a brand channel. We have no
        commercial relationship with Sarkar, we were not given product, and nobody reviews our
        copy before it goes up.
      </p>
      <p>
        The site is funded by Amazon affiliate commissions: if you click through and buy, we earn
        a small percentage and you pay exactly the same price. That is the entire business model,
        and it is disclosed on every page. It does not buy a good review —
        <a href="/about">here is how we work</a>.
      </p>
    </section>
  </div>`;

  return layout({
    title: 'Sarkar Perfume Review 2026 — All 4 Bhuvan Bam Fragrances Compared',
    description:
      'Independent review of every Sarkar perfume by Bhuvan Bam — Orion, Noble, Throne and Regal. Notes, longevity, who each suits, and which to buy first.',
    canonical: '/',
    body,
    schemas: [
      websiteSchema(),
      organizationSchema(),
      faqSchema(HOME_FAQ),
      itemListSchema(sarkar, 'Sarkar perfumes'),
    ],
  });
}

/* ------------------------------------------------------- product review */

export function productPage(product, siblings) {
  const trail = [
    { href: '/', label: 'Home' },
    { href: '/sarkar-perfumes', label: 'Sarkar perfumes' },
    { label: `${product.brand} ${product.name}` },
  ];

  const analysis = (product.analysis || []).map((p) => `<p>${esc(p)}</p>`).join('');
  const pros = (product.pros || []).map((p) => `<li>${esc(p)}</li>`).join('');
  const cons = (product.cons || []).map((c) => `<li>${esc(c)}</li>`).join('');

  const handsOn = (product.handsOnReview || '').trim()
    ? `<section class="section prose hands-on">
         <h2>Wearing it: hands-on notes</h2>
         ${product.handsOnReview
           .split(/\n{2,}/)
           .map((p) => `<p>${esc(p.trim())}</p>`)
           .join('')}
       </section>`
    : '';

  const related = siblings
    .filter((p) => p.slug !== product.slug)
    .map(
      (p) => `<li><a href="/perfume/${esc(p.slug)}"><strong>${esc(p.name)}</strong>
        <span>${esc(p.tagline)}</span></a></li>`
    )
    .join('');

  const body = `
  <div class="wrap">
    ${breadcrumbs(trail)}

    <article class="review">
      <header class="review-head">
        <p class="eyebrow">${esc(product.brand)} · Review by ${esc(config.owner.name)}</p>
        <h1>${esc(product.brand)} ${esc(product.name)} review — ${esc(product.tagline)}</h1>
        <p class="lede">${esc(product.summary)}</p>
        ${methodologyNote(product)}
      </header>

      <div class="review-grid">
        <div class="review-main">
          <section class="section">
            <h2>The notes</h2>
            ${noteList(product.notes)}
          </section>

          <section class="section prose">
            <h2>What ${esc(product.name)} actually smells like</h2>
            ${analysis}
          </section>

          ${handsOn}

          <section class="section">
            <h2>Pros and cons</h2>
            <div class="proscons">
              <div class="pros"><h3>What works</h3><ul>${pros}</ul></div>
              <div class="cons"><h3>What doesn't</h3><ul>${cons}</ul></div>
            </div>
          </section>

          <section class="section verdict">
            <h2>Verdict</h2>
            <p><strong>Best for:</strong> ${esc(product.bestFor)}</p>
            <p><strong>Season:</strong> ${esc(product.season)}</p>
            <p><strong>Occasions:</strong> ${esc((product.occasions || []).join(' · '))}</p>
            ${buyBox(product, { variant: 'compact' })}
          </section>

          ${faqBlock(product.faq, `${product.brand} ${product.name}: common questions`)}
        </div>

        <div class="review-side">
          ${buyBox(product)}

          <div class="specbox">
            <h3>Specifications</h3>
            <dl>
              <dt>Brand</dt><dd>${esc(product.brand)}</dd>
              <dt>Size</dt><dd>${esc(product.size)}</dd>
              <dt>Concentration</dt><dd>${esc(product.concentration)}</dd>
              <dt>Family</dt><dd>${esc(product.family)}</dd>
              <dt>Origin</dt><dd>${esc(product.origin)}</dd>
              <dt>Longevity</dt><dd>${esc(product.longevity)}</dd>
              <dt>Season</dt><dd>${esc(product.season)}</dd>
            </dl>
            <p class="specbox-note">Specifications as published by the brand.</p>
          </div>

          <div class="relatedbox">
            <h3>The rest of the range</h3>
            <ul class="related">${related}</ul>
            <p><a href="/compare">Compare all four side by side →</a></p>
          </div>
        </div>
      </div>
    </article>
  </div>`;

  const schemas = [
    productReviewSchema(product),
    breadcrumbSchema(trail),
    faqSchema(product.faq),
  ].filter(Boolean);

  return layout({
    title: `${product.brand} ${product.name} Review — Notes, Longevity & Who It Suits`,
    description: product.summary.slice(0, 155),
    canonical: `/perfume/${product.slug}`,
    ogType: 'article',
    body,
    schemas,
  });
}

/* ---------------------------------------------------------- collection */

export function collectionPage(sarkar, others) {
  const trail = [{ href: '/', label: 'Home' }, { label: 'All Sarkar perfumes' }];

  const body = `
  <div class="wrap">
    ${breadcrumbs(trail)}
    <header class="page-head">
      <h1>All Sarkar perfumes</h1>
      <p class="lede">Every fragrance in the Sarkar line, reviewed individually. Four in the
      launch collection, all 100 ml unisex parfums at ${esc(BRAND_FACTS.concentration)}.</p>
    </header>

    <section class="section">
      ${comparisonTable(sarkar)}
    </section>

    <section class="section">
      <div class="card-grid">${sarkar.map(productCard).join('')}</div>
    </section>

    ${
      others.length
        ? `<section class="section">
             <h2>Other perfumes we review</h2>
             <div class="card-grid">${others.map(productCard).join('')}</div>
           </section>`
        : ''
    }
  </div>`;

  return layout({
    title: 'All Sarkar Perfumes — Orion, Noble, Throne & Regal Reviewed',
    description:
      'Every perfume in the Sarkar range reviewed: Orion, Noble, Throne and Regal. Scent notes, longevity, occasions and which one to buy.',
    canonical: '/sarkar-perfumes',
    body,
    schemas: [breadcrumbSchema(trail), itemListSchema(sarkar, 'All Sarkar perfumes')],
  });
}

/* ------------------------------------------------------------- compare */

const COMPARE_FAQ = [
  {
    q: 'Sarkar Orion or Noble?',
    a: 'Both are fresh daytime scents and owning both is redundant. Orion is softer, with lavender, rose and a sandalwood base — the versatile everyday choice. Noble is drier and spicier, with eucalyptus, pepper and cedarwood — the sharper, more formal office choice.',
  },
  {
    q: 'Sarkar Throne or Regal?',
    a: 'Both are warm evening scents on a shared amber-leather-musk base. Throne opens with spiced fruit and settles into soft leather and vanilla — social evenings, dates, drives. Regal opens with oud and labdanum and stays formal throughout — weddings and black-tie.',
  },
  {
    q: 'Which Sarkar perfume lasts the longest?',
    a: 'Throne and Regal, both claimed at up to 10 hours versus 8 for Orion and Noble. That tracks with their compositions: amber, oud, leather and patchouli are heavy, slow-evaporating materials, while citrus and aromatic notes are volatile by nature.',
  },
  {
    q: 'If I only buy one Sarkar perfume, which should it be?',
    a: 'Orion, unless you have a specific occasion in mind. It is the most versatile and the least likely to be wrong for a situation. Buy Throne or Regal only if you already know you want an evening or formal fragrance.',
  },
];

export function comparePage(sarkar) {
  const trail = [{ href: '/', label: 'Home' }, { label: 'Compare' }];

  const detailRows = sarkar
    .map(
      (p) => `
    <div class="compare-card">
      <h3><a href="/perfume/${esc(p.slug)}">${esc(p.name)}</a></h3>
      <p class="compare-tagline">${esc(p.tagline)}</p>
      ${noteList(p.notes)}
      <dl class="compare-dl">
        <dt>Family</dt><dd>${esc(p.family)}</dd>
        <dt>Longevity</dt><dd>${esc(p.longevity)}</dd>
        <dt>Season</dt><dd>${esc(p.season)}</dd>
        <dt>Origin</dt><dd>${esc(p.origin)}</dd>
        <dt>Best for</dt><dd>${esc(p.bestFor)}</dd>
      </dl>
      ${buyBox(p, { variant: 'compact' })}
    </div>`
    )
    .join('');

  const body = `
  <div class="wrap">
    ${breadcrumbs(trail)}
    <header class="page-head">
      <h1>Sarkar perfume comparison: Orion vs Noble vs Throne vs Regal</h1>
      <p class="lede">All four side by side — notes, longevity, season and occasion — so you can
      pick one without smelling them first.</p>
    </header>

    <section class="section">${comparisonTable(sarkar)}</section>

    <section class="section prose">
      <h2>How the four split</h2>
      <p>
        The range divides cleanly in two. <strong>Orion and Noble</strong> are the daytime pair:
        citrus-led, dry, close-wearing, built for heat and for rooms where you should not be the
        loudest thing in them. <strong>Throne and Regal</strong> are the evening pair: warm,
        resinous, sharing an amber–leather–musk base, and claimed at 10 hours rather than 8.
      </p>
      <p>
        Within each pair the difference is tone. Orion is the softer and more floral of the two
        daytime scents; Noble is drier and more disciplined. Throne is the more modern and social
        of the evening pair, opening on spiced fruit; Regal is the traditional one, opening
        straight into oud with no easy introduction.
      </p>
      <p>
        The practical consequence: a two-bottle rotation covering almost everything is Orion plus
        one of Throne or Regal. Buying Orion and Noble together, or Throne and Regal together,
        gives you a lot of overlap.
      </p>
    </section>

    <section class="section">
      <h2>Each one in detail</h2>
      <div class="compare-grid">${detailRows}</div>
    </section>

    ${faqBlock(COMPARE_FAQ, 'Choosing between them')}
  </div>`;

  return layout({
    title: 'Sarkar Perfume Comparison — Orion vs Noble vs Throne vs Regal',
    description:
      'Sarkar perfumes compared side by side: Orion vs Noble vs Throne vs Regal. Notes, longevity, season and which one to buy for which occasion.',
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

/* -------------------------------------------------------- buying guide */

const GUIDE_FAQ = [
  {
    q: 'How many sprays of a 25% parfum should I use?',
    a: 'Two, maybe three. At parfum concentration the usual four-to-six sprays people apply to an eau de toilette will be overwhelming. Neck and wrists, from about 15–20 cm away, and let it dry rather than rubbing it in.',
  },
  {
    q: 'Does perfume last less on dry skin?',
    a: 'Yes, noticeably. Fragrance oil binds to moisture and skin lipids, so dry skin sheds it faster. Applying an unscented moisturiser first is the single most effective way to extend longevity, and costs nothing.',
  },
  {
    q: 'Should I store perfume in the bathroom?',
    a: 'No. Heat, humidity and light are what degrade fragrance oils. A bathroom shelf is the worst place in the house. A drawer or a cupboard away from a window will keep a bottle good for years.',
  },
  {
    q: 'Is a higher oil concentration always better?',
    a: 'It means longer wear, not better quality. A 25% concentration of a mediocre accord is still mediocre — just for longer. Concentration tells you about performance; the materials and composition tell you about quality.',
  },
];

export function buyingGuidePage(sarkar) {
  const trail = [{ href: '/', label: 'Home' }, { label: 'Buying guide' }];

  const body = `
  <div class="wrap">
    ${breadcrumbs(trail)}
    <header class="page-head">
      <h1>How to choose a Sarkar perfume</h1>
      <p class="lede">Buying fragrance without smelling it first is a gamble. Here is how to
      shorten the odds — by occasion, by climate, and by how your skin behaves.</p>
    </header>

    <div class="prose section">
      <h2>Start with the occasion, not the scent</h2>
      <p>
        The most common mistake is buying the fragrance that smells most impressive on a strip
        and then discovering it is wrong for every situation you are actually in. A perfume that
        is magnificent at a December wedding is a liability in a Mumbai office in June.
      </p>
      <p>
        Work backwards instead. Where will you wear this most? If the honest answer is "the
        commute and the desk", you want something dry, close-wearing and citrus-led —
        <a href="/perfume/sarkar-noble">Noble</a>, or
        <a href="/perfume/sarkar-orion">Orion</a> if you want the same slot with a softer edge.
        If it is genuinely for evenings and events, then
        <a href="/perfume/sarkar-throne">Throne</a> and
        <a href="/perfume/sarkar-regal">Regal</a> earn their weight.
      </p>

      <h2>Then account for the climate</h2>
      <p>
        Heat amplifies fragrance. Every note projects harder and burns off faster as temperature
        rises, which is why a scent that reads elegant in a cold room can read overpowering on a
        humid afternoon. In most of India that is the default condition for a large part of the year.
      </p>
      <p>
        Practically: fresh, aromatic and citrus compositions stay transparent in heat, which is
        why Orion and Noble are the year-round picks. Amber, oud, leather and heavy resins —
        Throne and Regal — bloom in warmth and can become a lot. Save those for evenings, air
        conditioning, and the cooler months.
      </p>

      <h2>Then your skin</h2>
      <p>
        Dry skin holds fragrance poorly. Oil gives the molecules something to bind to, so drier
        skin sheds a scent measurably faster — often the real explanation when someone says a
        perfume "disappears on me" that lasts all day on someone else.
      </p>
      <p>
        The fix is unglamorous and works: apply an unscented moisturiser to the pulse points
        first, then spray onto that. It costs nothing and reliably adds hours. Do not rub your
        wrists together — the friction and heat crush the top notes and shorten the opening.
      </p>

      <h2>What 25% concentration actually buys you</h2>
      <p>
        All four Sarkar fragrances are stated at ${esc(BRAND_FACTS.concentration)}, which is
        parfum territory rather than eau de parfum. The practical effects are longer wear, a
        slower and more gradual progression through the notes, and — importantly — that you need
        fewer sprays than you are probably used to.
      </p>
      <p>
        Two sprays is the right starting point. If you apply a parfum the way you would apply a
        body spray, you will over-apply badly, and the person who notices least will be you:
        your own nose adapts to a scent within minutes while everyone else's does not.
      </p>

      <h2>Making a bottle last</h2>
      <p>
        Light, heat and air are what degrade fragrance. Keep the bottle in its box, in a drawer
        or cupboard, away from windows and radiators — and specifically not in the bathroom,
        where the shower cycles heat and humidity every day. Stored properly, a bottle stays
        good for years; on a sunny windowsill it can turn within months.
      </p>
    </div>

    <section class="section">
      <h2>Quick picks</h2>
      ${comparisonTable(sarkar)}
    </section>

    ${faqBlock(GUIDE_FAQ, 'Fragrance questions worth answering')}
  </div>`;

  return layout({
    title: 'How to Choose a Sarkar Perfume — Buying Guide for 2026',
    description:
      'A practical guide to choosing a Sarkar perfume: by occasion, climate and skin type, plus how to apply and store a 25% concentration parfum.',
    canonical: '/buying-guide',
    body,
    schemas: [
      breadcrumbSchema(trail),
      faqSchema(GUIDE_FAQ),
      articleSchema({
        headline: 'How to choose a Sarkar perfume',
        description: 'Choosing a fragrance by occasion, climate and skin type.',
        path: '/buying-guide',
      }),
    ],
  });
}

export function notFoundPage() {
  const body = `
  <div class="wrap">
    <section class="section prose" style="text-align:center;padding:4rem 0">
      <h1>Page not found</h1>
      <p>That page doesn't exist. Try the <a href="/">homepage</a> or the
      <a href="/sarkar-perfumes">full list of Sarkar perfume reviews</a>.</p>
    </section>
  </div>`;
  return layout({
    title: 'Page not found — Sarkar Perfume Review',
    description: 'The page you were looking for does not exist.',
    canonical: '/404',
    body,
  });
}
