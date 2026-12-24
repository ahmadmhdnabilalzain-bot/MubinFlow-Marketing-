// LEDGER 5bc: services the owner dropped (4bu, 4do, 4ws, 4ti). Product
// code may not import, call or depend on one. Comments may name them.
import fs from 'node:fs';

// other payment providers have their own scan (4rj: stripe-only.test.ts)
export const DROPPED = { apify: '4bu', topaz: '4do', postiz: '4ws',
  figma: '4ti', openai: '4ti' };

// a study may link to their public pages (4ti): only their API is a use
const API_ONLY = ['figma', 'openai'];
const host = (name) => API_ONLY.includes(name) ? `api\\.${name}` : name;

const USES = (name) => new RegExp(
  `(from|import\\(|require\\()\\s*["'][^"']*${name}`
  + `|["']https?://[^"']*${host(name)}[^"']*["']`
  + `|"[@\\w/-]*${name}[\\w/-]*"\\s*:\\s*"[\\^~\\d]`, 'i');

/** `files` maps path to text: one line per use of a dropped service. */
export function droppedServiceUses(files) {
  return Object.entries(files).flatMap(([file, text]) =>
    Object.entries(DROPPED).filter(([n]) => USES(n).test(text))
      .map(([n, rule]) => `${file}: uses ${n}, dropped by the owner `
        + `(LEDGER ${rule})`));
}

/** The product's own sources and manifests. */
export function productFiles(root = '.') {
  const names = fs.globSync(['packages/*/src/**/*.{ts,tsx,mjs}',
    'packages/*/package.json', 'apps/*/src/**/*.{ts,tsx}',
    'apps/*/package.json', 'tools/lib/**/*.mjs', 'package.json'],
  { cwd: root });
  return Object.fromEntries(names.filter((f) => !/node_modules/.test(f)
    && !f.endsWith('owner-noes-services.mjs'))
    .map((f) => [f, fs.readFileSync(`${root}/${f}`, 'utf8')]));
}
