// The input of a walkthrough: sheet A of docs/standards/video-sheets.md
// as a typed spec. A spec that misses a part, or breaks a rule of a
// part, is refused with the part named (LEDGER 4pb, 4oy).
import { z } from "zod";

const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, "six-digit hex colour");
const sec = z.number().min(0).max(120);
const text = z.string().trim().min(1);

export const rect = z.object({
  x: z.number(), y: z.number(),
  w: z.number().positive(), h: z.number().positive(),
});
export type Rect = z.infer<typeof rect>;

/** At most three words are baked into the picture (sheet A, part 6). */
const shortWords = text.refine((s) => s.split(/\s+/).length <= 3,
  "at most 3 words are baked in; longer copy is a vector overlay");

const move = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("cut") }),
  z.object({ kind: z.literal("slide") }),
  z.object({ kind: z.literal("crossfade") }),
  z.object({ kind: z.literal("zoom"), rect, dur: z.number().positive()
    .max(3).default(0.8) }),
]);

export const screenSpec = z.object({
  id: text,
  /** A local PNG or WebP capture (for example from tools/capture.mjs). */
  file: text,
  hold: z.number().positive().max(60),
  move,
});

const at = { at: sec, screen: text };
export const beat = z.discriminatedUnion("verb", [
  z.object({ ...at, verb: z.literal("tap"), target: rect }),
  z.object({ ...at, verb: z.literal("point"), target: rect }),
  z.object({ ...at, verb: z.literal("drag"), target: rect, to: rect,
    dur: z.number().positive().max(4).default(0.8) }),
  z.object({ ...at, verb: z.literal("scroll"), by: z.number(),
    dur: z.number().positive().max(4).default(0.9) }),
  z.object({ ...at, verb: z.literal("callout"), target: rect,
    label: shortWords, until: sec }),
]);
export type Beat = z.infer<typeof beat>;

const camMove = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("zoom"), at: sec, dur: z.number().positive(),
    screen: text, rect }),
  z.object({ kind: z.literal("pan"), at: sec, dur: z.number().positive(),
    screen: text, rect }),
  z.object({ kind: z.literal("reset"), at: sec,
    dur: z.number().positive() }),
]);
export type CamMove = z.infer<typeof camMove>;

export const physics = z.enum(["snappy", "weighted", "elastic", "liquid"]);
export type Physics = z.infer<typeof physics>;

export const cue = z.object({
  at: sec, cue: z.enum(["click", "whoosh", "impact"]),
});
export type SoundCue = z.infer<typeof cue>;

export const walkthroughSpec = z.object({
  lang: z.enum(["en", "ar"]),
  device: z.enum(["phone", "laptop", "none"]),
  // 1. Visual anchors.
  anchors: z.object({
    opening: text, end: text.optional(),
    refs: z.array(text).min(1).max(3),
  }),
  // 2. Canvas and delivery.
  canvas: z.object({
    format: z.enum(["16:9", "9:16", "1:1"]),
    safe: z.literal(0.7),
    duration: z.number().min(5).max(60),
    bpm: z.number().min(40).max(200),
  }),
  // 3. Locked art direction: three colours, no more.
  art: z.object({
    background: hex, surface: hex, accent: hex,
    material: text, lighting: text,
    environment: z.enum(["studio-void", "gradient", "architecture"]),
  }).strict(),
  // 4. Second-by-second choreography.
  choreography: z.object({
    physics, beats: z.array(beat).min(3),
  }),
  screens: z.array(screenSpec).min(1),
  // 5. Virtual camera, kept apart from the object motion.
  camera: z.object({
    rig: z.enum(["locked", "moving"]),
    lens: z.enum(["flat", "soft"]),
    moves: z.array(camMove),
  }),
  // 6. Typography: exact words, with entry and exit.
  words: z.array(z.object({ text: shortWords, in: sec, out: sec })),
  // 7. Audio: timed cues, foley only (no generated music, LEDGER 4pb).
  audio: z.object({ bed: z.literal("foley"), cues: z.array(cue).min(1) }),
});

export type WalkthroughSpec = z.infer<typeof walkthroughSpec>;
export type WalkthroughInput = z.input<typeof walkthroughSpec>;

const PARTS: Record<string, string> = {
  anchors: "1 visual anchors", canvas: "2 canvas and delivery",
  art: "3 art direction", choreography: "4 choreography",
  camera: "5 virtual camera", words: "6 typography", audio: "7 audio",
  screens: "screens", device: "device", lang: "language",
};

export class WalkthroughRefused extends Error {
  constructor(readonly problems: string[]) {
    super(`walkthrough spec refused:\n- ${problems.join("\n- ")}`);
  }
}

/** Parse a spec; every problem is named by its sheet part. */
export function parseWalkthrough(input: unknown): WalkthroughSpec {
  const r = walkthroughSpec.safeParse(input);
  if (r.success) return r.data;
  throw new WalkthroughRefused(r.error.issues.map((i) => {
    const part = PARTS[String(i.path[0])] ?? String(i.path[0]);
    const where = i.path.slice(1).join(".");
    const miss = i.code === "invalid_type" && /undefined/.test(i.message);
    return `part ${part}: ${where} ${miss ? "is missing" : i.message}`;
  }));
}
