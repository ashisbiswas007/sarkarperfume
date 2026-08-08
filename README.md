# sarkarperfume.com

**Sarkar Perfumes** — an independent fragrance storefront run by Abhijit Sarkar, monetised
through the **Amazon Associates Program**.

It looks and behaves like a shop: a catalogue with product images, prices and Buy on Amazon
buttons. It is not a shop in the legal sense — nothing is sold here, every purchase completes
on Amazon, and that is stated where it matters.

The site is named after its founder. It lists the fragrance brand *Sarkar* (founded by Bhuvan
Bam and partners) among many others, but has no connection to it. That distinction is made
explicitly on `/about` and `/disclaimer`.

---

## Quick start

```bash
npm install
```

Copy `.env.example` to `.env` and fill it in, then:

```bash
npm start
```

- Shop → http://localhost:3000
- Admin → http://localhost:3000/admin

Before every deploy:

```bash
npm run check
```

---

## Routes

| Route | Purpose |
|---|---|
| `/` | Catalogue homepage — Sarkar range first, then everything else |
| `/sarkar` | The Sarkar collection |
| `/fragrances` | Full catalogue |
| `/perfume/:slug` | Product page — image, price, buy button, details |
| `/compare` | Orion vs Noble vs Throne vs Regal |
| `/guide` | Buying guide (top-of-funnel search traffic) |
| `/about` `/affiliate-disclosure` `/disclaimer` `/privacy` `/terms` | Legal + trust |
| `/admin` | Links, prices, content, analytics |
| `/sitemap.xml` `/robots.txt` | Generated from live data |

**Stack:** Node + Express, server-rendered HTML, JSON flat file. One dependency (`express`).
No database, no build step, no client framework, no external requests.

---

## Product images

There are no photographs in this repo, and that is deliberate: **using a brand's own product
photography is copyright infringement**, and that is a separate issue from being allowed to name
the brand.

Instead every product gets generated SVG bottle artwork built from its `color` field, so the
catalogue looks like a shop immediately and any product you add later automatically has an
image. Set a hex colour in the admin panel to change it.

To use real photos: put your own shots in `public/img/products/` and set the product's **Image**
field to `/img/products/whatever.jpg`. Your own photographs, or images you are licensed to use —
Amazon's Product Advertising API is the compliant source for listing images if you get access.

---

## Prices

Prices are shown, with a caveat built into the system.

Amazon's Operating Agreement permits displaying a price only alongside **the time it was
retrieved**. So a price here is only rendered when it has both a figure and a date, and the site
prints "as of 8 Aug 2026" beneath it plus Amazon's required disclaimer in the footer.

- The date is stamped automatically when you change a price in the admin.
- Saving unrelated edits later does **not** re-stamp it — there is an explicit
  "I re-checked this price" tick for that, so the date never lies.
- A price with no date is not displayed at all; the page falls back to "Check price on Amazon",
  which is always safe.
- The admin flags any price older than 30 days, and `npm run check` warns about them too.

> **The four Sarkar prices are seeded from the brand's launch pricing, not from Amazon.**
> Verify each against the live Amazon listing and re-save before you launch. Every other
> product ships with no price, so it shows "Check price on Amazon" until you set one.

---

## The admin panel

Log in with `ADMIN_PASSWORD` from `.env`.

**Products & links.** For each product paste an **ASIN** (the 10-character code after `/dp/` in
an Amazon URL) or a **full Amazon URL**. Your Associates tag is appended at render time, so you
cannot forget it and can change tags globally by editing one line in `.env`. Non-Amazon URLs and
malformed ASINs are rejected on save. You can also set price, MRP, image, colour and all the
product copy, and add new products.

**Analytics.** Page views, unique visitors, affiliate clicks and click-through rate per product.
Self-hosted, no cookies, no third parties. The per-product CTR column is the one to watch — it
tells you which product page actually converts.

> Clicks are not sales. Real earnings live in your Amazon Associates dashboard.

**Compliance checklist.** What the code handles, and what is on you.

---

## Compliance, and where it lives in the code

Getting these wrong is how Associates accounts get closed.

| Rule | Where it is enforced |
|---|---|
| Disclosure verbatim on every page | `views/layout.js` footer + `components.js` per-button label |
| Price requires a retrieval date | `config.js` `displayPrice()` — no date, no price |
| Price disclaimer wherever prices show | `views/layout.js` footer |
| `rel="sponsored nofollow noopener"` | `components.js` `buyButton()` — the only path to Amazon |
| No cloaking | Direct Amazon href; click tracking via `sendBeacon` in `public/js/site.js` |
| Amazon links only | `config.js` `isAmazonUrl()`, checked at save and at render |
| Product links only, never search results | `config.js` `buildAmazonUrl()` |
| No fabricated ratings | `seo.js` — no `reviewRating` unless an editor recorded one |
| Non-affiliation stated | Footer on every page, full notice on `/disclaimer` |

The per-button `Ad · Affiliate link` label is what carries the FTC's "clear and conspicuous"
requirement — adjacency to the link matters more than length, which is why the disclosure is
short and next to the button rather than a banner across the top.

`npm run check` crawls every page and verifies all of the above.

---

## SEO

**Primary:** `sarkar perfume`, `sarkar perfumes`, `buy sarkar perfume`
**Secondary:** `bhuvan bam perfume`, `sarkar orion/noble/throne/regal`, `sarkar perfume price`,
`which sarkar perfume is best`, `sarkar throne vs regal`

- Server-rendered HTML — no JavaScript needed to read anything
- One `<h1>` per page, keyword-led titles under 60 chars, descriptions under 155
- JSON-LD: `Product` with `Offer` (price + Amazon as seller, only when a dated price exists),
  `WebSite`, `Organization`, `FAQPage`, `BreadcrumbList`, `ItemList`, `Article`
- FAQ blocks written as direct answers to real queries — these win featured snippets
- Dense internal linking between products, the comparison page and the guide
- Static assets are content-versioned (`?v=`), so they cache hard without going stale
- Zero external requests: no web fonts, no CDN, no trackers

---

## Before you go live

- [ ] Real `ADMIN_PASSWORD` and a long random `SESSION_SECRET` in `.env`
- [ ] `AMAZON_ASSOCIATE_TAG` set to your actual tag — it **must** match the marketplace
      (an `amazon.in` tag earns nothing on `amazon.com`)
- [ ] `SITE_URL=https://sarkarperfume.com` so canonicals and the sitemap are right
- [ ] `NODE_ENV=production` so static assets cache properly
- [ ] **Add ASINs** for every product — 9 of 12 currently show "Coming soon"
- [ ] **Verify every price** against its live Amazon listing and re-save
- [ ] Check the note pyramids on the eight non-Sarkar products against their listings —
      they are from public reference sources, not from the manufacturers directly
- [ ] Replace `public/img/og-sarkar-perfume.svg` with a **1200×630 PNG or JPG** —
      WhatsApp, Facebook and X do not render SVG social previews
- [ ] Run `npm run check` against the live domain
- [ ] Submit `sitemap.xml` in Google Search Console
- [ ] Have a lawyer read `/privacy`, `/terms` and `/disclaimer`

### Amazon programme rules that are on you, not the code

- Make a qualifying sale within **180 days** or Amazon closes the account
- **Never** buy through your own links, and never ask anyone else to
- **No paid ads** pointing at affiliate links — since April 2026 those purchases are disqualified
- Affiliate links belong on the site only — not in email, newsletters, PDFs or ebooks

---

## Deploying

Any Node host works — Render, Railway, Fly.io, a VPS. Set the `.env` values as environment
variables, run `npm start`, point the domain at it.

1. **Persistent disk.** `data/products.json` and `data/events.ndjson` are written at runtime.
   On a platform with an ephemeral filesystem, mount a volume at `data/` or your edits and
   analytics vanish on redeploy.
2. **HTTPS.** Put it behind a proxy that terminates TLS. `trust proxy` is already enabled so
   visitor IPs resolve correctly.

GitHub Pages will not work — it serves static files only, and the admin and analytics need a
running server.

---

## Layout

```
server.js              Express app, security headers, .env loading
src/
  config.js            Config, Amazon URL builder, price formatting/gating
  store.js             products.json read/write, atomic, mtime-cached
  analytics.js         Event capture + dashboard aggregation
  auth.js              Signed-cookie admin sessions
  seo.js               JSON-LD builders
  routes/
    public.js          Shop pages, sitemap, robots, click beacon
    admin.js           Admin CRUD, validation, price stamping
  views/
    layout.js          Shell, meta tags, footer, asset versioning
    components.js      Buy button, price block, cards  ← compliance lives here
    bottle.js          Generated product artwork + Amazon mark
    pages.js           Home, product, listings, compare, guide
    legal.js           Disclosure, disclaimer, privacy, terms, about
    admin.js           Admin UI
data/
  products.json        Catalogue source of truth (committed)
  events.ndjson        Analytics (gitignored)
public/                CSS, JS, images
scripts/check.js       Pre-deploy compliance check
```

Built by Abhijit Sarkar.
