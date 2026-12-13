#!/usr/bin/env node
// Checks delivered file names against the safe form and repairs them.
// Usage: safe-names.mjs <list-file> [--max n]. Exits 1 on any fail.
import fs from 'node:fs';

export const SAFE = /^[a-z0-9][a-z0-9_.-]*$/;
export const MAX = 100;

export function problems(name, max = MAX) {
  const out = [];
  if (/\s/.test(name)) out.push('space');
  if (/[<>:"/\\|?*]/.test(name)) out.push('reserved character');
  if (/[؀-ۿ]/.test(name)) out.push('Arabic letters');
  if (/[^\x00-\x7F]/.test(name) && !/[؀-ۿ]/.test(name)) {
    out.push('non-ASCII');
  }
  if (/[A-Z]/.test(name)) out.push('upper case');
  if (name.length > max) out.push(`longer than ${max}`);
  if (!out.length && !SAFE.test(name)) out.push('pattern');
  return out;
}

export function repair(name, max = MAX) {
  const dot = name.lastIndexOf('.');
  const ext = dot > 0 ? name.slice(dot).toLowerCase() : '';
  const stem = dot > 0 ? name.slice(0, dot) : name;
  let s = stem.normalize('NFKD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/[\s<>:"/\\|?*]+/g, '_')
    .replace(/[^a-z0-9_.-]/g, '').replace(/_+/g, '_')
    .replace(/^[_.-]+|[_.-]+$/g, '');
  if (!s) s = 'file';
  s = s.slice(0, Math.max(1, max - ext.length));
  return s.replace(/[_.-]+$/, '') + ext.replace(/[^a-z0-9.]/g, '');
}

export function check(names, max = MAX) {
  const rows = names.map((client) => {
    const why = problems(client, max);
    const delivered = why.length ? repair(client, max) : client;
    return { client, why, delivered };
  });
  const seen = new Map();
  for (const r of rows) {
    seen.set(r.delivered, (seen.get(r.delivered) || 0) + 1);
  }
  for (const r of rows) {
    if (seen.get(r.delivered) > 1) r.why.push('same name as another file');
  }
  return rows;
}

const isMain = process.argv[1] &&
  import.meta.url.endsWith(process.argv[1].split('/').pop());
if (isMain) {
  const args = process.argv.slice(2);
  const mi = args.indexOf('--max');
  const max = mi >= 0 ? Number(args.splice(mi, 2)[1]) : MAX;
  if (!args[0]) {
    console.error('usage: safe-names.mjs <list-file> [--max n]');
    process.exit(2);
  }
  const names = fs.readFileSync(args[0], 'utf8').split('\n')
    .map((l) => l.trim()).filter(Boolean);
  const rows = check(names, max);
  console.log('client name | delivered name | fails');
  for (const r of rows) {
    console.log(`${r.client} | ${r.delivered} | ${r.why.join(', ') || 'ok'}`);
  }
  process.exit(rows.some((r) => r.why.length) ? 1 : 0);
}
