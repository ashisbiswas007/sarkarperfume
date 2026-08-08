import { esc, asset } from './layout.js';
import { config, buildAmazonUrl, formatPrice, displayPrice } from '../config.js';

const STALE_DAYS = 30;

function priceAgeDays(product) {
  if (!product.priceUpdatedAt) return null;
  const then = new Date(product.priceUpdatedAt).getTime();
  if (Number.isNaN(then)) return null;
  return Math.floor((Date.now() - then) / 86_400_000);
}

/** Prices go stale fast on Amazon. Surface that rather than letting it rot quietly. */
function priceCell(product) {
  const shown = displayPrice(product);
  if (!shown) {
    return product.price
      ? `<span class="pill pill-bad">No date</span>`
      : `<span class="pill">Not set</span>`;
  }
  const age = priceAgeDays(product);
  const stale = age != null && age > STALE_DAYS;
  return `<strong>${esc(formatPrice(product.price))}</strong>
    <span class="tinylink${stale ? ' warn' : ''}">${stale ? `checked ${age}d ago — re-check` : `checked ${esc(shown.asOf)}`}</span>`;
}

function shell({ title, body, active = '' }) {
  const nav = [
    ['/admin', 'Analytics'],
    ['/admin/products', 'Products & links'],
    ['/admin/code', 'Custom code'],
    ['/admin/help', 'Compliance checklist'],
  ]
    .map(
      ([href, label]) =>
        `<a href="${href}"${href === active ? ' class="on"' : ''}>${esc(label)}</a>`
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>${esc(title)} — Admin</title>
<link rel="stylesheet" href="${asset('/css/admin.css')}">
<link rel="icon" href="/img/favicon.svg" type="image/svg+xml">
</head>
<body>
<header class="abar">
  <div class="abar-inner">
    <span class="alogo">${esc(config.domain)} <em>admin</em></span>
    <nav class="anav">${nav}</nav>
    <div class="aright">
      <a href="/" target="_blank" rel="noopener">View site ↗</a>
      <form method="post" action="/admin/logout"><button class="linkbtn">Log out</button></form>
    </div>
  </div>
</header>
<main class="awrap">${body}</main>
</body>
</html>`;
}

export function loginPage(error = '') {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Admin login</title>
<link rel="stylesheet" href="${asset('/css/admin.css')}">
</head>
<body class="login-body">
<form class="loginbox" method="post" action="/admin/login">
  <h1>${esc(config.domain)}</h1>
  <p class="muted">Admin access</p>
  ${error ? `<p class="err">${esc(error)}</p>` : ''}
  <label for="password">Password</label>
  <input id="password" type="password" name="password" autocomplete="current-password" autofocus required>
  <button type="submit" class="btn-primary">Log in</button>
</form>
</body>
</html>`;
}

/* -------------------------------------------------------------- charts */

function sparkChart(series) {
  if (!series.length) return '<p class="muted">No data yet.</p>';

  const W = 900;
  const H = 220;
  const pad = { t: 12, r: 12, b: 26, l: 36 };
  const max = Math.max(4, ...series.map((d) => d.views));
  const innerW = W - pad.l - pad.r;
  const innerH = H - pad.t - pad.b;
  const step = innerW / Math.max(1, series.length - 1);

  const x = (i) => pad.l + i * step;
  const y = (v) => pad.t + innerH - (v / max) * innerH;

  const viewsLine = series.map((d, i) => `${x(i).toFixed(1)},${y(d.views).toFixed(1)}`).join(' ');
  const clicksLine = series.map((d, i) => `${x(i).toFixed(1)},${y(d.clicks).toFixed(1)}`).join(' ');
  const area = `${pad.l},${pad.t + innerH} ${viewsLine} ${pad.l + innerW},${pad.t + innerH}`;

  const gridLines = [0, 0.5, 1]
    .map((f) => {
      const gy = pad.t + innerH - f * innerH;
      return `<line x1="${pad.l}" y1="${gy}" x2="${W - pad.r}" y2="${gy}" class="grid"/>
              <text x="${pad.l - 8}" y="${gy + 4}" class="ylab">${Math.round(f * max)}</text>`;
    })
    .join('');

  const tickEvery = Math.ceil(series.length / 8);
  const xLabels = series
    .map((d, i) =>
      i % tickEvery === 0
        ? `<text x="${x(i)}" y="${H - 6}" class="xlab">${d.day.slice(5)}</text>`
        : ''
    )
    .join('');

  return `
  <svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Page views and affiliate clicks over time">
    ${gridLines}
    <polygon points="${area}" class="area"/>
    <polyline points="${viewsLine}" class="line-views"/>
    <polyline points="${clicksLine}" class="line-clicks"/>
    ${xLabels}
  </svg>
  <p class="legend">
    <span class="key key-views"></span> Page views
    <span class="key key-clicks"></span> Affiliate clicks
  </p>`;
}

function bars(rows, label) {
  if (!rows.length) return `<p class="muted">Nothing recorded yet.</p>`;
  const max = Math.max(...rows.map((r) => r[1]));
  return `
  <table class="bartable">
    <caption class="sr-only">${esc(label)}</caption>
    <tbody>
      ${rows
        .map(
          ([key, count]) => `
        <tr>
          <th scope="row">${esc(key)}</th>
          <td class="barcell"><span class="bar" style="width:${(count / max) * 100}%"></span></td>
          <td class="num">${count}</td>
        </tr>`
        )
        .join('')}
    </tbody>
  </table>`;
}

/* ----------------------------------------------------------- dashboard */

export function dashboardPage(stats, products, days) {
  const bySlug = new Map(products.map((p) => [p.slug, p]));

  const rangeLinks = [7, 30, 90]
    .map((d) => `<a href="/admin?days=${d}"${d === days ? ' class="on"' : ''}>${d}d</a>`)
    .join('');

  const productRows = stats.products.length
    ? stats.products
        .map((row) => {
          const product = bySlug.get(row.slug);
          const name = product ? `${product.brand} ${product.name}` : row.slug;
          return `
        <tr>
          <th scope="row"><a href="/admin/products/${esc(row.slug)}">${esc(name)}</a></th>
          <td class="num">${row.views}</td>
          <td class="num">${row.clicks}</td>
          <td class="num"><strong>${row.ctr.toFixed(1)}%</strong></td>
        </tr>`;
        })
        .join('')
    : `<tr><td colspan="4" class="muted">No product traffic yet.</td></tr>`;

  const missing = products.filter((p) => p.published && !buildAmazonUrl(p));
  const warning = missing.length
    ? `<div class="notice notice-warn">
         <strong>${missing.length} published product${missing.length > 1 ? 's have' : ' has'} no Amazon link.</strong>
         Those pages are live but cannot earn commission:
         ${missing.map((p) => `<a href="/admin/products/${esc(p.slug)}">${esc(p.name)}</a>`).join(', ')}
       </div>`
    : '';

  const tagWarning = config.amazon.tag
    ? ''
    : `<div class="notice notice-warn">
         <strong>No Amazon Associates tag configured.</strong> Set
         <code>AMAZON_ASSOCIATE_TAG</code> in your <code>.env</code> file, then restart.
         Until you do, outbound links carry no tracking ID and earn nothing.
       </div>`;

  const body = `
  <div class="ahead">
    <h1>Analytics</h1>
    <div class="range">${rangeLinks}</div>
  </div>

  ${tagWarning}
  ${warning}

  <div class="statgrid">
    <div class="stat">
      <span class="stat-label">Page views</span>
      <span class="stat-value">${stats.totals.views.toLocaleString()}</span>
      <span class="stat-sub">${stats.today.views} today</span>
    </div>
    <div class="stat">
      <span class="stat-label">Unique visitors</span>
      <span class="stat-value">${stats.totals.visitors.toLocaleString()}</span>
      <span class="stat-sub">last ${days} days</span>
    </div>
    <div class="stat stat-accent">
      <span class="stat-label">Affiliate clicks</span>
      <span class="stat-value">${stats.totals.clicks.toLocaleString()}</span>
      <span class="stat-sub">${stats.today.clicks} today</span>
    </div>
    <div class="stat">
      <span class="stat-label">Click-through rate</span>
      <span class="stat-value">${stats.totals.ctr.toFixed(1)}%</span>
      <span class="stat-sub">clicks per page view</span>
    </div>
  </div>

  <section class="panel">
    <h2>Traffic over the last ${days} days</h2>
    ${sparkChart(stats.series)}
  </section>

  <section class="panel">
    <h2>Which reviews send people to Amazon</h2>
    <p class="muted">The column that matters is click-through rate — a page with fewer views but
    a high CTR is doing its job and deserves more traffic.</p>
    <table class="datatable">
      <thead><tr><th>Product</th><th class="num">Views</th><th class="num">Clicks</th><th class="num">CTR</th></tr></thead>
      <tbody>${productRows}</tbody>
    </table>
  </section>

  <div class="twocol">
    <section class="panel">
      <h2>Where visitors come from</h2>
      ${bars(stats.referrers, 'Referrers')}
    </section>
    <section class="panel">
      <h2>Most viewed pages</h2>
      ${bars(stats.pages, 'Pages')}
    </section>
  </div>

  <div class="twocol">
    <section class="panel">
      <h2>Devices</h2>
      ${bars(stats.devices, 'Devices')}
    </section>
    <section class="panel">
      <h2>Data</h2>
      <p class="muted">${stats.allTimeEvents.toLocaleString()} events recorded all time.
      Stored locally in <code>data/events.ndjson</code>. No cookies, no third parties,
      no IP addresses on disk.</p>
      <p class="muted">Amazon commission is <strong>not</strong> shown here — clicks are what this
      site can measure. Actual earnings live in your Amazon Associates dashboard, and the two
      will not match: not every click becomes a sale.</p>
    </section>
  </div>`;

  return shell({ title: 'Analytics', body, active: '/admin' });
}

/* ------------------------------------------------------ products list */

export function productsPage(products, flash = '') {
  const rows = products
    .map((p) => {
      const url = buildAmazonUrl(p);
      const linkCell = url
        ? `<span class="pill pill-ok">Live</span>
           <a class="tinylink" href="${esc(url)}" target="_blank" rel="noopener">${esc(url.slice(0, 60))}…</a>`
        : `<span class="pill pill-bad">No link</span>`;
      return `
      <tr>
        <th scope="row">
          <a href="/admin/products/${esc(p.slug)}">${esc(p.brand)} ${esc(p.name)}</a>
          <span class="slug">/perfume/${esc(p.slug)}</span>
        </th>
        <td>${p.published ? '<span class="pill pill-ok">Published</span>' : '<span class="pill">Draft</span>'}</td>
        <td>${priceCell(p)}</td>
        <td>${linkCell}</td>
        <td class="num">${p.order ?? '—'}</td>
      </tr>`;
    })
    .join('');

  const stalePrices = products.filter((p) => {
    const age = priceAgeDays(p);
    return p.published && p.price && age != null && age > STALE_DAYS;
  });

  const body = `
  <div class="ahead">
    <h1>Products &amp; affiliate links</h1>
    <a class="btn-primary" href="/admin/products/new">Add a perfume</a>
  </div>
  ${flash ? `<div class="notice notice-ok">${esc(flash)}</div>` : ''}

  <div class="notice">
    <strong>Amazon links only.</strong> This site is set up exclusively for the Amazon Associates
    Program. Paste a normal Amazon product URL or just the ASIN — your tracking tag
    (<code>${esc(config.amazon.tag || 'not set')}</code>) is appended automatically, so you can
    never forget it.
  </div>

  ${
    stalePrices.length
      ? `<div class="notice notice-warn">
           <strong>${stalePrices.length} price${stalePrices.length > 1 ? 's are' : ' is'} over ${STALE_DAYS} days old.</strong>
           Amazon prices move constantly, and a stale figure both misleads shoppers and puts your
           Associates account at risk. Re-check:
           ${stalePrices.map((p) => `<a href="/admin/products/${esc(p.slug)}">${esc(p.name)}</a>`).join(', ')}
         </div>`
      : ''
  }

  <section class="panel">
    <table class="datatable">
      <thead><tr><th>Perfume</th><th>Status</th><th>Price</th><th>Amazon link</th><th class="num">Order</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
  </section>`;

  return shell({ title: 'Products', body, active: '/admin/products' });
}

/* ------------------------------------------------------- product edit */

function textarea(name, label, value, rows = 4, hint = '') {
  return `
  <div class="field">
    <label for="${name}">${esc(label)}</label>
    ${hint ? `<p class="hint">${hint}</p>` : ''}
    <textarea id="${name}" name="${name}" rows="${rows}">${esc(value)}</textarea>
  </div>`;
}

function input(name, label, value, hint = '', type = 'text') {
  return `
  <div class="field">
    <label for="${name}">${esc(label)}</label>
    ${hint ? `<p class="hint">${hint}</p>` : ''}
    <input id="${name}" name="${name}" type="${type}" value="${esc(value)}">
  </div>`;
}

export function productEditPage(product, { isNew = false, flash = '', error = '' } = {}) {
  const url = buildAmazonUrl(product);
  const lines = (arr) => (arr || []).join('\n');
  const faqText = (product.faq || []).map((f) => `${f.q}\n${f.a}`).join('\n\n');

  const linkStatus = url
    ? `<div class="linkstatus ok">
         <strong>Buy button is live.</strong>
         <a href="${esc(url)}" target="_blank" rel="noopener">${esc(url)}</a>
         <span class="hint">This is the exact URL visitors are sent to, tag included.</span>
       </div>`
    : `<div class="linkstatus bad">
         <strong>No buy button yet.</strong>
         <span class="hint">Add an ASIN or a full Amazon URL below to activate it.</span>
       </div>`;

  const body = `
  <div class="ahead">
    <h1>${isNew ? 'Add a perfume' : `${esc(product.brand)} ${esc(product.name)}`}</h1>
    ${
      !isNew
        ? `<a class="btn-ghost" href="/perfume/${esc(product.slug)}" target="_blank" rel="noopener">Preview ↗</a>`
        : ''
    }
  </div>
  ${flash ? `<div class="notice notice-ok">${esc(flash)}</div>` : ''}
  ${error ? `<div class="notice notice-warn">${esc(error)}</div>` : ''}

  <form method="post" action="${isNew ? '/admin/products/new' : `/admin/products/${esc(product.slug)}`}">

    <section class="panel panel-accent">
      <h2>Amazon affiliate link</h2>
      ${isNew ? '' : linkStatus}
      ${input('asin', 'ASIN', product.asin || '', 'The 10-character product code from the Amazon URL — the part after <code>/dp/</code>. Easiest option: paste just this.')}
      ${input('amazonUrl', 'Full Amazon URL (optional)', product.amazonUrl || '', 'Overrides the ASIN if set. Must be an amazon.* address — anything else is rejected. Strip any existing <code>tag=</code>; yours is added automatically.')}
      <p class="hint">
        Links are emitted with <code>rel="sponsored nofollow noopener"</code> and open in a new
        tab, and the destination is never cloaked or redirected — all three are Amazon
        Operating Agreement and Google requirements.
      </p>
    </section>

    <section class="panel panel-accent">
      <h2>Price</h2>
      <div class="notice">
        <strong>Amazon requires a displayed price to show when it was checked.</strong>
        The date is stamped automatically when you change the figure, and shown on the site as
        "as of &lt;date&gt;". A price with no date is not displayed at all — the page falls back
        to "Check price on Amazon", which is always safe. Type the price from the live Amazon
        listing, not from the brand's own website.
        ${
          product.priceUpdatedAt
            ? `<br><br>Current price last checked: <strong>${esc(product.priceUpdatedAt)}</strong>.`
            : ''
        }
      </div>
      ${input('price', 'Selling price on Amazon (₹)', product.price == null ? '' : String(product.price), 'Leave blank to show "Check price on Amazon" instead.', 'number')}
      ${input('mrp', 'MRP / list price (₹)', product.mrp == null ? '' : String(product.mrp), 'Optional. If higher than the selling price, the site shows the discount percentage.', 'number')}
      <div class="field field-row">
        <label><input type="checkbox" name="refreshPrice"> I re-checked this price on Amazon just now</label>
      </div>
      <p class="hint">Tick that only if you actually looked. It re-stamps the date even when the
      figure has not changed.</p>
    </section>

    <section class="panel">
      <h2>Product image</h2>
      <div class="notice">
        <strong>Two sources are accepted, and nothing else.</strong>
        <ol class="tight">
          <li><strong>Amazon's image CDN</strong> — an <code>https://m.media-amazon.com/…</code>
              URL. The licensed way to obtain these is Amazon's Product Advertising API, which
              you can apply for once your account has made three qualifying sales. Amazon's old
              SiteStripe image links have been retired, so an image cannot be derived from the
              ASIN alone.</li>
          <li><strong>Your own photographs</strong> — put the file in
              <code>public/img/products/</code> and enter <code>/img/products/name.jpg</code>.</li>
        </ol>
        Anything else is rejected on save and would be blocked by the site's content security
        policy in any case. Do not copy a brand's product photography from its own website —
        that is copyright infringement, and a separate matter from being allowed to name the brand.
      </div>
      ${input('image', 'Image URL or path', product.image || '', 'Leave blank to use generated bottle artwork instead. If a URL stops working, the site falls back to the artwork automatically rather than showing a broken image.')}
      ${
        product.image
          ? `<p class="hint">Current image:<br><img src="${esc(product.image)}" alt="" style="max-width:150px;max-height:150px;object-fit:contain;background:#fff;border-radius:8px;padding:6px;margin-top:6px"></p>`
          : ''
      }
      ${input('color', 'Bottle colour', product.color || '', 'Hex code, e.g. <code>#c9a227</code>. Drives the generated artwork used when there is no photo — pick something that suits the scent.')}
    </section>

    <section class="panel">
      <h2>Basics</h2>
      ${input('name', 'Name', product.name || '', 'e.g. Orion')}
      ${input('brand', 'Brand', product.brand || '', 'e.g. Sarkar')}
      ${isNew ? input('slug', 'URL slug', product.slug || '', 'e.g. sarkar-orion → /perfume/sarkar-orion. Cannot be changed later.') : ''}
      ${input('tagline', 'Tagline', product.tagline || '', 'Short scent summary shown under the name')}
      ${input('family', 'Scent family', product.family || '')}
      ${input('size', 'Size', product.size || '')}
      ${input('concentration', 'Concentration', product.concentration || '')}
      ${input('origin', 'Origin', product.origin || '')}
      ${input('longevity', 'Longevity', product.longevity || '', 'Say whose claim it is — e.g. "Brand states up to 8 hours"')}
      ${input('season', 'Season', product.season || '')}
      ${input('order', 'Sort order', String(product.order ?? ''), 'Lower numbers appear first', 'number')}
      <div class="field field-row">
        <label><input type="checkbox" name="published" ${product.published ? 'checked' : ''}> Published (visible on the site)</label>
        <label><input type="checkbox" name="isSarkar" ${product.isSarkar ? 'checked' : ''}> This is a Sarkar fragrance</label>
      </div>
      <p class="hint"><strong>No price field, deliberately.</strong> The Amazon Associates
      Operating Agreement only permits showing prices served live by Amazon's own API with a
      retrieval timestamp. Publishing a fixed price is a material breach and a common reason
      accounts get closed — so the site says "check price on Amazon" instead.</p>
    </section>

    <section class="panel">
      <h2>Notes</h2>
      ${input('notesTop', 'Top notes', (product.notes?.top || []).join(', '), 'Comma separated')}
      ${input('notesHeart', 'Heart notes', (product.notes?.heart || []).join(', '), 'Comma separated')}
      ${input('notesBase', 'Base notes', (product.notes?.base || []).join(', '), 'Comma separated')}
      ${input('occasions', 'Occasions', (product.occasions || []).join(', '), 'Comma separated')}
    </section>

    <section class="panel">
      <h2>Review content</h2>
      ${textarea('summary', 'Summary', product.summary || '', 3, 'Two or three sentences. Also used as the meta description, so keep the key phrase in it.')}
      ${textarea('analysis', 'Analysis', lines(product.analysis), 12, 'One paragraph per line, blank lines ignored. This is the original commentary Amazon requires — the Operating Agreement asks for genuine analysis, not restated specs.')}
      ${textarea('pros', 'Pros', lines(product.pros), 5, 'One per line')}
      ${textarea('cons', 'Cons', lines(product.cons), 5, 'One per line. Do write real ones — reviews with no criticism convert worse and read as advertising.')}
      ${input('bestFor', 'Best for', product.bestFor || '')}
      ${textarea('faq', 'FAQ', faqText, 10, 'Question on one line, answer on the next, blank line between pairs. These become FAQ structured data and can win featured snippets.')}
    </section>

    <section class="panel">
      <h2>Hands-on testing</h2>
      <div class="notice">
        <strong>Only fill these in once you have actually worn the fragrance.</strong>
        Inventing wear-test impressions or star ratings is a fake review — prohibited under the
        FTC's Rule on Consumer Reviews and Testimonials, and treated as spam by Google. Left
        empty, the page honestly states it is a composition analysis instead, which is a
        perfectly good thing to publish.
      </div>
      ${textarea('handsOnReview', 'Hands-on notes', product.handsOnReview || '', 8, 'Blank line between paragraphs. Appears as a separate "Wearing it" section.')}
      ${input('rating', 'Your rating out of 5', product.rating == null ? '' : String(product.rating), 'Leave blank until you have tested it. A rating here publishes Review structured data to Google — so it must be one you genuinely gave.', 'number')}
    </section>

    <div class="actions">
      <button type="submit" class="btn-primary">${isNew ? 'Create perfume' : 'Save changes'}</button>
      <a class="btn-ghost" href="/admin/products">Cancel</a>
    </div>
  </form>

  ${
    isNew
      ? ''
      : `<form class="danger" method="post" action="/admin/products/${esc(product.slug)}/delete"
           onsubmit="return confirm('Delete ${esc(product.name)} permanently? This cannot be undone.')">
           <button type="submit" class="btn-danger">Delete this perfume</button>
         </form>`
  }`;

  return shell({ title: isNew ? 'New perfume' : product.name, body, active: '/admin/products' });
}

/* ----------------------------------------------------- custom code */

export function codePage(settings, { flash = '' } = {}) {
  const active = Boolean(settings.headerCode || settings.footerCode);

  const body = `
  <div class="ahead"><h1>Custom code</h1></div>
  ${flash ? `<div class="notice notice-ok">${esc(flash)}</div>` : ''}

  <div class="notice">
    Paste tracking tags, verification meta tags, pixels, chat widgets or any other snippet.
    Header code goes in just before <code>&lt;/head&gt;</code>, footer code just before
    <code>&lt;/body&gt;</code>, on every public page. Not on the admin panel.
  </div>

  ${
    active
      ? `<div class="notice notice-warn">
           <strong>Custom code is active, so the site's content security policy is relaxed.</strong>
           By default this site blocks all inline scripts and third-party domains, which would stop
           most pasted snippets from running at all. While either box below has content, inline
           scripts and any <code>https</code> host are permitted. Clear both boxes and the strict
           policy comes back automatically.
         </div>`
      : ''
  }

  <form method="post" action="/admin/code">
    <section class="panel">
      <h2>Header code <span class="muted">— before &lt;/head&gt;</span></h2>
      <p class="hint">
        Google Search Console verification, Google Analytics / gtag, Meta Pixel, Clarity,
        Tag Manager, custom <code>&lt;style&gt;</code>. Anything that must load early.
      </p>
      <textarea id="headerCode" name="headerCode" rows="14" spellcheck="false"
        class="codearea" placeholder="&lt;!-- e.g. --&gt;
&lt;meta name=&quot;google-site-verification&quot; content=&quot;...&quot; /&gt;
&lt;script async src=&quot;https://www.googletagmanager.com/gtag/js?id=G-XXXX&quot;&gt;&lt;/script&gt;">${esc(settings.headerCode)}</textarea>
    </section>

    <section class="panel">
      <h2>Footer code <span class="muted">— before &lt;/body&gt;</span></h2>
      <p class="hint">
        Chat widgets, remarketing tags, anything that does not need to block rendering.
        Prefer this over header code where you can — it keeps pages fast.
      </p>
      <textarea id="footerCode" name="footerCode" rows="14" spellcheck="false"
        class="codearea" placeholder="&lt;!-- e.g. chat widget, remarketing tag --&gt;">${esc(settings.footerCode)}</textarea>
    </section>

    <div class="actions">
      <button type="submit" class="btn-primary">Save code</button>
      <a class="btn-ghost" href="/" target="_blank" rel="noopener">View site ↗</a>
    </div>
    ${
      settings.updatedAt
        ? `<p class="muted">Last saved ${esc(new Date(settings.updatedAt).toLocaleString('en-IN'))}</p>`
        : ''
    }
  </form>

  <section class="panel">
    <h2>Before you paste</h2>
    <ul class="checklist">
      <li><strong>A broken tag breaks the page.</strong> This is injected raw, so unbalanced
        quotes or a missing <code>&lt;/script&gt;</code> can take the layout down. Save, then open
        the site in a new tab and check.</li>
      <li><strong>Anything setting cookies needs disclosing.</strong> Your
        <a href="/privacy" target="_blank" rel="noopener">privacy policy</a> currently tells
        visitors what you do and do not set. Add a pixel or tracker here and that page becomes
        inaccurate unless you update it — which matters under India's DPDP Act, and to Google.</li>
      <li><strong>Every tag costs speed.</strong> Page speed is a ranking factor and this site is
        currently fast because it loads nothing third-party. Add what earns its place.</li>
      <li><strong>Amazon's rules still apply.</strong> No pop-ups, pop-unders or interstitials over
        affiliate links, and nothing that obscures where a link goes — both breach the Associates
        Operating Agreement.</li>
    </ul>
  </section>`;

  return shell({ title: 'Custom code', body, active: '/admin/code' });
}

/* ---------------------------------------------------- compliance help */

export function helpPage() {
  const body = `
  <div class="ahead"><h1>Compliance checklist</h1></div>

  <section class="panel">
    <h2>Already handled by this site</h2>
    <ul class="checklist">
      <li><strong>Disclosure on every page.</strong> "${esc(config.amazonDisclosure)}" appears in a
        bar at the top of every page, immediately above every buy button, and in the footer.
        Amazon requires it; the FTC requires it to be where a reader sees it before clicking.</li>
      <li><strong>No prices anywhere.</strong> Amazon only permits displaying prices served live by
        its own API with a retrieval timestamp. There is deliberately no price field in this
        codebase.</li>
      <li><strong>Correct link attributes.</strong> Every affiliate link carries
        <code>rel="sponsored nofollow noopener"</code> and opens in a new tab.</li>
      <li><strong>No cloaking.</strong> Links point straight at the real Amazon URL. Click
        tracking uses a background beacon that does not change the destination.</li>
      <li><strong>Direct to product pages.</strong> Amazon forbids linking to search-results pages
        or bouncing through an intermediate site.</li>
      <li><strong>Independence stated.</strong> Every page says this is not the official Sarkar
        store, with a full trademark notice on the disclaimer page.</li>
      <li><strong>Original content.</strong> Reviews carry genuine commentary and analysis, which
        the April 2026 Operating Agreement update explicitly requires.</li>
      <li><strong>No fake reviews.</strong> Ratings and hands-on sections stay empty until you
        record a real one.</li>
      <li><strong>Privacy.</strong> No cookies, no third-party trackers, no IP addresses stored.</li>
    </ul>
  </section>

  <section class="panel">
    <h2>Your responsibility</h2>
    <ul class="checklist checklist-todo">
      <li><strong>Set your real Associates tag</strong> in <code>.env</code> before launch, and
        confirm it matches the marketplace you link to. An amazon.in tag does not earn on
        amazon.com.</li>
      <li><strong>Make a qualifying sale in time.</strong> Amazon closes new Associates accounts
        that do not generate qualifying sales within the first 180 days.</li>
      <li><strong>Never buy through your own links</strong>, and never ask friends to. Self-referral
        is a permanent-ban offence.</li>
      <li><strong>Do not run paid ads to affiliate links.</strong> Since April 2026, purchases from
        traffic sent by paid or boosted advertising are disqualified.</li>
      <li><strong>Keep affiliate links off email and PDFs.</strong> They are permitted on the site
        only — not in newsletters, ebooks or offline material.</li>
      <li><strong>Add hands-on reviews when you can.</strong> Real testing is what separates this
        from every other affiliate page competing for the same keyword, and it is what Google's
        experience signals reward.</li>
      <li><strong>Have a lawyer read the legal pages</strong> before you rely on them commercially.
        They are written for how this site actually operates, but they are not legal advice.</li>
    </ul>
  </section>

  <section class="panel">
    <h2>The trademark question, honestly</h2>
    <p>
      This site's domain contains another company's brand name. Using a trademark to identify and
      review the goods it refers to is a recognised defence — nominative fair use — and the site
      leans into it: prominent non-affiliation notices, no brand logos, no brand photography,
      clear editorial framing, and a trademark attribution page.
    </p>
    <p>
      That is a genuinely defensible position, but it is not immunity. A trademark owner can still
      object, most often through a domain dispute (an INDRP or UDRP complaint) rather than a
      lawsuit. The factors that matter most are whether the site could confuse someone into
      thinking it is official, and whether it is purely commercial rather than editorial. Keeping
      the disclaimers prominent and the writing genuinely editorial is what protects you — so do
      not remove them to make the pages look tidier.
    </p>
    <p>
      If you receive a complaint, respond promptly and take advice. Do not ignore it.
    </p>
  </section>`;

  return shell({ title: 'Compliance', body, active: '/admin/help' });
}
