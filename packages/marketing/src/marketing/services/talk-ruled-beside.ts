// The words and the refused work of a ruling, handed to the seat beside
// its task (LEDGER 5ef): a task record holds 2,000 characters, so what a
// ruling says and what it refused are read from the talk on file when the
// task is run, whole. The task keeps its short form with the talk's name.

import type { MarketingConsult, MarketingTask } from "@payroll/contract";
import type { MarketingStoreOps } from "../ports";

const rulings = (t: MarketingConsult) =>
  [...new Set(t.turns.filter((x) => x.kind === "ruling")
    .map((x) => x.text))];

/** What the maker said before the ruling, and the document as it was
 * ruled on: the work that was refused. */
async function refused(store: MarketingStoreOps, t: MarketingConsult,
  task: MarketingTask): Promise<string[]> {
  const at = t.turns.map((x) => x.kind).lastIndexOf("ruling");
  const said = t.turns.slice(0, at).filter((x) => x.kind === "answer"
    && x.by === t.to).at(-1)?.text;
  if (t.ref?.artifact !== task.artifact) return said ? [said] : [];
  const docs = await store.list(t.client, "document", (d) =>
    d.envelope.artifact === task.artifact
    && d.envelope.version === task.version
    && (t.jobNumber === undefined || d.jobNumber === t.jobNumber));
  const doc = docs.ok ? docs.records[0]?.record : undefined;
  return [...doc ? [JSON.stringify(doc.body)] : [],
    ...said ? [said] : []];
}

/** What the run of `task` is handed beside it; "" where no talk on it was
 * ruled. The maker also gets the refused work. */
export async function marketingRuledBeside(store: MarketingStoreOps,
  task: MarketingTask): Promise<string> {
  const got = await store.list(task.client, "consult", (c) =>
    (c.consultTask === task.id || c.askerTask === task.id)
    && c.turns.some((x) => x.kind === "ruling"));
  if (!got.ok) return "";
  const out: string[] = [];
  for (const { record: t } of got.records) {
    const work = task.agent === t.to ? await refused(store, t, task) : [];
    out.push([`The manager's ruling on talk "${t.id}", whole:`,
      ...rulings(t), ...work.length ? ["The work that was refused:",
        ...work] : []].join("\n\n"));
  }
  return out.join("\n\n");
}
