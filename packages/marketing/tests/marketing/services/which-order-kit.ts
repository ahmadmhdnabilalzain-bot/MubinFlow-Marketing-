// Two orders holding the same kind of document, and a walk whose
// onboarding step reads it before it can do its work.
import { marketingAnswerAlarm }
  from "../../../src/marketing/services/figures-learning";
import { marketingTalksTakeUp }
  from "../../../src/marketing/services/talks-take-up";
import {
  CLIENT, PERIOD, m2aRig, scriptOf, storeDoc, type M2aRig,
} from "./m2a-kit";

const AT = "2026-12-06T09:00:00.000Z";
export const J = ["C-0001-J001", "C-0001-J002"] as const;
const DOC = "sop";
const step = (t: { agent: string; artifact: string }) =>
  t.agent === "client-onboarding" && t.artifact === "access-checklist";

export async function walking() {
  let runs = 0;
  const r = await m2aRig({ script: (t) => {
    const all = scriptOf(t);
    if (!step(t)) return all;
    runs += 1;
    const read = { tool: "artifact_read", input: { client: CLIENT,
      artifact: DOC } };
    return { ...all, calls: [read, ...t.jobNumber === undefined ? []
      : all.calls.map((c) => c.tool !== "artifact_submit" ? c : { ...c,
        input: { ...c.input as object, used: [{
          ref: { artifact: DOC, version: 1 },
          words: "Kept to the rule it states." }] } })] as typeof all.calls };
  } });
  for (const [i, job] of J.entries()) {
    await r.ports.store.create(CLIENT, "job", { client: CLIENT, number: job,
      n: i + 1, kind: "other", title: job, openedAt: AT,
      openedBy: { kind: "system", id: "test" } } as never);
    await storeDoc(r, DOC, 1, "signed-off", { signOff: {
      by: "managing-director", date: "2026-12-06" } }, CLIENT, true,
    undefined, { jobNumber: job, key: `2026-W${49 + i}` });
  }
  const task = async () => {
    const l = await r.ports.store.list(CLIENT, "task", (t) => step(t));
    if (!l.ok || !l.records[0]) throw new Error("no such step was made");
    return l.records[0].record;
  };
  const walk = () => r.make({}).runClient({ client: CLIENT,
    period: PERIOD });
  // a day or more on: what the walk's pass does with a resting row
  const later = (days: number) => marketingTalksTakeUp(r.ports.store,
    CLIENT, new Date(Date.parse(AT) + 86_400_000 * (days + 30))
      .toISOString());
  return { r, walk, later, task, runs: () => runs };
}

export const rows = async (r: M2aRig) => {
  const l = await r.ports.store.list(CLIENT, "alarm");
  return l.ok ? l.records.map((x) => x.record)
    .filter((a) => a.subject.startsWith("which-order")) : [];
};

export const answer = async (r: M2aRig, words: string) => {
  const open = (await rows(r)).find((a) => !a.answer && !a.closedAt)!;
  const got = await r.ports.store.transaction(CLIENT, async (tx) => {
    const w = await marketingAnswerAlarm(tx, CLIENT, "talk-held",
      open.subject, AT, "account-manager", { kind: "action", words });
    return { ok: true as const, w };
  });
  if (!got.ok || !got.w.ok) throw new Error(JSON.stringify(got));
};

export const closeJob = async (r: M2aRig, job: string) => {
  const done = await r.ports.store.create(CLIENT, "job-history", {
    client: CLIENT, jobNumber: job, seq: 1, at: AT, kind: "closed",
  what: "closed",
    by: { kind: "system", id: "test" } } as never);
  if (!done.ok) throw new Error(done.message);
};
