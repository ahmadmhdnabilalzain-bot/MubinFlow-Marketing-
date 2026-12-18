// Which technique answers a catalogue shader row, and how its ranges
// map onto our slider slots. Used by gen-looks.ts and by the tests.
export type CatRow = { url: string; controls: { ranges: string[];
  choices: string[]; other: string[] } };

const N = "(-?[\\d.]+)";
const RANGE = new RegExp(
  `^(\\w+): (.*?) ${N}\\.\\.${N} step ([\\d.]+) = ${N}$`);
export type Parsed = { group: string; label: string; min: number;
  max: number; step: number; def: number };

export function parseRange(s: string): Parsed {
  const m = RANGE.exec(s);
  if (!m) throw new Error(`cannot read range: ${s}`);
  return { group: m[1]!, label: m[2]!, min: +m[3]!, max: +m[4]!,
    step: +m[5]!, def: +m[6]! };
}

export const slugOf = (url: string): string => url.split("/").pop()!;

/** The ten canonical slots of the gradient template: [min, max]. */
export const SLOT_BOUNDS: [number, number][] = [[.4, 6], [.1, 3], [0, 3],
  [.3, 3], [.05, 2], [0, 4], [.2, 2.5], [0, 2], [0, 2], [0, 1.5]];

const RULES: [RegExp, string][] = [
  [/stepped gradient|dither|stipple/i, "folds"],
  [/fluid lobe|cloud lobe/i, "fluid"],
  [/ray, spire|louver|pinwheel/i, "rays"],
  [/galactic arm/i, "arms"],
  [/crepuscular|curtain|aurora/i, "shafts"],
  [/silk|accordion|pleat|coil|fin rib/i, "pleat"],
  [/horizon wave|limb|magnetic loop/i, "horizon"],
  [/chladni|caustic/i, "chladni"],
  [/diffraction|foil/i, "foil"],
  [/crest|brush|forge/i, "crest"],
  [/longitudinal|transverse/i, "beam"],
  [/halftone|lpi/i, "halftone"],
  [/flute|lens array/i, "flutes"],
  [/stalactite|ascending ripple/i, "drip"],
];

/** The technique of a gradient-template row, from its first Look word. */
export function gradientTechnique(first: string): string {
  const hit = RULES.find(([re]) => re.test(first));
  if (!hit) throw new Error(`no technique for: ${first}`);
  return hit[1];
}

export const isGradient = (r: CatRow): boolean =>
  r.controls.ranges.some((x) => x.startsWith("Colors: Active Palette"));

/** Slot of each look range of a gradient row: the first canonical slot,
 * at or after the last, whose bounds match; rows with fewer sliders
 * leave some slots unused. */
export function slotsOf(look: Parsed[]): number[] {
  let at = 0;
  return look.map((r) => {
    for (let i = at; i < SLOT_BOUNDS.length; i++) {
      const [lo, hi] = SLOT_BOUNDS[i]!;
      if (r.min === lo && r.max === hi) { at = i + 1; return i; }
    }
    throw new Error(`no slot for ${r.label} ${r.min}..${r.max}`);
  });
}
