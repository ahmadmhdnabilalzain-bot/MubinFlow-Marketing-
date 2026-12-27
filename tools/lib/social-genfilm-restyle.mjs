// A client's own clip made again (LEDGER 4vy, capability reach
// f-restyle, rows T16 and T17): `film: { from: <clip id>, mode, scene }`
// names a clip the client attached to the order (social-motion-files).
// mode "restyle" gives the clip a new look and keeps its movement and
// framing: Muse Video 2.0, video-to-video, the clip sent as the source.
// mode "motion" takes the clip's movement onto the piece's own picture:
// Happy Wan, reference-to-video, the clip as the motion reference and
// the plate as the subject. No other model is used (LEDGER 4pa). The
// price is checked against the order's cap before the call; the length
// of what comes back is measured, not assumed; the clip's rights line
// stays with the film's record. Every call is a port of `d`; tests
// replace them; ./social-genfilm-ports.mjs holds the real ones.
import { writeAtomic } from './atomic-write.mjs';
import { REEL } from './social-genfilm-shape.mjs';
import { overLong } from './client-bounds.mjs';
import { keptFrames } from './film-cut-rate.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { pickFile } from './social-motion-files.mjs';

export const RESTYLE_MODES = ['restyle', 'motion'];
/** The model each mode is made by, and the function it calls. */
export const MODEL_OF = { restyle: { model: 'muse_video_2_0',
  fn: 'video-to-video' }, motion: { model: 'happy_wan',
  fn: 'reference-to-video' } };
const KEYS = ['from', 'mode', 'scene'];
/** Seconds of slack when the length that came back is read. */
export const SLACK = 1;

/** Whether a film ask is a clip made again (it names `from`). */
export const isRestyle = (film) => film?.from !== undefined;

/** The reasons, in words, a clip ask cannot be made; [] when it can.
 * Free: nothing is sent, nothing is read but the order's file list. */
export function restyleFaults(film, files) {
  const out = [];
  for (const k of Object.keys(film)) {
    if (!KEYS.includes(k)) out.push(`a film made from a clip has no key `
      + `"${k}"; it is { ${KEYS.join(', ')} }`);
  }
  if (!RESTYLE_MODES.includes(film.mode)) out.push('mode is "restyle" '
    + '(a new look, the clip\'s movement kept) or "motion" (the clip\'s '
    + 'movement on this piece\'s picture)');
  const t = typeof film.scene === 'string' ? film.scene.trim() : '';
  if (!t) out.push('scene is the words for the new look or the subject');
  out.push(...overLong(film, 'film'));
  const g = pickFile(files, film.from, 'clip', 'film.from');
  if (g.why) out.push(g.why);
  return out;
}

/** Micros a second of clip costs at most, from the planned prices of
 * the two models at 720p (read 2026-12-21 with planFalOp): Muse bills
 * the source clip's seconds as well as the new ones, Happy Wan the new
 * seconds only. The real port checks the planned operation again. */
export const MICROS_A_SECOND = { restyle: 160_000, motion: 100_000 };

/** The price asked at most, in micros. */
export const estimateMicros = (mode, seconds) => Math.ceil(seconds)
  * MICROS_A_SECOND[mode];

/** The words sent with the clip. They state what to keep and what to
 * change; none states a result. */
export function promptOf({ mode, scene }) {
  const s = scene.trim().replace(/[.!?]*$/, '.');
  return mode === 'restyle'
    ? `Keep every movement, the framing and the timing of the source `
      + `film exactly. Change only its look: ${s}`
    : `The person or object in the reference picture moves exactly as in `
      + `the reference film, with the same timing and framing. ${s}`;
}

/** `{ error }` when the clip cannot be made again; the film record
 * else. `files` are the order's (filesOfOrder). */
export async function restyleFilm({ film, files, plate, id, dir, d,
  shape = REEL }) {
  const why = restyleFaults(film, files);
  if (why.length) return { error: why.join('; ') };
  const clip = files[film.from];
  const seconds = clip.facts.seconds;
  try {
    fs.mkdirSync(dir, { recursive: true });
    const got = await d.restyle({ mode: film.mode,
      prompt: promptOf(film), source: fs.readFileSync(clip.path),
      seconds, ratio: shape.made,
      ...(film.mode === 'motion' ? { plate } : {}) });
    const out = path.join(dir, `${id}.mp4`);
    writeAtomic(out, got.bytes);
    const kept = await keptFrames({ source: clip.path, out, seconds, d })
      .catch((e) => { throw new Error(`${e.message} (the call cost `
        + `USD ${got.costUsd ?? 0}; the result is kept at ${out})`); });
    const probe = await d.probe(out);
    return { ...recordOf({ film, clip, got, probe, seconds, out, d }),
      ...kept };
  } catch (e) {
    return { ...(e?.unprepared ? { unprepared: true } : {}),
      error: String(e?.message ?? e) };
  }
}

function recordOf({ film, clip, got, probe, seconds, out, d }) {
  const wanted = Math.ceil(seconds);
  const spend = Math.round((got.costUsd ?? 0) * 1e6) / 1e6;
  return { file: path.basename(out), route: 'clip-restyle',
    lengthMs: probe.lengthMs, frames: probe.frames, width: probe.width,
    height: probe.height, shots: [], spendUsd: spend,
    clip: { id: clip.id, name: clip.name, sha256: clip.sha256,
      seconds, rights: clip.rights },
    made: { mode: film.mode, ...MODEL_OF[film.mode], seconds: wanted,
      at: (d.now?.() ?? new Date()).toISOString() },
    checks: { length: { wantedSeconds: wanted,
      gotSeconds: Math.round(probe.lengthMs / 100) / 10,
      within: Math.abs(probe.lengthMs / 1000 - wanted) <= SLACK } } };
}

/** The fal operation of a clip ask, planned and priced, nothing sent
 * (`m` is the media-gen module, `check` the reference-note check). */
export function planRestyleOp(m, check, { mode, prompt, source, seconds,
  plate, ratio = '9:16' }) {
  const up = (field, label, bytes) => {
    const u = m.makeUpload(field, label, bytes);
    if (u.ok === false) throw new Error(u.message);
    return u;
  };
  const { model, fn } = MODEL_OF[mode];
  const duration = Math.ceil(seconds - 1e-9);
  if (mode === 'restyle') return m.planFalOp(model, fn, { prompt,
    duration, resolution: '720p', aspect_ratio: ratio }, { check,
    facts: { inputSeconds: seconds },
    uploads: [up('video_urls', 'source', source)] });
  return m.planFalOp(model, fn, { prompt, duration, resolution: '720p',
    aspect_ratio: ratio, audio: false }, { check, uploads: [
    up('reference_video_urls', 'motion', source),
    up('reference_image_urls', 'subject', plate)] });
}
