// The cue synth for a scene: cues.json may name an event ("whoosh",
// "tick", "rise", "hit", "bed") instead of a file; this writes the
// made sound to a WAV and the scene route mixes it. The file starts
// where the sound must start for its peak to land on the event: a
// whoosh begins before the moment it peaks on, so `startSeconds` is
// given. A start before the film is cut from the front of the file.
import path from 'node:path';
import { registerCueSynth, type CueSynth, type SynthCue }
  from '../scenes/sound-hook';
import { dbToGain } from './dsp';
import { padFront, renderEvent, type MadeEvent } from './kit';
import type { PackName } from './packs';
import { SAMPLE_RATE } from './rng';
import { writeWav, type Stereo } from './wav';

/** The sound at the kit level, cut or padded so that the file starts
 * on a whole frame; returns that frame. */
function fitted(m: MadeEvent, fps: number): { audio: Stereo; frame: number } {
  const g = dbToGain(m.gainDb);
  const scale = (c: Float32Array) => c.map((v) => v * g);
  let audio: Stereo = { sampleRate: m.audio.sampleRate,
    left: scale(m.audio.left), right: scale(m.audio.right) };
  if (m.startFrame < 0) {
    const cut = Math.round((-m.startFrame * SAMPLE_RATE) / fps);
    audio = { sampleRate: audio.sampleRate, left: audio.left.slice(cut),
      right: audio.right.slice(cut) };
    return { audio, frame: 0 };
  }
  const frame = Math.floor(m.startFrame);
  return { audio: padFront(audio, (m.startFrame - frame)
    * (SAMPLE_RATE / fps)), frame };
}

/** A synth for the scene route; with a pack, events may name meanings. */
export const makeKitSynth = (pack?: PackName): CueSynth =>
  async (events, seconds, dir, fps) => {
    const out: SynthCue[] = [];
    for (const e of events) {
      const m = renderEvent({ event: e.event, at: e.at }, fps, seconds,
        pack);
      if (!m) continue;
      const { audio, frame } = fitted(m, fps);
      const file = path.join(dir, `kit-${e.id}.wav`);
      writeWav(file, audio);
      out.push({ id: e.id, file, startSeconds: frame / fps });
    }
    return out;
  };

export const kitSynth: CueSynth = makeKitSynth();

export const registerKitSynth = (pack?: PackName): void =>
  registerCueSynth(makeKitSynth(pack));
