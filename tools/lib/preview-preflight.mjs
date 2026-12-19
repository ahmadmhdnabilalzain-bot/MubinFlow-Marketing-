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
import { familiesIn, googleFamilyList } from './preview-families.mjs';
import { copyScreens, screenFaults, screensOf } from './preview-screens.mjs';

/** The family names the concept's type line gives: the known families
 * (the repository's and Google's) named in it. A name that is not a
 * known family is not found here; the page's own families are what the
 * run finally loads. */
export function familiesOfConcept(c, known) {
  return familiesIn(String(c.type?.families ?? ''), known);
}

/** The known family names, or the plain reason they could not be had. */
export async function knownFamilies(cache, d) {
  try {
    return { names: await googleFamilyList(cache, d.fetchFont ?? fetchFont) };
  } catch (e) { return { names: [], error: e.message }; }
}

/** One concept's free preflight: { reasons, families }; no reasons means
 * ready. `known`: the result of `knownFamilies`. */
export async function preflightOne(c, i, d, cache, known) {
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
  const k = known ?? await knownFamilies(cache, d);
  if (k.error) return { reasons: [...reasons, k.error], families: [] };
  const families = familiesOfConcept(c, k.names);
  for (const name of families.filter((n) => !fontOf(n))) {
    try {
      await googleFamily(name, weightsOf(c), cache, d.fetchFont ?? fetchFont);
    } catch (e) { reasons.push(`font: ${e.message}`); }
  }
  return { reasons, families };
}
