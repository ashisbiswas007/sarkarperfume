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
    // Everything is same-origin: no external scripts, fonts, or trackers.
    'Content-Security-Policy':
      "default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; " +
      "form-action 'self'; frame-ancestors 'none'; base-uri 'self'",
  });
  next();
});

app.use(
  express.static(path.join(__dirname, 'public'), {
    maxAge: '7d',
    setHeaders: (res, filePath) => {
      if (filePath.endsWith('.svg')) res.set('Cache-Control', 'public, max-age=604800');
    },
  })
);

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
