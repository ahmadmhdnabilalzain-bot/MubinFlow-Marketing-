// The request sheet: what an agent writes down for one paid call, and
// the only thing that goes out to a provider. It holds no client name,
// no person's name and no record id: those are never fields.
import { createHash } from "node:crypto";
import { z } from "zod";
import { MarketingFileRef } from "@payroll/contract";
import {
  marketingOk, marketingRefuse, type MarketingFiles,
} from "@payroll/marketing/marketing";

/** One reference file the sheet lists, by file reference. */
const Reference = z.strictObject({
  file: MarketingFileRef,
  /** "mask" is the edit mask of an OpenAI picture edit: a png with an
   * alpha channel, same size as the first picture (see refs.ts). */
  role: z.enum(["subject", "style", "first-frame", "last-frame", "mask"])
    .optional(),
});

/** The voice asked for: an id the provider gave, a language and the
 * form of it. Words in pictures and film are never asked of a model. */
const Voice = z.strictObject({
  id: z.string().regex(/^[A-Za-z0-9_-]{8,64}$/),
  language: z.enum(["en", "ar", "hi", "ur"]),
  form: z.enum(["standard", "gulf"]).optional(),
});

/** A generation request sheet, version 1. */
export const Sheet = z.strictObject({
  sheet: z.literal(1),
  kind: z.enum(["image", "video", "voice", "music", "sound"]),
  /** The service the piece belongs to; a website picture is Nano
   * Banana 3 only (5cv). */
  service: z.enum(["website", "social"]).optional(),
  /** What the piece is for; the host's model setting reads it. */
  purpose: z.enum(["draft", "finished"]).optional(),
  /** The prompt; for a voice, the words to be spoken. */
  prompt: z.string().min(1).max(30_000),
  /** Pictures, sounds and films (by file type), up to 70. */
  references: z.array(Reference).max(70).optional(),
  voice: Voice.optional(),
  instrumental: z.boolean().optional(),
  /** A sound effect that loops smoothly, where the model offers it. */
  loop: z.boolean().optional(),
  /** A film's own sound, where the model makes it; off if absent. */
  sound: z.boolean().optional(),
  /** What the piece is, for the routing table; see `hf-routing.ts`. */
  job: z.enum(["product-alone", "product-in-scene", "people", "food",
    "interior", "character-across-shots", "words-on-picture",
    "film-from-still", "film-from-words", "speaking-to-camera"])
    .optional(),
  seed: z.number().int().min(0).max(4_294_967_295).optional(),
  /** Pictures made in one call (Nano Banana 3 takes 1 to 4). */
  images: z.number().int().min(1).max(4).optional(),
});
export type Sheet = z.infer<typeof Sheet>;

/** Reads a sheet from Files; refuses in words, never with a value. */
export async function readSheet(files: MarketingFiles, client: string,
  ref: string) {
  const got = await files.read(client, ref);
  if (!got.ok) return marketingRefuse(got.code === "client-mismatch"
    ? "client-mismatch" as const : "not-found" as const, got.message);
  let json: unknown;
  try { json = JSON.parse(new TextDecoder().decode(got.bytes)); } catch {
    return marketingRefuse("invalid-input" as const,
      "the request sheet is not JSON");
  }
  const p = Sheet.safeParse(json);
  if (!p.success) {
    const at = p.error.issues.map((i) => i.path.join(".") || "(sheet)");
    return marketingRefuse("invalid-input" as const,
      `the request sheet does not match its form at ${at.slice(0, 4)
        .join(", ")}`);
  }
  const hash = createHash("sha256").update(got.bytes).digest("hex");
  return marketingOk({ sheet: p.data, hash });
}
