// A talk that belongs to an order names it: the number is carried by
// code from the task or the document, never guessed.
import { afterEach, describe, expect, it } from "vitest";
import { marketingReadView } from "../../../src/marketing";
import { marketingEnsureTask }
  from "../../../src/marketing/services/orchestrator-tasks";
import { CLIENT, PERIOD, RIG, m2aRig, runFor, storeDoc }
  from "./m2a-kit";
import { block, review, rigB, talks } from "./talk-share-b-kit";
import { call, talkOf } from "./talk-kit";

const JOB = "C-0001-J001";
const AT = "2026-12-06T09:00:00.000Z";
afterEach(() => { delete RIG.job; });

const taskOf = async (r: Awaited<ReturnType<typeof m2aRig>>,
  artifact: string) => {
  const l = await r.ports.store.list(CLIENT, "task",
    (t) => t.artifact === artifact);
  if (!l.ok) throw new Error(l.message);
  return l.records[0]!.record;
};

describe("the order a talk belongs to", () => {
  it("is carried to the task the walk makes from the order's work",
    async () => {
      RIG.job = JOB;
      const r = await m2aRig();
      await storeDoc(r, "creative-direction", 1, "signed-off",
        { signOff: { by: "account-manager", date: "2026-12-06" } });
      const v = await marketingReadView(r.ports, r.ports.store, CLIENT,
        PERIOD);
      if (!v.ok) throw new Error(v.message);
      await marketingEnsureTask(r.ports.store, CLIENT, { kind: "review",
        artifact: "creative-direction", version: 1, period: PERIOD,
        by: "creative-director" } as never, v.view, AT);
      expect((await taskOf(r, "creative-direction")).jobNumber).toBe(JOB);
    });
  it("is on a review point's talk, from the document", async () => {
    RIG.job = JOB;
    const r = await rigB();
    delete RIG.job;
    const a = await review(r, 1, { points: [block("p-1")] });
    expect(a.ok, a.message).toBe(true);
    expect((await talks(r, "review-point"))[0]!.jobNumber).toBe(JOB);
  });
  it("is on an escalation's talk and on the task it makes", async () => {
    RIG.job = JOB;
    const r = await m2aRig();
    const h = await runFor(r, "copywriter", "start", "copy-deliverable");
    const e = await call(h.host, "escalate", { to: "creative-director",
      reason: "conflict", summary: "Two directions disagree.",
      urgent: false });
    const talk = await talkOf(r, e.output.talk as string);
    expect(talk.jobNumber).toBe(JOB);
    expect((await taskOf(r, "escalation")).jobNumber).toBe(JOB);
  });
});
