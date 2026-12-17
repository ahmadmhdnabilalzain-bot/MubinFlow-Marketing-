// The owner's floor sites (LEDGER 4mg) as the website references of the
// visual evidence: read from the contract list, so none can be dropped.
import fs from 'node:fs';

const FILE = 'packages/contract/src/marketing-floor.ts';
const RE = /site\(\s*"([a-z-]+)",\s*"([^"]+)",\s*"([^"]+)"\s*\)/g;

/** id for a host or address: lower case, dots kept, other marks dashed. */
export function siteId(host) {
  const h = host.toLowerCase().replace('https://', '').replace(/^www\./, '')
    .replace(/\/+$/, '');
  const aw = /^awwwards\.com\/sites\/(.+)$/.exec(h);
  if (aw) return `awwwards-${aw[1].slice(0, 10).replace(/-$/, '')}`;
  return h.replace(/[^a-z0-9.]+/g, '-').replace(/^-|-$/g, '');
}

/** Every floor site as { id, name, sector, url }. */
export function floorSites(file = FILE) {
  const src = fs.readFileSync(file, 'utf8');
  return [...src.matchAll(RE)].map(([, sector, name, host]) => ({
    id: siteId(host), name, sector,
    url: `https://${host.replace(/\/+$/, '')}` }));
}
