// A film's music bed from our licensed library (tools/assets/beds/
// library: CC0, licence filed per track). The film-editor seat picks one for
// the script's mood, or none; code refuses a track that is not filed.
// Generated music stays shut for clients (social-genfilm-rules). Free.
import { wholeOutput } from './atomic-write.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { keptJson } from './needed-file.mjs';
import { spokenAt } from './social-genfilm-assemble.mjs';

const DIR = new URL('../assets/beds/library/', import.meta.url).pathname;

/** How far under the speech the bed sits (12 to 18 dB asked). */
export const UNDER_DB = 15;
/** And between the spoken parts (ducking). */
const BETWEEN_DB = 6;
/** The bed's loudness when nothing is spoken: the film's own target. */
const ALONE_LUFS = -14;

/** A Ramadan film takes only a calm, soft bed (ruled 24 December): a
 * calm mood, and no tenth of the track louder than CALM_PEAK_DB. */
const CALM = ['health', 'property', 'cafe', 'heritage'];
const CALM_PEAK_DB = -16;
const calm = (t) => CALM.includes(t.mood)
  && t.energy.every((e) => e === null || e <= CALM_PEAK_DB);
const RAMADAN = /ramadan|iftar|suhoor|رمضان|إفطار|سحور/i;

/** The tracks filed, each with its licence, checksum and measures. */
export function library(dir = DIR) {
  const x = JSON.parse(fs.readFileSync(path.join(dir, 'index.json'),
    'utf8'));
  return x.tracks.map((t) => {
    // the site's robots file and terms are read and quoted before the
    // first fetch: a track without them does not exist for a film
    for (const k of ['robots', 'terms']) {
      if (!t[k]) throw new Error(`${t.id}: no ${k} quoted in its record`);
    }
    return { ...t, url: `${x.sites[t.site]}${t.page}`,
      path: path.join(dir, t.file) };
  });
}

/** The seat's pick, held for the film so it is asked once. */
async function cast({ film, id, dir, d, rows }) {
  const held = path.join(dir, `${id}-bed-cast.json`);
  const had = keptJson(held, 'kept music pick', { dir });
  if (had) return had;
  const got = await d.castBed({ film, rows });
  fs.writeFileSync(held, `${JSON.stringify(got, null, 1)}\n`);
  return got;
}

/** The track looped or cut to `seconds`. */
function fitted(from, to, seconds) {
  const r = wholeOutput(['-stream_loop', '-1', '-i', from, '-t',
    String(seconds), '-b:a', '128k', to], (a) => spawnSync('ffmpeg',
    ['-y', '-v', 'error', ...a], { encoding: 'utf8' }));
  if (r.status !== 0) throw new Error(`ffmpeg: ${r.stderr}`);
}

/** The library, read before a bed is chosen. A film that asks for music
 * never goes on without it because the library cannot be read. */
function filed(dir = DIR) {
  try {
    return library(dir);
  } catch (e) {
    throw Object.assign(new Error(`unreadable: the music library ${
      path.join(dir, 'index.json')} cannot be read (${e.message}): put it `
      + 'back; the film waits until then'), { unprepared: true });
  }
}

/** The bed for this film: { file, track, beats?, bpm?, confidence? },
 * or { verdict: 'none', reason }; undefined on a host with no seat. */
export async function libraryBed({ film, seconds, id, dir, d }) {
  if (!d.castBed) return undefined;
  const none = (reason) => ({ verdict: 'none', reason });
  if (film.music === 'none') return none('the client asks for no music');
  const all = filed(d.beds);
  try {
    const soft = RAMADAN.test(JSON.stringify(film));
    const rows = soft ? all.filter(calm) : all;
    if (!rows.length) return none('no track is calm enough for Ramadan');
    const pick = await cast({ film, id, dir, d, rows });
    if (!pick?.id) return none(pick?.reason || 'no track fits the script');
    const track = rows.find((t) => t.id === pick.id);
    if (!track) return none(all.some((t) => t.id === pick.id)
      ? `"${pick.id}" is not calm enough for Ramadan`
      : `the pick "${pick.id}" is not in the library`);
    const file = path.join(dir, `${id}-bed.mp3`);
    fitted(track.path, file, seconds);
    const base = { file, track, reason: pick.reason, costUsd: 0 };
    const g = d.beats ? await d.beats(file) : undefined;
    return g?.grid ? { ...base, beats: g.grid.beats, bpm: g.grid.bpm,
      confidence: g.grid.confidence } : base;
  } catch (e) {
    if (e?.unreadable) throw e;
    return none(String(e?.message ?? e));
  }
}

/** Where the speech is in the film, and the bed's level under it. */
async function levels({ film, made, cut, out, d }) {
  const shot = made.find((m) => m.spoken);
  if (!shot) return { want: ALONE_LUFS, duck: {} };
  const { start } = spokenAt({ film, made, cut });
  const found = d.speechSpans ? await d.speechSpans(shot.file)
    : [[0, shot.seconds]];
  const at = (t) => Math.round((start + t) * 100) / 100;
  return { want: (await d.loudness(out)).integratedLufs - UNDER_DB,
    duck: { riseDb: UNDER_DB - BETWEEN_DB,
      spans: found.map(([a, b]) => [at(a), at(b)]) } };
}

/** The library bed laid under the film `out` once its loudness is set
 * (laid before, the limiter would lift the bed toward the speech):
 * ducked under the speech, raised between. The record, or `not run`. */
export async function laidBed({ bed, film, made, cut, out, seconds, d }) {
  if (!bed?.track) return bed?.verdict ? bed : undefined;
  try {
    if (!d.mix || !d.loudness) throw new Error('no mix door on this host');
    const { want, duck } = await levels({ film, made, cut, out, d });
    const gain = Math.round((want
      - (await d.loudness(bed.file)).integratedLufs) * 10) / 10;
    await d.mix(out, bed.file, seconds, gain, duck);
    const { id, title, author, licence, url } = bed.track;
    return { verdict: 'laid', track: { id, title, author, licence, url },
      reason: bed.reason, gainDb: gain, ...duck, aimLufs: ALONE_LUFS,
      film: await d.loudness(out), ...(duck.spans
        ? { underSpeechDb: UNDER_DB, betweenDb: BETWEEN_DB } : {}) };
  } catch (e) {
    return { verdict: 'not run', reason: String(e?.message ?? e) };
  } finally { fs.rmSync(bed.file, { force: true }); }
}
