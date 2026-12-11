// Step 10: the cost lines of one piece. Video from the route table
// (a "from" Higgsfield row is a floor), voice, music and sound effects
// from the ElevenLabs table, pictures from the picture table, and edit
// hours at the operator's hourly rate. Amounts are AED micros.
import {
  ELEVEN_PRICES, HIGGSFIELD_PRICES, priceOf,
} from "@payroll/marketing-media-gen";
import { coverShot } from "./coverage";
import type { PieceSpec } from "./shapes";
import { planShots } from "./shots";

export const USD_AED = 3.6725;
/** Picture used for slides, stills and covers (an exact row). */
export const PICTURE_ROW = "ideogram/v4.0";
/** Seconds of sound effect cut for each beat. */
export const SFX_S_PER_BEAT = 2;

export interface Line {
  key: string; label: string; qty: number; unit: string;
  aedMicros: number;
  /** The unit price behind this line is a floor, not a quote. */
  floor: boolean;
}

/** USD micros to AED micros, rounded up. */
export const toAed = (usd: number) =>
  Math.ceil(usd * USD_AED - 1e-6);

export interface Settings {
  /** Operator setting: the edit hour, in AED. */
  hourlyRateAed: number;
  /** First-pass rate to plan with (default: media-gen's aim). */
  rate: number;
}

const media = (key: string, label: string, qty: number, unit: string,
  usd: number, floor = false): Line =>
  ({ key, label, qty, unit, aedMicros: toAed(usd), floor });

function filmLines(spec: PieceSpec, rate: number): Line[] {
  return planShots(spec).map((s) => {
    const c = coverShot(s, rate);
    return media(`video:${s.id}`, `${s.model} ${s.cls} ${s.mode}`
      + ` (${c.attempts} clips)`, c.generatedS, "second",
    Math.ceil(s.route.micros * c.generatedS), s.route.floor);
  });
}

function voiceLines(spec: PieceSpec, rate: number): Line[] {
  if (!spec.voice) return [];
  const chars = spec.beats.reduce((n, b) => n + b.voice.length, 0);
  if (chars === 0) return [];
  const usd = priceOf(ELEVEN_PRICES, "eleven_v4", chars) / rate;
  return [media("voice", `voice ${spec.voice.lang}`, chars, "character",
    usd)];
}

function soundLines(spec: PieceSpec, rate: number): Line[] {
  const out: Line[] = [];
  const s = spec.durationS ?? 0;
  if (spec.music && s > 0) {
    const m = Math.ceil(s / 60);
    out.push(media("music", "music", m, "minute",
      priceOf(ELEVEN_PRICES, "music", m) / rate));
  }
  if ((spec.kind === "reel" || spec.kind === "motion") && s > 0) {
    const m = Math.ceil(spec.beats.length * SFX_S_PER_BEAT / 60);
    out.push(media("sfx", "sound effects", m, "minute",
      priceOf(ELEVEN_PRICES, "eleven_text_to_sound_v3", m) / rate));
  }
  return out;
}

/** How many pictures a piece needs: a reel one cover, a carousel its
 * slides, a motion piece a still a beat, a picture one. */
export function pictureCount(spec: PieceSpec): number {
  switch (spec.kind) {
    case "reel": return 1;
    case "motion": return Math.max(1, spec.beats.length);
    case "carousel": return spec.slides ?? Math.max(1, spec.beats.length);
    case "picture": return 1;
  }
}

function pictureLines(spec: PieceSpec, rate: number): Line[] {
  const n = pictureCount(spec);
  const row = HIGGSFIELD_PRICES.rows[PICTURE_ROW]!;
  return [media("pictures", "pictures", n, "picture",
    priceOf(HIGGSFIELD_PRICES, PICTURE_ROW, n) / rate, row.floor === true)];
}

const EDIT_BASE = { reel: 3, motion: 2, carousel: 0.5, picture: 0.5 };
const EDIT_EACH = { reel: 0.25, motion: 0.25, carousel: 0.25, picture: 0 };

/** Edit hours by kind: a base and an amount for each shot, beat or
 * slide. */
export function editHours(spec: PieceSpec): number {
  const units = spec.kind === "carousel"
    ? spec.slides ?? spec.beats.length : spec.beats.length;
  return EDIT_BASE[spec.kind] + EDIT_EACH[spec.kind] * units;
}

function editLine(spec: PieceSpec, rateAed: number): Line {
  const h = editHours(spec);
  return { key: "edit", label: "edit", qty: h, unit: "hour",
    aedMicros: Math.ceil(h * rateAed * 1e6 - 1e-6), floor: false };
}

export function pieceLines(spec: PieceSpec, set: Settings): Line[] {
  return [...filmLines(spec, set.rate), ...voiceLines(spec, set.rate),
    ...soundLines(spec, set.rate), ...pictureLines(spec, set.rate),
    editLine(spec, set.hourlyRateAed)];
}

