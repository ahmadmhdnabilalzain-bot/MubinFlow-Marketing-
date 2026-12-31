// The size of a month is the client's package: 12 or 24 pieces (LEDGER
// 5di, 5dj). Where none is on file nothing is made and nothing is bought:
// the order waits, with one row to the team saying what is missing.
import { closeRows } from "./order-close";
import { raiseHeld } from "./social-order-held";
import type { Ctx } from "./social-order-ctx";
import type { SocialFacts } from "./social-order-types";

export type Counted = SocialFacts & { count: number };

export const NO_PACKAGE = "no-package/";

/** The facts with their count, or null once the row is up. */
export async function packageOnFile(c: Ctx, f: SocialFacts):
  Promise<Counted | null> {
  const mine = (c.rec.talkHeld ?? []).filter((h) =>
    h.matter.startsWith(NO_PACKAGE));
  if (f.count === undefined) {
    await raiseHeld(c, c.rec, [{ order: c.order, to: "account-manager",
      matter: NO_PACKAGE + c.order, at: c.at, why: "no package is on file: "
        + "neither the order's form nor the order itself names package 1 "
        + "(12 pieces) or 2 (24). Nothing is made until one does." }]);
    return null;
  }
  if (mine.length) {
    await closeRows(c.e, c.client, mine, "the package is on file", c.at);
    const left = c.rec.talkHeld!.filter((h) => !mine.includes(h));
    if (left.length) c.rec.talkHeld = left;
    else delete c.rec.talkHeld;
  }
  return f as Counted;
}
