// Runs a mix plan with FFmpeg: the graph, then the two loudness passes
// of `src/audio.ts` (measure, then apply linear).
import fs from 'node:fs';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { run } from '../media';
import { normaliseFilter, type MixPlan } from './mix';

const exec = promisify(execFile);

/** Renders `files` (in plan order) to a normalised 48 kHz stereo WAV. */
export async function renderMix(plan: MixPlan, files: string[],
  outWav: string): Promise<void> {
  const raw = `${outWav}.raw.wav`;
  await run('ffmpeg', ['-v', 'error', '-y', ...files.flatMap(
    (f) => ['-i', f]), '-filter_complex', `${plan.graph};`
    + `${plan.out}aformat=channel_layouts=stereo[o]`, '-map', '[o]',
  '-ar', '48000', '-c:a', 'pcm_s16le', raw]);
  const first = await exec('ffmpeg', ['-hide_banner', '-i', raw, '-af',
    normaliseFilter(), '-f', 'null', '-'], { maxBuffer: 1 << 28 });
  const t = first.stderr;
  const j = JSON.parse(t.slice(t.lastIndexOf('{'),
    t.indexOf('}', t.lastIndexOf('{')) + 1));
  // Silence has no loudness to bring to the target: it stays as it is.
  if (j.input_i === '-inf') return fs.renameSync(raw, outWav);
  const second = normaliseFilter({ i: j.input_i, tp: j.input_tp,
    lra: j.input_lra, thresh: j.input_thresh, offset: j.target_offset });
  await run('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-af', second,
    '-ar', '48000', '-c:a', 'pcm_s16le', outWav]);
  fs.rmSync(raw, { force: true });
}
