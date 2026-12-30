// What the side-by-side proofs share: a scripted model that takes a
// moment and counts how many runs are inside it, and a summary of a
// whole run to compare one at a time against four at a time.
import type { MarketingTask } from "@payroll/contract";
import type { ModelSession } from "@payroll/marketing-runner";
import { drive, type Stop } from "../src/driver";
import { openPilot, type Pilot } from "../src/host";
import { CLIENT, ROOT, answerAll, decisionsOf, pinnedClock, scripted } from "./kit";

export type Watch = { now: number; peak: number; held: string[];
  twice: string[] };

/** The scripted model, slowed, with a watch on who is inside. */
export function slowly(watch: Watch, ms = 30):
  (t: MarketingTask) => ModelSession {
  const inner = scripted();
  return (t) => ({ run: async (r) => {
    if (watch.held.includes(t.id)) watch.twice.push(t.id);
    watch.held.push(t.id);
    watch.now += 1;
    watch.peak = Math.max(watch.peak, watch.now);
    try {
      await new Promise((x) => setTimeout(x, ms));
      return await inner(t).run(r);
    } finally {
      watch.now -= 1;
      watch.held.splice(watch.held.indexOf(t.id), 1);
    }
  } });
}

export const newWatch = (): Watch => ({ now: 0, peak: 0, held: [],
  twice: [] });

const stamp = (v: unknown) => JSON.stringify(v).replace(
  /\d{4}-\d\d-\d\dT[\d:.]+(Z|[+-]\d\d:\d\d)/g, "T");

/** What a whole run ended with: documents, sign-offs, counters. */
export async function summary(p: Pilot) {
  const s = p.ports.store;
  const docs = await s.list(CLIENT, "document");
  const tasks = await s.list(CLIENT, "task");
  const runs = await s.list(CLIENT, "agent-run");
  const audit = await p.ports.audit.list(CLIENT);
  const verify = await p.ports.audit.verify(CLIENT);
  const entries = (audit as { entries?: { kind: string }[] }).entries ?? [];
  const count = (m: string[]) => m.reduce((a: Record<string, number>,
    k) => ({ ...a, [k]: (a[k] ?? 0) + 1 }), {});
  return {
    documents: docs.ok ? docs.records.map((r) => stamp({
      ...r.record.envelope,
      // which of two sources was filed first is chance side by side
      builtFrom: (r.record.envelope.builtFrom ?? [])
        .map((x) => stamp(x)).sort(),
      reviews: [...(r.record.envelope.reviews ?? [])]
        .map((x) => stamp(x)).sort() })).sort() : [],
    tasks: tasks.ok ? tasks.records.map((r) => `${r.record.id} ${
      r.record.state}`).sort() : [],
    runs: runs.ok ? runs.records.map((r) => `${r.record.task} ${
      r.record.state}`).sort() : [],
    cost: runs.ok ? runs.records.reduce((a, r) =>
      a + Number(r.record.actualCost), 0) : -1,
    auditKinds: count(entries.map((e) => e.kind)),
    auditIntact: JSON.stringify(verify),
    auditCount: entries.length,
  };
}

/** Drives a fresh folder to the end of what the owner's answers allow. */
export async function wholeRun(folder: string, parallel: number,
  watch: Watch, untilPerson = false) {
  // one clock for both runs: they are compared date for date
  const o = await openPilot({ folder, root: ROOT, parallel,
    session: slowly(watch), clock: pinnedClock() });
  if (!o.ok) throw new Error(o.message);
  let have = decisionsOf().decisions;
  let stop: Stop | undefined;
  for (let i = 0; i < 12; i += 1) {
    stop = await drive(o.pilot, decisionsOf({ decisions: have }),
      untilPerson ? { untilPerson } : {});
    const more = answerAll(stop.waiting, have);
    if (more.length === have.length) break;
    have = more;
  }
  const out = await summary(o.pilot);
  await o.pilot.close();
  return { stop, out };
}
