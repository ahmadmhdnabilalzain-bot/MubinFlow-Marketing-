// Legibility: is text big enough for the distance it is read from?
// The figures are Lamar's letter height guide (read 2026-12-10, see
// dooh-sources.ts): feet and inches, converted here. Below 100 ft
// and above 600 ft the guide says nothing, so the answer is
// "confirm with the operator". Judgement figures are marked.
const FT = 0.3048;
const IN_CM = 2.54;

/** Lamar's rows: distance in feet, readable text height in inches. */
export const LETTER_BANDS: readonly {
  fromFt: number; toFt: number; minIn: number; maxIn: number;
}[] = [
  { fromFt: 100, toFt: 200, minIn: 4, maxIn: 8 },
  { fromFt: 200, toFt: 300, minIn: 8, maxIn: 10 },
  { fromFt: 300, toFt: 350, minIn: 10, maxIn: 15 },
  { fromFt: 350, toFt: 500, minIn: 15, maxIn: 20 },
  { fromFt: 500, toFt: 600, minIn: 20, maxIn: 24 },
];

/** Judgement, not a published figure: Arabic needs more height than
 * the Latin capitals the guide is written for. */
export const ARABIC_LETTER_MARGIN = 0.15;
/** Judgement: cap height as a share of the font size. */
export const CAP_HEIGHT_SHARE = 0.7;
/** WCAG's floor for normal text, and the working target outdoors
 * (judgement, from the pack's type-and-contrast file). */
export const CONTRAST_FLOOR = 4.5;
export const CONTRAST_OUTDOOR = 7;

export type LetterNeed = {
  covered: boolean;
  /** Smallest readable letter height, cm; the guide's lower figure. */
  minCm?: number;
  /** Comfortable height, cm; the guide's upper figure. */
  comfortCm?: number;
  message: string;
};

/** The letter height the guide asks at a distance in metres. */
export function letterNeed(distanceM: number, script: "latin" |
  "arabic" = "latin"): LetterNeed {
  const ft = distanceM / FT;
  const band = LETTER_BANDS.find((b) => ft >= b.fromFt && ft <= b.toFt);
  if (!band) return { covered: false, message: `${round(distanceM)} m `
    + `is outside the guide's 30 to 183 m; confirm with the operator` };
  const k = script === "arabic" ? 1 + ARABIC_LETTER_MARGIN : 1;
  const minCm = round(band.minIn * IN_CM * k);
  const comfortCm = round(band.maxIn * IN_CM * k);
  return { covered: true, minCm, comfortCm, message: `at `
    + `${round(distanceM)} m the guide asks ${minCm} to ${comfortCm} cm` };
}

const round = (x: number) => Math.round(x * 10) / 10;

/** Pixels per metre of a direct-view LED of a given pitch (mm). */
export const pixelsPerMetre = (pitchMm: number): number => 1000 / pitchMm;

/** The resolution a pitch gives a face of a given size (metres). */
export function resolutionFor(pitchMm: number, widthM: number,
  heightM: number): { w: number; h: number } {
  return { w: Math.floor(widthM * pixelsPerMetre(pitchMm)),
    h: Math.floor(heightM * pixelsPerMetre(pitchMm)) };
}

/** Height in cm of a run of pixels on a screen of known face size. */
export function physicalCm(px: number, faceHeightM: number,
  pixelsHigh: number): number {
  return (px / pixelsHigh) * faceHeightM * 100;
}

/** Cap height in pixels from a font size, by the judgement share. */
export const capHeightPx = (fontPx: number): number =>
  fontPx * CAP_HEIGHT_SHARE;

/** WCAG relative luminance contrast of two `#rrggbb` colours. */
export function contrastRatio(a: string, b: string): number | null {
  const la = luminance(a), lb = luminance(b);
  if (la === null || lb === null) return null;
  const [hi, lo] = la >= lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

function luminance(hex: string): number | null {
  const m = /^#([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return null;
  const c = [0, 2, 4].map((i) => {
    const v = parseInt(m[1]!.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * c[0]! + 0.7152 * c[1]! + 0.0722 * c[2]!;
}

export type TextInput = {
  /** Letter (cap) height in cm as it will appear on the face. */
  heightCm: number;
  distanceM: number;
  script?: "latin" | "arabic";
  /** Text and ground colours, `#rrggbb`, for the contrast line. */
  textColour?: string; groundColour?: string;
};
export type TextVerdict = {
  ok: boolean; confirm: boolean; failures: string[]; advice: string[];
};

/** Holds a text size and contrast against the distance it is read
 * from. A pass means within the rules we hold, not an operator's
 * acceptance. */
export function checkLegibility(t: TextInput): TextVerdict {
  const need = letterNeed(t.distanceM, t.script);
  const failures: string[] = [], advice: string[] = [];
  if (!need.covered) return { ok: true, confirm: true, failures,
    advice: [need.message] };
  if (t.heightCm < need.minCm! - 1e-6) failures.push(`letters are `
    + `${round(t.heightCm)} cm; ${need.message}`);
  else if (t.heightCm < need.comfortCm! - 1e-6) advice.push(`letters `
    + `are ${round(t.heightCm)} cm, above the least but under the `
    + `comfortable height; ${need.message}`);
  if (t.textColour && t.groundColour) {
    const r = contrastRatio(t.textColour, t.groundColour);
    if (r === null) advice.push("a colour is not #rrggbb; contrast "
      + "was not measured");
    else if (r < CONTRAST_FLOOR) failures.push(`contrast is `
      + `${round(r)}:1; the floor is ${CONTRAST_FLOOR}:1`);
    else if (r < CONTRAST_OUTDOOR) advice.push(`contrast is `
      + `${round(r)}:1; aim for ${CONTRAST_OUTDOOR}:1 outdoors`);
  }
  return { ok: failures.length === 0, confirm: false, failures, advice };
}
