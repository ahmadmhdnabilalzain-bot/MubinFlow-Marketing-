// Which of our own sentences says why a client's words for an ad were
// not taken: at the door's answer, on the page and in the message for
// words filed and refused afterwards.
const LINES: Record<string, string> = { claim: "editClaim",
  length: "editLength", made: "editMade", busy: "editBusy" };

export function marketingAdEditReason(why: string) {
  if (/claim|never/.test(why)) return "claim";
  if (/headlines|descriptions|keywords|long|characters/.test(why)) {
    return "length";
  }
  if (/already made/.test(why)) return "made";
  return /could not be checked/.test(why) ? "busy" : "other";
}

/** The id of the reason's line in the `ads-app` group. */
export const marketingAdEditLine = (reason: string) =>
  LINES[reason] ?? "editOther";
