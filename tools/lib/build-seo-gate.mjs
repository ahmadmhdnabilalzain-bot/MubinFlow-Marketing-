// The website-build step's SEO and GEO gate (LEDGER 4tc): the flow
// refuses a build record whose built folder fails any gate, or that
// names no folder to check. The folder is `buildDir`, relative to the
// order file; `origin` (optional) is the site's public address. It runs
// the page-level gates only; the site level runs at site delivery.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { checkSeoGeoDir } from './seo-geo-gates.mjs';
import { CHROMES, missingTools } from './build-machine.mjs';
import { namesOf, productsOf } from './client-names.mjs';

/** The record's gate settings, the order's own brand and product names
 * added: on an Arabic page they are names, not untranslated words. The
 * products are listed too: one alone is not Arabic text. */
export function gateSettings(rec, orderFile, extra = {}) {
  const config = { ...(rec.seoGeo ?? {}), ...extra };
  const order = fs.existsSync(orderFile)
    ? JSON.parse(fs.readFileSync(orderFile, 'utf8')) : {};
  return { ...config, brand: [...(config.brand ?? []), ...namesOf(order)],
    products: productsOf(order).filter((p) => p !== order.names?.en) };
}

/** Refusal lines for a build record; [] when the gates pass. */
export function seoGeoRefusals(rec, orderFile, opts = {}) {
  if (!rec.buildDir) return ['website-build: the record names no buildDir, '
    + 'so the SEO and GEO gates (4tc) have no site to check'];
  const dir = path.resolve(path.dirname(orderFile), rec.buildDir);
  if (!fs.existsSync(dir)) return [`website-build: buildDir ${rec.buildDir} `
    + 'does not exist'];
  // WL-17: a build is one page; the site-level gates run at delivery
  const r = checkSeoGeoDir(dir, { origin: rec.origin, level: 'page',
    config: gateSettings(rec, orderFile, opts.config),
    lighthouse: rec.lighthouse && path.resolve(path.dirname(orderFile),
      rec.lighthouse) });
  const lines = r.problems.map((p) => `website-build: SEO `
    + `and GEO gate ${p.gate} (items ${p.items.join(', ')}) ${p.where}: `
    + p.message);
  return lines;
}

/** The lab vitals run of a build (item 9): Lighthouse on this machine,
 * up to seven visits per page, against the budget. It needs
 * LIGHTHOUSE_BIN (or lighthouse on the PATH) and Chromium (CHROME_PATH);
 * without them the build is refused, never passed unmeasured. Only a
 * test or a dry machine sets SEO_GEO_VITALS=off, and says so. */
export async function vitalsRefusals(rec, orderFile, env = process.env) {
  if (env.SEO_GEO_VITALS === 'off' || !rec.buildDir) return [];
  const dir = path.resolve(path.dirname(orderFile), rec.buildDir);
  const { checkSiteVitals } = await import('./site-vitals.mjs');
  const chrome = env.CHROME_PATH ?? CHROMES.find((c) => fs.existsSync(c));
  const bin = env.LIGHTHOUSE_BIN ?? 'lighthouse';
  const gone = missingTools(env);
  if (gone.length && !env.LIGHTHOUSE_BIN) return gone.map((x) =>
    `website-build: missing ${x.tool}: ${x.need}; ${x.fix}`);
  if (!chrome) return ['website-build: the lab vitals run needs Chromium '
    + '(set CHROME_PATH)'];
  const homes = ['/', '/en/', '/ar/'].filter((p) => fs.existsSync(
    path.join(dir, p, 'index.html')));
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'build-vitals-'));
  try {
    const bad = await checkSiteVitals({ root: dir, paths: homes.length
      ? homes : ['/'], bin, chrome, tmp, cpu: env.LIGHTHOUSE_CPU,
    runs: Number(env.LIGHTHOUSE_RUNS) || undefined,
    ignore: (env.LIGHTHOUSE_IGNORE ?? '').split(',').filter(Boolean) });
    return bad.map((m) => `website-build: lab vitals (item 9): ${m}`);
  } catch (e) {
    const why = String(e.message).split('\n')[0];
    return [`website-build: the lab vitals run could not run (${why})${
      /too busy/.test(why) ? '' : ': needs Lighthouse (LIGHTHOUSE_BIN) and '
        + 'Chromium'}`];
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
}
