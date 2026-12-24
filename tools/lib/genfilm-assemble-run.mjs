// An assembly run on real local tools with the paid calls stood in
// (parity T23, asteria dub-relip): shared by the cases of the test and
// the proof. Real: ffmpeg join, trim and hold, the beat grid of
// packages/edit, the cut finder, faster-whisper, pysubs2, the burn.
// Stood in (each is a paid call): the shots (lavfi clips), the voice
// (a local espeak-ng voice), the music bed (the repository's CC0 bed
// tools/assets/beds/pulse-96.mp3) and the dub with its mouth re-timing
// (a recording of the real Muse video-to-video call of 2026-12-20,
// lab/cap-map/video-a/va-dub-relip/relip-second-call.mp4). Run under tsx.
import fs from 'node:fs';
import path from 'node:path';
import { makeGenFilm } from './social-genfilm.mjs';
import { finishPorts } from './social-genfilm-finish-ports.mjs';
import { clip, proofPorts, run, tmpdir } from './genfilm-proof-doors.mjs';

const root = new URL('../../', import.meta.url).pathname;
const BED = path.join(root, 'tools/assets/beds/pulse-96.mp3');
const RELIP = path.join(root, 'lab/cap-map/video-a/va-dub-relip/'
  + 'relip-second-call.mp4');
export const LINE = 'Fresh bread comes out of the oven at seven. Come '
  + 'by this morning and bring a friend.';

/** The voice, as a local text-to-speech (stands in for the fal voice). */
export function voice(line = LINE) {
  const w = tmpdir('voice-');
  const wav = path.join(w, 'v.wav');
  const mp3 = path.join(w, 'v.mp3');
  run('espeak-ng', ['-v', 'en-us', '-s', '150', '-w', wav, line]);
  run('ffmpeg', ['-y', '-v', 'error', '-i', wav, mp3]);
  return fs.readFileSync(mp3);
}

/** The recorded bed looped to the length asked (the real door makes one
 * of that length). */
function bedOfLength(secs) {
  const w = tmpdir('bed-');
  const out = path.join(w, 'b.mp3');
  run('ffmpeg', ['-y', '-v', 'error', '-stream_loop', '-1', '-i', BED,
    '-t', String(secs), out]);
  return fs.readFileSync(out);
}

/** A shot clip; a spoken shot carries the voice on its sound track. */
function shotOf(a, n, speech) {
  const looks = ['', 'hue=h=90', 'hue=h=200', 'negate'];
  const v = clip({ secs: a.seconds, tone: 0, filter: looks[n % 4] });
  if (!a.audio) return v;
  const w = tmpdir('shot-');
  fs.writeFileSync(path.join(w, 'v.mp4'), v);
  fs.writeFileSync(path.join(w, 'a.mp3'), speech);
  run('ffmpeg', ['-y', '-v', 'error', '-i', path.join(w, 'v.mp4'), '-i',
    path.join(w, 'a.mp3'), '-map', '0:v', '-map', '1:a', '-c:v', 'copy',
    '-c:a', 'aac', '-t', String(a.seconds), path.join(w, 'o.mp4')]);
  return fs.readFileSync(path.join(w, 'o.mp4'));
}

/** The dub and its re-timing, replayed from the recording (no call). */
export const recordedRelip = (log) => async (a) => {
  log.push({ name: 'dubRelip', arg: { seconds: a.seconds,
    language: a.language } });
  return { bytes: fs.readFileSync(RELIP), costUsd: 0.96, retimed: true };
};

export const FILM = { speaker: { look: 'A baker in a plain apron at a '
  + 'counter', voice: { id: 'v-en', language: 'en' } }, shots: [
  { scene: 'The baker greets the camera', seconds: 5, line: LINE },
  { scene: 'A tray of loaves on the counter', seconds: 4 },
  { scene: 'The shop door opens at dawn', seconds: 4 },
  { scene: 'A warm loaf is cut open', seconds: 4 }],
score: { prompt: 'Calm pulse, warm morning' }, beat: true,
captions: true };

/** `film` over the real doors; `words`: a saved transcript replaces
 * the engine; `model`: the engine's weights. */
export async function made({ film = FILM, dub = false, model = 'tiny',
  words } = {}) {
  const log = []; const dir = tmpdir('assemble-');
  const speech = voice();
  let n = 0;
  const music = async ({ seconds }) => ({ bytes: bedOfLength(seconds),
    costUsd: 0.0025 });
  const fin = await finishPorts({ music, musicPlanInPlace: true,
    assemble: { model, words } });
  const base = proofPorts(log, { shot: (a) => shotOf(a, n += 1, speech),
    voiceSeconds: 5 });
  const d = { ...base, ...fin,
    join: async (files, out) => { log.push({ name: 'join', files });
      await base.join(files, out); },
  speech: async () => ({ bytes: speech, costUsd: 0.0016 }),
  ...(dub ? { dubRelip: recordedRelip(log) } : {}) };
  const f = dub ? { ...film, dub: 'ar', captions: undefined,
    beat: undefined, score: undefined } : film;
  const r = await makeGenFilm({ w: { film: f }, plate: Buffer.from('p'),
    id: 'p1', dir, d });
  return { r, dir, log };
}
