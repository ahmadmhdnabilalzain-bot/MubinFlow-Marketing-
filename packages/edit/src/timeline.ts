// The edit as a document: a timeline as data. Its shape follows
// OpenTimelineIO's (a stack of tracks of clips, each with a source
// range and a media reference, and transitions between clips); the
// library is not taken, only the shape (see otio.ts and the README).
// Times are in seconds; the renderer works in whole frames.
import { MAKER_FPS } from '../../../tools/lib/frame-rate.mjs';
import { filmSizeProblem } from "../../../org/film-sizes.mjs";
import { z } from "zod";
import { gradeSchema, lookSchema, maskSchema } from "./grade";
import { cleanSchema } from "./clean";
import { keySchema } from "./key";

const id = z.string().regex(/^[a-z][a-z0-9-]{0,39}$/,
  'ids are lower-case words with digits and hyphens, e.g. "wide-1"');
const sec = z.number().min(0).max(3600);

export const EASES = ["linear", "standard", "decelerate", "accelerate",
  "sineInOut"] as const;

/** A change of speed inside a clip: from the clip's speed to `to` over
 * `seconds` (of the result) starting `at` seconds in; with `back`,
 * return to the clip's speed after `holdSeconds`. */
export const rampSchema = z.strictObject({
  at: sec, seconds: z.number().min(0.05).max(30),
  to: z.number().min(10).max(800),
  ease: z.enum(EASES).default("sineInOut"),
  back: z.boolean().default(false),
  holdSeconds: z.number().min(0).max(30).default(0),
});
export type Ramp = z.infer<typeof rampSchema>;

export const joinSchema = z.strictObject({
  /** A studio join kind; today `dissolve`. */
  kind: z.string().min(1), seconds: z.number().min(0.1).max(5),
  props: z.record(z.string(), z.unknown()).default({}),
});

const fix = z.strictObject({
  stabilise: z.strictObject({ smoothing: z.number().min(1).max(40)
    .default(12), zoom: z.number().min(-20).max(20).default(0) }).optional(),
  denoise: z.strictObject({ strength: z.number().min(1).max(10) })
    .optional(),
});

const audio = z.strictObject({
  gainDb: z.number().min(-60).max(12).default(0),
  fadeIn: sec.default(0), fadeOut: sec.default(0),
  mute: z.boolean().default(false),
  /** Voice clean-up: hum and hiss taken down (see clean.ts). */
  clean: cleanSchema.optional(),
});

/** A window into the source: its centre as shares of the source's
 * width and height, and a zoom (1 is the whole frame). One source
 * becomes several angles with different windows. */
export const reframeSchema = z.strictObject({
  x: z.number().min(0).max(1).default(0.5),
  y: z.number().min(0).max(1).default(0.5),
  zoom: z.number().min(1).max(4).default(1),
});

/** A still already inside the source (an end card a generated film
 * carries): named, with its stretch on the source's clock. */
const still = z.strictObject({
  name: z.string().trim().min(1).max(80), from: sec, to: sec });

export const clipSchema = z.strictObject({
  id, kind: z.literal("clip").default("clip"), source: id,
  in: sec, out: sec,
  /** Percent of source speed. */
  speed: z.number().min(10).max(800).default(100),
  ramp: rampSchema.optional(),
  reverse: z.boolean().default(false),
  /** Freeze the frame at `in` for this many seconds (out is ignored). */
  hold: z.number().min(0.1).max(30).optional(),
  /** The shot list's name for the freeze: a hold is a chosen effect. */
  effect: z.string().trim().min(1).max(80).optional(),
  stills: z.array(still).max(20).optional(),
  grade: gradeSchema.optional(),
  reframe: reframeSchema.optional(),
  local: z.strictObject({ mask: maskSchema, grade: gradeSchema })
    .optional(),
  fix: fix.optional(),
  /** A colour key over a flat colour, for footage shot on a screen. */
  key: keySchema.optional(),
  audio: audio.default({ gainDb: 0, fadeIn: 0, fadeOut: 0, mute: false }),
  /** The join from the clip before into this one; it overlaps them. */
  join: joinSchema.optional(),
  /** Position on the timeline; omitted, the clip follows the last. */
  at: sec.optional(),
});
export type Clip = z.infer<typeof clipSchema>;

export const soundItemSchema = z.strictObject({
  id, source: id, in: sec.default(0), out: sec.optional(), at: sec,
  gainDb: z.number().min(-60).max(12).default(0),
  fadeIn: sec.default(0), fadeOut: sec.default(0),
  /** Lower this item while `by` (an item or a clip) is heard. */
  duck: z.strictObject({ by: id, db: z.number().min(-40).max(0)
    .default(-12), attack: sec.default(0.15), release: sec.default(0.4) })
    .optional(),
});
export type SoundItem = z.infer<typeof soundItemSchema>;

export const trackSchema = z.discriminatedUnion("kind", [
  z.strictObject({ id, kind: z.literal("video"),
    items: z.array(clipSchema).min(1).max(200) }),
  z.strictObject({ id, kind: z.literal("audio"),
    items: z.array(soundItemSchema).max(200) }),
]);

/** A title or graphic: a studio component on its own layer. */
export const layerSchema = z.strictObject({
  id, component: z.string().min(1), at: sec,
  seconds: z.number().min(0.1).max(3600),
  props: z.record(z.string(), z.unknown()).default({}),
});

export const decisionSchema = z.strictObject({
  shot: z.string().min(1).max(80), takes: z.array(id).min(2),
  chosen: id, why: z.string().min(10).max(600),
});

export const timelineSchema = z.strictObject({
  version: z.literal(1).default(1),
  title: z.string().max(120).optional(),
  canvas: z.strictObject({ width: z.number().int().min(64).max(3840),
    height: z.number().int().min(64).max(3840),
    fps: z.number().int().min(MAKER_FPS.min).max(MAKER_FPS.max) }),
  sources: z.array(z.strictObject({ id, path: z.string().min(1),
    note: z.string().max(100_000).optional() })).min(1).max(200),
  tracks: z.array(trackSchema).min(1).max(12),
  /** A grade for the whole film and a look (a table) over it. */
  grade: gradeSchema.optional(),
  look: lookSchema.optional(),
  layers: z.array(layerSchema).default([]),
  finish: z.array(z.strictObject({ id, kind: z.string().min(1),
    props: z.record(z.string(), z.unknown()).default({}) }))
    .default([]),
  decisions: z.array(decisionSchema).default([]),
});
export type Timeline = z.infer<typeof timelineSchema>;
export type TimelineIn = z.input<typeof timelineSchema>;

export type Refusal = { where: string; message: string };

/** Reads and checks a timeline; refusals say where and what. */
export function readTimeline(raw: unknown):
{ ok: true; timeline: Timeline } | { ok: false; refusals: Refusal[] } {
  const p = timelineSchema.safeParse(raw);
  if (!p.success) {
    return { ok: false, refusals: p.error.issues.map((i) => ({
      where: i.path.join(".") || "timeline", message: i.message })) };
  }
  const refusals = structure(p.data);
  return refusals.length ? { ok: false, refusals }
    : { ok: true, timeline: p.data };
}

/** The one picture track. */
export const videoTrack = (t: Timeline) =>
  t.tracks.find((x) => x.kind === "video");

function stillFaults(c: z.infer<typeof clipSchema>): Refusal[] {
  if (!c.stills?.length) return [];
  const say = (message: string) => [{ where: c.id, message }];
  if (c.reverse || c.ramp || c.hold !== undefined) {
    return say("a still is named only on a clip played forward at one "
      + "speed");
  }
  const bad = c.stills.some((s) => s.from < c.in || s.to > c.out
    || s.to <= s.from);
  return bad ? say("a still lies inside the clip's in and out") : [];
}

function structure(t: Timeline): Refusal[] {
  const out: Refusal[] = [];
  const big = filmSizeProblem(t.canvas.width, t.canvas.height);
  if (big) out.push({ where: "canvas", message: big });
  const ids = new Set(t.sources.map((s) => s.id));
  const vids = t.tracks.filter((x) => x.kind === "video");
  if (vids.length !== 1) {
    out.push({ where: "tracks", message: "one video track (the picture "
      + "sequence) is supported; more are not yet" });
  }
  const seen = new Set<string>();
  for (const tr of t.tracks) {
    for (const it of tr.items) {
      if (seen.has(it.id)) out.push({ where: `${tr.id}.${it.id}`,
        message: "ids are used once in a timeline" });
      seen.add(it.id);
      if (!ids.has(it.source)) out.push({ where: `${tr.id}.${it.id}`,
        message: `no source "${it.source}"` });
    }
  }
  for (const c of vids.flatMap((v) => v.items)) {
    if (c.hold === undefined && c.out <= c.in) out.push({
      where: c.id, message: "out must be after in" });
    if (c.hold !== undefined && !c.effect) out.push({ where: c.id,
      message: "a hold is a chosen effect named in the shot list "
        + "(effect), never padding for a short shot" });
    out.push(...stillFaults(c));
  }
  return out;
}
