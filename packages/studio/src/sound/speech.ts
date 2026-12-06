// Speech windows from a voice stem: the threshold is set from the
// voice itself, 6 dB under its average level while it speaks (the
// video-editing pack, mixing-and-loudness.md, "Ducking").
import { SAMPLE_RATE } from './rng';
import type { Window } from './mix';

export const THRESHOLD_BELOW_AVERAGE_DB = 6;

export function detectSpeech(voice: Float32Array, fps: number,
  rate = SAMPLE_RATE): Window[] {
  const hop = Math.round(rate / fps / 2);
  const frameRms: number[] = [];
  for (let i = 0; i + hop <= voice.length; i += hop) {
    let s = 0;
    for (let k = 0; k < hop; k++) s += (voice[i + k] ?? 0) ** 2;
    frameRms.push(Math.sqrt(s / hop));
  }
  const loud = frameRms.filter((v) => v > 1e-4);
  if (loud.length === 0) return [];
  const mean = loud.reduce((a, b) => a + b, 0) / loud.length;
  const thr = mean * 10 ** (-THRESHOLD_BELOW_AVERAGE_DB / 20);
  const out: Window[] = [];
  let start = -1;
  frameRms.forEach((v, i) => {
    if (v >= thr && start < 0) start = i;
    if (v < thr && start >= 0) {
      out.push({ from: start / 2, to: i / 2 });
      start = -1;
    }
  });
  if (start >= 0) out.push({ from: start / 2, to: frameRms.length / 2 });
  return out;
}
