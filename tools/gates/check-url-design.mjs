#!/usr/bin/env node
// Flags URL design faults a senior checks: fragments, raw non-ASCII,
// underscores, upper case, many parameters, page 2+ canonical to page 1.
// usage: node check-url-design.mjs urls.json [--json]
// input: array of strings or { url, canonical } objects.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const f = (severity, url, rule, fix) => ({ severity, url, rule, fix });

function parse(u) {
  try { return new URL(u); } catch { return null; }
}

export function checkUrl(item) {
  const url = typeof item === 'string' ? item : item.url;
  const out = [];
  const raw = url.split('#')[0];
  if (/#/.test(url)) {
    const frag = url.split('#')[1] || '';
    if (/page|p=|\d/.test(frag) || frag.startsWith('/')) {
      out.push(f('error', url, 'fragment changes content or page',
        'use a path or ?page=n'));
    }
  }
  if (/[^\x00-\x7f]/.test(raw)) {
    out.push(f('error', url, 'raw non-ASCII characters',
      'percent-encode in href, canonical, sitemap'));
  }
  const u = parse(raw);
  if (!u) return [f('error', url, 'not a valid URL', 'fix the string')];
  if (/_/.test(u.pathname)) {
    out.push(f('warn', url, 'underscore in path', 'use hyphens'));
  }
  let path = u.pathname;
  try { path = decodeURI(path); } catch {
    out.push(f('error', url, 'broken percent escape', 'fix the string'));
  }
  if (/[A-Z]/.test(path.replace(/%[0-9A-F]{2}/g, ''))) {
    out.push(f('warn', url, 'upper case in path',
      'one case; redirect the rest'));
  }
  const n = [...u.searchParams.keys()].length;
  if (n > 3) {
    out.push(f('warn', url, `${n} parameters`, 'trim or block variants'));
  }
  if (typeof item === 'object' && item.canonical) {
    const c = parse(item.canonical);
    const page = Number(u.searchParams.get('page') || 1);
    const cpage = c ? Number(c.searchParams.get('page') || 1) : 1;
    if (page > 1 && c && cpage === 1
      && c.pathname === u.pathname) {
      out.push(f('error', url, 'page 2+ canonical points to page 1',
        'give each page its own canonical'));
    }
  }
  return out;
}

export function checkAll(items) {
  return items.flatMap(checkUrl);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const file = process.argv[2];
  if (!file) {
    console.error('usage: check-url-design.mjs urls.json [--json]');
    process.exit(2);
  }
  const res = checkAll(JSON.parse(fs.readFileSync(file, 'utf8')));
  if (process.argv.includes('--json')) console.log(JSON.stringify(res));
  else for (const r of res) {
    console.log(`${r.severity}: ${r.url}: ${r.rule} -> ${r.fix}`);
  }
  console.log(`${res.length} finding(s)`);
  process.exit(res.some((r) => r.severity === 'error') ? 1 : 0);
}
