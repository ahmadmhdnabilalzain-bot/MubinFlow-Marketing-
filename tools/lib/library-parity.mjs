// Our website block library against HorizonX's (LEDGER 4yk): it must
// equal or beat theirs, kind by kind. Theirs is counted from the filed
// catalogue, ours from what a website order can really place. A kind
// still behind is listed in org/library-parity.json with the count we
// hold; that list only shrinks and a count never falls. Numbers only:
// whether a design is as good is for the judging (4sm).
import fs from 'node:fs';
import path from 'node:path';
import { BLOCKS } from './site-build/blocks/index.mjs';

/** The kinds behind on the day the check was built: never added to. */
export const BEHIND_AT_FIRST = ['template', 'section', 'component',
  'shader'];
// the section layouts the design seat has beside the named blocks
const CORE = ['prose', 'statement', 'showcase', 'rows', 'steps', 'faq',
  'band'];

/** Designs a kind holds in the filed study, each address once. */
export function theirCounts(root) {
  const dir = path.join(root, 'org/horizonx-catalogue');
  const seen = new Map();
  for (const f of fs.readdirSync(dir)) {
    if (!/^(a|b|c|d\d?)\.json$/.test(f)) continue;
    const j = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    for (const r of Array.isArray(j) ? j : j.rows) {
      seen.set([r.url].flat().join(''), r.family);
    }
  }
  const out = {};
  for (const k of seen.values()) out[k] = (out[k] ?? 0) + 1;
  return out;
}

/** Blocks that only hold the client's own made files (a frame set, a
 * film): they carry no design of ours, so none is counted (5ad). */
export const HOLDERS = ['scroll-film', 'site-film'];

const len = (x) => (Array.isArray(x) ? x
  : Object.values(x).find(Array.isArray) ?? Object.keys(x)).length;

export function ourCounts(root) {
  const read = (f) => JSON.parse(fs.readFileSync(path.join(root, f),
    'utf8'));
  const { blocks } = read('org/web-blocks.json');
  return {
    // no ready page template by trade is held yet
    template: 0,
    section: CORE.length + Object.keys(BLOCKS).length,
    component: blocks.filter((b) => !HOLDERS.includes(b.id)).length,
    shader: len(read('packages/shader-library/src/looks/looks.json')),
  };
}

/** Why the library breaks 4yk's list; [] when it stands. */
export function parityFaults({ theirs, ours, open }) {
  const out = [];
  for (const k of Object.keys(open)) {
    if (!BEHIND_AT_FIRST.includes(k)) out.push(`${k}: the list of kinds `
      + 'behind only shrinks');
  }
  for (const [kind, have] of Object.entries(ours)) {
    const want = theirs[kind] ?? 0;
    const row = open[kind];
    if (have >= want) {
      if (row) out.push(`${kind}: ${have} of ${want}, take it off the list`);
    } else if (!row) {
      out.push(`${kind}: ${have} against their ${want}, and not listed`);
    } else if (have < row.ours) {
      out.push(`${kind}: fell from ${row.ours} to ${have}`);
    } else if (have > row.ours) {
      out.push(`${kind}: now ${have}, raise the count held on the list`);
    }
  }
  return out;
}
