// The hold a viewer's report puts on a deliverable: every question it
// did not answer, or all of them when there is no report, is held for
// the client's own look and listen. Nothing here reads "not answered"
// as passed, and `not-applicable` (it does not apply to the file) is
// not a hold.

/** The questions of a viewer report that hold the piece. `report` is
 * the answers of the viewer's report, or undefined when the viewer is
 * off or gave none; then every question in `all` is held. */
export function marketingViewerHolds(
  answers: readonly { question: string; result: string }[] | undefined,
  all: readonly string[],
): string[] {
  if (answers === undefined) return [...all];
  const said = new Map(answers.map((a) => [a.question, a.result]));
  return all.filter((q) => said.get(q) !== "answered"
    && said.get(q) !== "not-applicable");
}
