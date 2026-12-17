// The phone as a person scrolls it, for the judge (LEDGER 4nt). A phone
// screen is not one picture: a person sees it a viewport at a time,
// swipes a strip of cards, opens a fold. Our screen and every
// reference are given the same set, in the same order, named the same
// way; a set given to one side and not the other is refused, so the
// comparison cannot be tilted. Nothing here judges.
import type { MarketingFloorFile } from "./floor-judge";

export type MarketingPhonePart = {
  /** viewport: a screen down the page; strip: one swipe strip at each
   * place it snaps to, stacked top to bottom; fold: a fold opened. */
  kind: "viewport" | "strip" | "fold";
  label: string; file: MarketingFloorFile;
};
export type MarketingPhoneSet = { parts: MarketingPhonePart[] };

const two = (n: number) => String(n).padStart(2, "0");
const ext = (f: MarketingFloorFile) => f.name.split(".").pop() ?? "png";

/** The files of one candidate's set, in the order a person meets them,
 * named `<letter>-pNN-<kind>.<ext>`. */
export function marketingPhoneSetFiles(letter: string,
  set: MarketingPhoneSet): MarketingFloorFile[] {
  return set.parts.map((p, n) => ({
    name: `${letter}-p${two(n + 1)}-${p.kind}.${ext(p.file)}`,
    bytes: p.file.bytes }));
}

/** One line for the brief: the set's files in order, with what each is. */
export function marketingPhoneSetLine(letter: string,
  set: MarketingPhoneSet): string {
  const names = marketingPhoneSetFiles(letter, set);
  return `${letter} phone, in scroll order: ${set.parts.map((p, n) =>
    `${names[n]!.name} (${p.kind}: ${p.label.slice(0, 40)})`).join("; ")}`;
}

/** What the judge is told about a set, once, where a set is given. */
export const MARKETING_PHONE_SET_NOTE =
  "The phone view of each piece is an ordered set of pictures (390 by "
  + "844 each), in the order a person meets them as they scroll: first "
  + "the screens down the page from the top (a sticky bar is where it "
  + "sits on each screen), then each horizontal swipe strip (one "
  + "picture: the same strip at each place it snaps to, stacked top to "
  + "bottom, so every card is seen), then each fold opened (what shows "
  + "once it is open). Judge the phone as that person would, from the "
  + "set in its order, not from the first screen alone.";

const names = (xs: readonly string[]) => xs.join(", ") || "none";

/** True when every candidate has a set, false when none has; throws when
 * some have and some have not (the comparison would be unfair). */
export function marketingPhoneSetFair(
  ours: MarketingPhoneSet | null | undefined,
  refs: Readonly<Record<string, MarketingPhoneSet | null | undefined>>,
  ids: readonly string[]): boolean {
  const has = (s: MarketingPhoneSet | null | undefined) => (s?.parts
    .length ?? 0) > 0;
  const withSet = ids.filter((id) => has(refs[id]));
  const without = ids.filter((id) => !has(refs[id]));
  if (!has(ours) && withSet.length === 0) return false;
  if (has(ours) && without.length === 0) return true;
  const given = [...(has(ours) ? ["ours"] : []), ...withSet];
  const lack = [...(has(ours) ? [] : ["ours"]), ...without];
  throw new Error("floor judge: the phone is given as a scrolled set to "
    + `${names(given)} but not to ${names(lack)}. Every side gets the `
    + "set, or none does: capture again with --scroll-set");
}
