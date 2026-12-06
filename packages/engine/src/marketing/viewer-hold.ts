// The hold a viewer's report puts on a deliverable: every question it
// did not answer, or all of them when there is no report, is held for
// the client's own look and listen. Nothing here reads "not answered"
// as passed. `not-applicable` (it does not apply to the file) is not a
// hold, except for a sound question on a file that has sound.

/** What is known of the file's sound: the questions that need it, and
 * whether the file has a sound track. */
export type MarketingViewerSound = {
  questions: readonly string[]; hasSound: boolean;
};

/** The questions of a viewer report that hold the piece. `answers` is
 * the report's answers, or undefined when the viewer is off or gave
 * none; then every question in `all` is held. */
export function marketingViewerHolds(
  answers: readonly { question: string; result: string }[] | undefined,
  all: readonly string[], sound?: MarketingViewerSound,
): string[] {
  if (answers === undefined) return [...all];
  const said = new Map(answers.map((a) => [a.question, a.result]));
  return all.filter((q) => {
    const r = said.get(q);
    if (r === "answered") return false;
    const needsSound = sound?.hasSound === true
      && sound.questions.includes(q);
    return !(r === "not-applicable" && !needsSound);
  });
}
