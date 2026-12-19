// The free preflight of the concept previews (LEDGER 4qe): everything
// that costs nothing, for one concept, before any maker or judge call:
// its supplied screens (found in the uploads, copied, byte-identical)
// and the faces its type names (the repository's, else Google Fonts,
// fetched into the cache). It answers the reasons the concept is not
// ready; none means ready. No model, no capture.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fontOf } from './preview-fonts.mjs';
import { fetchFont, googleFamily, weightsOf } from './preview-google.mjs';
import { copyScreens, screenFaults, screensOf } from './preview-screens.mjs';

const ROLE = new RegExp('^(?:set in |display |body |headlines? |text |'
  + 'headings? )+|(?: display| body| headlines?| text| headings?| for '
  + '.*| in .*| as .*)$', 'i');
const ONLY_ROLE = /^(display|body|headlines?|text|headings?|latin|arabic)$/i;
const NAME = /^[A-Z][A-Za-z0-9]*(?: [A-Z0-9][A-Za-z0-9]*){0,3}$/;

/** The family names the concept's type line gives: split at commas,
 * "and", "+", "/", ";" and "for", role words dropped, names kept as
 * Capitalised words. A reading, not a promise: the page's own families
 * are what the run finally loads. */
export function familiesOfConcept(c) {
  const text = String(c.type?.families ?? '').replace(/\([^)]*\)/g, ' ');
  const parts = text.split(/,|;|\/|\+|&| and | with | \u2014 | - |:/i);
  return [...new Set(parts.map((p) => p.trim().replace(ROLE, '').trim())
    .filter((p) => NAME.test(p) && !ONLY_ROLE.test(p)))];
}

/** The reasons one concept is not ready (empty: ready). */
export async function preflightOne(c, i, d, cache) {
  const reasons = [];
  const sc = screensOf(c, i.order, i.opts);
  if (sc.missing.length > 0) reasons.push('no file for the screen '
    + `${sc.missing.join(', ')} in the uploads`);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'preflight-'));
  try {
    copyScreens(tmp, sc.found);
    reasons.push(...screenFaults(sc.found.map((s) => `screens/${s.name}`),
      tmp, sc.found));
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
  for (const name of familiesOfConcept(c).filter((n) => !fontOf(n))) {
    try {
      await googleFamily(name, weightsOf(c), cache, d.fetchFont ?? fetchFont);
    } catch (e) { reasons.push(`font: ${e.message}`); }
  }
  return reasons;
}
