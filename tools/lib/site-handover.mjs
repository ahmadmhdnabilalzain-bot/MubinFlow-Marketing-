// The handover of a built site once the client has named the domain
// (LEDGER 4tc, 4lc). A build made while the domain was "not yet" holds
// the page and its page-level gates only; the files and tags that need
// an absolute address (robots, sitemap, llms, the 404 page, canonical,
// OpenGraph with the hero picture, schema) are written here, through the
// same technical layer every build gets, and the page-level gates run
// again with the address. Works on the files a zip would carry.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { applyTechnicalLayer } from './site-layer-apply.mjs';
import { specFromPage } from './site-layer-spec.mjs';
import { TOUCH_ICON } from './site-icons.mjs';
import { checkSeoGeoDir, ORIGIN_GATES } from './seo-geo-gates.mjs';
import { listFiles } from './seo-geo-site.mjs';

/** The files a handover must leave in the bundle (site-layer-files). */
export const HANDOVER_FILES = ['robots.txt', 'sitemap.xml', 'llms.txt',
  'llms-full.txt', '404.html'];

/** One problem for each handover file the site does not hold. */
export const handoverMissing = (names) => HANDOVER_FILES
  .filter((f) => !names.includes(f)).map((f) => `handover: ${f} is `
    + 'missing from the delivered site');

const LABEL = '[a-z0-9]([a-z0-9-]*[a-z0-9])?';
const HOST = new RegExp(`^${LABEL}(\\.${LABEL})+$`);
const SHOWN = 12;

/** `https://host` of what a client wrote as the domain ("Shop.ae",
 * "https://www.shop.ae/"), or null when it is not a domain name. */
export function originOfDomain(domain) {
  const host = String(domain ?? '').trim().toLowerCase()
    .replace(/^https?:\/\//, '').replace(/[/?#].*$/, '');
  return HOST.test(host) ? `https://${host}` : null;
}

/** A page's place in the site: index.html is `/`, a/index.html `/a/`. */
export const addressOf = (rel) => `/${rel.replace(/(^|\/)index\.html?$/i,
  '$1')}`;

const isPage = (f) => /\.html?$/i.test(f) && !/(^|\/)404\.html$/i.test(f);

function pageSpecs(dir, deps) {
  const specs = [];
  for (const rel of listFiles(dir).filter(isPage)) {
    const html = fs.readFileSync(path.join(dir, rel), 'utf8');
    const made = specFromPage({}, html, deps);
    if (!made.spec) return { why: made.why };
    const page = { ...made.spec.pages[0], path: addressOf(rel) };
    if (page.path !== '/') { delete page.home; delete page.homeLabel; }
    specs.push({ spec: made.spec, page });
  }
  return { specs };
}

/** { ok, files, problems, did, badDomain }: `files` as { path, bytes };
 * `domain` as the client wrote it; `hero` (optional) the site-root path of the
 * hero picture. Nothing is written outside a temporary folder. */
export function handoverSite({ files, domain, hero, now }) {
  const origin = originOfDomain(domain);
  if (!origin) return { ok: false, files, did: null, badDomain: true,
    problems: [`the domain "${domain ?? ''}" is not a domain name`] };
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'handover-'));
  try {
    for (const f of files) {
      const to = path.join(dir, f.path);
      fs.mkdirSync(path.dirname(to), { recursive: true });
      fs.writeFileSync(to, Buffer.from(f.bytes));
    }
    const heroFile = hero ?? listFiles(dir).map((f) => `/${f}`).find((f) =>
      /-hero-picture\.[a-z]+$/.test(f));
    const name = (/<title>([^<]*)<\/title>/i.exec(fs.readFileSync(
      path.join(dir, 'index.html'), 'utf8'))?.[1] ?? 'site')
      .split(/\s[|–-]\s/)[0].trim();
    const got = pageSpecs(dir, { origin, now, name,
      ...(fs.existsSync(path.join(dir, TOUCH_ICON))
        ? { icon: `/${TOUCH_ICON}` } : {}),
      ...(heroFile ? { hero: heroFile, heroAlt: `${name} hero picture` }
        : {}) });
    if (got.why) return { ok: false, files, did: null,
      problems: [got.why] };
    const spec = { ...got.specs[0].spec, pages: got.specs.map((x) =>
      x.page) };
    const did = applyTechnicalLayer(dir, spec);
    // the other page gates ran at the build; these are the ones that
    // waited for the address
    const late = checkSeoGeoDir(dir, { origin, level: 'page' }).problems
      .filter((p) => ORIGIN_GATES.includes(p.gate));
    const problems = late.slice(0, SHOWN).map((p) => `${p.gate} `
      + `${p.where}: ${p.message}`);
    // a handover that leaves a file out is not a handover
    problems.push(...handoverMissing(listFiles(dir)));
    return { ok: problems.length === 0, did, problems,
      files: listFiles(dir).map((f) => ({ path: f,
        bytes: new Uint8Array(fs.readFileSync(path.join(dir, f))) })) };
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}
