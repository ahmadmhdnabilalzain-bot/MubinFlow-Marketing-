// The cue synth for a scene: cues.json may name an event ("whoosh",
// "tick", "rise", "hit", "bed") instead of a file; this writes the
// made sound to a WAV and the scene route mixes it. Register once.
import path from 'node:path';
import { registerCueSynth, type CueSynth }
  from '../scenes/sound-hook';
import { dbToGain } from './dsp';
import { renderEvent } from './kit';
import { writeWav } from './wav';

/** Scene cues are placed by the scene route at the event's frame, so
 * a sound that builds up to its peak lands late there: sounds that peak
 * at their start land on time. The kit level is baked into the file. */
export const kitSynth: CueSynth = async (events, seconds, dir) => {
  const fps = 30;
  const made = events.flatMap((e) => {
    const m = renderEvent({ event: e.event, at: e.at }, fps, seconds);
    return m ? [{ id: e.id, m }] : [];
  });
  return made.map(({ id, m }) => {
    const file = path.join(dir, `kit-${id}.wav`);
    const g = dbToGain(m.gainDb);
    writeWav(file, { sampleRate: m.audio.sampleRate,
      left: m.audio.left.map((v) => v * g),
      right: m.audio.right.map((v) => v * g) });
    return { id, file };
  });
};

export const registerKitSynth = (): void => registerCueSynth(kitSynth);
