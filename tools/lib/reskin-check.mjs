// The layout check of the floor gate (LEDGER 4mt): ours against the
// fingerprint of every floor site, before any paid call. The floor
// sites' prints and the threshold are measured from the sites
// themselves (tools/layout-fingerprint.mjs calibrate) and kept in org/;
// they hold structure only (section kinds, heights, columns), never a
// picture, a colour or a word of a site.
import fs from 'node:fs';
import path from 'node:path';
import {
  fingerprintOf, matchingSections, similarity,
} from './layout-fingerprint.mjs';

export const PRINTS_FILE = 'org/floor-fingerprints.json';
export const CALIBRATION_FILE = 'org/layout-fingerprint-calibration.json';
/** Added to the largest similarity between two different floor sites. */
export const MARGIN = 0.1;

/** The floor sites by likeness to ours, highest first: address,
 * similarity and the sections that match. */
export function nearestFloor(ours, prints) {
  return Object.entries(prints).map(([url, p]) => ({ url,
    similarity: similarity(ours, p),
    sections: matchingSections(ours, p) || 'overall composition' }))
    .sort((a, b) => b.similarity - a.similarity);
}

/** The largest similarity between any two different sites, and the
 * threshold: that plus the margin (never above 1). */
export function calibrate(prints, margin = MARGIN) {
  const urls = Object.keys(prints);
  let max = { similarity: 0, pair: ['', ''] };
  let pairs = 0;
  for (let i = 0; i < urls.length; i++) {
    for (let j = i + 1; j < urls.length; j++) {
      pairs += 1;
      const s = similarity(prints[urls[i]], prints[urls[j]]);
      if (s > max.similarity) max = { similarity: s, pair: [urls[i], urls[j]] };
    }
  }
  return { siteCount: urls.length, pairs, max, margin,
    threshold: Math.min(1, Math.round((max.similarity + margin) * 100) / 100) };
}

/** The saved prints and calibration, or an error that says to run the
 * calibration first. */
export function loadFloor(root) {
  const read = (f) => JSON.parse(fs.readFileSync(path.join(root, f),
    'utf8'));
  try {
    return { prints: read(PRINTS_FILE).sites,
      calibration: read(CALIBRATION_FILE) };
  } catch (e) {
    throw new Error('the floor fingerprints are not calibrated (run '
      + `tools/layout-fingerprint.mjs calibrate): ${e.message}`);
  }
}

/** Ours (a capture manifest) against the floor: whether it goes back,
 * the nearest sites and the threshold. */
export function layoutCheck(manifest, floor) {
  const nearest = nearestFloor(fingerprintOf(manifest), floor.prints);
  const { threshold } = floor.calibration;
  return { back: nearest.some((n) => n.similarity >= threshold),
    threshold, nearest };
}

/** Saves prints as JSON with one section row to a line (lines stay
 * under 80 characters). */
export function printsJson(date, prints) {
  const rows = (v) => `[\n${v.map((r) => `        ${JSON.stringify(r)}`)
    .join(',\n')}\n      ]`;
  const site = ([url, p]) => `    ${JSON.stringify(url)}: {\n`
    + `      "desktop": ${rows(p.desktop)},\n`
    + `      "phone": ${rows(p.phone)}\n    }`;
  return `{\n  "date": "${date}",\n  "sites": {\n${Object.entries(prints)
    .map(site).join(',\n')}\n  }\n}\n`;
}
