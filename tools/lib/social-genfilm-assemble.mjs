// The assembly of the generated film (parity T23): the cuts of the
// joined shots land on the beat of the music bed, and the spoken shot's
// words are burned in as captions. `film.beat: true` (needs
// `film.score`) makes the bed before the join, finds its beats and
// fits each shot to end on one; `film.captions: true` (needs a spoken
// shot) transcribes that shot and burns the words onto the film. Every
// number is a measure; none is a verdict on how the film looks. Every
// call is a port of `d` (./social-genfilm-assemble-ports.mjs): a port
// that is absent means the step is not run, and the record says so.
import { writeAtomic } from './atomic-write.mjs';
import { FPS } from './social-genfilm-rules.mjs';
import fs from 'node:fs';
import path from 'node:path';

/** `within`: the furthest a cut may move to reach a beat (s). `limitMs`
 * and `need`: the bar of the study, 90 per cent of cuts within 40 ms
 * (packages/edit beat-check). `minShot`: no shot is cut shorter. */
export const BEAT = { within: 0.25, maxWithin: 0.7, limitMs: 40, need: 0.9,
  minShot: 1.5 };
const r3 = (n) => Math.round(n * 1000) / 1000;
const frame = (t) => Math.round(t * FPS) / FPS;
const tried = async (fn) => {
  try { return await fn(); } catch (e) {
    return { verdict: 'not run', reason: String(e?.message ?? e) };
  }
};

/** The reasons `film.beat` / `film.captions` cannot be made; []. */
export function assemblyFaults(film) {
  const out = [];
  if (film?.beat !== undefined && film.beat !== true) out.push('beat is '
    + 'true: the cuts are fitted to the beat of the music bed');
  if (film?.beat === true && !film.score) out.push('beat needs `score`: '
    + 'the cuts are fitted to the beat of its music bed');
  if (film?.captions !== undefined && film.captions !== true) out.push(
    'captions is true: the spoken shot\'s words are burned in');
  if (film?.music !== undefined && film.music !== 'none') out.push(
    'music is "none" when the client asks for no music, else left out');
  const spoken = (film?.shots ?? []).some((s) => s?.line !== undefined);
  if (film?.captions === true && film.shots && !spoken) out.push(
    'captions need a spoken shot: the words come from its voice');
  return out;
}

const nearest = (beats, t, ok) => beats.filter(ok).reduce((b, x) => (b
  === undefined || Math.abs(x - t) < Math.abs(b - t) ? x : b), undefined);

/** Where each cut falls once moved to a beat. `shots`: [{ id, seconds,
 * spoken, handle }] in join order; `beats`: seconds on the film's clock. A cut
 * moves to the nearest earlier beat within BEAT.within (the shot is
 * trimmed; no frame is ever held to reach a later one); a spoken shot
 * is never trimmed, so no word is lost; no shot goes under
 * BEAT.minShot.
 * The last shot ends the film: it is not a cut. */
export function planCuts({ shots, beats, within = BEAT.within }) {
  let start = 0;
  let head = 0; // how far into its own file this shot begins
  return shots.map((s, i) => {
    const asked = r3(start + s.seconds);
    if (i === shots.length - 1) return { id: s.id, seconds: s.seconds,
      in: head, from: asked, to: asked, moved: 0, on: 'end',
      action: 'none' };
    // the next shot was started from the frame at the planned cut: it
    // begins as much later as this one has run on, or that motion plays
    // twice, and its handle gives the length back
    const next = shots[i + 1];
    const chained = next.start === 'last-frame';
    const room = Math.min(s.handle ?? 0,
      chained ? next.handle ?? 0 : Infinity) - head;
    // earlier by trimming (never a spoken word), later into the handle
    const ok = (b) => b - start >= BEAT.minShot && (b <= asked
      ? asked - b <= within && !(s.spoken && b < asked)
      : b - asked <= room);
    const beat = nearest(beats, asked, ok);
    const to = beat === undefined ? asked : frame(beat);
    const moved = r3(to - asked);
    const row = { id: s.id, seconds: r3(to - start), in: head,
      from: asked, to,
      moved, on: beat === undefined ? 'none' : 'beat',
      action: Math.abs(moved) < 0.001 ? 'none' : 'trim' };
    start = to;
    head = chained ? Math.max(0, r3(head + moved)) : 0;
    return row;
  });
}

/** The music bed made before the join, its beats read. `{ file, costUsd,
 * beats?, bpm?, confidence?, note? }`, or a `not run` verdict with the
 * reason when no bed could be made; undefined when none is asked. A bed
 * with no clear beat is still laid; the cuts are then left as made. */
export async function bedOf({ film, seconds, id, dir, d }) {
  if (film.beat !== true) return undefined;
  if (!d.music || !d.mix) return { verdict: 'not run', reason: 'no music '
    + 'door on this host' };
  const file = path.join(dir, `${id}-bed.mp3`);
  const m = await tried(() => d.music({ prompt: film.score.prompt,
    seconds }));
  if (m.verdict) return m;
  writeAtomic(file, m.bytes);
  const base = { file, costUsd: m.costUsd ?? 0 };
  if (!d.beats) return { ...base, note: 'no beat door on this host' };
  const g = await tried(() => d.beats(file));
  if (g.verdict || g.error) return { ...base, note: g.error ?? g.reason };
  return { ...base, beats: g.grid.beats, bpm: r3(g.grid.bpm),
    confidence: r3(g.grid.confidence) };
}

/** The shots fitted to the beat: `files` to join (a moved shot is a new
 * file beside the one made) and the record of each cut. */
export async function beatCut({ made, bed, id, dir, d }) {
  const joined = made.filter((m) => !m.absorbed);
  if (!bed?.beats) return undefined;
  // one beat back: every cut can reach an earlier beat; a slow bed is capped
  const within = Math.min(BEAT.maxWithin, 60 / (bed.bpm || 120));
  const rows = planCuts({ shots: joined, beats: bed.beats, within });
  const files = [];
  for (const [i, m] of joined.entries()) {
    const row = rows[i];
    if (row.action === 'none' && !m.handle) { files.push(m.file); continue; }
    const got = await fitted({ m, seconds: row.seconds, from: row.in, id,
      dir, d, name: 'beat' });
    if (got.reason) { row.action = 'failed'; row.reason = got.reason; }
    files.push(got.file);
  }
  return { rows, files };
}

/** `m`'s file cut to `seconds`, or the file as made with the reason. */
async function fitted({ m, seconds, from = 0, id, dir, d, name }) {
  if (!d.fitShot) return { file: m.file };
  // named after its source, so a dubbed shot stays told apart
  const out = path.join(dir, path.basename(m.file).replace(/\.mp4$/,
    `-${name}.mp4`));
  const got = await tried(() => d.fitShot(m.file, out, seconds, from));
  return got?.verdict ? { file: m.file, reason: got.reason } : { file: out };
}

/** The files to join with no beat to cut on: each handle comes off. A
 * shot that cannot be trimmed stops the film: it would run long. */
export async function trimmed({ made, id, dir, d }) {
  const files = [];
  for (const m of made.filter((x) => !x.absorbed)) {
    if (!m.handle) { files.push(m.file); continue; }
    const got = await fitted({ m, seconds: m.seconds, id, dir, d,
      name: 'cut' });
    // a file no longer than planned has nothing to take off; one that is
    // longer and cannot be trimmed stops the film
    if (got.reason && await d.seconds(m.file) > m.seconds) {
      throw new Error(`shot ${m.id} could not be trimmed: ${got.reason}`);
    }
    files.push(got.file);
  }
  return files;
}

/** The record of the cuts: each cut's miss of the nearest beat, in
 * milliseconds, from the cut as fitted and, when the door can read the
 * joined film, from the cut as found in it. */
export async function beatRecord({ cut, bed, out, d }) {
  const cuts = cut.rows.filter((r) => r.on !== 'end');
  const miss = (t) => Math.round(Math.abs(t - nearest(bed.beats, t,
    () => true)) * 1000);
  const found = d.cutTimes ? await tried(() => d.cutTimes(out)) : [];
  const seen = Array.isArray(found) ? found : [];
  const list = cuts.map((r) => {
    const m = seen.reduce((b, t) => (b === undefined || Math.abs(t - r.to)
      < Math.abs(b - r.to) ? t : b), undefined);
    const heard = m !== undefined && Math.abs(m - r.to) <= 0.1 ? m
      : undefined;
    return { shot: r.id, from: r.from, to: r.to, moved: r.moved,
      action: r.action, ...(r.reason ? { reason: r.reason } : {}),
      missMs: miss(r.to), ...(heard === undefined ? {}
        : { foundAt: r3(heard), foundMissMs: miss(heard) }) };
  });
  // the bar is read on the cut as fitted (the join is frame exact); the
  // cut as found in the film is a second, independent reading
  const within = list.filter((c) => c.missMs <= BEAT.limitMs).length;
  const foundWithin = list.filter((c) => c.foundMissMs !== undefined
    && c.foundMissMs <= BEAT.limitMs).length;
  const share = list.length ? r3(within / list.length) : 0;
  return { bpm: bed.bpm, confidence: bed.confidence, cuts: list,
    within, share, limitMs: BEAT.limitMs, need: BEAT.need,
    foundInFilm: list.filter((c) => c.foundAt !== undefined).length,
    foundWithin,
    pass: list.length > 0 && share >= BEAT.need };
}

/** Where the spoken shot starts on the film's clock once the cuts are
 * fitted, and the words' language. */
export function spokenAt({ film, made, cut }) {
  const joined = made.filter((m) => !m.absorbed);
  const at = joined.findIndex((m) => m.spoken);
  const start = joined.slice(0, at).reduce((a, m, i) => a
    + (cut?.rows[i]?.seconds ?? m.seconds), 0);
  return { shot: joined[at], start: r3(start),
    lang: film.speaker.voice.language };
}

/** The captions burned onto the joined film `out` (the film as joined
 * is kept beside it as `-plain`); the record, or a `not run` verdict
 * with the reason: the film is then left as joined. */
export async function captioned({ film, made, cut, out, id, dir, d }) {
  if (film.captions !== true) return undefined;
  if (!d.captions) return { verdict: 'not run', reason: 'no caption '
    + 'door on this host' };
  const { shot, start, lang } = spokenAt({ film, made, cut });
  const plain = path.join(dir, `${id}-plain.mp4`);
  fs.copyFileSync(out, plain);
  const script = film.shots[Number(shot.id.slice(1)) - 1].line;
  const got = await tried(() => d.captions({ source: shot.file, start,
    lang, film: plain, out, dir, id, script }));
  if (got.verdict) { fs.rmSync(plain, { force: true }); return got; }
  return { verdict: 'burned', lang, shot: shot.id, startS: start, ...got,
    plain: path.basename(plain) };
}

/** What the assembly did, in words for the seat; '' when nothing. */
export function assemblyText(fin) {
  const b = fin?.beat;
  const c = fin?.captions;
  const bt = b?.cuts ? ` ${b.within} of ${b.cuts.length} cuts sit within `
    + `${b.limitMs} ms of a beat (${b.bpm} bpm).` : '';
  const ct = c?.verdict === 'burned' ? ` Captions burned in (${c.lang}, `
    + `${c.captions} cues from ${c.words} words).${c.readingFaults?.length
    ? ` Too fast to read: ${c.readingFaults.join('; ')}.` : ''}${c.findings
    ?.length ? ` The voice differs from the script: ${c.findings.map((f) =>
      `"${f.script}" heard as "${f.heard}"`).join('; ')}.` : ''}` : '';
  const no = (what, x) => x?.verdict === 'not run'
    ? ` ${what}: ${x.reason}.` : '';
  return `${bt}${ct}${no('Cuts not fitted to a beat', b)}${no(
    'Captions not burned', c)}${no('Effects not laid', fin?.effects)}`;
}
