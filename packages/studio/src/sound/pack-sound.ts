// A meaning in a pack: the sound and its labels. This is the contract
// a film uses: it asks for "success" and the brand's pack answers.
import { DESIGNS, type Meaning } from './designs';
import { MEANT, type Meant } from './meanings';
import { PACKS, packNamed, type PackName } from './packs';
import { dbToGain, peakOf } from './dsp';
import { Rng, SAMPLE_RATE, subSeed } from './rng';
import { voice } from './voice';
import { dualMono, type Stereo } from './wav';

export { PACK_NAMES, PACKS, isPackName, packNamed, type Pack, type PackName }
  from './packs';
export { DESIGNS, type Meaning } from './designs';
export const MEANINGS = Object.keys(DESIGNS) as Meaning[];
export const isMeaning = (v: unknown): v is Meaning =>
  typeof v === 'string' && Object.prototype.hasOwnProperty.call(DESIGNS, v);

/** Peak of a sound in a pack before the mix level, dBFS. */
export const PACK_PEAK_DB = -3;

export interface SoundLabels extends Meant {
  meaning: Meaning;
  pack: PackName;
  /** Seconds into the file where the moment lands. */
  syncAt: number;
  lengthSeconds: number;
}

export interface PackSound { audio: Stereo; labels: SoundLabels }

/** The labels of a meaning in a pack, without making the sound. */
export function labelsOf(meaning: Meaning, packName: PackName)
  : SoundLabels {
  const d = DESIGNS[meaning];
  const p = PACKS[packName];
  const m = MEANT[meaning];
  return { ...m, meaning, pack: packName, syncAt: d.sync * p.len,
    lengthSeconds: Math.round(d.len * p.len * SAMPLE_RATE) / SAMPLE_RATE,
    underVoiceDb: m.underVoiceDb + p.underOffsetDb };
}

/** Makes one meaning in one pack. Same seed, same samples. Refuses a
 * meaning or a pack that does not exist. */
export function renderMeaning(meaning: Meaning, pack: PackName, seed = 1)
  : PackSound {
  if (!isMeaning(meaning)) {
    throw new Error(`"${String(meaning)}" is not a meaning; the meanings `
      + `are ${MEANINGS.join(', ')}`);
  }
  const p = packNamed(pack);
  const mono = voice(DESIGNS[meaning], p,
    new Rng(subSeed(seed, `${meaning}/${p.name}`)));
  const g = dbToGain(PACK_PEAK_DB) / Math.max(peakOf(mono), 1e-9);
  return { audio: dualMono(mono.map((v) => v * g)),
    labels: labelsOf(meaning, p.name) };
}
