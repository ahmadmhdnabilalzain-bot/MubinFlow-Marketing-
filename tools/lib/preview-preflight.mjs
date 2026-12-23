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
import { capRefusal, withUsage } from './usage.mjs';
import { ownerJudges } from './judge-by.mjs';
import { assertJudgingOpen } from './judging-hold.mjs';
import { JUDGE, WRITER } from './preview-prompt.mjs';
import { bookFromFolder, liveWishes } from './client-wishes.mjs';
import { wishFaults } from './wish-checks.mjs';

const SEATS = ['generation-specialist', 'creative-director'];

/** The seats missing from org/runtime.json, as reasons. */
export function seatFaults(root, order) {
  let models = {};
  try {
    models = JSON.parse(fs.readFileSync(path.join(root, 'org',
      'runtime.json'), 'utf8')).models ?? {};
  } catch { return ['org/runtime.json cannot be read']; }
  const seats = ownerJudges(order) ? SEATS.slice(0, 1) : SEATS;
  return seats.filter((s) => !models[s]).map((s) => `org/runtime.json has `
    + `no ${s} model`);
}

/** The reasons the gateway would refuse the image call (fal) or the
 * judge's call, asked of the gateway itself with the context the run
 * uses; nothing is sent, no line is written (am-32). `i`: { job,
 * jobsRoot, order, judge, imageUsd }. */
export function gatewayFaults(i) {
  const ctx = { job: i.job, step: 'concept-preview', role: WRITER,
    root: i.jobsRoot, spend: i.order?.spend };
  const provider = /^gemini/.test(i.judge ?? '') ? 'google' : 'anthropic';
  const calls = [['fal', 'image', i.imageUsd ?? 0]];
  if (!ownerJudges(i.order)) calls.push([provider, 'judge', 0]);
  return calls
    .map(([p, what, usd]) => [what, capRefusal(ctx, p, usd)])
    .filter(([, why]) => why)
    .map(([what, why]) => `the gateway would refuse the ${what} call: ${
      why}`);
}

/** The reason the owner's judging hold would refuse the judge, asked
 * inside the usage context the run's judge has (job, step, root), which
 * names the order; [] when judging is open for it (am-36). */
export function holdFaults(i) {
  if (ownerJudges(i.order)) return [];
  const ctx = { job: i.job, step: 'concept-preview', role: JUDGE,
    root: i.jobsRoot, spend: i.order?.spend };
  try { withUsage(ctx, () => assertJudgingOpen('the picture judge')); }
  catch (e) {
    return [`judging is held for this order (4oj, 4ok): ${String(e.message)
      .slice(0, 240)}`];
  }
  return [];
}

/** A concept that breaks a standing wish of the client is not drawn,
 * so it is never shown (4zh). */
export const standingFaults = (c, order) => wishFaults(liveWishes(
  bookFromFolder(process.env.MARKETING_SERVICE_FOLDER
    ?? process.env.MARKETING_RUN_FOLDER, order?.client)), { caption: c });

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
  reasons.push(...standingFaults(c, i.order));
  reasons.push(...seatFaults(i.root, i.order), ...gatewayFaults(i),
    ...holdFaults(i));
  return { reasons, screens: sc.found.length,
    logo: wm ? path.basename(wm) : '' };
}

/** The free preflight of every concept, printed: "ready" or each
 * reason. One page through the floor's capture path (`probe`, am-38)
 * serves them all. Returns how many are ready. */
export async function preflightAll(five, i, probe) {
  let ready = 0;
  const cap = await probe();
  console.log(`  capture path: ${cap.length === 0 ? 'ok' : cap.join('; ')}`);
  for (const c of five) {
    const r = preflightOne(c, i);
    r.reasons.push(...cap);
    if (r.reasons.length === 0) ready += 1;
    console.log(`  ${c.id}: ${r.reasons.length === 0 ? `ready (screens: ${
      r.screens}, logo: ${r.logo || 'no'})` : r.reasons.join('; ')}`);
  }
  return ready;
}
