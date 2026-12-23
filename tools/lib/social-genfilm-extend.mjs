// A shot that continues the shot before (LEDGER 4vy, capability reach
// f-extend, row T08): `shots[].extends: true` makes the shot with the
// model's extend-video function (the new seconds are asked, the film
// before is sent as the source) instead of starting a new shot from
// the last frame of the one before. The shot before is written to end
// still moving (the media-gen "extension-anchor" ending). The model
// bills the source's seconds as well as the new ones, so the price
// counts both; the new seconds count against the film's cap like any
// shot. What the model returns is measured, not assumed: a file as long
// as the source and the new seconds together holds the source, which
// then leaves the join so no second is shown twice. Free: nothing here
// sends a call; the shot is made through the `shot` door.
import fs from 'node:fs';

/** The ending written into the shot before an extension: media-gen's
 * "extension-anchor" (checked for drift in social-genfilm-cases.mjs). */
export const ANCHOR = 'At the end, motion, gaze and camera are still '
  + 'moving in the same direction; do not come to rest.';

/** Seconds of slack when a file's length is read against the sum of
 * the source and the new seconds. */
export const SLACK = 0.6;

const mark = (t) => (/[.!?]$/.test(t.trim()) ? t.trim() : `${t.trim()}.`);

/** The reasons the extensions of a film cannot be made; [] when they
 * can. Free. */
export function extendFaults(film) {
  const out = [];
  for (const [i, s] of film.shots.entries()) {
    if (!s || typeof s !== 'object' || s.extends === undefined) continue;
    const at = `shot ${i + 1}`;
    if (s.extends !== true) out.push(`${at}: extends is true or left out`);
    else if (i === 0) out.push(`${at}: the first shot has no shot before `
      + 'it to extend');
    else if (s.line !== undefined) out.push(`${at}: a spoken shot is made `
      + 'from the speaker\'s picture and the voice, so it cannot extend '
      + 'the shot before');
    else if ((s.with ?? []).length || s.endsOn !== undefined) out.push(
      `${at}: an extension takes the shot before and words only: no `
      + 'tagged pictures and no end frame');
  }
  return out;
}

/** Seconds of source film the model bills across the film, counted
 * as if each output holds its source (the dearer way, so the price
 * shown is never short). */
export function sourceSeconds(plan) {
  let run = 0; let billed = 0;
  for (const s of plan.shots) {
    if (s.extends) { billed += run; run += s.seconds; } else run = s.seconds;
  }
  return billed;
}

/** The scene of each shot that an extension follows ends moving, in
 * place. */
export function anchorsOf(plan) {
  for (const [i, s] of plan.shots.entries()) {
    if (plan.shots[i + 1]?.extends) s.scene = `${mark(s.scene)} ${ANCHOR}`;
  }
  return plan;
}

/** What an extending shot is sent with: the shot before, as a film,
 * and its length (the model bills it). */
export async function extendCall({ prev, d }) {
  return { source: fs.readFileSync(prev),
    sourceSeconds: await d.seconds(prev) };
}

/** Whether the file the model returned holds the source: its length
 * against the source's and the new seconds. `holdsSource` when it is
 * about as long as both together. */
export async function settle({ prev, file, seconds, d }) {
  const source = await d.seconds(prev);
  const length = await d.seconds(file);
  return { source, length, holdsSource: length >= source + seconds
    - SLACK };
}

/** The record of a film's extensions and its length against the cap,
 * or undefined when no shot extends. */
export function extensionRecord({ made, lengthMs, capSeconds }) {
  const ext = made.filter((m) => m.extends);
  if (!ext.length) return undefined;
  return { shots: ext.map((m) => m.id), capSeconds, lengthMs,
    withinCap: lengthMs <= (capSeconds + SLACK) * 1000,
    absorbed: made.filter((m) => m.absorbed).map((m) => m.id) };
}
