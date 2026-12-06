// M7: the limits of a motion level, as data, with the file each number
// comes from. `null` means the file states no limit at that level.
// Fractions are shares (0.05 is 5 per cent); `scale` shows them as %.

export type Level = 1 | 2 | 3 | 4;

export interface Rule {
  readonly id: string;
  /** Field of the (derived) motion fact this rule reads. */
  readonly field: string;
  readonly label: string;
  readonly unit: string;
  readonly scale: number;
  readonly max: Readonly<Record<Level, number | null>>;
  readonly file: string;
}

const M = 'skills/motion-design/';
const same = (v: number | null): Rule['max'] => ({ 1: v, 2: v, 3: v, 4: v });

export const LEVEL_RULES: readonly Rule[] = [
  { id: 'travel', field: 'travelPx', label: 'travel', unit: ' px', scale: 1,
    max: { 1: 12, 2: 32, 3: null, 4: null }, file: `${M}restraint.md` },
  { id: 'overshoot', field: 'overshoot', label: 'overshoot', unit: '%',
    scale: 100, max: { 1: 0, 2: 0, 3: 0.05, 4: 0.17 },
    file: `${M}restraint.md` },
  { id: 'text-overshoot', field: 'textOvershoot', label: 'overshoot on type',
    unit: '%', scale: 100, max: same(0.05), file: `${M}kinetic-type.md` },
  { id: 'stagger-step', field: 'staggerStepFrames', label: 'stagger step',
    unit: ' frames', scale: 1, max: { 1: 0, 2: 3, 3: 3, 4: 3 },
    file: `${M}restraint.md` },
  { id: 'stagger-spread', field: 'staggerSpreadFrames',
    label: 'stagger spread', unit: ' frames', scale: 1, max: same(18),
    file: 'docs/research/s3-studio-effects-7-core-sound.md' },
  { id: 'char-step', field: 'charStaggerStepFrames',
    label: 'stagger step per character', unit: ' frames', scale: 1,
    max: same(1), file: `${M}kinetic-type.md` },
  { id: 'char-spread', field: 'charStaggerSpreadFrames',
    label: 'stagger spread over characters', unit: ' frames', scale: 1,
    max: same(12), file: `${M}kinetic-type.md` },
  { id: 'parallax', field: 'parallaxShare', label: 'parallax', unit: '%',
    scale: 100, max: { 1: 0, 2: 0, 3: 0.03, 4: 0.03 },
    file: `${M}restraint.md` },
  { id: 'scale-pop', field: 'scalePopShare', label: 'scale pop', unit: '%',
    scale: 100, max: { 1: 0, 2: 0, 3: 0.05, 4: 0.25 },
    file: `${M}principles-as-numbers.md` },
  { id: 'squash', field: 'squash', label: 'squash and stretch', unit: '',
    scale: 1, max: { 1: 0, 2: 0, 3: 0, 4: 1 }, file: `${M}restraint.md` },
  { id: 'full-scale', field: 'fullFrameScalePerSecond',
    label: 'full-frame scale change per second', unit: '%', scale: 100,
    max: same(0.2), file: `${M}restraint.md` },
  { id: 'full-rotation', field: 'fullFrameRotation',
    label: 'full-frame rotation', unit: '', scale: 1, max: same(0),
    file: `${M}restraint.md` },
  { id: 'step', field: 'stepShare', label: 'step per frame (share of width)',
    unit: '%', scale: 100, max: same(0.04),
    file: `${M}principles-as-numbers.md` },
  { id: 'step-blurred', field: 'stepShareBlurred',
    label: 'step per frame with blur (share of width)', unit: '%',
    scale: 100, max: same(0.1), file: `${M}principles-as-numbers.md` },
  { id: 'flash-rate', field: 'flashesInAnySecond',
    label: 'flashes in one second', unit: '', scale: 1, max: same(3),
    file: `${M}faults-and-diagnosis.md` },
  { id: 'flash-gap', field: 'flashPerTwoSeconds',
    label: 'flashes in any two seconds', unit: '', scale: 1, max: same(1),
    file: 'docs/research/s3-studio-effects-7-core-sound.md' },
  { id: 'crawl', field: 'crawlPxPerFrame', label: 'crawl speed',
    unit: ' px per frame', scale: 1, max: same(5),
    file: `${M}kinetic-type.md` },
  { id: 'text-scale', field: 'textScalePer12Frames',
    label: 'scale change of type being read, per 12 frames', unit: '%',
    scale: 100, max: same(0.08), file: `${M}kinetic-type.md` },
  { id: 'motion-share', field: 'motionShare', label: 'share of frames moving',
    unit: '%', scale: 100, max: { 1: 0.25, 2: 0.4, 3: 0.55, 4: 0.6 },
    file: `${M}restraint.md` },
  { id: 'stutter-hold', field: 'stutterHold',
    label: 'hold of 1 to 3 frames between moves', unit: '', scale: 1,
    max: same(0), file: `${M}principles-as-numbers.md` },
];

/** Rules where a LOWER value is refused (a least, not a most). */
export const LEVEL_MIN: Readonly<Record<string, number>> = {
  'rest-before-reading': 0,
};

export const REST_FILE = `${M}kinetic-type.md`;
