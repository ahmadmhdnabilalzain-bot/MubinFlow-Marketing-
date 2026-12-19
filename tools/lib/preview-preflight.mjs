// The free preflight of the concept previews (LEDGER 4qf): everything
// that costs nothing, for one concept, before any writer, image or judge
// call: its supplied screens (found in the uploads, copied, byte
// identical), the order's wordmark file, and the writer's and judge's
// seats in org/runtime.json. It answers the reasons the concept is not
// ready; none means ready. No model, no image, no judge.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { copyScreens, screenFaults, screensOf } from './preview-screens.mjs';
import { noWordmarkReason, wordmarkFor } from './preview-image.mjs';

const SEATS = ['generation-specialist', 'creative-director'];

/** The seats missing from org/runtime.json, as reasons. */
export function seatFaults(root) {
  let models = {};
  try {
    models = JSON.parse(fs.readFileSync(path.join(root, 'org',
      'runtime.json'), 'utf8')).models ?? {};
  } catch { return ['org/runtime.json cannot be read']; }
  return SEATS.filter((s) => !models[s]).map((s) => `org/runtime.json has `
    + `no ${s} model`);
}

/** One concept's free preflight: { reasons, screens, logo }; no reasons
 * means ready. `i`: { order, opts, root, wordmark }. */
export function preflightOne(c, i) {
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
  const wm = wordmarkFor(c, i);
  if (!wm) reasons.push(noWordmarkReason(c));
  reasons.push(...seatFaults(i.root));
  return { reasons, screens: sc.found.length,
    logo: wm ? path.basename(wm) : '' };
}
