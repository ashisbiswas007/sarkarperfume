// Legal and compliance pages.
//
// These cover, in order: the Amazon Associates Operating Agreement disclosure
// requirement, the FTC Endorsement Guides, ASCI's Guidelines for Influencer
// Advertising in Digital Media (the Indian equivalent), and India's Digital
// Personal Data Protection Act 2023.
//
// They are written to be accurate for how this site actually works. They are
// not legal advice - have a lawyer read them before you go live commercially.

import { layout, esc } from './layout.js';
import { breadcrumbs } from './components.js';
import { config } from '../config.js';
import { breadcrumbSchema } from '../seo.js';

function legalPage({ title, metaTitle, description, path, body }) {
  const trail = [{ href: '/', label: 'Home' }, { label: title }];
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
    metaTitle: 'Affiliate Disclosure — Sarkar Perfume Review',
    description:
      'How sarkarperfume.com makes money: Amazon Associates affiliate commissions, disclosed in full. What we earn, what it costs you, and how it affects our reviews.',
    path: '/affiliate-disclosure',
    body: `
      <div class="callout callout-key">
        <p><strong>${esc(config.amazonDisclosure)}</strong></p>
      </div>

      <h2>The short version</h2>
      <p>
        Some links on this site go to Amazon. If you click one and buy something, Amazon pays us
        a small percentage of the sale. <strong>You pay exactly the same price</strong> — the
        commission comes out of Amazon's margin, not out of your pocket, and nothing is added to
        your total.
      </p>
      <p>That is the entire way this site is funded. There is no other revenue.</p>

      <h2>What we participate in</h2>
      <p>
        ${esc(config.domain)} is a participant in the Amazon Associates Program, an affiliate
        advertising programme designed to provide a means for sites to earn advertising fees by
        advertising and linking to Amazon. Amazon and the Amazon logo are trademarks of
        Amazon.com, Inc. or its affiliates.
      </p>
      <p>
        We use Amazon affiliate links only. We do not run display ads, we do not take sponsored
        posts, we do not accept payment from brands for coverage, and we do not use any other
        affiliate network.
      </p>

      <h2>How we label affiliate links</h2>
      <p>Every link that can earn us a commission is marked. Specifically:</p>
      <ul>
        <li>A disclosure banner appears at the top of every page on this site, before any link.</li>
        <li>Every buy button carries an <span class="ad-tag">Ad</span> label and a plain-language
            note that it is an affiliate link, placed immediately above the button.</li>
        <li>Affiliate links are tagged <code>rel="sponsored nofollow"</code> in the HTML, which is
            how Google requires paid and affiliate links to be marked.</li>
        <li>Links open in a new tab and go directly to Amazon. We do not cloak, shorten, mask or
            redirect them through another domain — hover any buy button and you will see the real
            Amazon address it points to.</li>
      </ul>
      <p>
        This follows the US Federal Trade Commission's Endorsement Guides and, in India, the
        Advertising Standards Council of India's Guidelines for Influencer Advertising in Digital
        Media, both of which require affiliate relationships to be disclosed clearly, prominently
        and up front rather than buried in a footer.
      </p>

      <h2>Why we don't show prices</h2>
      <p>
        You will not find a single price on this site, and that is deliberate. Amazon's prices
        change constantly, and the Amazon Associates Operating Agreement permits displaying prices
        only when they are served live through Amazon's own API with a retrieval timestamp
        attached. Publishing a static or scraped price is a breach of that agreement — and it
        would mislead you, because it would be out of date within days.
      </p>
      <p>
        So we say "check price on Amazon" instead. <strong>The price and availability shown on
        ${esc(config.amazon.marketplace)} at the time you purchase is the one that applies.</strong>
      </p>

      <h2>Does the commission influence our reviews?</h2>
      <p>
        No, and here is the specific reason you can check that claim: we earn the same percentage
        whichever perfume you buy. We have no financial reason to push you toward one product over
        another, so our recommendations are made purely on which one suits your occasion, climate
        and preferences.
      </p>
      <p>
        Our reviews include criticism. Every review on this site has a "what doesn't work" section,
        and we say plainly when a fragrance is the wrong choice for a situation — including when
        the honest recommendation is that you do not need it. If a commission could buy a good
        review here, it would not be worth reading, and nobody would come back.
      </p>
      <p>
        We have not been paid, sponsored, gifted product or otherwise compensated by Sarkar, by
        Bhuvan Bam, by IPLIX Media, or by any perfume brand featured on this site.
      </p>

      <h2>We are not the seller</h2>
      <p>
        ${esc(config.domain)} does not sell perfume. We hold no stock, take no payments and ship
        nothing. When you click through to Amazon, your purchase is a contract between you, Amazon
        and the seller listed on that page. Payment, delivery, authenticity, warranty, returns and
        refunds are entirely their responsibility, governed by Amazon's terms — not ours.
      </p>
      <p>
        If something goes wrong with an order, Amazon customer service is who can help. We have no
        access to your order and no ability to act on it.
      </p>

      <h2>Questions</h2>
      <p>
        If anything here is unclear, write to
        <a href="mailto:${esc(config.owner.email)}">${esc(config.owner.email)}</a>.
        Also see our <a href="/disclaimer">disclaimer and trademark notice</a>.
      </p>`,
  });
}

/* ------------------------------------------------------------ disclaimer */

export function disclaimerPage() {
  return legalPage({
    title: 'Disclaimer & trademark notice',
    metaTitle: 'Disclaimer & Trademarks — Sarkar Perfume Review',
    description:
      'sarkarperfume.com is an independent fan-run review site, not the official Sarkar store. Trademark attribution, editorial independence and limits of our advice.',
    path: '/disclaimer',
    body: `
      <div class="callout callout-warn">
        <p><strong>This is not the official Sarkar website or store.</strong>
        ${esc(config.independenceNotice)}</p>
      </div>

      <h2>Who we are, and who we are not</h2>
      <p>
        ${esc(config.domain)} is an independent editorial site written by ${esc(config.owner.name)},
        covering the Sarkar fragrance range and other perfumes in the same segment. It exists
        because we find the products interesting and worth writing about.
      </p>
      <p>We are <strong>not</strong>:</p>
      <ul>
        <li>the Sarkar brand, or any part of it;</li>
        <li>owned by, operated by, licensed by, endorsed by or partnered with Sarkar,
            IPLIX Media, Bhuvan Bam, Neel Gogia, Rohit Raj or Jag Chima;</li>
        <li>an authorised retailer, reseller or distributor of any brand featured here;</li>
        <li>Amazon, or speaking on Amazon's behalf.</li>
      </ul>
      <p>
        The official Sarkar website is operated by the brand at its own domain. If you are looking
        for official brand communications, customer service, or to buy direct, go there — not here.
      </p>

      <h2>Trademark notice</h2>
      <p>
        "Sarkar", "Orion", "Noble", "Throne", "Regal", and all other brand names, product names,
        logos and trademarks mentioned on this site are the property of their respective owners.
      </p>
      <p>
        They appear here solely to identify and editorially discuss the products being reviewed —
        a use commonly described as nominative or referential fair use. We claim no rights in any
        third-party trademark, we do not reproduce brand logos or brand-owned photography, and we
        do not suggest any affiliation with or endorsement by any trademark owner.
      </p>
      <p>
        If you own a trademark referenced here and would like to discuss how it is used, write to
        <a href="mailto:${esc(config.owner.email)}">${esc(config.owner.email)}</a>
        and we will respond promptly.
      </p>

      <h2>How our reviews are produced</h2>
      <p>
        Where a review is based on the manufacturer's published composition and specifications
        rather than on wearing the fragrance ourselves, the review says so explicitly at the top.
        We do not invent wear-test impressions, we do not publish ratings we have not actually
        given, and we do not present manufacturer claims as verified findings.
      </p>
      <p>
        Longevity figures, oil concentration percentages, IFRA compliance and country of
        formulation are reproduced as claimed by the brand. We have not independently laboratory-
        tested them and cannot confirm them.
      </p>

      <h2>Fragrance is subjective</h2>
      <p>
        Everything here is opinion. Perfume behaves differently on different skin chemistry, in
        different climates and at different temperatures — two people can wear the same fragrance
        and honestly describe it differently. Treat our recommendations as an informed starting
        point, not a guarantee that you will like something.
      </p>

      <h2>No professional advice</h2>
      <p>
        Nothing on this site is medical, dermatological or safety advice. Fragrance can cause
        allergic reactions, contact dermatitis and photosensitivity in some people. If you have
        sensitive skin, a known fragrance allergy, are pregnant, or are buying for a child, check
        the ingredient list on the product and consult a qualified professional. Always patch test.
      </p>

      <h2>Accuracy and availability</h2>
      <p>
        We work to keep this site accurate, but product formulations, packaging, specifications
        and availability change without notice. We make no warranty that the information here is
        complete, current or error-free, and we accept no liability for decisions made on the
        basis of it. Always confirm details on the product page before you buy.
      </p>
      <p>This site is provided "as is", without warranties of any kind.</p>

      <h2>External links</h2>
      <p>
        Links to Amazon and other external sites are provided for convenience. We do not control
        those sites and are not responsible for their content, their pricing, their policies or
        the products sold on them.
      </p>`,
  });
}

/* --------------------------------------------------------------- privacy */

export function privacyPage() {
  return legalPage({
    title: 'Privacy policy',
    metaTitle: 'Privacy Policy — Sarkar Perfume Review',
    description:
      'How sarkarperfume.com handles your data: no cookies, no tracking scripts, no personal data sold. Privacy-first analytics explained in plain language.',
    path: '/privacy',
    body: `
      <div class="callout callout-key">
        <p><strong>The short version:</strong> we set no cookies, run no third-party trackers,
        and never sell or share your data. We count anonymous page views and button clicks so we
        know which reviews are useful. That is all.</p>
      </div>

      <h2>Who is responsible for your data</h2>
      <p>
        ${esc(config.domain)} is operated by ${esc(config.owner.name)}. For any privacy question
        or request, write to
        <a href="mailto:${esc(config.owner.email)}">${esc(config.owner.email)}</a>.
      </p>

      <h2>Cookies</h2>
      <p>
        This site sets <strong>no cookies</strong> on visitors' devices. No advertising cookies,
        no analytics cookies, no social media pixels, no Google Analytics, no Meta Pixel. Nothing
        is stored in your browser's local storage either.
      </p>
      <p>
        That is why you have not seen a cookie consent banner — there is nothing to consent to.
        (The one exception is a session cookie set on the private admin login page, which only
        the site owner ever sees.)
      </p>

      <h2>What we do measure</h2>
      <p>We keep our own basic analytics on our own server. For each page view we record:</p>
      <ul>
        <li>which page was viewed, and when;</li>
        <li>the referring website's domain name — for example "google.com" — but not the full
            URL or any search terms;</li>
        <li>whether the device is broadly mobile or desktop;</li>
        <li>whether an affiliate button was clicked, and which product it was for;</li>
        <li>a rotating anonymous visitor identifier (explained below).</li>
      </ul>

      <h3>The anonymous visitor identifier</h3>
      <p>
        To tell one visitor from two, we need some way of recognising a repeat page view. We do it
        without storing anything that identifies you: your IP address and browser user-agent are
        combined with a secret key and the current date, then put through a one-way SHA-256 hash.
        We store only the resulting hash.
      </p>
      <p>
        <strong>Your IP address is never written to disk.</strong> The hash cannot be reversed to
        recover it. And because the current date is part of the input, the identifier changes
        completely every 24 hours — so it cannot be used to follow you across days, let alone
        across other websites.
      </p>

      <h2>What we do not collect</h2>
      <ul>
        <li>Names, email addresses, phone numbers or postal addresses — there is no signup, no
            newsletter and no contact form on this site.</li>
        <li>Payment or card details. We never handle payments; purchases happen on Amazon.</li>
        <li>Your IP address, in stored form.</li>
        <li>Anything about you from other sites, data brokers or social networks.</li>
      </ul>

      <h2>Who we share it with</h2>
      <p>
        Nobody. We do not sell, rent, trade or share analytics data with any third party. It sits
        on our own server and is used by one person to decide which reviews to write next.
      </p>

      <h2>What happens when you click through to Amazon</h2>
      <p>
        This matters, so it is worth being clear about. When you click a buy button, you leave
        this site and arrive on Amazon with our affiliate tag in the URL. That tag tells Amazon
        the visit came from us so that any resulting commission is credited correctly.
      </p>
      <p>
        From that moment, <strong>Amazon's privacy policy applies, not ours</strong>. Amazon sets
        its own cookies and does its own tracking, over which we have no control and no visibility.
        We never receive your name, address, payment details or order contents from Amazon — only
        anonymous, aggregated reports of how many items were ordered and what commission was earned.
      </p>
      <p>Amazon's privacy notice is available on the Amazon site.</p>

      <h2>How long we keep data</h2>
      <p>
        Analytics events are retained for up to 24 months and then deleted. Because the visitor
        identifier rotates daily, older records cannot be linked to newer ones in any case.
      </p>

      <h2>Your rights</h2>
      <p>
        Under India's Digital Personal Data Protection Act 2023 — and, where applicable, the EU
        and UK GDPR — you have rights to access, correct and erase personal data held about you,
        and to complain to a supervisory authority.
      </p>
      <p>
        In practice we hold no data that identifies you, so there is generally nothing to retrieve
        or erase. If you believe otherwise, contact
        <a href="mailto:${esc(config.owner.email)}">${esc(config.owner.email)}</a> and we will
        respond within 30 days.
      </p>

      <h2>Children</h2>
      <p>
        This site is not directed at children under 13 and we do not knowingly collect data from
        them.
      </p>

      <h2>Changes</h2>
      <p>
        If this policy changes we will update the date at the top of this page. Material changes
        will be noted on the homepage.
      </p>`,
  });
}

/* ----------------------------------------------------------------- terms */

export function termsPage() {
  return legalPage({
    title: 'Terms of use',
    metaTitle: 'Terms of Use — Sarkar Perfume Review',
    description:
      'Terms of use for sarkarperfume.com: acceptable use, intellectual property, limitation of liability and governing law.',
    path: '/terms',
    body: `
      <p>
        By using ${esc(config.domain)} you agree to these terms. If you do not agree, please do
        not use the site.
      </p>

      <h2>1. What this site is</h2>
      <p>
        ${esc(config.domain)} is an independent editorial and review website operated by
        ${esc(config.owner.name)}. It publishes opinion and analysis about perfumes and links to
        third-party retailers. <strong>It is not a shop.</strong> No products are sold here, no
        payments are taken and no orders are fulfilled.
      </p>

      <h2>2. Affiliate relationship</h2>
      <p>
        This site earns commission through the Amazon Associates Program. ${esc(config.amazonDisclosure)}
        This is disclosed on every page and set out in full in our
        <a href="/affiliate-disclosure">affiliate disclosure</a>, which forms part of these terms.
      </p>

      <h2>3. No affiliation with the brands we cover</h2>
      <p>
        ${esc(config.independenceNotice)} See our
        <a href="/disclaimer">disclaimer and trademark notice</a> for the full statement.
      </p>

      <h2>4. Purchases happen elsewhere</h2>
      <p>
        Any purchase you make after following a link from this site is a contract between you and
        that retailer and seller, on their terms. We are not a party to it. We are not responsible
        for pricing, stock, authenticity, delivery, warranty, returns or refunds, and we cannot
        assist with orders. Contact the retailer directly.
      </p>

      <h2>5. Content and intellectual property</h2>
      <p>
        All original text and design on this site is © ${new Date().getFullYear()}
        ${esc(config.owner.name)}. You may quote short extracts with clear attribution and a link
        back. You may not republish substantial portions, scrape the site in bulk, or use its
        content to train machine learning models without written permission.
      </p>
      <p>
        Third-party trademarks and product names remain the property of their owners and are used
        referentially only.
      </p>

      <h2>6. Acceptable use</h2>
      <p>You agree not to:</p>
      <ul>
        <li>use the site unlawfully or to facilitate anything unlawful;</li>
        <li>attempt to gain unauthorised access to any part of the site, its server or the
            administration area;</li>
        <li>interfere with the site's operation, including through automated scraping that places
            unreasonable load on it;</li>
        <li>artificially generate clicks or impressions on affiliate links, which breaches
            Amazon's programme rules as well as these terms.</li>
      </ul>

      <h2>7. No warranty</h2>
      <p>
        The site and its content are provided "as is" and "as available", without warranty of any
        kind, express or implied. We do not warrant that the content is accurate, complete or
        current, or that the site will be uninterrupted or error-free. Product specifications and
        availability change without notice.
      </p>

      <h2>8. Limitation of liability</h2>
      <p>
        To the fullest extent permitted by law, ${esc(config.owner.name)} and ${esc(config.domain)}
        accept no liability for any loss or damage — direct, indirect, incidental, consequential or
        otherwise — arising from your use of this site, your reliance on its content, or any
        purchase you make from a third party after following a link from it.
      </p>
      <p>Nothing in these terms excludes liability that cannot lawfully be excluded.</p>

      <h2>9. Third-party links</h2>
      <p>
        We link to external sites we do not control. Their inclusion is not an endorsement, and we
        are not responsible for their content, policies or practices.
      </p>

      <h2>10. Changes</h2>
      <p>
        We may update these terms. The version published on this page at the time you use the site
        is the one that applies. Continued use after a change constitutes acceptance.
      </p>

      <h2>11. Governing law</h2>
      <p>
        These terms are governed by the laws of India, and the courts of India shall have exclusive
        jurisdiction over any dispute arising from them.
      </p>

      <h2>12. Contact</h2>
      <p>
        <a href="mailto:${esc(config.owner.email)}">${esc(config.owner.email)}</a>
      </p>`,
  });
}

/* ----------------------------------------------------------------- about */

export function aboutPage() {
  return legalPage({
    title: 'About this site',
    metaTitle: 'About — Independent Sarkar Perfume Reviews by Abhijit Sarkar',
    description:
      'Who writes sarkarperfume.com, how the reviews are produced, how the site makes money, and why it is not the official Sarkar store.',
    path: '/about',
    body: `
      <h2>What this is</h2>
      <p>
        ${esc(config.domain)} is an independent review site covering Sarkar — the fragrance brand
        founded by Bhuvan Bam, Neel Gogia, Rohit Raj and Jag Chima, launched in August 2026 — and
        other perfumes worth considering in the same price bracket.
      </p>
      <p>
        It started for a simple reason: a new Indian fragrance brand launched at parfum
        concentration, in a price segment that has been badly served for years, and there was
        almost nothing written about it that went beyond repeating the press release. So this is
        the site that goes further — what each fragrance is actually built from, who it suits,
        and when it is the wrong choice.
      </p>

      <div class="callout callout-warn">
        <p><strong>This is not the official Sarkar store.</strong>
        ${esc(config.independenceNotice)}</p>
      </div>

      <h2>Who writes it</h2>
      <p>
        ${esc(config.siteName)} is written and run by <strong>${esc(config.owner.name)}</strong>,
        an independent fragrance reviewer. One person, no editorial board, no brand relationships.
        Everything published here is written here — no press releases reprinted, no AI-generated
        filler passed off as opinion.
      </p>

      <h2>How the reviews work</h2>
      <p>Two kinds of content appear on this site, and each review states which it is:</p>
      <ul>
        <li><strong>Composition analysis.</strong> A breakdown of the official note pyramid,
            concentration and specifications, and what those materials typically do — how they
            behave in heat, how they wear over time, what they resemble. Useful before you buy,
            and honest about what it is.</li>
        <li><strong>Hands-on notes.</strong> Impressions from actually wearing the fragrance.
            These appear as a clearly separate section, and only once the wearing has happened.</li>
      </ul>
      <p>
        We do not fabricate wear tests and we do not publish star ratings we have not genuinely
        given. A review that invents its own experience is worthless to you and, under the FTC's
        rules on fake reviews, illegal. If we have not worn something yet, the review says so at
        the top.
      </p>

      <h2>How it makes money</h2>
      <p>
        Amazon affiliate commissions, and nothing else. ${esc(config.amazonDisclosure)} If you buy
        through a link here, we get a small percentage and you pay the same price you would have
        paid anyway.
      </p>
      <p>
        Because the commission rate is the same across every product we link to, we have no
        financial reason to steer you toward one perfume over another — which is exactly why the
        recommendations can be honest. Full detail is in the
        <a href="/affiliate-disclosure">affiliate disclosure</a>.
      </p>
      <p>
        No sponsored posts. No paid placements. No free product from brands in exchange for
        coverage. If that ever changes, it will be disclosed prominently on the review in question,
        not quietly in a footer.
      </p>

      <h2>Corrections</h2>
      <p>
        If something here is wrong — a note listed incorrectly, a specification out of date, a
        claim we should not have made — tell us and we will fix it and say that we did.
      </p>

      <h2>Contact</h2>
      <p>
        <a href="mailto:${esc(config.owner.email)}">${esc(config.owner.email)}</a>
      </p>
      <p class="muted">
        Brand owners: if you have a concern about how your trademark is used here, see the
        <a href="/disclaimer">trademark notice</a>. We respond promptly.
      </p>`,
  });
}
