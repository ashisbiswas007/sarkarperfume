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

const { config, gaEnabled } = await import('./src/config.js');
const { hasCustomCode } = await import('./src/settings.js');
const { initAnalytics } = await import('./src/analytics.js');
const { publicRouter, notFoundHandler } = await import('./src/routes/public.js');
const { adminRouter } = await import('./src/routes/admin.js');

initAnalytics();

/**
 * Production safety gate.
 *
 * This lives here rather than in docker-compose.yml because compose's
 * required-variable syntax (${VAR:?}) breaks the file for any tool that parses
 * it before the environment exists - Coolify reads it the moment you connect
 * the repo, and reports the whole file as unreadable.
 *
 * Failing at boot instead puts a clear message in the deploy logs, and still
 * makes it impossible to go live with the development defaults.
 */
if (process.env.NODE_ENV === 'production') {
  const problems = [];
  const { password, sessionSecret } = config.admin;

  if (!process.env.ADMIN_PASSWORD || password === 'change-me-now') {
    problems.push('ADMIN_PASSWORD is not set (anyone could reach /admin)');
  }
  if (!process.env.SESSION_SECRET || sessionSecret === 'dev-only-insecure-secret') {
    problems.push('SESSION_SECRET is not set (admin sessions would be forgeable)');
  }
  if (sessionSecret && sessionSecret.length < 16) {
    problems.push('SESSION_SECRET is too short — use at least 16 random characters');
  }

  if (problems.length) {
    console.error('\n  Refusing to start in production:\n');
    for (const problem of problems) console.error(`    - ${problem}`);
    console.error('\n  Set these in Coolify (or your host) and redeploy.\n');
    process.exit(1);
  }
}

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1); // Correct client IPs behind a reverse proxy.

const GA_SCRIPT = 'https://www.googletagmanager.com';
const GA_CONNECT = 'https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com';
const AMAZON_IMG = 'https://m.media-amazon.com https://*.ssl-images-amazon.com';

/**
 * Content-Security-Policy, computed per request because it depends on settings
 * an admin can change at runtime.
 *
 * Three tiers, tightest first:
 *
 *  1. Default - same-origin only. No third-party anything.
 *  2. GA configured - Google's domains allowed.
 *  3. Custom code saved in /admin/code - relaxed to allow inline scripts and
 *     any https host, because pasted marketing tags are almost always exactly
 *     that. Without this the snippets would be silently blocked and appear to
 *     do nothing. Clearing both boxes restores the strict policy automatically.
 */
function contentSecurityPolicy() {
  const custom = hasCustomCode();

  if (custom) {
    return [
      "default-src 'self'",
      "img-src 'self' data: https:",
      "style-src 'self' 'unsafe-inline' https:",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' https:",
      "connect-src 'self' https:",
      "font-src 'self' data: https:",
      "frame-src https:",
      "form-action 'self'",
      "frame-ancestors 'none'",
      "base-uri 'self'",
    ].join('; ');
  }

  return [
    "default-src 'self'",
    `img-src 'self' data: ${AMAZON_IMG}${gaEnabled ? ` ${GA_SCRIPT} ${GA_CONNECT}` : ''}`,
    "style-src 'self'",
    `script-src 'self'${gaEnabled ? ` ${GA_SCRIPT}` : ''}`,
    `connect-src 'self'${gaEnabled ? ` ${GA_CONNECT}` : ''}`,
    "form-action 'self'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
  ].join('; ');
}

app.use((req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'X-Frame-Options': 'DENY',
    'Content-Security-Policy': contentSecurityPolicy(),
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
