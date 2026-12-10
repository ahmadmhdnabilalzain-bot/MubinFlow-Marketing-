// The continuity sheet of a film: the characters, products, places,
// wardrobe, light, lens and grade that must hold from the first shot
// to the last, each with its reference pictures and, where trained,
// its identity id. Characters are AI characters, never real people.
import { z } from "zod";
import { MarketingFileRef } from "@payroll/contract";

/** A trained identity: a Higgsfield Element or a Soul ID. */
const Identity = z.strictObject({
  kind: z.enum(["element", "soul-id"]),
  id: z.string().regex(/^[A-Za-z0-9_-]{4,80}$/),
});

const Id = z.string().regex(/^[a-z0-9][a-z0-9-]{0,40}$/);
const Pictures = z.array(MarketingFileRef).max(8);

/** A character, product or place: pictures, and an identity if trained.
 * A product's pictures are the client's own (its pixels are real). */
const Subject = z.strictObject({
  id: Id, name: z.string().min(1).max(120),
  references: Pictures, identity: Identity.optional(),
});

/** Wardrobe, light, lens or grade: a fixed note and optional pictures. */
const Look = z.strictObject({
  id: Id, note: z.string().min(1).max(600), references: Pictures.optional(),
});

/** The continuity sheet, version 1. */
export const ContinuitySheet = z.strictObject({
  continuity: z.literal(1),
  characters: z.array(Subject).max(12),
  products: z.array(Subject).max(12),
  places: z.array(Subject).max(12),
  wardrobe: z.array(Look).max(24),
  light: z.array(Look).max(12),
  lens: z.array(Look).max(12),
  grade: z.array(Look).max(12),
});
export type ContinuitySheet = z.infer<typeof ContinuitySheet>;
export type Subject = z.infer<typeof Subject>;
export type Look = z.infer<typeof Look>;
export type Identity = z.infer<typeof Identity>;

/** An empty sheet to fill in. */
export const emptyContinuity = (): ContinuitySheet => ({ continuity: 1,
  characters: [], products: [], places: [], wardrobe: [], light: [],
  lens: [], grade: [] });

/** Reads a sheet from JSON, refusing in words. */
export function readContinuity(json: unknown):
{ ok: true; sheet: ContinuitySheet } | { ok: false; message: string } {
  const p = ContinuitySheet.safeParse(json);
  if (p.success) return { ok: true, sheet: p.data };
  const at = p.error.issues.map((i) => i.path.join(".") || "(sheet)");
  return { ok: false, message: `the continuity sheet does not match its `
    + `form at ${at.slice(0, 4).join(", ")}` };
}
