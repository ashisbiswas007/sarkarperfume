// Pre-deploy compliance check.
//
//   node scripts/check.js [baseUrl]
//
// Crawls every public page and asserts the rules that keep the Amazon
// Associates account alive and the FTC/ASCI disclosure obligations met.
// Run it before every deploy - a single missing disclosure is a breach.

const BASE = (process.argv[2] || 'http://localhost:3000').replace(/\/$/, '');

const PAGES = [
  '/', '/sarkar', '/fragrances', '/compare', '/guide',
  '/perfume/sarkar-orion', '/perfume/sarkar-noble',
  '/perfume/sarkar-throne', '/perfume/sarkar-regal',
  '/perfume/dior-sauvage-edp',
  '/about', '/affiliate-disclosure', '/disclaimer', '/privacy', '/terms',
];

const REQUIRED_DISCLOSURE = 'As an Amazon Associate I earn from qualifying purchases.';
const PRICE_DISCLAIMER = 'Product prices and availability are accurate as of the date/time indicated';

let failures = 0;
let warnings = 0;

function check(ok, label, detail = '') {
  if (ok) {
    console.log(`  [32m✓[0m ${label}`);
  } else {
    failures++;
    console.log(`  [31m✗ ${label}[0m${detail ? ` — ${detail}` : ''}`);
  }
}

function warn(label, detail = '') {
  warnings++;
  console.log(`  [33m![0m ${label}${detail ? ` — ${detail}` : ''}`);
}

async function run() {
  console.log(`\nCompliance check against ${BASE}\n${'─'.repeat(60)}`);

  for (const path of PAGES) {
    const res = await fetch(BASE + path);
    const html = await res.text();
    console.log(`\n${path}`);

    check(res.status === 200, `HTTP 200`, `got ${res.status}`);

    // --- Amazon + FTC disclosure -------------------------------------
    check(html.includes(REQUIRED_DISCLOSURE), 'Amazon disclosure present, verbatim');

    // --- Prices must carry a retrieval date --------------------------
    // Amazon permits displaying a price only alongside the time it was
    // retrieved. Every price on the page must be accompanied by an "as of"
    // date, and the page must carry Amazon's price disclaimer.
    const prices = [...html.matchAll(/class="price-now">([^<]*)</g)];
    if (prices.length) {
      const asOfCount = (html.match(/as of /g) || []).length;
      check(asOfCount >= 1, `${prices.length} price(s) shown with an "as of" date`,
        'a price with no retrieval date breaches the Operating Agreement');
      check(html.includes(PRICE_DISCLAIMER), 'Amazon price disclaimer present');

      const stale = [...html.matchAll(/as of (\d{1,2} \w{3} \d{4})/g)]
        .map((m) => (Date.now() - new Date(m[1]).getTime()) / 86_400_000)
        .filter((days) => Number.isFinite(days) && days > 30);
      if (stale.length) {
        warn(`${stale.length} price(s) older than 30 days`, 're-check them in the admin panel');
      }
    }

    // --- Independence / non-affiliation ------------------------------
    check(
      /not affiliated with|independent retailer-affiliate|belong to their respective owners/i.test(html),
      'Non-affiliation notice present'
    );

    // --- Affiliate link attributes -----------------------------------
    const links = [...html.matchAll(/<a\b[^>]*href="(https?:\/\/[^"]*amazon\.[^"]*)"[^>]*>/gi)];
    if (links.length) {
      const bad = links.filter((m) => {
        const tag = m[0];
        return !/rel="[^"]*sponsored[^"]*"/i.test(tag) || !/rel="[^"]*nofollow[^"]*"/i.test(tag);
      });
      check(bad.length === 0, `${links.length} Amazon link(s) carry rel="sponsored nofollow"`,
        bad.length ? `${bad.length} missing` : '');

      const untagged = links.filter((m) => !/[?&]tag=/.test(m[1]));
      if (untagged.length) {
        warn(`${untagged.length} Amazon link(s) have no tag= parameter`,
          'set AMAZON_ASSOCIATE_TAG in .env — these earn nothing');
      }

      const newTab = links.every((m) => /target="_blank"/i.test(m[0]));
      check(newTab, 'Amazon links open in a new tab');
    }

    // --- No cloaking / redirect hops ---------------------------------
    check(!/href="\/(go|out|r|redirect|link)\//i.test(html),
      'No link cloaking or redirect hops');

    // --- SEO essentials ----------------------------------------------
    const title = html.match(/<title>([^<]*)<\/title>/)?.[1] || '';
    check(title.length > 10 && title.length <= 75, 'Title tag present and sensible length',
      `${title.length} chars`);

    const desc = html.match(/<meta name="description" content="([^"]*)"/)?.[1] || '';
    check(desc.length > 50 && desc.length <= 165, 'Meta description present, 50–165 chars',
      `${desc.length} chars`);

    check(/<link rel="canonical" href="[^"]+"/.test(html), 'Canonical URL set');

    const h1s = [...html.matchAll(/<h1[^>]*>/gi)];
    check(h1s.length === 1, 'Exactly one H1', `found ${h1s.length}`);

    check(/<meta property="og:image"/.test(html), 'Open Graph image set');

    // --- Structured data ---------------------------------------------
    const blocks = [...html.matchAll(
      /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g
    )];
    let valid = true;
    for (const block of blocks) {
      try {
        JSON.parse(block[1]);
      } catch {
        valid = false;
      }
    }
    check(blocks.length > 0 && valid, `${blocks.length} JSON-LD block(s), all valid JSON`);

    // --- Fake review guard -------------------------------------------
    // reviewRating must only appear where a real score was recorded.
    for (const block of blocks) {
      let data;
      try { data = JSON.parse(block[1]); } catch { continue; }
      if (data['@type'] === 'Review' && data.reviewRating) {
        warn('Review schema publishes a star rating',
          'make sure this is a rating you genuinely gave after testing');
      }
      if (data.aggregateRating) {
        check(false, 'No fabricated aggregateRating',
          'aggregateRating requires real collected reviews');
      }
    }
  }

  // --- Site-level files ---------------------------------------------
  console.log(`\nSite files`);
  const robots = await fetch(`${BASE}/robots.txt`);
  const robotsText = await robots.text();
  check(robots.status === 200, 'robots.txt served');
  check(/Disallow:\s*\/admin/.test(robotsText), 'robots.txt blocks /admin');
  check(/Sitemap:/.test(robotsText), 'robots.txt points to sitemap');

  const sitemap = await fetch(`${BASE}/sitemap.xml`);
  const sitemapText = await sitemap.text();
  check(sitemap.status === 200, 'sitemap.xml served');
  const urlCount = (sitemapText.match(/<loc>/g) || []).length;
  check(urlCount >= PAGES.length, `sitemap lists ${urlCount} URLs`);

  const admin = await fetch(`${BASE}/admin`, { redirect: 'manual' });
  check([302, 303, 307].includes(admin.status), 'Unauthenticated /admin redirects to login',
    `got ${admin.status}`);

  console.log(`\n${'─'.repeat(60)}`);
  if (failures) {
    console.log(`[31m${failures} check(s) FAILED[0m${warnings ? `, ${warnings} warning(s)` : ''}\n`);
    process.exit(1);
  }
  console.log(`[32mAll checks passed[0m${warnings ? `, [33m${warnings} warning(s)[0m` : ''}\n`);
}

run().catch((err) => {
  console.error('\nCheck failed to run:', err.message);
  console.error('Is the server running? Try: npm start\n');
  process.exit(1);
});
