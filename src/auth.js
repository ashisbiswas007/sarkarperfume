// Minimal admin session handling. No dependencies - a signed, expiring cookie
// is all a single-editor site needs.

import crypto from 'node:crypto';
import { config } from './config.js';

function sign(value) {
  return crypto.createHmac('sha256', config.admin.sessionSecret).update(value).digest('base64url');
}

/** Token format: <expiry-ms>.<hmac>. Tamper with either half and it fails. */
export function issueToken() {
  const expiry = String(Date.now() + config.admin.sessionHours * 3600_000);
  return `${expiry}.${sign(expiry)}`;
}

export function verifyToken(token) {
  if (typeof token !== 'string') return false;
  const [expiry, mac] = token.split('.');
  if (!expiry || !mac) return false;

  const expected = sign(expiry);
  // Constant-time compare so the signature cannot be guessed byte by byte.
  const a = Buffer.from(mac);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;

  return Number(expiry) > Date.now();
}

/** Constant-time password check. */
export function checkPassword(supplied) {
  const a = Buffer.from(String(supplied ?? ''));
  const b = Buffer.from(config.admin.password);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function parseCookies(req) {
  const header = req.headers.cookie;
  if (!header) return {};
  return Object.fromEntries(
    header.split(';').map((part) => {
      const i = part.indexOf('=');
      return [decodeURIComponent(part.slice(0, i).trim()), decodeURIComponent(part.slice(i + 1))];
    })
  );
}

export function requireAuth(req, res, next) {
  const token = parseCookies(req)[config.admin.cookieName];
  if (verifyToken(token)) return next();
  return res.redirect('/admin/login');
}

export function setSessionCookie(res) {
  const secure = config.siteUrl.startsWith('https');
  res.setHeader(
    'Set-Cookie',
    `${config.admin.cookieName}=${issueToken()}; HttpOnly; SameSite=Lax; Path=/admin; Max-Age=${
      config.admin.sessionHours * 3600
    }${secure ? '; Secure' : ''}`
  );
}

export function clearSessionCookie(res) {
  res.setHeader('Set-Cookie', `${config.admin.cookieName}=; HttpOnly; SameSite=Lax; Path=/admin; Max-Age=0`);
}
