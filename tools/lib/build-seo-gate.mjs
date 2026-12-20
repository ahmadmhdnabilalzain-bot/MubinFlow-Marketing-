// The website-build step's SEO and GEO gate (LEDGER 4tc): the flow
// refuses a build record whose built folder fails any gate, or that
// names no folder to check. The folder is `buildDir`, relative to the
// order file; `origin` (optional) is the site's public address.
import fs from 'node:fs';
import path from 'node:path';
import { checkSeoGeoDir } from './seo-geo-gates.mjs';

const SHOWN = 25;

/** Refusal lines for a build record; [] when the gates pass. */
export function seoGeoRefusals(rec, orderFile, opts = {}) {
  if (!rec.buildDir) return ['website-build: the record names no buildDir, '
    + 'so the SEO and GEO gates (4tc) have no site to check'];
  const dir = path.resolve(path.dirname(orderFile), rec.buildDir);
  if (!fs.existsSync(dir)) return [`website-build: buildDir ${rec.buildDir} `
    + 'does not exist'];
  const r = checkSeoGeoDir(dir, { origin: rec.origin,
    config: { ...(rec.seoGeo ?? {}), ...(opts.config ?? {}) },
    lighthouse: rec.lighthouse && path.resolve(path.dirname(orderFile),
      rec.lighthouse) });
  const lines = r.problems.slice(0, SHOWN).map((p) => `website-build: SEO `
    + `and GEO gate ${p.gate} (items ${p.items.join(', ')}) ${p.where}: `
    + p.message);
  if (r.problems.length > SHOWN) lines.push(`website-build: and `
    + `${r.problems.length - SHOWN} more SEO and GEO problems`);
  return lines;
}
