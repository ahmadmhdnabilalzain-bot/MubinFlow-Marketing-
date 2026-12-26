// What the two seats' words on one picture come to. A yes needs both,
// with no condition; so does a kept no. It is held when a seat or the
// word net heard a refusal or a condition, or the second seat is silent
// or unsure. Otherwise the message says nothing of the picture.
import type { MarketingDeclared } from "@payroll/contract";

export type MarketingSays = MarketingDeclared[number]["says"];

export function marketingJoined(i: { first: MarketingSays | undefined;
  second: { says: MarketingSays; condition: boolean } | undefined;
  /** Whether an answering agent had to speak of the picture. */
  owed: boolean; net: boolean }): "yes" | "no" | "unclear" | null {
  const { first, second } = i;
  if (!second || (i.owed && first === undefined)) return "unclear";
  if (second.condition || second.says === "unclear"
    || first === "unclear") return "unclear";
  if (first === second.says && (first === "yes" || first === "no")) {
    return first;
  }
  return first === "no" || second.says === "no" || i.net
    ? "unclear" : null;
}
