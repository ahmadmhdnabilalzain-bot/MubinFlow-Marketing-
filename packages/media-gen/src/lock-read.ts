// The blind reader for a product or place lock: a model session looks
// at the pictures and says clear, stop or unsure. Only `clear` passes;
// a failed or unsure answer is a record that did not pass, so the
// asset stays a draft. No person is asked.
import { blindCheck, type Ask } from "@payroll/marketing-reader-panel";
import type { AssetKind, StressRecord } from "./lock-types";

export type LockLook = {
  kind: Exclude<AssetKind, "character">;
  /** What the asset is, in words: "Date jar, the brand's tub". */
  state: string;
  /** The reference pictures and the made ones, as files. */
  pictures: string[];
};

const ASK = {
  product: "Do the made pictures show the one same product as the "
    + "reference: shape, colour, label, logo and proportions, with no "
    + "added or missing parts and no changed words on it?",
  place: "Do the made pictures show the one same place as the "
    + "reference: layout, fixtures, materials, colour and light, with "
    + "nothing added, missing or moved?",
};

/** Reads the pictures once and returns the record to lock with. */
export async function readLock(a: Ask, look: LockLook,
  now: () => Date = () => new Date()): Promise<StressRecord> {
  if (look.pictures.length === 0) throw new Error(
    "a lock reading needs the pictures");
  const r = await blindCheck({ ...a, pictures: look.pictures }, {
    role: `You are a reader of ${look.kind} pictures for a brand.`,
    question: `${ASK[look.kind]} Open every picture with view_picture.`,
    material: `${look.state}\n${look.pictures.length} pictures, `
      + "the first is the reference.",
  }, now);
  return { kind: "reader", model: r.model, passed: r.clear,
    why: r.why.slice(0, 1000), pictures: look.pictures.length,
    at: r.at };
}
