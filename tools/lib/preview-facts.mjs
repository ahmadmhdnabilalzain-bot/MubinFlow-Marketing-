// The facts of the client's own page that a concept preview shows: the
// address in the browser bar, the status words of its products and its
// menu items. All of them come from the order (its `facts`, else its
// filed client-brief and website-brief); nothing here names a client.
// A fact the order does not hold is left out, never guessed.
import fs from 'node:fs';
import path from 'node:path';
import { signedFactsOf } from './concept-signed.mjs';
import { paperPath } from './paper.mjs';

const list = (v) => (Array.isArray(v) ? v : []);

const readBody = (order, artifact) => {
  const rec = list(order?.records).findLast((r) => r.artifact === artifact
    && r.files?.[0]);
  try {
    return JSON.parse(fs.readFileSync(
      paperPath(order, rec.files[0]), 'utf8')).body ?? {};
  } catch { return {}; }
};

/** The bare host of an address ("https://www.x.ae/a" gives "x.ae"). */
export function hostOf(v) {
  const s = String(v ?? '').trim();
  if (!s || /^not known/i.test(s)) return '';
  try {
    return new URL(/^[a-z]+:\/\//i.test(s) ? s : `https://${s}`)
      .hostname.replace(/^www\./i, '');
  } catch { return ''; }
}

/** { domain, nav, statuses } of the order; each empty when unknown.
 * `suite`: the suite record ({ live, next, coming }) when there is one. */
export function previewFactsOf(order, suite) {
  const own = order?.facts ?? {};
  const brief = readBody(order, 'client-brief');
  const domain = hostOf(own.website ?? own.domain
    ?? brief.snapshot?.website);
  const nav = list(own.nav).length > 0 ? own.nav.map(String)
    : list(signedFactsOf(order).pages);
  const statuses = [];
  if (list(suite?.live).length > 0) statuses.push('Live');
  if (list(suite?.next).length + list(suite?.coming).length > 0) {
    statuses.push('Coming soon');
  }
  return { domain, nav: nav.slice(0, 8), statuses: list(own.statuses)
    .length > 0 ? own.statuses.map(String) : statuses };
}

/** The sentence of the writer's task about the bar, menu and badges. */
export function factsRules(pf = {}) {
  const bar = pf.domain ? `an address bar reading ${pf.domain}`
    : 'an address bar with no address text';
  const nav = (pf.nav ?? []).length > 0 ? `the menu items are the signed `
    + `pages only: ${pf.nav.join(', ')}` : 'the menu items come from the '
    + 'signed facts only';
  const st = (pf.statuses ?? []).length > 0 ? `status badges use only `
    + `these words: ${pf.statuses.join(' / ')}` : 'show no status badge '
    + 'the facts do not give';
  return { bar, nav, st };
}
