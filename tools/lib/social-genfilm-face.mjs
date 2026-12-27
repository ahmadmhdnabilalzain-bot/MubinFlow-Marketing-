// The person in a shot is the person on the cast sheet (LEDGER 5as). Each
// shot that shows one person is compared, from stills cut by code out of
// the shot, before the next shot is paid for. A shot that does not match
// stops delivery: it is taken again once, inside the film's approved
// cost, and if it still does not match the film is held with the reason.
import { writeAtomic } from './atomic-write.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { FIXES } from './social-genfilm-takes.mjs';

/** The picture the shot's person is compared with: the speaker's for a
 * spoken shot, else the sheet of the one cast member it shows. Several
 * people in a silent shot give their sheets' paths, each face found being
 * compared with its own. */
export function faceRef({ s, speaker, dir }) {
  if (s.spoken && speaker) return speaker.bytes;
  const sheets = (s.bound?.sheets ?? []).filter(Boolean);
  if (sheets.length > 1) return sheets.map((f) => path.join(dir, f));
  return sheets.length === 1
    ? fs.readFileSync(path.join(dir, sheets[0])) : undefined;
}

/** '' when the face holds, else why not. A speaker's face must be seen
 * and match; a silent shot may hide the face (hands, a back), which the
 * measure reports as held, not as a different person. A measure that
 * cannot run never passes. */
async function faceFault(ref, file, spoken, d) {
  const cast = Array.isArray(ref);
  if (cast && !d.faceCast) return 'this host cannot compare several faces';
  let v;
  try {
    v = cast ? await d.faceCast(ref, file) : await d.face(ref, [file]);
  } catch (e) {
    return `the face could not be measured: ${String(e?.message ?? e)}`;
  }
  if (v.verdict === 'pass') return '';
  if (cast) return v.verdict === 'fail'
    ? `a face does not match its cast sheet: ${v.reason}`
    : `the faces could not be judged: ${v.reason ?? v.verdict}`;
  if (v.verdict !== 'fail' && !spoken) return '';
  return v.verdict === 'fail' ? 'the face does not match the cast sheet'
    : `the face could not be judged: ${v.reason ?? v.verdict}`;
}

// the takes stay as paid for: a rerun with the same inputs holds again and
// buys nothing; a changed scene, cast sheet or model is bought anew
function held(s, why) {
  throw Object.assign(new Error(`film held: shot ${s.id}: ${why} `
    + '(LEDGER 5as)'), { unprepared: true });
}

/** The shot at `file` when its face holds, else taken again once. `took`
 * is the retry ladder's record where `film.retry` already ran: a shot it
 * made is not made a third time. `spent` is the shots paid for so far,
 * `approved` what the film's approved cost leaves for shots. Returns
 * `took`, with the second take where one was made. */
export async function faceGate({ s, got, took, file, ref, spent, approved,
  make, d }) {
  if (!ref || !(d.face || Array.isArray(ref))) return { got, took };
  const why = await faceFault(ref, file, s.spoken, d);
  if (!why) return { got, took };
  if (took) held(s, `${why} after ${took.takes.length} take(s)`);
  const cost = got.costUsd ?? 0;
  if (spent + 2 * cost > approved + 1e-9) held(s, `${why}; a second take `
    + 'would pass the film\'s approved cost', d);
  const one = file.replace(/\.mp4$/, '-take1.mp4');
  const two = file.replace(/\.mp4$/, '-take2.mp4');
  fs.copyFileSync(file, one);
  const again = await make(FIXES.face);
  writeAtomic(two, again.bytes);
  writeAtomic(file, again.bytes);
  const still = await faceFault(ref, file, s.spoken, d);
  if (still) held(s, `${still} on the second take too`);
  const c2 = again.costUsd ?? 0;
  const view = (attempt, f, flaws, costUsd, kept) => ({ attempt,
    file: path.basename(f), flaws, costUsd, kept });
  return { got: { ...again, costUsd: Math.round((cost + c2) * 1e6) / 1e6 },
    took: { takes: [view(1, one, ['face'], cost, false),
      view(2, two, [], c2, true)],
    files: [path.basename(one), path.basename(two)] } };
}
