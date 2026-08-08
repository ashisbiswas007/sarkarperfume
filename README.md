# sarkarperfume.com

An independent, fan-run review site for **Sarkar** — the fragrance brand founded by Bhuvan Bam,
Neel Gogia, Rohit Raj and Jag Chima — monetised entirely through the **Amazon Associates
Program**.

It is a review publication, not a shop. Nothing is sold here; every buy button goes to Amazon.

---

## Quick start

```bash
npm install
```

Copy `.env.example` to `.env` and fill it in, then:

```bash
npm start
```

- Site → http://localhost:3000
- Admin → http://localhost:3000/admin

Before every deploy, run the compliance check:

```bash
npm run check
```

---

## What's in it

| Route | Purpose |
|---|---|
| `/` | Homepage, built to rank for **"sarkar perfume"** |
| `/sarkar-perfumes` | The full collection |
| `/perfume/:slug` | Individual review — the pages that earn |
| `/compare` | Orion vs Noble vs Throne vs Regal |
| `/buying-guide` | Top-of-funnel content targeting how-to searches |
| `/about` `/affiliate-disclosure` `/disclaimer` `/privacy` `/terms` | Legal + trust |
| `/admin` | Affiliate links, product content, analytics |
| `/sitemap.xml` `/robots.txt` | Generated automatically from live data |

**Stack:** Node + Express, server-rendered HTML, JSON flat file for data. One dependency
(`express`). No database, no build step, no client framework, no external requests at all.

---

## The admin panel

Log in with `ADMIN_PASSWORD` from your `.env`.

**Products & links** — the important screen. For each perfume, paste either:

- an **ASIN** (the 10-character code after `/dp/` in an Amazon URL), or
- a **full Amazon URL**

Your Associates tag is appended automatically at render time, so you can never forget it, and
you can change tags globally by editing one line in `.env`. Non-Amazon URLs and malformed ASINs
are rejected on save.

You can also edit every part of a review — notes, analysis, pros and cons, FAQ — and add new
perfumes from other brands.

**Analytics** — page views, unique visitors, affiliate clicks, and click-through rate per
product. Self-hosted, no cookies, no Google Analytics, no third parties. The per-product CTR
table is the one to watch: it tells you which review actually converts.

> Clicks are not sales. Real earnings live in your Amazon Associates dashboard — this only
> measures what happens before someone leaves the site.

**Compliance checklist** — what the code already handles and what remains your responsibility.

---

## Compliance decisions baked into the code

These are not cosmetic. Getting them wrong is how Associates accounts get closed.

### No prices. Anywhere.

There is deliberately **no price field** in the data model.

The Associates Operating Agreement permits displaying prices only when they come from Amazon's
own API with a retrieval timestamp attached. A hardcoded or scraped price is a material breach —
and one of the most common reasons accounts are terminated. Every buy button says *"Check price
on Amazon"* instead.

`npm run check` fails the build if a rupee figure appears anywhere on the site, including in
editorial copy.

### Disclosure in three places

*"As an Amazon Associate I earn from qualifying purchases."* appears in a bar at the top of
every page, immediately above every buy button, and in the footer. The FTC requires the
disclosure to be where a reader sees it **before** clicking — a footer alone is not compliant.
There is also an `Ad` label on every buy box, per ASCI's influencer advertising guidelines.

### No cloaking

Links point straight at the real Amazon URL with `rel="sponsored nofollow noopener"` and
`target="_blank"`. There is no `/go/` redirect, because Amazon forbids obscuring where a link
goes. Click tracking uses `navigator.sendBeacon`, which records the click without touching the
destination — hover any button and you see the real amazon.in address.

### No fake reviews

Every review states at the top whether it is a composition analysis or a hands-on wear test.
Ratings stay empty (`null`) and no `reviewRating` is emitted into structured data until you
record a real score in the admin panel.

This matters legally, not just ethically: since 2024 the FTC's Rule on Consumer Reviews and
Testimonials makes fabricated reviews an unfair or deceptive practice with civil penalties, and
Google treats invented review markup as spam.

### Independence, stated everywhere

Every page carries a non-affiliation notice, and `/disclaimer` has a full trademark
attribution. This site uses another company's brand name — that is defensible as nominative
fair use for genuine editorial review, but **only while the disclaimers stay prominent and the
content stays genuinely editorial.** Do not remove them to make pages look tidier. See
`/admin/help` for the honest version of this risk.

### Privacy

No cookies on the public site, no third-party scripts, no IP addresses written to disk.
Visitors are counted via a salted SHA-256 hash that includes the current date, so the
identifier rotates every 24 hours and cannot track anyone over time. That is why there is no
cookie banner — there is nothing to consent to.

---

## SEO approach

**Primary target:** `sarkar perfume` / `sarkar perfumes`
**Secondary:** `bhuvan bam perfume`, `sarkar orion/noble/throne/regal review`,
`sarkar perfume price`, `which sarkar perfume is best`, `sarkar throne vs regal`

Implemented:

- Server-rendered HTML — no JavaScript needed to read any content
- One `<h1>` per page, keyword-led titles under 60 characters, descriptions under 155
- JSON-LD: `WebSite`, `Organization`, `Review`, `FAQPage`, `BreadcrumbList`, `ItemList`, `Article`
- FAQ blocks written as direct answers to real search queries — these win featured snippets
- An answer box near the top of the homepage for the "which one should I buy" query
- Dense internal linking between every review, the comparison page and the guide
- `sitemap.xml` and `robots.txt` generated from live data
- Zero external requests: no web fonts, no CDN, no trackers. Fast by construction.
- Named author with a real About page — Google's experience and trust signals reward this

**What will actually move the needle:** getting the four ASINs in, then adding genuine hands-on
notes once you have worn the fragrances. Every competitor for this keyword is rewriting the same
press release. First-hand experience is the only durable advantage, and it is exactly what
Google's helpful-content system is built to reward.

---

## Before you go live

- [ ] Set a real `ADMIN_PASSWORD` and a long random `SESSION_SECRET` in `.env`
- [ ] Set `AMAZON_ASSOCIATE_TAG` to your actual Associates tag — **must** match the marketplace
      (an `amazon.in` tag earns nothing on `amazon.com`)
- [ ] Set `SITE_URL=https://sarkarperfume.com` so canonicals and the sitemap are correct
- [ ] Add the ASINs for Noble, Throne and Regal in `/admin/products`
      (Orion is pre-filled: `B0GSZN5SSZ` — verify it before launch)
- [ ] Replace `public/img/og-sarkar-perfume.svg` with a **1200×630 PNG or JPG** —
      WhatsApp, Facebook and X do not render SVG social previews
- [ ] Add your own product photography. Do not copy the brand's images — that is
      copyright infringement, and it is a separate issue from trademark fair use
- [ ] Run `npm run check` against the live domain
- [ ] Submit `sitemap.xml` in Google Search Console
- [ ] Have a lawyer read `/privacy`, `/terms` and `/disclaimer`. They are written to match how
      this site actually behaves, but they are not legal advice

### Amazon programme rules that are on you, not the code

- Make a qualifying sale within **180 days** or Amazon closes the account
- **Never** buy through your own links, and never ask anyone else to
- **No paid ads** pointing at affiliate links — since April 2026 those purchases are disqualified
- Affiliate links belong on the site only — not in email, newsletters, PDFs or ebooks

---

## Deploying

Any Node host works — Render, Railway, Fly.io, a VPS. Set the `.env` values as environment
variables, run `npm start`, and point `sarkarperfume.com` at it.

Two things to know:

1. **Persistent disk.** `data/products.json` and `data/events.ndjson` are written at runtime. On
   a platform with an ephemeral filesystem, mount a volume at `data/` or your edits and
   analytics will vanish on redeploy.
2. **HTTPS.** Put it behind a proxy that terminates TLS. `trust proxy` is already enabled so
   visitor IPs resolve correctly for analytics.

GitHub Pages will not work as-is — it serves static files only, and the admin panel and
analytics both need a running server.

---

## Layout

```
server.js              Express app, security headers, .env loading
src/
  config.js            Site config + Amazon URL builder (tag injection, host validation)
  store.js             products.json read/write, atomic, mtime-cached
  analytics.js         Event capture + dashboard aggregation
  auth.js              Signed-cookie admin sessions
  seo.js               JSON-LD builders
  routes/
    public.js          Public pages, sitemap, robots, click beacon
    admin.js           Admin CRUD + validation
  views/
    layout.js          Shell, meta tags, disclosure bar, footer
    components.js      Buy box, notes, cards, FAQ  ← compliance lives here
    pages.js           Home, review, collection, compare, guide
    legal.js           Disclosure, disclaimer, privacy, terms, about
    admin.js           Admin UI
data/
  products.json        Content source of truth (committed)
  events.ndjson        Analytics (gitignored)
public/                CSS, JS, images
scripts/check.js       Pre-deploy compliance check
```

Built by Abhijit Sarkar.
