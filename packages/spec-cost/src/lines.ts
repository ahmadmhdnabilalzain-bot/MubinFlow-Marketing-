// Step 10: the cost lines of one piece. Video from the route table
// (a "from" Higgsfield row is a floor), voice, music and sound effects
// from the ElevenLabs table, pictures from the picture table, and edit
// hours at the operator's hourly rate. Amounts are AED micros.
import {
  AIM, ELEVEN_PRICES, GOOGLE_CURRENT_PRICES, lineCap, NB3_IMAGE_TOKENS,
  priceOf,
} from "@payroll/marketing-media-gen";
import { coverShot } from "./coverage";
import { outputFor, type Output } from "./network";
import type { PieceSpec } from "./shapes";
import { COSTING_MICROS_PER_S, planShots } from "./shots";

export const USD_AED = 3.6725;
/** Picture model for slides, stills and covers: the dearer of the two
 * picture models, at 4K (3,780 image tokens), LEDGER 4hi. */
export const PICTURE_MODEL = "Nano Banana 3";
export const PICTURE_ROW = "nano-banana-3:out-image";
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
  /** Delivery profile id the piece goes to, e.g. `instagram.reel`. */
  network: string;
  /** The client asked for 4K in writing; honoured on YouTube only. */
  clientAsked4k?: boolean;
}

const media = (key: string, label: string, qty: number, unit: string,
  usd: number, floor = false): Line =>
  ({ key, label, qty, unit, aedMicros: toAed(usd), floor });

/** One call a shot: its seconds, never more than one over the aim of
 * the film kept (LEDGER 4de, 4fx). */
function filmLines(spec: PieceSpec, rate: number, out: Output):
Line[] {
  if (out.fourK && spec.kind === "reel") throw new Error("a 4K film is "
    + "not made: Happy Wan makes 1080p at most and Muse Video 2.0 720p "
    + "(LEDGER 4pa); cost the reel at its delivered size");
  return planShots(spec, Math.min(out.width, out.height)).map((s) => {
    const c = coverShot(s, rate);
    const gen = Math.min(c.generatedS,
      Math.floor(lineCap(c.filmS, rate) * 100 + 1e-6) / 100);
    const unit = Math.max(s.route.micros, COSTING_MICROS_PER_S);
    return media(`video:${s.id}`, `${s.model} ${s.cls} ${s.mode}`
      + ` ${out.width}x${out.height} (${c.clips} clips)`,
    gen, "second", Math.ceil(unit * gen), s.route.floor);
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
    case "story": return spec.slides ?? 1;
  }
}

function pictureLines(spec: PieceSpec, rate: number): Line[] {
  const n = pictureCount(spec);
  return [media("pictures", `pictures (${PICTURE_MODEL} 4K)`, n,
    "picture", priceOf(GOOGLE_CURRENT_PRICES, PICTURE_ROW,
      n * NB3_IMAGE_TOKENS["4K"]) / rate)];
}

const EDIT_BASE = { reel: 3, motion: 2, carousel: 0.5, picture: 0.5,
  story: 0.5 };
const EDIT_EACH = { reel: 0.25, motion: 0.25, carousel: 0.25, picture: 0,
  story: 0.25 };

/** Edit hours by kind: a base and an amount for each shot, beat or
 * slide. */
export function editHours(spec: PieceSpec): number {
  const units = spec.kind === "carousel" || spec.kind === "story"
    ? spec.slides ?? spec.beats.length : spec.beats.length;
  return EDIT_BASE[spec.kind] + EDIT_EACH[spec.kind] * units;
}

function editLine(spec: PieceSpec, rateAed: number): Line {
  const h = editHours(spec);
  return { key: "edit", label: "edit", qty: h, unit: "hour",
    aedMicros: Math.ceil(h * rateAed * 1e6 - 1e-6), floor: false };
}

/** Every line is planned at the aim or better: a poor measured rate
 * never lifts a line past one over 0.9 (LEDGER 4de). */
export function pieceLines(spec: PieceSpec, set: Settings): Line[] {
  const out = outputFor(set.network, set.clientAsked4k);
  const rate = Math.max(set.rate, AIM);
  return [...filmLines(spec, rate, out), ...voiceLines(spec, rate),
    ...soundLines(spec, rate), ...pictureLines(spec, rate),
    editLine(spec, set.hourlyRateAed)];
}

