// Asset lock gate, shapes. An asset (character, product or place) has
// versions; each version is draft or locked. A change of state (wet,
// injured, new dress) is a new version row, never an edit of one.
// Source: docs/research/media-repos-build.md item B3 and
// skills/generation-specialist/frameworks/higgsfield-cookbook-4.md
// ("Checks for a delivered take", ten of ten static tries), read
// 2026-12-10. Idea only; the code is ours.
import { z } from "zod";

const Id = z.string().regex(/^[a-z0-9][a-z0-9-]{0,40}$/);

export const AssetKind = z.enum(["character", "product", "place"]);
export type AssetKind = z.infer<typeof AssetKind>;

/** What one try of a character stress test looked at. */
export const StressDimension = z.enum(
  ["angle", "shot-size", "scene-light", "two-shot"]);
export type StressDimension = z.infer<typeof StressDimension>;

/** One static try: a picture made from the asset, judged by a blind
 * model reader. */
export const StressTry = z.strictObject({
  dimension: StressDimension,
  /** The reference or generated picture that was judged. */
  file: z.string().min(1).max(300),
  matches: z.boolean(),
});
export type StressTry = z.infer<typeof StressTry>;

/** A stress-test record: tries for a character, or a blind model
 * reader's reading of the pictures for a product or place. */
export const StressRecord = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("tries"),
    tries: z.array(StressTry).max(40), at: z.string().min(10).max(40) }),
  z.strictObject({ kind: z.literal("reader"),
    /** The model that read it; a name of a person is not one. */
    model: z.string().regex(/^[a-z][a-z0-9._-]{2,60}$/),
    passed: z.boolean(), why: z.string().min(1).max(1000),
    pictures: z.number().int().min(1).max(40),
    at: z.string().min(10).max(40) }),
]);
export type StressRecord = z.infer<typeof StressRecord>;

export const AssetVersion = z.strictObject({
  id: Id, kind: AssetKind, version: z.number().int().min(1),
  /** What this version shows, e.g. "Noor, dry" or "Noor, wet". */
  state: z.string().min(1).max(120),
  status: z.enum(["draft", "locked"]),
  stress: StressRecord.optional(),
});
export type AssetVersion = z.infer<typeof AssetVersion>;

export type Refusal = { ok: false; message: string };
export type Done<T> = { ok: true } & T;
