#!/usr/bin/env node
// Checks a marketplace title: length, banned characters, repeated words,
// promotion words, shouting, and whether the brand comes first.
import { fileURLToPath } from 'node:url';

const BANNED = '!$?_{}^';
const PROMO = ['sale', 'best seller', 'bestseller', 'free shipping',
  'discount', 'cheapest', 'cheap', '#1', 'number one', 'hot deal',
  'offer', 'limited'];
const SKIP = new Set(['a', 'an', 'the', 'of', 'for', 'and', 'with', 'in',
  'to', '&', '-', ',']);

export function checkTitle(title, { max = 75, brand = '' } = {}) {
  const findings = [];
  const text = title.trim();
  if (text.length > max) {
    findings.push(`length ${text.length} exceeds ${max}`);
  }
  const bad = [...new Set([...text].filter((c) => BANNED.includes(c)))];
  if (bad.length) findings.push(`banned characters: ${bad.join(' ')}`);
  const words = text.toLowerCase().split(/[\s,/]+/)
    .map((w) => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ''))
    .filter((w) => w && !SKIP.has(w));
  const seen = new Map();
  for (const w of words) seen.set(w, (seen.get(w) ?? 0) + 1);
  const repeats = [...seen].filter(([, n]) => n > 1).map(([w]) => w);
  if (repeats.length) findings.push(`repeated words: ${repeats.join(', ')}`);
  const lower = text.toLowerCase();
  const promo = PROMO.filter((p) => lower.includes(p));
  if (promo.length) findings.push(`promotion words: ${promo.join(', ')}`);
  const shout = text.split(/\s+/)
    .filter((w) => /^[A-Z]{4,}$/.test(w) && w !== brand.toUpperCase());
  if (shout.length) findings.push(`all capitals: ${shout.join(', ')}`);
  if (brand && !lower.startsWith(brand.toLowerCase())) {
    findings.push(`brand "${brand}" is not first`);
  }
  return { length: text.length, ok: findings.length === 0, findings };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [title = '', brand = '', max = '75'] = process.argv.slice(2);
  const r = checkTitle(title, { brand, max: Number(max) });
  console.log(`${r.length} characters: ${r.ok ? 'OK' : 'FIX'}`);
  for (const f of r.findings) console.log(`- ${f}`);
  process.exitCode = r.ok ? 0 : 1;
}
