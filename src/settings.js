// Site settings that are editable from the admin panel, as opposed to the
// deploy-time values in config.js.
//
// Kept in its own file rather than products.json so a bad paste into the
// custom-code box can never corrupt the catalogue.

import fs from 'node:fs';
import path from 'node:path';
import { DATA_DIR } from './store.js';

const SETTINGS_FILE = path.join(DATA_DIR, 'settings.json');

const DEFAULTS = {
  headerCode: '',
  footerCode: '',
  updatedAt: '',
};

let cache = null;
let cacheMtime = 0;

function writeFile(doc) {
  const tmp = SETTINGS_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(doc, null, 2) + '\n', 'utf8');
  fs.renameSync(tmp, SETTINGS_FILE);
  cache = doc;
  cacheMtime = fs.statSync(SETTINGS_FILE).mtimeMs;
}

export function getSettings() {
  if (!fs.existsSync(SETTINGS_FILE)) {
    // First run: create it so the admin has something to edit.
    writeFile({ ...DEFAULTS });
    return { ...DEFAULTS };
  }

  const mtime = fs.statSync(SETTINGS_FILE).mtimeMs;
  if (!cache || mtime !== cacheMtime) {
    try {
      cache = { ...DEFAULTS, ...JSON.parse(fs.readFileSync(SETTINGS_FILE, 'utf8')) };
    } catch {
      // A hand-edited file with a syntax error should not take the site down.
      cache = { ...DEFAULTS };
    }
    cacheMtime = mtime;
  }
  return cache;
}

export function saveSettings(patch) {
  const next = {
    ...getSettings(),
    headerCode: String(patch.headerCode ?? '').trim(),
    footerCode: String(patch.footerCode ?? '').trim(),
    updatedAt: new Date().toISOString(),
  };
  writeFile(next);
  return next;
}

/**
 * True when either snippet is set.
 *
 * The Content-Security-Policy keys off this: pasted tags are almost always
 * inline scripts or third-party hosts, both of which the default policy blocks
 * outright. Rather than have snippets silently do nothing, the policy is
 * relaxed while custom code is present - and tightened again the moment both
 * boxes are cleared.
 */
export function hasCustomCode() {
  const { headerCode, footerCode } = getSettings();
  return Boolean(headerCode || footerCode);
}
