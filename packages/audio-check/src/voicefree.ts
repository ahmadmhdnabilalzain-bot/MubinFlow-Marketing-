// Checks that a supplied track has no voice in it: split it, then
// measure the voice stem against the whole track.
import { measureLoudness } from "./loudness";
import { separate, type SeparateOptions } from "./separate";

export type VoiceFree = { voiceFree: boolean; voiceLufs: number;
  mixLufs: number; marginDb: number; reason: string };

/** Pure judgement: voice counts if within `marginDb` of the mix. */
export function judgeVoice(voiceLufs: number, mixLufs: number,
  marginDb = 25): VoiceFree {
  const gap = Number.isFinite(voiceLufs) ? mixLufs - voiceLufs
    : Infinity;
  const voiceFree = gap >= marginDb;
  return { voiceFree, voiceLufs, mixLufs, marginDb,
    reason: voiceFree ? "voice stem is far below the track"
      : `voice stem is only ${gap.toFixed(1)} dB below the track` };
}

export async function checkVoiceFree(file: string, work: string,
  o: SeparateOptions & { marginDb?: number } = {}): Promise<VoiceFree> {
  const stems = await separate(file, work, o);
  const [v, m] = await Promise.all([measureLoudness(stems.vocals),
    measureLoudness(file)]);
  return judgeVoice(v.lufs, m.lufs, o.marginDb);
}
