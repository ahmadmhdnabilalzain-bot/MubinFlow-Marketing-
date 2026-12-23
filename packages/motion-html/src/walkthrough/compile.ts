// The whole check, in one place: parse, plan, then every rule of the
// sheet. A walkthrough that gets past here can be drawn.
import { planOf, fail, type Plan, type Size } from "./plan";
import { refuseCopiedWalkthrough, type NoteCheck } from "./notes";
import { parseWalkthrough, type WalkthroughSpec } from "./spec";
import {
  checkAudio, checkSafe, checkStillness, stopsOf,
} from "./track";

function checkWords(spec: WalkthroughSpec): void {
  for (const w of spec.words) {
    if (!(w.out > w.in) || w.out > spec.canvas.duration) {
      fail(`part 6 typography: "${w.text}" has a bad entry or exit`);
    }
  }
  for (const b of spec.choreography.beats) {
    if (b.verb === "callout" && !(b.until > b.at
      && b.until <= spec.canvas.duration)) {
      fail(`part 4 choreography: callout at ${b.at} s has a bad end`);
    }
  }
}

function checkArt(spec: WalkthroughSpec, brand: {
  ground: string; accent: string }): void {
  const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();
  if (!same(spec.art.background, brand.ground)
    || !same(spec.art.accent, brand.accent)) {
    fail("part 3 art direction: background and accent must be the "
      + "brand's own ground and accent colours");
  }
}

export function compileWalkthrough(input: unknown,
  sizes: Map<string, Size>,
  brand: { ground: string; accent: string }, notes: NoteCheck): Plan {
  const spec = parseWalkthrough(input);
  // 4pk: the check is required, never optional: no check, no spec.
  refuseCopiedWalkthrough(spec, notes);
  checkArt(spec, brand);
  checkWords(spec);
  const plan = planOf(spec, sizes);
  stopsOf(plan);
  checkStillness(plan);
  checkSafe(plan);
  checkAudio(plan);
  return plan;
}
