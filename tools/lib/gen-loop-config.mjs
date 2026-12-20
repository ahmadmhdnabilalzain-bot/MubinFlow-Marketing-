// The generation loop's one config (LEDGER 4ty): org/gen-loop.json.
// It holds the model ids of the two roles, the review hold of 4ts and
// the list of routes. The checks here refuse a draft that is not on
// a Sonnet id and a review that is not on an Opus id, before a call.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  "..", "..");

/** A loop that was refused: a step skipped, a wrong model, an
 * adjustment left open, a record that is not whole. */
export class LoopRefusal extends Error {
  constructor(message) { super(`generation loop refused: ${message}`); }
}

/** The config, read fresh each time (a test plants faults in it). */
export function loopConfig(root = ROOT) {
  const f = path.join(root, "org", "gen-loop.json");
  if (!fs.existsSync(f)) throw new LoopRefusal("org/gen-loop.json is "
    + "missing");
  return JSON.parse(fs.readFileSync(f, "utf8"));
}

export const isSonnet = (m) => /^claude-sonnet-/.test(String(m ?? ""));
export const isOpus = (m) => /^claude-opus-/.test(String(m ?? ""));

/** Throws unless the draft role is a Sonnet id and the review role an
 * Opus id. Returns the two ids. */
export function loopModels(cfg) {
  const { draft, review } = cfg.models ?? {};
  if (!isSonnet(draft)) throw new LoopRefusal(`the draft model `
    + `"${draft}" is not a Sonnet id`);
  if (!isOpus(review)) throw new LoopRefusal(`the review model `
    + `"${review}" is not an Opus id`);
  return { draft, review };
}

/** True while the owner's hold on judging (4ts) holds step 3. A config
 * with no switch is held. */
export const reviewHeld = (cfg) => cfg.reviewHold?.held !== false;

/** The kind is one the config lists, and whether it is media. */
export function kindInfo(cfg, kind) {
  if (!(cfg.kinds ?? []).includes(kind)) throw new LoopRefusal(
    `"${kind}" is not a generation kind in org/gen-loop.json`);
  return { media: (cfg.mediaKinds ?? []).includes(kind) };
}
