// The real doors of the film's assembly (social-genfilm-assemble.mjs):
// the beats of a bed (packages/edit beat grid, local), a shot fitted to
// a length by ffmpeg, the cuts found in a film, and the captions (local
// faster-whisper words -> pysubs2 ASS -> burned in by ffmpeg, the film's
// own sound copied). `o.words` replaces the transcription by a saved
// word list (tests and offline proofs only). Run under tsx.
import { wholeOutput } from './atomic-write.mjs';
import { FPS } from './social-genfilm-rules.mjs';
import { chain, END_709 } from './rec709.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { readBeats } from './beat-cuts.mjs';
import { DEFAULT_MODEL } from './captions-spec.mjs';
import { scriptWords } from './captions-script.mjs';
import { groupWords, readingFaults } from './captions-cues.mjs';
import { pythonOf, sizeOf, writeSubtitles } from './captions-run.mjs';
import { FONTS_DIR, RATIOS, ratioOf } from './captions-spec.mjs';

const root = new URL('../../', import.meta.url).href;
const ffmpeg = (args) => {
  const r = wholeOutput(args, (a) => spawnSync('ffmpeg',
    ['-y', '-v', 'error', ...a], { encoding: 'utf8' }));
  if (r.status !== 0) throw new Error(`ffmpeg: ${r.stderr}`);
};
const esc = (p) => p.replace(/\\/g, '\\\\').replace(/:/g, '\\:')
  .replace(/'/g, "\\'");

/** `shift`: seconds added to every word (the shot's start in the film). */
export const shifted = (words, shift) => words.map((w) => ({ ...w,
  start: Math.round((w.start + shift) * 1000) / 1000,
  end: Math.round((w.end + shift) * 1000) / 1000 }));

async function wordsOf({ source, lang, o, dir }) {
  if (o.words) return { words: o.words, engine: 'recorded' };
  const wav = path.join(dir, `.say-${path.basename(source)}.wav`);
  ffmpeg(['-i', source, '-vn', '-ac', '1', '-ar', '16000', wav]);
  try {
    const cap = await import(new URL('packages/captions/src/index.ts',
      root).href);
    return await cap.transcribe(wav, lang, { engine: 'faster-whisper',
      model: o.model ?? DEFAULT_MODEL, python: pythonOf() });
  } finally { fs.rmSync(wav, { force: true }); }
}

/** The ASS burned onto `film` as `out`; the picture is re-encoded, the
 * film's own sound is copied (its loudness is kept as set). */
function burnOn({ film, ass, out }) {
  const vf = `ass=filename='${esc(ass)}':fontsdir='${esc(FONTS_DIR)}'`;
  ffmpeg(['-i', film, '-vf', chain(vf, END_709), '-c:v', 'libx264', '-crf',
    '18',
    '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-movflags', '+faststart',
    out]);
}

const lengthOf = (file) => Number(spawnSync('ffprobe', ['-v', 'error',
  '-select_streams', 'v:0', '-show_entries', 'stream=duration', '-of',
  'csv=p=0', file], { encoding: 'utf8' }).stdout.trim());

/** `o`: { words?, model? }. */
export function assemblePorts(o = {}) {
  return {
    beats: (file) => readBeats(file),
    /** The shot made exactly `secs` long from `from`: its end is dropped
     * when it is long, sound padded or cut. A short shot is refused: a frame is
     * never held to fill the time. */
    async fitShot(file, out, secs, from = 0) {
      const has = lengthOf(file);
      if (!(has - from >= secs - 1 / FPS)) throw new Error('the shot is '
        + `${has} s, shorter than the ${from + secs} s asked: its last `
        + 'frame is never held; make it again at that length');
      ffmpeg(['-ss', String(from), '-i', file, '-vf', chain(END_709),
        '-af', 'apad=pad_dur=2', '-t', String(secs), '-c:v', 'libx264',
        '-pix_fmt', 'yuv420p', '-c:a', 'aac', out]);
    },
    /** Times, in seconds, where the picture of `file` cuts. */
    async cutTimes(file) {
      const ed = await import(new URL('packages/edit/src/beat-check.ts',
        root).href);
      return (await ed.cutFrames(file, FPS)).map((f) => f / FPS);
    },
    async captions(a) {
      const { source, start, lang, film, out, dir, id, script } = a;
      const got = await wordsOf({ source, lang, o, dir });
      if (!got.words.length) throw new Error('no speech was heard in the '
        + 'spoken shot; the captions would be empty');
      // the words are the approved script's; the voice gives the timing
      const said = scriptWords(script, got.words);
      const cues = groupWords(shifted(said.words, start));
      const ratio = ratioOf(...Object.values(sizeOf(film))) ?? '9:16';
      const base = path.join(dir, `${id}-captions`);
      const sub = writeSubtitles({ cues, lang, ratio, srt: `${base}.srt`,
        ass: `${base}.ass`, tmp: dir });
      burnOn({ film, ass: `${base}.ass`, out });
      return { engine: got.engine, words: said.words.length,
        findings: said.findings, captions: cues.length,
        ratio: RATIOS[ratio] ? ratio : '9:16',
        readingFaults: readingFaults(cues),
        subtitleWriter: `pysubs2 ${sub.pysubs2}`,
        files: [`${id}-captions.srt`, `${id}-captions.ass`] };
    },
  };
}
