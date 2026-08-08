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
| `/brand/:slug` | Brand collection page — generated from the catalogue |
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

The **Image** field on each product accepts exactly two things:

1. **An Amazon CDN URL** — `https://m.media-amazon.com/…`. This is where Amazon serves listing
   images, and the licensed way to obtain the URLs is the **Product Advertising API (PA-API 5.0)**,
   which you can apply for once your Associates account has made three qualifying sales.
2. **Your own photograph** — put the file in `public/img/products/` and enter
   `/img/products/name.jpg`.

Anything else is rejected on save and blocked by the site's content security policy.

> **Why images cannot be generated from the ASIN.** Amazon's old SiteStripe image endpoint
> (`ws-na.amazon-adsystem.com/widgets/q?…&ID=AsinImage`) has been retired and no longer resolves,
> so there is no supported way to derive an image URL from an ASIN alone. Scraping images off a
> product page is prohibited by the Operating Agreement, so this codebase does not do it.

**11 of 15 products currently carry real Amazon images**, along with verified ASINs and prices.
Each one was confirmed by loading its own `/dp/` page and reading the product title — not taken
from a search-results card, which only exposes the brand name and cannot distinguish a genuine
listing from a look-alike.

Products without a real image render **generated SVG bottle artwork** built from their `color`
field, so the catalogue never has a gap. The artwork also sits behind every real photo as a
fallback: if an Amazon image URL stops resolving, the page swaps to the artwork instead of
showing a broken image.

Do not copy a brand's product photography from its own website. That is copyright infringement,
and a separate matter from being allowed to name the brand.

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

All 11 linked products carry prices read from their live Amazon listing on 8 Aug 2026. Re-check
them before launch and periodically after — the admin flags anything over 30 days old.

> **No MRP or discount is shown**, because these listings display a single price with no struck
> list price. Inventing a "20% off" against a made-up MRP is exactly the kind of claim that gets
> Associates accounts closed, so the field is left empty unless Amazon actually shows one.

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

## Custom code (`/admin/code`)

Two boxes in the admin panel. Header code is injected immediately before `</head>`, footer code
immediately before `</body>`, on every public page — never inside the admin panel itself. Saved to
`data/settings.json`, which lives in the deploy volume, so it survives redeploys and needs no
code change or restart.

Use it for Search Console verification, gtag, Tag Manager, Meta Pixel, Clarity, chat widgets —
anything you would normally paste into a theme header.

**It relaxes the content security policy, on purpose.** By default this site blocks all inline
scripts and every third-party domain, which would stop most pasted snippets from running at all.
While either box has content, the policy allows inline scripts and any `https` host. Clear both
boxes and the strict policy returns automatically — verified in both directions.

Two things to keep in mind: a malformed tag is injected raw and can break the page, so check the
site after saving; and anything that sets cookies makes your
[privacy policy](src/views/legal.js) inaccurate until you update it.

## Search Console, Bing and Google Analytics

All three are environment variables — no code editing. Set them in Coolify and redeploy.

### Google Search Console

Pick the **HTML tag** method in Search Console. It gives you
`<meta name="google-site-verification" content="AbC123…">`. Set **only the content value**:

```
GOOGLE_SITE_VERIFICATION=AbC123…
```

The tag is then rendered in `<head>` on every page. (`BING_SITE_VERIFICATION` works the same way
for Bing Webmaster Tools.)

The **HTML file** method also works — drop the `google….html` file into `public/` and it is served
from the root.

Once verified, submit `https://sarkarperfume.com/sitemap.xml`.

### Google Analytics 4

```
GA_MEASUREMENT_ID=G-XXXXXXXXXX
```

**Leave it empty and nothing changes** — the site stays completely cookieless, makes zero
third-party requests, and shows no consent banner. That is the default.

Setting it changes four things automatically:

1. The CSP opens up for `googletagmanager.com` and `google-analytics.com` — without this the
   browser would block GA outright, which is the usual reason a pasted GA snippet "does nothing".
2. A consent banner appears.
3. **GA only loads after the visitor clicks Accept.** Loading it first and asking afterwards sets
   Google's cookies before consent exists, which is what the DPDP Act and GDPR prohibit. Declining
   loads nothing at all; the choice is kept in `localStorage`, not a cookie.
4. The privacy policy switches to wording that describes Google Analytics, so the page does not
   claim you set no cookies while you are setting them.

Verified both ways: with GA off there are no Google requests and the CSP stays `script-src 'self'`;
with GA on, zero Google requests fire until Accept is clicked, then `gtag/js` loads.

> You already have cookieless analytics in `/admin` — page views, visitors and per-product
> click-through. GA gives you more (demographics, search queries via Search Console linking), at
> the cost of a consent banner and a slower page. Running both is fine.

## SEO

**Primary:** `sarkar perfume`, `sarkar perfumes`, `buy sarkar perfume`
**Brand pages:** `armaf perfume`, `armaf club de nuit`, `dior sauvage price india`, …
**Long tail:** `bhuvan bam perfume`, `sarkar orion/noble/throne/regal`, `sarkar perfume price`,
`which sarkar perfume is best`, `sarkar throne vs regal`, `best perfume under 1500 india`

### Brand pages are the growth mechanism

`/brand/:slug` pages are generated from the catalogue. Add a product for a new brand and you get
its collection page, its nav entry, its footer link, its brand chips and its sitemap row with no
code change — so the site grows indexable, keyword-targeted pages simply by adding stock. The
first two brands by sort order get a top-level nav entry, so featuring a brand means setting low
`order` values on its products.

Each brand page carries hand-written intro copy (see `brandPage()` in `views/pages.js`) rather
than a template with the name swapped in. **Write real copy for each new brand you add** — a
templated paragraph is thin content and will not rank.

### On every page

- Server-rendered HTML — no JavaScript needed to read anything
- One `<h1>` per page, keyword-led titles under 60 chars, descriptions under 155
- JSON-LD: `Product` + `Offer` (price and Amazon as seller, only when a dated price exists),
  `CollectionPage`, `Brand`, `WebSite`, `Organization`, `FAQPage`, `BreadcrumbList`, `Article`
- FAQ blocks written as direct answers to real queries — these win featured snippets
- Product photos become the `og:image` for that page, and carry descriptive alt text
  (brand + product + size + category) so they can rank in Google Images
- Brand chips cross-link every collection page, spreading crawl equity
- Static assets content-versioned (`?v=`), so they cache hard without going stale
- Zero external requests: no web fonts, no CDN, no trackers

### What actually compounds

Rankings follow inventory and freshness here. The highest-leverage work, in order: get real ASINs
and prices in so pages stop saying "Coming soon"; add real product images; add a brand and its
range every few weeks with genuine intro copy; keep prices current so the "as of" dates stay
recent. A catalogue that visibly grows and stays accurate is what earns durable positions.

---

## Before you go live

- [ ] Real `ADMIN_PASSWORD` and a long random `SESSION_SECRET` in `.env`
- [ ] `AMAZON_ASSOCIATE_TAG` set to your actual tag — it **must** match the marketplace
      (an `amazon.in` tag earns nothing on `amazon.com`)
- [ ] `SITE_URL=https://sarkarperfume.com` so canonicals and the sitemap are right
- [ ] `NODE_ENV=production` so static assets cache properly
- [ ] **Add ASINs for the remaining 4 products.** Dior Sauvage, Versace Eros, Bvlgari Man in
      Black and Armaf Club de Nuit Sillage are unlinked **on purpose** — searching Amazon.in for
      them surfaced only cheap "inspired by" and "style" dupes, not the genuine article. Linking
      a counterfeit under a designer name would mislead your customers and put your account at
      risk. Find the real listings, or unpublish those four.
- [ ] **Re-verify prices** — all were read on 8 Aug 2026 and drift constantly
- [ ] Check the note pyramids on the non-Sarkar products against their listings — they come from
      public reference sources, not from the manufacturers. The newer Armaf entries ship with
      empty note lists rather than guessed ones; fill them in from the listing
- [ ] Swap in Amazon's official button asset if you want exact branding — Associates Central →
      Product Links → Banners. It replaces `amazonMark()` in `src/views/bottle.js`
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

The repo ships a `Dockerfile` and `docker-compose.yml`. Both were built and run locally before
committing — image builds, container reports healthy, and data survives a `--force-recreate`.

### Coolify

> **The compose file must be named `docker-compose.yaml`, not `.yml`.** Coolify hardcodes
> `/docker-compose.yaml` and reverts the "Docker Compose Location" field if you change it, so a
> `.yml` file is never found and you get *"Failed to read the Docker Compose file from the
> repository"* ([coolify#4098](https://github.com/coollabsio/coolify/issues/4098)). Do not rename
> this file.

1. **New Resource → Docker Compose**, point it at this repo, branch `main`.
   Leave **Base Directory** as `/` and **Docker Compose Location** as `/docker-compose.yaml`.
2. Set these environment variables in Coolify **before** the first deploy:

   | Variable | Value |
   |---|---|
   | `ADMIN_PASSWORD` | a real password — no default, deploy fails without it |
   | `SESSION_SECRET` | a long random string — same |
   | `SITE_URL` | `https://sarkarperfume.com` |
   | `AMAZON_ASSOCIATE_TAG` | `0070e39-21` (already the default) |

3. Assign the domain. Coolify reads `SERVICE_FQDN_SARKARPERFUME_3000` from the compose file and
   routes to port 3000 automatically.
4. Deploy.

`ADMIN_PASSWORD` and `SESSION_SECRET` use compose's `${VAR:?}` form deliberately — the deploy
aborts with a clear message rather than quietly going live with a guessable admin password.

### The data volume matters

`sarkarperfume-data` is mounted at `/app/data`. It holds the catalogue and the analytics log.
**Without it, every redeploy wipes your admin edits and all traffic history.**

On first boot the entrypoint seeds `products.json` from the copy baked into the image, then never
touches it again. So after the first deploy **the volume is the source of truth, not git** —
editing `data/products.json` in the repo and pushing will not change the live catalogue. Use
`/admin`. (To force a reset from the repo copy, delete the volume and redeploy.)

### Plain Docker

```bash
ADMIN_PASSWORD=... SESSION_SECRET=... docker compose up -d --build
```

### Anything else

Any Node host works — Render, Railway, Fly.io, a VPS. Set the `.env` values as environment
variables and run `npm start`. Put it behind a proxy that terminates TLS; `trust proxy` is already
enabled so visitor IPs resolve correctly for analytics.

GitHub Pages will not work — it serves static files only, and the admin and analytics need a
running server.

---

## Layout

```
Dockerfile             Production image (node:22-alpine, tini, healthcheck)
docker-compose.yaml    Coolify / docker compose deployment (.yaml, not .yml — see above)
docker-entrypoint.sh   Seeds the data volume on first boot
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
