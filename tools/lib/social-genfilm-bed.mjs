// A film's music bed from our licensed library (tools/assets/beds/
// library: CC0, licence filed per track). The sound seat picks one for
// the script's mood, or none; code refuses a track that is not filed.
// Generated music stays shut for clients (social-genfilm-rules). Free.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const DIR = new URL('../assets/beds/library/', import.meta.url).pathname;

/** How far under the speech the bed sits (12 to 18 dB asked). */
export const UNDER_DB = 15;
/** The bed's loudness when nothing is spoken: the film's own target. */
const ALONE_LUFS = -14;

/** The tracks filed: id, title, author, licence, url, path, bpm, about. */
export function library(dir = DIR) {
  const x = JSON.parse(fs.readFileSync(path.join(dir, 'index.json'),
    'utf8'));
  return x.tracks.map((t) => ({ ...t, url: `${x.site}${t.page}`,
    path: path.join(dir, t.file) }));
}

/** The seat's pick, held for the film so it is asked once. */
async function cast({ film, id, dir, d, rows }) {
  const held = path.join(dir, `${id}-bed-cast.json`);
  if (fs.existsSync(held)) return JSON.parse(fs.readFileSync(held, 'utf8'));
  const got = await d.castBed({ film, rows });
  fs.writeFileSync(held, `${JSON.stringify(got, null, 1)}\n`);
  return got;
}

/** The track looped or cut to `seconds`. */
function fitted(from, to, seconds) {
  const r = spawnSync('ffmpeg', ['-y', '-v', 'error', '-stream_loop', '-1',
    '-i', from, '-t', String(seconds), '-b:a', '128k', to],
  { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`ffmpeg: ${r.stderr.slice(0, 300)}`);
}

/** The bed for this film: { file, track, beats?, bpm?, confidence? },
 * or { verdict: 'none', reason }; undefined on a host with no seat. */
export async function libraryBed({ film, seconds, id, dir, d }) {
  if (!d.castBed) return undefined;
  const none = (reason) => ({ verdict: 'none', reason });
  try {
    const rows = library();
    const pick = await cast({ film, id, dir, d, rows });
    if (!pick?.id) return none(pick?.reason || 'no track fits the script');
    const track = rows.find((t) => t.id === pick.id);
    if (!track) return none(`the pick "${pick.id}" is not in the library`);
    const file = path.join(dir, `${id}-bed.mp3`);
    fitted(track.path, file, seconds);
    const base = { file, track, reason: pick.reason, costUsd: 0 };
    const g = d.beats ? await d.beats(file) : undefined;
    return g?.grid ? { ...base, beats: g.grid.beats, bpm: g.grid.bpm,
      confidence: g.grid.confidence } : base;
  } catch (e) {
    return none(String(e?.message ?? e));
  }
}

/** The library bed laid under the film `out` once its loudness is set
 * (laid before, the limiter would lift the bed toward the speech),
 * UNDER_DB under it; the record, or a `not run` verdict. */
export async function laidBed({ bed, made, out, seconds, d }) {
  if (!bed?.track) return bed?.verdict ? bed : undefined;
  try {
    if (!d.mix || !d.loudness) throw new Error('no mix door on this host');
    const spoken = made.some((m) => m.spoken);
    const want = spoken ? (await d.loudness(out)).integratedLufs
      - UNDER_DB : ALONE_LUFS;
    const gain = Math.round((want
      - (await d.loudness(bed.file)).integratedLufs) * 10) / 10;
    await d.mix(out, bed.file, seconds, gain);
    const { id, title, author, licence, url } = bed.track;
    return { verdict: 'laid', track: { id, title, author, licence, url },
      reason: bed.reason, gainDb: gain, film: await d.loudness(out),
      ...(spoken ? { underSpeechDb: UNDER_DB } : {}) };
  } catch (e) {
    return { verdict: 'not run', reason: String(e?.message ?? e) };
  } finally { fs.rmSync(bed.file, { force: true }); }
}
