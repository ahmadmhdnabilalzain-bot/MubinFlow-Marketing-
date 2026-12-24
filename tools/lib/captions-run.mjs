// The caption step of a film (W-CAPTIONS): a voice-over file beside the
// film -> words with times (faster-whisper, local, no upload) ->
// captions grouped to reading speed -> SRT and ASS (pysubs2) -> the
// sound at the platform level (two-pass loudnorm) -> the captions
// burned in at the safe zone of the frame. Each failure comes back in
// words as `{ error }`; the film itself is never touched. Run under
// tsx (the transcription wrapper is TypeScript).
import { chain, END_709 } from './rec709.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { DEFAULT_MODEL, FONTS_DIR, RATIOS, ratioOf, fontOf,
  captionsRefusal } from './captions-spec.mjs';
import { groupWords, readingFaults } from './captions-cues.mjs';
import { normalise } from './captions-loudness.mjs';

const pkg = (f) => new URL(`../../packages/${f}`, import.meta.url).href;
const WRITER = new URL('../py/captions_write.py', import.meta.url)
  .pathname;

/** The Python with tools/py/requirements.txt installed. */
export const pythonOf = () => process.env.CAPTIONS_PYTHON || 'python3';

const run = (cmd, args) => spawnSync(cmd, args, { encoding: 'utf8',
  maxBuffer: 64 * 1024 * 1024 });

/** The pixel size of a video file's picture. */
export function sizeOf(file) {
  const r = run('ffprobe', ['-v', 'error', '-select_streams', 'v:0',
    '-show_entries', 'stream=width,height', '-of', 'csv=p=0', file]);
  const [width, height] = r.stdout.trim().split(',').map(Number);
  if (r.status !== 0 || !width) throw new Error(`cannot read the `
    + `picture size of ${file}`);
  return { width, height };
}

/** Writes the SRT and the ASS of `cues` (pysubs2) and returns what the
 * writer said. */
export function writeSubtitles({ cues, lang, ratio, srt, ass, tmp }) {
  const r = RATIOS[ratio];
  const f = fontOf(lang);
  if (!f) throw new Error(`no caption font for "${lang}"`);
  const job = { cues, lang, width: r.width, height: r.height,
    fontFamily: f.family, fontPx: Math.round(r.fontPx * f.scale),
    encoding: f.encoding, safe: r.safe, srt, ass };
  const file = path.join(tmp, 'captions-job.json');
  fs.writeFileSync(file, JSON.stringify(job));
  const out = run(pythonOf(), [WRITER, file]);
  const line = (out.stdout ?? '').trim().split('\n').pop();
  if (out.status === 2) throw new Error(JSON.parse(line).error);
  if (out.status !== 0) throw new Error('pysubs2 could not run: '
    + `${(out.stderr ?? '').slice(-300)} (pip install -r `
    + 'tools/py/requirements.txt)');
  return JSON.parse(line);
}

const esc = (p) => p.replace(/\\/g, '\\\\').replace(/:/g, '\\:')
  .replace(/'/g, "\\'");

/** Burns `ass` into `film` with `audio` as its sound; `png` is a frame
 * grab at `at` seconds. */
export function burn({ film, audio, ass, out, png, at }) {
  const vf = `ass=filename='${esc(ass)}':fontsdir='${esc(FONTS_DIR)}'`;
  const r = run('ffmpeg', ['-y', '-v', 'error', '-i', film, '-i', audio,
    '-map', '0:v:0', '-map', '1:a:0', '-vf', chain(vf, END_709),
    // a voice-over shorter than the film is padded with silence, so
    // `-shortest` ends the file with the picture, never with the voice
    '-af', 'apad', '-c:v', 'libx264',
    '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k',
    '-shortest', '-movflags', '+faststart', out]);
  if (r.status !== 0) throw new Error(`the burn failed: ${r.stderr
    .slice(-300)}`);
  const g = run('ffmpeg', ['-y', '-v', 'error', '-ss', String(at), '-i',
    out, '-frames:v', '1', png]);
  if (g.status !== 0) throw new Error('no frame grab: '
    + g.stderr.slice(-200));
}

/** Words with times for `audio`: the local engine, or `recorded` (a
 * saved answer, for tests and offline work; never from an order). */
async function wordsOf({ audio, lang, model, recorded }) {
  const cap = await import(pkg('captions/src/index.ts'));
  return cap.transcribe(audio, lang, { engine: 'faster-whisper',
    model, ...(recorded ? { recorded } : {}), python: pythonOf() });
}

/** The caption step: `captions` is the order's option; `dir` holds the
 * voice-over (and takes the files); `film` is the film file or
 * undefined for caption files and sound only. */
export async function makeCaptions({ captions, dir, id, film, recorded,
  tmp }) {
  const why = captionsRefusal(captions, film ? sizeOf(film) : undefined);
  if (why.length) return { error: why.join('; ') };
  const audio = path.join(dir, captions.audio);
  if (!fs.existsSync(audio)) return { error: `the voice-over `
    + `"${captions.audio}" is not beside the film; a client sends one `
    + 'with the order, or the voice step makes it, before captions run' };
  const ratio = captions.ratio ?? '9:16';
  const work = tmp ?? fs.mkdtempSync(path.join(dir, '.captions-'));
  try {
    const got = await wordsOf({ audio, lang: captions.lang, recorded,
      model: captions.model ?? DEFAULT_MODEL });
    if (!got.words.length) return { error: 'no speech was heard in '
      + `"${captions.audio}"; the captions would be empty` };
    const cues = groupWords(got.words);
    const name = (e) => `${id}-captions.${e}`;
    const sub = writeSubtitles({ cues, lang: captions.lang, ratio,
      srt: path.join(dir, name('srt')), ass: path.join(dir, name('ass')),
      tmp: work });
    const voice = `${id}-voice-normalised.m4a`;
    const loud = normalise(audio, path.join(dir, voice));
    const files = [name('srt'), name('ass'), voice];
    if (film && captions.burn !== false) {
      const png = `${id}-captions-frame.png`;
      burn({ film, audio: path.join(dir, voice), ass: path.join(dir,
        name('ass')), out: path.join(dir, `${id}-captioned.mp4`),
      png: path.join(dir, png), at: cues[0].start + 0.3 });
      files.push(`${id}-captioned.mp4`, png);
    }
    return { files, record: { lang: captions.lang, ratio,
      engine: got.engine, model: captions.model ?? DEFAULT_MODEL,
      ...(got.fallbackReason ? { fallbackReason: got.fallbackReason }
        : {}), words: got.words.length, captions: cues.length,
      readingFaults: readingFaults(cues), subtitleWriter:
      `pysubs2 ${sub.pysubs2}`, loudness: loud, files } };
  } catch (e) {
    return { error: String(e?.message ?? e) };
  } finally {
    if (!tmp) fs.rmSync(work, { recursive: true, force: true });
  }
}

export { ratioOf };
