// The worked cases of the filter joins: each kind with the properties
// the tests and the live proof use, in one place. A join has no
// component to render, so these are join specs, not family cases.
export interface FxCase {
  name: string;
  kind: string;
  frames: number;
  props: Record<string, unknown>;
}

export const FX_CASES: readonly FxCase[] = [
  { name: 'ripple water', kind: 'ripple', frames: 18,
    props: { seed: 5, amplitude: 70, scale: 1 } },
  { name: 'liquid spill', kind: 'liquid', frames: 20,
    props: { seed: 11, softness: 0.1, blobs: 1, warp: 36 } },
  { name: 'slices rows', kind: 'slices', frames: 14,
    props: { bars: 8, axis: 'rows', stagger: 0.4 } },
  { name: 'slices columns arabic', kind: 'slices', frames: 14,
    props: { bars: 9, axis: 'columns', stagger: 0.4, reading: 'rtl' } },
  { name: 'iris open', kind: 'iris', frames: 16,
    props: { blades: 6, mode: 'open', x: 0.5, y: 0.45, turn: 60 } },
  { name: 'iris close', kind: 'iris', frames: 16,
    props: { blades: 8, mode: 'close', x: 0.4, y: 0.5, turn: -45 } },
  { name: 'checker wave', kind: 'checker', frames: 16,
    props: { columns: 8, order: 'wave', stagger: 0.5 } },
  { name: 'checker board', kind: 'checker', frames: 16,
    props: { columns: 8, order: 'alternate', stagger: 0.5 } },
];
