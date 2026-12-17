// The detail record of a film that is not ours: structure shot by
// shot, effects, sound and hook, as typed JSON (LEDGER 4fa). The
// schema goes to the provider's structured-output route; the answer
// is read against it here, and its times are checked in order.
import { readAs, type Schema } from "./schema-check";

export const EFFECT_KINDS = ["speed-ramp", "zoom", "overlay", "filter",
  "text-animation", "sticker", "split-screen", "other"] as const;
export type EffectKind = typeof EFFECT_KINDS[number];
export type Origin = "filmed" | "generated" | "unclear";

export interface DetailShot {
  from: number; to: number; framing: string; cameraMove: string;
  subject: string; action: string; transitionOut: string; text: string;
  origin: Origin;
}
export interface DetailEffect {
  kind: EffectKind; from: number; to: number; note: string;
}
export interface DetailSound {
  music: { present: boolean; mood: string };
  voice: { kind: "none" | "human" | "synthetic"; language: string;
    dialect: string; transcript: { from: number; to: number;
      text: string }[] };
  effects: { at: number; what: string }[];
}
/** Times are seconds from the start of the film. */
export interface PieceDetail {
  topic: string; offer: string; callToAction: string | null;
  hook: { what: string }; shots: DetailShot[]; effects: DetailEffect[];
  sound: DetailSound;
}

const str = (max = 300): Schema => ({ type: "string", maxLength: max });
const num: Schema = { type: "number", minimum: 0 };
const obj = (properties: Record<string, Schema>): Schema => ({
  type: "object", properties, required: Object.keys(properties),
  additionalProperties: false });
const list = (items: Schema, maxItems: number): Schema =>
  ({ type: "array", items, maxItems });
const span = { from: num, to: num };

export const DETAIL_SCHEMA: Schema = obj({
  topic: str(), offer: str(),
  callToAction: { type: ["string", "null"], maxLength: 300 },
  hook: obj({ what: str(500) }),
  shots: { ...list(obj({ ...span, framing: str(120), cameraMove: str(120),
    subject: str(), action: str(), transitionOut: str(120), text: str(),
    origin: { type: "string", enum: ["filmed", "generated", "unclear"] },
  }), 80), minItems: 1 },
  effects: list(obj({ kind: { type: "string",
    enum: [...EFFECT_KINDS] }, ...span, note: str() }), 120),
  sound: obj({
    music: obj({ present: { type: "boolean" }, mood: str(120) }),
    voice: obj({ kind: { type: "string",
      enum: ["none", "human", "synthetic"] }, language: str(60),
    dialect: str(60), transcript: list(obj({ ...span, text: str(600) }),
      200) }),
    effects: list(obj({ at: num, what: str(160) }), 200) }),
});

export const DETAIL_SYSTEM = "You describe a film you are given as "
  + "frames in order, each with its time, for a maker who wants to learn "
  + "from it. Describe only what you see; you cannot hear, so where "
  + "the sound is not shown say so. Never guess a count of views or "
  + "likes. Every time is in seconds from the start. Where a field does "
  + "not apply, give an empty string or an empty list, never an "
  + "invention.";

export const DETAIL_PROMPT = "Look at these frames of one video, in "
  + "order. Fill the structure: topic, product or "
  + "offer shown, call to action (or null), what happens in the first "
  + "two seconds, every shot (framing, camera move, subject, action, "
  + "the transition into the next shot, text on screen, and whether it "
  + "looks filmed or generated), every effect (speed ramp, zoom, "
  + "overlay, filter, text animation, sticker, split screen) with its "
  + "times, and the sound: whether music is present and its mood, the "
  + "voice (none, human or synthetic; language and dialect; a "
  + "transcript with times) and each sound effect with its time.";

function ordered(d: PieceDetail): string | null {
  const bad = [...d.shots, ...d.effects, ...d.sound.voice.transcript]
    .some((s) => s.to < s.from);
  return bad ? "a span ends before it starts" : null;
}

export type DetailRead = { ok: true; value: PieceDetail }
  | { ok: false; why: string };

/** The detail from the model's reply, or why it cannot be read. */
export function parseDetail(text: string): DetailRead {
  const r = readAs(text, DETAIL_SCHEMA);
  if (!r.ok) return r;
  const d = r.value as PieceDetail;
  const bad = ordered(d);
  return bad ? { ok: false, why: bad } : { ok: true, value: d };
}
