// sarkarperfume.com
// Independent Amazon-affiliate review site for Sarkar perfumes.
//
// Run:  npm start          (reads .env - copy .env.example first)

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';

// Load .env before anything imports config.js.
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
    if (!match) continue;
    const value = (match[2] || '').replace(/^(['"])(.*)\1$/, '$2');
    if (!(match[1] in process.env)) process.env[match[1]] = value;
  }
}

const { config } = await import('./src/config.js');
const { initAnalytics } = await import('./src/analytics.js');
const { publicRouter, notFoundHandler } = await import('./src/routes/public.js');
const { adminRouter } = await import('./src/routes/admin.js');

initAnalytics();

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1); // Correct client IPs behind a reverse proxy.

app.use((req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'X-Frame-Options': 'DENY',
    // No external scripts, fonts or trackers. Images may additionally come
    // from Amazon's media CDN, which is where Product Advertising API image
    // URLs are served from.
    'Content-Security-Policy':
      "default-src 'self'; " +
      "img-src 'self' data: https://m.media-amazon.com https://*.ssl-images-amazon.com; " +
      "style-src 'self'; script-src 'self'; " +
      "form-action 'self'; frame-ancestors 'none'; base-uri 'self'",
  });
  next();
});

// Long cache in production; none in development, so CSS edits show up on
// reload instead of being served from the browser cache for a week.
const isProd = process.env.NODE_ENV === 'production';
app.use(express.static(path.join(__dirname, 'public'), { maxAge: isProd ? '7d' : 0 }));

// Container healthcheck. Kept above the routers and out of analytics so the
// orchestrator's polling does not show up as traffic.
app.get('/healthz', (req, res) => res.type('text/plain').send('ok'));

app.use('/admin', adminRouter);
app.use('/', publicRouter);
app.use(notFoundHandler);

app.use((err, req, res, _next) => {
  console.error(err);
  res.status(500).type('text/plain').send('Something went wrong.');
});

app.listen(config.port, () => {
  console.log(`\n  ${config.siteName}`);
  console.log(`  → http://localhost:${config.port}`);
  console.log(`  → http://localhost:${config.port}/admin  (password from .env)\n`);
  if (!config.amazon.tag) {
    console.log('  ⚠  AMAZON_ASSOCIATE_TAG is not set — outbound links will not earn commission.\n');
  }
});
