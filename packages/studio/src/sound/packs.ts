// Sound packs: the same meaning (a tap, a success) in four brand
// personalities. A pack changes how a sound is made, never what it
// means: pitch, length, tail, attack, brightness and weight.
export const PACK_NAMES = ['calm', 'crisp', 'warm', 'bold'] as const;
export type PackName = (typeof PACK_NAMES)[number];

export interface Pack {
  name: PackName;
  /** In a sentence: how it sounds. */
  character: string;
  /** Brands it suits, for the sound designer's choice. */
  suits: string;
  /** Brands it does not suit. */
  notFor: string;
  /** Multiplies every pitch. */
  pitch: number;
  /** Multiplies every decay time. */
  tau: number;
  /** Multiplies every length and every time offset. */
  len: number;
  /** Attack of every note, seconds. */
  attack: number;
  /** Strength of each harmonic over the fundamental, first is 1. */
  harmonics: number[];
  /** Strength of the octave below the fundamental. */
  sub: number;
  /** Multiplies the noise layers. */
  noise: number;
  /** Low-pass over the finished sound, Hz. */
  lowpass: number;
  /** Soft clipping drive; 1 or less is none. */
  drive: number;
  /** Added to how far under the voice a sound sits, dB. */
  underOffsetDb: number;
}

export const PACKS: Record<PackName, Pack> = {
  calm: { name: 'calm', pitch: 0.9, tau: 1.5, len: 1.25, attack: 0.012,
    character: 'Soft attack, near-sine notes, long gentle tails.',
    suits: 'Clinics, wellness, hospitality, real estate, private banking.',
    notFor: 'Sport, launches or any brand that must feel urgent.',
    harmonics: [1, 0.08], sub: 0, noise: 0.5, lowpass: 5000, drive: 1,
    underOffsetDb: 3 },
  crisp: { name: 'crisp', pitch: 1.25, tau: 0.6, len: 0.8, attack: 0.0006,
    character: 'Bright, dry, short; a clean click on every edge.',
    suits: 'Fintech, software, retail apps, logistics, telecoms.',
    notFor: 'Heritage, family or comfort brands; it can feel cold.',
    harmonics: [1, 0.45, 0.3, 0.2], sub: 0, noise: 1.2, lowpass: 14000,
    drive: 1, underOffsetDb: 0 },
  warm: { name: 'warm', pitch: 0.85, tau: 1.2, len: 1.1, attack: 0.006,
    character: 'Rounded, low and wooden; dark top end, friendly body.',
    suits: 'Food, family, hospitality, heritage and community brands.',
    notFor: 'Tech or finance that must sound exact and bright.',
    harmonics: [1, 0.35, 0.1], sub: 0.15, noise: 0.6, lowpass: 3200,
    drive: 1, underOffsetDb: 2 },
  bold: { name: 'bold', pitch: 0.75, tau: 1.1, len: 1, attack: 0.0015,
    character: 'Heavy, saturated, with a low octave under each note.',
    suits: 'Automotive, sport, fitness, launches, entertainment.',
    notFor: 'Quiet, premium or care brands; it takes the room.',
    harmonics: [1, 0.8, 0.6, 0.45, 0.3], sub: 0.5, noise: 1, lowpass: 9000,
    drive: 2.5, underOffsetDb: -2 },
};

export const isPackName = (v: unknown): v is PackName =>
  typeof v === 'string' && (PACK_NAMES as readonly string[]).includes(v);

/** The pack named, or an Error that says which names exist. */
export function packNamed(v: unknown): Pack {
  if (!isPackName(v)) {
    throw new Error(`soundPack "${String(v)}" is not a pack; the packs `
      + `are ${PACK_NAMES.join(', ')}`);
  }
  return PACKS[v];
}
