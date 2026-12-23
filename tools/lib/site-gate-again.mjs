// A text the Arabic gate held for a line or two (W-SITE-DOCS). The gate
// answers for the whole text, so one sentence held thirty that passed.
// The standing lines, with the reviewer's own correction, go through one
// more whole gate; the rest keep the pass that both readers gave them.

const last = (record) => record?.rounds?.at(-1);

/** What stands after the gate's last round: each line and its
 * correction, and whether both readers read the text in that round. */
export function standingOf(record) {
  const reviews = last(record)?.reviews ?? [];
  const faults = reviews.flatMap((r) => r.faults ?? []);
  return { faults: faults.map(({ line, fix }) => ({ line, fix })),
    bothRead: reviews.length === 2 };
}

const corrected = (lines, faults) => lines.map((l) => {
  const fix = faults.find((f) => f.line === l.id)?.fix?.trim();
  return fix ? { ...l, ar: fix } : l;
});

const nowhere = { read: () => null, write() {}, drop() {} };

/** True when one more gate would have something to read. */
function mendable(answer, sent) {
  const faults = answer.standing?.faults ?? [];
  return !answer.approved && faults.length > 0
    && faults.every((f) => sent.some((l) => l.id === f.line));
}

/** The gate's answer for `sent`; when a line stands, one more gate on
 * it alone (on every line when only the first reader read them). `kept`
 * holds the first answer, so a stop before the second never buys it
 * again; a second refusal drops it, for the text to be read afresh. */
export async function gatedAgain(pageGate, sent, step, opts,
  kept = nowhere) {
  const first = kept.read() ?? await pageGate(sent, step, opts);
  if (!mendable(first, sent)) return first;
  kept.write(first);
  const { faults, bothRead } = first.standing;
  const now = new Map(first.lines.map((l) => [l.id, l.ar]));
  const lines = corrected(sent.filter((l) => now.has(l.id))
    .map((l) => ({ ...l, ar: now.get(l.id) })), faults);
  const due = bothRead
    ? lines.filter((l) => faults.some((f) => f.line === l.id)) : lines;
  const second = await pageGate(due, step, opts);
  if (second.approved || second.standing?.faults?.length) kept.drop();
  if (!second.approved) return second;
  const said = new Map(second.lines.map((l) => [l.id, l.ar]));
  return { ...second, lines: lines.filter((l) => !due.includes(l)
    || said.has(l.id)).map((l) => ({ ...l, ar: said.get(l.id) ?? l.ar })) };
}
