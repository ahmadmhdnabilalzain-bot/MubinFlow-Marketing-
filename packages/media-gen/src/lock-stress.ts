// The stress test an asset names before it may be locked. A character
// needs ten static tries, all matching, spanning angles, shot sizes,
// scene light and two-shots. A product or place needs one named
// person's pass. Source: cookbook part 4, read 2026-12-10.
import type {
  AssetKind, Refusal, StressDimension, StressRecord,
} from "./lock-types";

export const CHARACTER_TRIES = 10;
export const DIMENSIONS: StressDimension[] =
  ["angle", "shot-size", "scene-light", "two-shot"];

/** What the item names, in words, for the person who must do it. */
export function stressPlan(kind: AssetKind): string {
  if (kind === "character") {
    return `${CHARACTER_TRIES} static tries, every one matching, covering `
      + "angles, shot sizes, scene light and two-shots";
  }
  return `one named person checks the ${kind} and passes it`;
}

/** Judges a record against what the kind names. */
export function judgeStress(kind: AssetKind, r: StressRecord | undefined):
{ ok: true } | Refusal {
  if (!r) return { ok: false,
    message: `the ${kind} has no stress test; it needs ${stressPlan(kind)}` };
  if (kind === "character") return judgeTries(r);
  if (r.kind !== "person") return { ok: false,
    message: `a ${kind} is passed by a person, not by tries` };
  if (!r.passed) return { ok: false,
    message: `${r.reviewer} did not pass the ${kind}` };
  return { ok: true };
}

function judgeTries(r: StressRecord): { ok: true } | Refusal {
  if (r.kind !== "tries") return { ok: false,
    message: "a character is passed by tries, not by one person" };
  if (r.tries.length < CHARACTER_TRIES) return { ok: false,
    message: `only ${r.tries.length} of ${CHARACTER_TRIES} tries recorded` };
  const failed = r.tries.filter((t) => !t.matches).length;
  if (failed > 0) return { ok: false,
    message: `${failed} of ${r.tries.length} tries did not match; `
      + "a character must match in every try" };
  const have = new Set(r.tries.map((t) => t.dimension));
  const missing = DIMENSIONS.filter((d) => !have.has(d));
  if (missing.length > 0) return { ok: false,
    message: `the tries do not cover ${missing.join(", ")}` };
  return { ok: true };
}
