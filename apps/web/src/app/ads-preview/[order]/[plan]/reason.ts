// Which of our own sentences says why a client's words for an ad were
// not taken: at the door's answer, and on the page for words filed and
// refused afterwards.
const LINES: Record<string, string> = { claim: "editClaim",
  length: "editLength", made: "editMade", busy: "editBusy" };

export function editReason(why: string) {
  if (/claim|never/.test(why)) return "claim";
  if (/headlines|descriptions|keywords|long|characters/.test(why)) {
    return "length";
  }
  if (/already made/.test(why)) return "made";
  return /could not be checked/.test(why) ? "busy" : "other";
}

export const editLine = (reason: string) => LINES[reason] ?? "editOther";
