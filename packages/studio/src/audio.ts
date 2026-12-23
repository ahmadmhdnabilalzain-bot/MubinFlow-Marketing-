// Sound: the cues mixed into one track, then measured and normalised
// to -14 LUFS integrated with a true peak under -1 dBTP.
import fs from 'node:fs';
import path from 'node:path';
import { run } from './media';
import type { Composition } from './schema';
import type { Prepared } from './scene';

export const TARGET_LUFS = -14;
export const TARGET_TRUE_PEAK = -1.5;

/** ffmpeg filter graph for the cues; null when there are none. */
export function mixGraph(c: Composition): { inputs: string[]; graph: string }
  | null {
  if (c.cues.length === 0) return null;
  const fps = c.canvas.fps;
  const total = c.canvas.frames / fps;
  const used = [...new Set(c.cues.map((q) => q.source))];
  const legs = c.cues.map((q, i) => {
    const at = Math.round((q.at / fps) * 1000);
    const fin = q.fadeInFrames / fps;
    const fout = q.fadeOutFrames / fps;
    const end = ((q.to ?? c.canvas.frames) / fps) - q.at / fps;
    const chain = [`[${used.indexOf(q.source)}:a]atrim=0:${
      q.role === 'bed' ? end.toFixed(3) : total.toFixed(3)}`,
    'asetpts=PTS-STARTPTS', `volume=${q.gainDb}dB`];
    if (fin > 0) chain.push(`afade=t=in:d=${fin.toFixed(3)}`);
    if (fout > 0) {
      chain.push(`afade=t=out:st=${Math.max(0, end - fout).toFixed(3)}`
        + `:d=${fout.toFixed(3)}`);
    }
    chain.push(`adelay=${at}|${at}`, 'aformat=sample_rates=48000:'
      + 'channel_layouts=stereo');
    return `${chain.join(',')}[c${i}]`;
  });
  const ins = c.cues.map((_, i) => `[c${i}]`).join('');
  const tail = `${ins}amix=inputs=${c.cues.length}:normalize=0:`
    + `duration=longest,atrim=0:${total.toFixed(3)}[mix]`;
  return { inputs: used, graph: [...legs, tail].join(';') };
}

interface Pass1 {
  input_i: string;
  input_tp: string;
  input_lra: string;
  input_thresh: string;
  target_offset: string;
}

const NORM = `I=${TARGET_LUFS}:TP=${TARGET_TRUE_PEAK}:LRA=11`;

function parsePass1(stderr: string): Pass1 {
  const start = stderr.lastIndexOf('{');
  return JSON.parse(stderr.slice(start, stderr.indexOf('}', start) + 1));
}

/** Mixes the cues and writes a normalised 48 kHz stereo WAV. */
export async function mixAudio(
  pre: Prepared, outWav: string,
): Promise<boolean> {
  const g = mixGraph(pre.composition);
  if (!g) return false;
  const inputs = g.inputs.flatMap((id) =>
    ['-i', pre.sources[id]?.path ?? '']);
  const raw = `${outWav}.raw.wav`;
  await run('ffmpeg', ['-v', 'error', '-y', ...inputs, '-filter_complex',
    g.graph, '-map', '[mix]', '-ar', '48000', '-c:a', 'pcm_s16le', raw]);
  const first = await runStderr(['-hide_banner', '-i', raw, '-af',
    `loudnorm=${NORM}:print_format=json`, '-f', 'null', '-']);
  const m = parsePass1(first);
  // Silence has no loudness to bring to the target: it stays as it is.
  if (m.input_i === '-inf') {
    fs.renameSync(raw, outWav);
    return true;
  }
  const second = `loudnorm=${NORM}:measured_I=${m.input_i}:`
    + `measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:`
    + `measured_thresh=${m.input_thresh}:offset=${m.target_offset}:`
    + 'linear=true';
  await run('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-af', second,
    '-ar', '48000', '-c:a', 'pcm_s16le', outWav]);
  fs.rmSync(raw, { force: true });
  return fs.existsSync(path.resolve(outWav));
}

async function runStderr(args: string[]): Promise<string> {
  const { execFile } = await import('node:child_process');
  return new Promise((resolve, reject) => {
    execFile('ffmpeg', args, { maxBuffer: 1 << 28 }, (err, _o, stderr) => (
      err ? reject(err) : resolve(stderr)));
  });
}
