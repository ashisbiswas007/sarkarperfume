// Legal pages. Written to match how this site actually operates: an
// independent storefront that earns Amazon affiliate commission, run by
// Abhijit Sarkar and named after him.
//
// Covers the Amazon Associates Operating Agreement disclosure requirement,
// the FTC Endorsement Guides, ASCI's Guidelines for Influencer Advertising in
// Digital Media, and India's Digital Personal Data Protection Act 2023.
// Not legal advice - have a lawyer read them before relying on them.

import { layout, esc } from './layout.js';
import { breadcrumbs } from './components.js';
import { config, gaEnabled } from '../config.js';
import { breadcrumbSchema } from '../seo.js';

function legalPage({ title, metaTitle, description, path, body }) {
  const trail = [{ href: '/', label: 'Shop' }, { label: title }];
  const html = `
  <div class="wrap narrow">
    ${breadcrumbs(trail)}
    <article class="legal prose">
      <h1>${esc(title)}</h1>
      <p class="updated">Last updated: 8 August 2026</p>
      ${body}
    </article>
  </div>`;

  return layout({
    title: metaTitle || `${title} — ${config.siteName}`,
    description,
    canonical: path,
    body: html,
    schemas: [breadcrumbSchema(trail)],
  });
}

/* ------------------------------------------------ affiliate disclosure */

export function affiliateDisclosurePage() {
  return legalPage({
    title: 'Affiliate disclosure',
    metaTitle: 'Affiliate Disclosure — Sarkar Perfumes',
    description:
      'How Sarkar Perfumes makes money: Amazon Associates commission, disclosed in full. What we earn, what it costs you, and why we do not set prices.',
    path: '/affiliate-disclosure',
    body: `
      <div class="callout callout-key">
        <p><strong>${esc(config.amazonDisclosure)}</strong></p>
      </div>

      <h2>The short version</h2>
      <p>
        Product links on this site go to Amazon. If you buy through one, Amazon pays us a small
        commission. <strong>You pay exactly the same price</strong> — it comes out of Amazon's
        margin, not your pocket, and nothing is added to your total.
      </p>
      <p>That is how the site is funded. There is no other revenue.</p>

      <h2>Amazon Associates</h2>
      <p>
        ${esc(config.domain)} is a participant in the Amazon Associates Program, an affiliate
        advertising programme designed to provide a means for sites to earn advertising fees by
        advertising and linking to Amazon. Amazon and the Amazon logo are trademarks of
        Amazon.com, Inc. or its affiliates.
      </p>
      <p>
        We use Amazon affiliate links only — no display ads, no sponsored posts, no payment from
        brands for placement, and no other affiliate networks.
      </p>

      <h2>How links are labelled</h2>
      <ul>
        <li>Every buy button carries an <span class="ad-tag">Ad</span> label and an affiliate
            note directly beside it, so you see it before you click.</li>
        <li>Affiliate links are tagged <code>rel="sponsored nofollow"</code>, which is how Google
            requires paid and affiliate links to be marked.</li>
        <li>Links go straight to Amazon and open in a new tab. We do not cloak, mask or redirect
            them through another domain — hover any button and you will see the real Amazon
            address.</li>
      </ul>
      <p>
        This follows the US Federal Trade Commission's Endorsement Guides and, in India, the
        Advertising Standards Council of India's Guidelines for Influencer Advertising in Digital
        Media.
      </p>

      <h2>About the prices you see</h2>
      <p>
        We do not set prices — Amazon does, and they change often. Where we show a price, it is
        the price we recorded on the date shown next to it.
      </p>
      <p>
        <strong>${esc(config.priceDisclaimer)}</strong> Always check the figure on the Amazon
        listing before you order.
      </p>

      <h2>Does commission affect what we recommend?</h2>
      <p>
        We earn a similar percentage across the products we list, so there is no financial reason
        to push one over another. Every product page includes a "what doesn't work" section, and
        we say plainly when something is the wrong choice for a situation. A catalogue with no
        criticism in it is an advertisement, and nobody comes back to one.
      </p>
      <p>
        We have not been paid, sponsored or gifted product by Sarkar, by Bhuvan Bam, by IPLIX
        Media, or by any other brand listed here.
      </p>

      <h2>We are not the seller</h2>
      <p>
        ${esc(config.domain)} holds no stock, takes no payments and ships nothing. When you click
        through, your purchase is a contract between you, Amazon and the seller on that listing.
        Payment, delivery, authenticity, warranty, returns and refunds are their responsibility
        under Amazon's terms. If something goes wrong with an order, Amazon customer service is
        who can help — we have no access to it.
      </p>

      <p>Questions: <a href="mailto:${esc(config.owner.email)}">${esc(config.owner.email)}</a></p>`,
  });
}

/* ------------------------------------------------------------ disclaimer */

export function disclaimerPage() {
  return legalPage({
    title: 'Disclaimer & trademarks',
    metaTitle: 'Disclaimer & Trademarks — Sarkar Perfumes',
    description:
      'Trademark attribution, brand independence and the limits of the product information on Sarkar Perfumes.',
    path: '/disclaimer',
    body: `
      <div class="callout callout-warn">
        <p><strong>We are not affiliated with the brands we list.</strong>
        ${esc(config.independenceNotice)}</p>
      </div>

      <h2>About the name</h2>
      <p>
        Sarkar Perfumes is named after its founder, <strong>Abhijit Sarkar</strong>. It is an
        independent storefront listing fragrances from many brands.
      </p>
      <p>
        Among the products listed is the fragrance range from the brand <em>Sarkar</em>, founded
        by Bhuvan Bam, Neel Gogia, Rohit Raj and Jag Chima. <strong>The two are unconnected.</strong>
        This site is not that brand's website, store, or an authorised retailer for it, and
        nothing here should be read as suggesting otherwise. That brand's official website is
        operated separately by its owners — for official brand communications or customer
        service, go there.
      </p>

      <h2>Trademarks</h2>
      <p>
        All brand names, product names, logos and trademarks referenced on this site are the
        property of their respective owners. They appear here solely to identify the products
        being listed and discussed — nominative or referential use. We claim no rights in any
        third-party trademark, we do not reproduce brand logos or brand-owned photography, and we
        do not suggest affiliation with or endorsement by any trademark owner.
      </p>
      <p>
        Trademark owners with a concern about how a mark is used here can write to
        <a href="mailto:${esc(config.owner.email)}">${esc(config.owner.email)}</a> and we will
        respond promptly.
      </p>

      <h2>Product information</h2>
      <p>
        Specifications — fragrance notes, concentration, longevity, country of formulation and
        IFRA compliance — are reproduced as published by the manufacturers. We have not
        laboratory-tested them and cannot independently confirm them. Formulations, packaging and
        availability change without notice. Always confirm details on the Amazon listing before
        you buy.
      </p>
      <p>
        Where a product description reflects our own view rather than manufacturer information,
        it is opinion. Perfume behaves differently on different skin chemistry and in different
        climates — two people can wear the same fragrance and honestly describe it differently.
      </p>

      <h2>Not professional advice</h2>
      <p>
        Nothing here is medical, dermatological or safety advice. Fragrance can cause allergic
        reactions, contact dermatitis and photosensitivity. If you have sensitive skin, a known
        fragrance allergy, are pregnant, or are buying for a child, check the product's
        ingredient list and consult a qualified professional. Always patch test.
      </p>

      <h2>No warranty</h2>
      <p>
        This site is provided "as is". We make no warranty that its information is complete,
        current or error-free, and we accept no liability for decisions made on the basis of it.
        Links to Amazon and other external sites are provided for convenience; we do not control
        those sites and are not responsible for their content, pricing or policies.
      </p>`,
  });
}

/* --------------------------------------------------------------- privacy */

export function privacyPage() {
  return legalPage({
    title: 'Privacy policy',
    metaTitle: 'Privacy Policy — Sarkar Perfumes',
    description:
      'How Sarkar Perfumes handles your data: no cookies, no third-party trackers, no personal data sold. Explained in plain language.',
    path: '/privacy',
    body: `
      <div class="callout callout-key">
        <p><strong>The short version:</strong> ${
          gaEnabled
            ? 'we use Google Analytics, and it only loads if you accept it. Decline and no ' +
              'cookies are set at all. We never sell or share your data.'
            : 'we set no cookies, run no third-party trackers, and never sell or share your ' +
              'data. We count anonymous page views and button clicks so we know which products ' +
              'people want. That is all.'
        }</p>
      </div>

      <h2>Who is responsible</h2>
      <p>
        ${esc(config.domain)} is operated by ${esc(config.owner.name)}. For any privacy question
        or request: <a href="mailto:${esc(config.owner.email)}">${esc(config.owner.email)}</a>.
      </p>

      <h2>Cookies</h2>
      ${
        gaEnabled
          ? `<p>
               This site uses <strong>Google Analytics</strong>, which sets cookies to recognise
               returning visitors and measure which pages are read. It is the only third-party
               service on the site — no advertising cookies, no social pixels, no remarketing.
             </p>
             <p>
               <strong>It does not load until you accept it.</strong> The first time you visit you
               are asked, and Google's script is only fetched if you choose Accept. If you decline,
               nothing is loaded and no cookies are set — your choice is remembered in your
               browser's local storage, which is not a cookie and is never sent to us or anyone
               else. The site behaves identically either way.
             </p>
             <p>
               To change your mind, clear this site's data in your browser and you will be asked
               again. Google's own handling of the data it collects is covered by Google's privacy
               policy, not ours.
             </p>
             <p>
               Separately, one session cookie exists on the private admin login, which only the
               site owner ever sees.
             </p>`
          : `<p>
               This site sets <strong>no cookies</strong> on visitors' devices. No advertising
               cookies, no analytics cookies, no social pixels, no Google Analytics. Nothing is
               written to your browser's local storage either. That is why there is no cookie
               consent banner — there is nothing to consent to. (One session cookie exists on the
               private admin login, which only the site owner sees.)
             </p>`
      }

      <h2>What we measure</h2>
      <p>For each page view we record: which page, when, the referring website's domain (for
      example "google.com", not the full URL or your search terms), whether the device is broadly
      mobile or desktop, whether a buy button was clicked and for which product, and a rotating
      anonymous visitor identifier.</p>

      <h3>The anonymous identifier</h3>
      <p>
        To distinguish one visitor from two we combine your IP address and browser user-agent
        with a secret key and the current date, then run it through a one-way SHA-256 hash. Only
        the hash is stored.
      </p>
      <p>
        <strong>Your IP address is never written to disk.</strong> The hash cannot be reversed,
        and because the date is part of the input, the identifier changes completely every 24
        hours — so it cannot follow you across days, let alone across other websites.
      </p>

      <h2>What we do not collect</h2>
      <ul>
        <li>Names, emails, phone numbers or addresses — there is no signup, newsletter or contact
            form on this site.</li>
        <li>Payment or card details. We never handle payments; purchases happen on Amazon.</li>
        <li>Your IP address, in stored form.</li>
        <li>Anything about you from other sites, data brokers or social networks.</li>
      </ul>

      <h2>Who we share it with</h2>
      <p>
        Our own analytics data is never sold, rented, traded or shared. It sits on our own server
        and is used to decide which products to feature.
      </p>
      ${
        gaEnabled
          ? `<p>
               If you accepted Google Analytics, the data that service collects goes to Google and
               is governed by Google's terms, not ours. We can see the reports; we do not sell or
               pass them to anyone else. Declining means Google receives nothing.
             </p>`
          : ''
      }

      <h2>When you click through to Amazon</h2>
      <p>
        You leave this site and arrive on Amazon with our affiliate tag in the URL, which tells
        Amazon the visit came from us so commission is credited correctly.
      </p>
      <p>
        From that point <strong>Amazon's privacy policy applies, not ours</strong>. Amazon sets
        its own cookies and does its own tracking, which we neither control nor see. We never
        receive your name, address, payment details or order contents — only anonymous aggregated
        reports of items ordered and commission earned.
      </p>

      <h2>Retention</h2>
      <p>
        Analytics events are kept for up to 24 months, then deleted. Because the visitor
        identifier rotates daily, older records cannot be linked to newer ones anyway.
      </p>

      <h2>Your rights</h2>
      <p>
        Under India's Digital Personal Data Protection Act 2023 — and, where applicable, the EU
        and UK GDPR — you have rights to access, correct and erase personal data held about you.
        In practice we hold nothing that identifies you, so there is generally nothing to retrieve
        or erase. If you believe otherwise, contact us and we will respond within 30 days.
      </p>

      <h2>Children</h2>
      <p>This site is not directed at children under 13 and we do not knowingly collect data from them.</p>`,
  });
}

/* ----------------------------------------------------------------- terms */

export function termsPage() {
  return legalPage({
    title: 'Terms of use',
    metaTitle: 'Terms of Use — Sarkar Perfumes',
    description:
      'Terms of use for sarkarperfume.com: acceptable use, intellectual property, limitation of liability and governing law.',
    path: '/terms',
    body: `
      <p>By using ${esc(config.domain)} you agree to these terms. If you do not agree, please do
      not use the site.</p>

      <h2>1. What this site is</h2>
      <p>
        ${esc(config.domain)} is an independent product catalogue operated by
        ${esc(config.owner.name)}. It lists fragrances and links to third-party retailers.
        <strong>It is not a shop.</strong> No products are sold here, no payments are taken and
        no orders are fulfilled.
      </p>

      <h2>2. Affiliate relationship</h2>
      <p>
        This site earns commission through the Amazon Associates Program.
        ${esc(config.amazonDisclosure)} Full detail is in our
        <a href="/affiliate-disclosure">affiliate disclosure</a>, which forms part of these terms.
      </p>

      <h2>3. No affiliation with the brands listed</h2>
      <p>
        ${esc(config.independenceNotice)} See the
        <a href="/disclaimer">disclaimer and trademark notice</a> for the full statement.
      </p>

      <h2>4. Purchases happen on Amazon</h2>
      <p>
        Any purchase you make after following a link is a contract between you and that retailer
        and seller, on their terms. We are not a party to it and are not responsible for pricing,
        stock, authenticity, delivery, warranty, returns or refunds.
      </p>

      <h2>5. Prices</h2>
      <p>
        Prices shown are those we recorded on the date displayed beside them and are indicative
        only. ${esc(config.priceDisclaimer)}
      </p>

      <h2>6. Content and intellectual property</h2>
      <p>
        Original text and design on this site is © ${new Date().getFullYear()}
        ${esc(config.owner.name)}. You may quote short extracts with attribution and a link back.
        You may not republish substantial portions, scrape the site in bulk, or use its content to
        train machine learning models without written permission. Third-party trademarks remain
        the property of their owners.
      </p>

      <h2>7. Acceptable use</h2>
      <p>You agree not to use the site unlawfully; attempt unauthorised access to it, its server
      or its administration area; interfere with its operation, including through automated
      scraping that places unreasonable load on it; or artificially generate clicks on affiliate
      links, which breaches Amazon's programme rules as well as these terms.</p>

      <h2>8. No warranty</h2>
      <p>
        The site and its content are provided "as is" and "as available", without warranty of any
        kind. We do not warrant that content is accurate, complete or current, or that the site
        will be uninterrupted or error-free.
      </p>

      <h2>9. Limitation of liability</h2>
      <p>
        To the fullest extent permitted by law, ${esc(config.owner.name)} and
        ${esc(config.domain)} accept no liability for any loss or damage arising from your use of
        this site, reliance on its content, or any purchase made from a third party after
        following a link from it. Nothing excludes liability that cannot lawfully be excluded.
      </p>

      <h2>10. Changes and governing law</h2>
      <p>
        We may update these terms; the version published here at the time you use the site
        applies. These terms are governed by the laws of India, and the courts of India have
        exclusive jurisdiction over any dispute arising from them.
      </p>

      <p>Contact: <a href="mailto:${esc(config.owner.email)}">${esc(config.owner.email)}</a></p>`,
  });
}

/* ----------------------------------------------------------------- about */

export function aboutPage() {
  return legalPage({
    title: 'About',
    metaTitle: 'About Sarkar Perfumes — Founded by Abhijit Sarkar',
    description:
      'Sarkar Perfumes is an independent fragrance catalogue run by Abhijit Sarkar. How products are chosen, and how the site makes money.',
    path: '/about',
    body: `
      <h2>What this is</h2>
      <p>
        Sarkar Perfumes is an independent fragrance catalogue run by
        <strong>${esc(config.owner.name)}</strong>. The name is his — it is a family name, not a
        brand name borrowed from anywhere.
      </p>
      <p>
        The idea is straightforward: a small, hand-picked list of fragrances that are genuinely
        worth the money, with honest notes on what each one is good for, and a direct link to buy
        it on Amazon. No endless catalogue of everything, no filler, no fake urgency.
      </p>

      <h2>How products get chosen</h2>
      <p>
        Every product here is listed because it is worth considering at its price — either it
        performs above its bracket, or it does something distinctive, or it is simply the best
        version of a category. Each one gets a description of what it smells like, who it suits,
        and a plain list of what does not work about it.
      </p>
      <p>
        Where a description is based on the published composition rather than wearing the
        fragrance ourselves, the product page says so. We do not invent wear-test impressions and
        we do not publish ratings we have not genuinely given — inventing either is illegal under
        the FTC's rules on fake reviews and worthless to you anyway.
      </p>

      <h2>How it makes money</h2>
      <p>
        Amazon affiliate commission, and nothing else. ${esc(config.amazonDisclosure)} If you buy
        through a link here, we earn a small percentage and you pay exactly the price you would
        have paid anyway. Full detail in the
        <a href="/affiliate-disclosure">affiliate disclosure</a>.
      </p>
      <p>
        No sponsored placements, no paid listings, no free product from brands in exchange for
        coverage. If that ever changes it will be disclosed on the product in question.
      </p>

      <div class="callout callout-warn">
        <p><strong>A note on the name.</strong> There is a separate fragrance brand called
        <em>Sarkar</em>, founded by Bhuvan Bam and partners. We list their products, as we list
        many brands, but we are not them and are not connected to them. See the
        <a href="/disclaimer">trademark notice</a>.</p>
      </div>

      <h2>Corrections</h2>
      <p>
        If something here is wrong — a note listed incorrectly, a specification out of date, a
        price long stale — tell us and we will fix it.
      </p>
      <p>Contact: <a href="mailto:${esc(config.owner.email)}">${esc(config.owner.email)}</a></p>`,
  });
}
