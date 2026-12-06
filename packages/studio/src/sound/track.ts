// Lays placed cues on one stereo track, ready to be the fx input of
// the mix plan. Levels are kept relative: the loudest cue is the
// reference, the others sit below it by the difference of their
// levelDb; the mix then puts the whole stem under the voice.
import { renderCue } from './cues';
import { SAMPLE_RATE } from './rng';
import type { PlacedCue } from './place';
import type { Stereo } from './wav';

export function renderTrack(cues: PlacedCue[], fps: number, frames: number)
  : Stereo {
  const n = Math.round((frames * SAMPLE_RATE) / fps);
  const left = new Float32Array(n);
  const right = new Float32Array(n);
  const top = Math.max(...cues.map((c) => c.levelDb), -60);
  for (const c of cues) {
    const r = renderCue({ type: c.type, frames: c.frames, fps,
      seed: c.seed, width: c.width, gainDb: c.levelDb - top });
    const at = Math.round((c.frame * SAMPLE_RATE) / fps);
    for (let i = 0; i < r.left.length && at + i < n; i++) {
      left[at + i] = (left[at + i] ?? 0) + (r.left[i] ?? 0);
      right[at + i] = (right[at + i] ?? 0) + (r.right[i] ?? 0);
    }
  }
  return { sampleRate: SAMPLE_RATE, left, right };
}
