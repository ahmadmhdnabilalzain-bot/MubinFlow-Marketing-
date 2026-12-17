// The owner's floor sites (LEDGER 4mg) as the website references of the
// visual evidence: read from the contract list, so none can be dropped.
import fs from 'node:fs';

const FILE = 'packages/contract/src/marketing-floor.ts';
const RE = /site\(\s*"([a-z-]+)",\s*"([^"]+)",\s*"([^"]+)"\s*\)/g;

/** id of an address: lower case, no scheme, www or last slash. */
export const siteId = (host) => host.toLowerCase().replace('https://', '')
  .replace(/^www\./, '').replace(/\/+$/, '');

/** Every floor site as { id, name, sector, url }. */
export function floorSites(file = FILE) {
  const src = fs.readFileSync(file, 'utf8');
  return [...src.matchAll(RE)].map(([, sector, name, host]) => ({
    id: siteId(host), name, sector,
    url: `https://${host.replace(/\/+$/, '')}` }));
}
