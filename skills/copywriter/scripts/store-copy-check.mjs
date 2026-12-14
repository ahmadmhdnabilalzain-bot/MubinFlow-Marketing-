#!/usr/bin/env node
// Checks app store text fields against the limits the stores publish
// (Apple S9700, Google Play S9701) and flags the keyword mistakes a
// senior catches: the app name repeated, short words, a spent budget.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

export const LIMITS = {
  apple: { promo: 170, description: 4000, whatsNew: 4000 },
  play: { name: 30, short: 80, full: 4000 },
};
const APPLE_KEYWORD_BYTES = 100;

export function checkStore(store, fields, appName = '') {
  const findings = [];
  const limits = LIMITS[store];
  if (!limits) throw new Error(`unknown store: ${store}`);
  for (const [key, max] of Object.entries(limits)) {
    const text = fields[key];
    if (text === undefined) continue;
    const n = [...text].length;
    if (n > max) findings.push(`${key}: ${n} characters, limit ${max}`);
  }
  if (store === 'apple' && fields.keywords !== undefined) {
    const bytes = Buffer.byteLength(fields.keywords, 'utf8');
    if (bytes > APPLE_KEYWORD_BYTES) {
      findings.push(`keywords: ${bytes} bytes, limit ${APPLE_KEYWORD_BYTES}`);
    }
    const words = fields.keywords.split(',').map((w) => w.trim());
    const name = appName.toLowerCase();
    for (const w of words) {
      if ([...w].length <= 2) findings.push(`keyword too short: "${w}"`);
      else if (name && name.split(/\s+/).includes(w.toLowerCase())) {
        findings.push(`keyword repeats the app name: "${w}"`);
      }
    }
  }
  return { ok: findings.length === 0, findings };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [store, file, appName] = process.argv.slice(2);
  if (!store || !file) {
    console.log('usage: store-copy-check.mjs apple|play fields.json [name]');
    process.exit(2);
  }
  const r = checkStore(store, JSON.parse(fs.readFileSync(file, 'utf8')),
    appName);
  console.log(r.ok ? 'OK' : r.findings.join('\n'));
  process.exit(r.ok ? 0 : 1);
}
