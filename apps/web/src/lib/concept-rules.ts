// The pure rules of the client's concept pick (LEDGER 4qp, 4ld). The
// same rules as `pickProblems` in tools/lib/step-loop.mjs, for a pick
// made by the client in the app: the client picks, among the pictures
// that passed (the shortlist when there is one), and the pick is
// first in the order of everything shown.
const ARABIC = "[\\u0600-\\u06FF\\u0750-\\u077F\\u08A0-\\u08FF"
  + "\\uFB50-\\uFDFF\\uFE70-\\uFEFF]";
const RUN = new RegExp(`${ARABIC}[${ARABIC.slice(1, -1)}\\s\\p{P}\\d]*`,
  "gu");

/** A headline in its two languages: the Latin part, and the Arabic
 * runs of it (the pictures carry no Arabic; it is text beside them). */
export function splitHeadline(head: string):
{ en: string; ar: string } {
  const en = head.replace(RUN, " ").replace(/\s+/g, " ")
    .replace(/^[\s|/\-\u2013\u2014:.,]+|[\s|/\-\u2013\u2014:.,]+$/g, "");
  const ar = (head.match(RUN) ?? []).map((x) => x.trim())
    .filter(Boolean);
  return { en, ar: [...new Set(ar)].join(" · ") };
}

/** What the client may be shown: passed previews, kept to the
 * shortlist when the creative director held some back. */
export function shownOf<T extends { concept: string; outcome: string }>(
  rows: readonly T[], shortlist: readonly string[] | null): T[] {
  const ok = rows.filter((r) => r.outcome === "passed");
  return shortlist && shortlist.length > 0
    ? ok.filter((r) => shortlist.includes(r.concept)) : ok;
}

/** Why a pick is refused, in the code and the plain words. */
export function pickProblem(pick: string, shown: readonly string[]):
{ code: string; message: string } | null {
  if (shown.length === 0) {
    return { code: "not-shown", message: "no concept pictures are "
      + "ready to pick from yet" };
  }
  if (!shown.includes(pick)) {
    return { code: "not-shown", message: "that concept is not one of "
      + "the pictures shown" };
  }
  return null;
}

/** Everything shown, the pick first, the others in shown order. */
export const orderWithPick = (pick: string, shown: readonly string[]) =>
  [pick, ...shown.filter((c) => c !== pick)];

/** No change window (LEDGER 4yc replaces the five minutes of 4rn):
 * a pick starts the build at once (4xm), and the client has the whole
 * day to choose, so a pick is final the moment it is made. */
export const CHANGE_WINDOW_MS = 0;

/** Whole seconds left to change a pick made first at `firstAt`, by the
 * clock of the store (never the browser's); 0 once it is locked. */
export function secondsLeft(firstAt: string, now: string): number {
  const left = Date.parse(firstAt) + CHANGE_WINDOW_MS - Date.parse(now);
  return left > 0 ? Math.ceil(left / 1000) : 0;
}

/** When a pick first made at `firstAt` locks. */
export const lockTime = (firstAt: string) =>
  new Date(Date.parse(firstAt) + CHANGE_WINDOW_MS).toISOString();
