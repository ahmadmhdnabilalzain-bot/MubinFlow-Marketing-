// Gathers what the judge of motion, interaction, speed and the phone is
// given (LEDGER 4nt, 4nu, 4ny), for ours and for each reference of the
// kind that has pictures: ours from its capture, probe and recording,
// the references from the evidence, their recordings fetched by hash.
// What cannot be gathered is left null, and the judge names it a gap.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  absentReason, aspectPictures, entriesNow, heldFile, interactionFacts,
  phonePictures, speedNotes,
} from './live-evidence.mjs';
import {
  captureFilm, motionOf, oursInteraction, oursPhone, oursSpeed,
} from './live-ours.mjs';
import { oursPhoneSet, refPhoneSet } from './phone-set.mjs';

const bytes = (f) => ({ name: path.basename(f),
  bytes: new Uint8Array(fs.readFileSync(f)) });

async function refMotion(e, id, root, refDir, tmp) {
  const rel = e?.aspects?.motion?.video;
  const file = rel ? heldFile(rel, root, refDir) : null;
  return file ? motionOf(file, path.join(tmp, id)) : null;
}

function refPhone(e, root, refDir) {
  const set = refPhoneSet(e, (p) => heldFile(p, root, refDir));
  const files = set ? set.parts.slice(0, 2).map((x) => x.file)
    : phonePictures(e).map((p) => heldFile(p, root, refDir))
      .filter(Boolean).map(bytes);
  return files.length > 0 ? { facts: null, files,
    ...(set ? { set } : {}) } : null;
}

/** Ours: the probe's phone widths and first screens, and the set of the
 * capture folder when it was made with --scroll-set. */
function phoneOurs(ours) {
  const p = ours.probe ? oursPhone(ours.probe) : null;
  const set = ours.capture ? oursPhoneSet(ours.capture) : null;
  return p && set ? { ...p, set } : p;
}

/** The input of `marketingLiveJudge`: `ours` is { capture, probe, film }
 * (folders and a file; each may be absent), `m` the marketing module,
 * `aspects` the live aspects of the kind. */
export async function gatherLive({ ids, ours, aspects, m, root, refDir,
  env = process.env }) {
  const all = entriesNow(env, root);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'live-'));
  const per = (f) => Object.fromEntries(ids.map((id) => [id,
    f(all.get(id), id)]));
  const film = ours.film ?? (ours.capture ? captureFilm(ours.capture)
    : null);
  const out = { absent: {} };
  const has = (a) => aspects.includes(a);
  if (has('motion')) {
    const refs = {};
    for (const id of ids) {
      refs[id] = await refMotion(all.get(id), id, root, refDir, tmp);
    }
    const here = film && fs.existsSync(film);
    out.motion = { ours: here ? await motionOf(film, path.join(tmp,
      'ours')) : null, refs };
  }
  if (has('interaction')) {
    out.interaction = { ours: ours.probe ? oursInteraction(ours.probe)
      : null, refs: per((e) => (e ? interactionFacts(e) : null)) };
  }
  if (has('speed')) {
    out.speed = { ours: ours.capture ? oursSpeed(ours.capture) : null,
      refs: per((e) => (e ? m.marketingParseSpeedNotes(speedNotes(e))
        : null)) };
    const why = ids.map((id) => absentReason(all.get(id), 'speed'));
    if (why.every(Boolean)) out.absent.speed = why[0];
  }
  if (has('phone')) {
    out.phone = { ours: phoneOurs(ours),
      refs: per((e) => (e ? refPhone(e, root, refDir) : null)) };
  }
  fs.rmSync(tmp, { recursive: true, force: true });
  return out;
}

export { aspectPictures };
