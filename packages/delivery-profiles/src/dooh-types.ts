// Out-of-home and DOOH profiles: shapes. A figure is either read on
// a public page (named in dooh-sources.ts) or marked "confirm with
// the operator" because no public page gives it. No claim is made
// that a screen operator accepts a file that passes: a pass means
// "within the rules we hold".
import { z } from "zod";

const num = z.number().finite();
const int = z.number().int().min(0);
const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const DoohFactStatus = z.enum(["published", "confirm"]);
export type DoohFactStatus = z.infer<typeof DoohFactStatus>;

/** Where a figure comes from: a source id, or "confirm with the
 * operator" with the reason no page gives it. */
export const DoohFact = z.strictObject({
  status: DoohFactStatus,
  src: z.array(z.string()).optional(),
  note: z.string().optional(),
});
export type DoohFact = z.infer<typeof DoohFact>;

export const DoohSource = z.strictObject({
  url: z.string().url(),
  title: z.string(),
  publisher: z.string(),
  readOn: day,
});
export type DoohSource = z.infer<typeof DoohSource>;

const Px = z.strictObject({ w: int, h: int });
const Range = z.strictObject({ min: num.optional(), max: num.optional() });

/** The safe area as a fraction of each edge kept clear of text. */
const Safe = z.strictObject({
  top: num, bottom: num, left: num, right: num,
});

export const DoohProfile = z.strictObject({
  id: z.string().regex(/^dooh\.[a-z0-9.-]+$/),
  title: z.string(),
  kind: z.enum(["video", "image", "document"]),
  /** Where it is seen: sets the reading distance band. */
  setting: z.enum(["street", "road", "indoor", "transit", "any"]),
  formats: z.array(z.string()),
  pixels: Px.optional(),
  /** Exact size is needed: LED panels have fixed pixels. */
  exactPixels: z.boolean(),
  evenPixels: z.boolean().optional(),
  frameRate: num.optional(),
  frameRateTolerance: num.optional(),
  lengthSeconds: z.array(num).optional(),
  videoCodec: z.array(z.string()).optional(),
  bitRateKbps: Range.optional(),
  fileBytes: Range.optional(),
  audio: z.enum(["none", "allowed"]).optional(),
  colour: z.enum(["rgb", "cmyk"]).optional(),
  ppi: num.optional(),
  bleedMm: num.optional(),
  safeArea: Safe.optional(),
  /** Reading distance in metres: nearest and furthest. */
  viewMetres: Range.optional(),
  notes: z.array(z.string()),
  facts: z.record(z.string(), DoohFact),
});
export type DoohProfile = z.infer<typeof DoohProfile>;
