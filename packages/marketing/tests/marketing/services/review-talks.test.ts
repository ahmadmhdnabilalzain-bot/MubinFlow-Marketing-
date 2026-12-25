// Review of the closed loops: each case here is a road by which a talk
// could end without its opener, or stay open for ever.
import { marketingTalkWaits } from "@payroll/engine/marketing";
import { describe, expect, it } from "vitest";
import {
  marketingConsultSteps, marketingLogEvent, marketingOpenJob,
} from "../../../src/marketing";
import { marketingTalksTakeUp }
  from "../../../src/marketing/services/talks-take-up";
import { marketingTalkGate }
  from "../../../src/marketing/services/talks";
import { CLIENT, PERIOD, m2aRig, runFor, storeDoc } from "./m2a-kit";
import { asked, call, talkOf, type Rig } from "./talk-kit";

const AT = "2026-12-06T09:00:00.000Z";
const taskOf = async (r: Rig, id: string) => {
  const t = await r.ports.store.get(CLIENT, "task", id);
  if (!t.ok) throw new Error(t.message);
  return t;
};
const setState = async (r: Rig, id: string, state: string) => {
  const t = await taskOf(r, id);
  await r.ports.store.replace(CLIENT, "task",
    { ...t.record, state: state as never }, t.version);
};
const handOvers = async (r: Rig) => {
  const l = await r.ports.store.list(CLIENT, "consult",
    (c) => c.channel === "hand-over");
  return l.ok ? l.records.map((x) => x.record) : [];
};
const escalated = async (r: Rig, agent: string, to: string) => {
  const h = await runFor(r, agent, "start", "copy-deliverable");
  const a = await call(h.host, "escalate", { to, reason: "conflict",
    summary: "Two rules disagree.", urgent: false });
  return { h, a };
};
const canceller = (r: Rig) =>
  runFor(r, "project-manager", "start", "project-plan");

describe("a talk never stays open for ever", () => {
  it("cancelling the task asked in asks the opener, never closes",
    async () => {
      const r = await m2aRig();
      const { a } = await escalated(r, "copywriter", "creative-director");
      const id = a.output.talk as string;
      const pm = await canceller(r);
      const c = await call(pm.host, "task_update",
        { task: id, status: "cancelled", note: "not needed" });
      expect(c.ok, c.message).toBe(true);
      const talk = await talkOf(r, id);
      expect(talk.state).toBe("answered");
      expect(talk.turns.at(-1)).toMatchObject({ kind: "cancel" });
      const t = (await taskOf(r, talk.askerTask)).record;
      // the opener's own task still runs: it confirms from there
      expect([t.agent, t.state]).toEqual(["copywriter", "running"]);
      expect(marketingTalkWaits(talk)).toEqual(["copywriter"]);
    });

  it("cancelling a receiver's task asks it to confirm its hand-overs",
    async () => {
      const r = await m2aRig();
      await storeDoc(r, "creative-direction", 1, "signed-off",
        { signOff: { by: "account-manager", date: "2026-12-06" } });
      const orch = await import(
        "../../../src/marketing/services/orchestrator-tasks");
      const view = { client: CLIENT, period: PERIOD, docs: [], have: [
        { artifact: "creative-direction", version: 1 }] };
      const made = await orch.marketingEnsureTask(r.ports.store, CLIENT,
        { kind: "start", artifact: "copy-deliverable" as never, version: 1,
          period: PERIOD, by: "copywriter" } as never, view as never, AT);
      expect(made.ok).toBe(true);
      const [h] = await handOvers(r);
      const id = (made as any).outcome.task.id as string;
      const pm = await canceller(r);
      const c = await call(pm.host, "task_update",
        { task: id, status: "cancelled", note: "dropped" });
      expect(c.ok, c.message).toBe(true);
      const t = (await handOvers(r))[0]!;
      expect(t.state, "nobody confirmed for the receiver").toBe(h!.state);
      const move = (await taskOf(r, t.askerTask)).record;
      expect([move.agent, move.artifact, move.state])
        .toEqual(["copywriter", "consult", "queued"]);
    });

  it("an opener whose task ended before confirming is asked again",
    async () => {
      const r = await m2aRig();
      const { h, a } = await escalated(r, "copywriter",
        "creative-director");
      const id = a.output.talk as string;
      const talk = await talkOf(r, id);
      const host = r.tools.forRun({ client: CLIENT,
        agent: "creative-director" as never,
        task: (await taskOf(r, talk.consultTask)).record,
        step: { kind: "start", artifact: "escalation", version: 1,
          by: "creative-director" } as never });
      const ans = await call(host, "consult_answer",
        { consult: id, answer: "Keep the second rule." });
      expect(ans.ok, ans.message).toBe(true);
      // the answer came while the asker ran, and the run then ended
      await setState(r, h.task.id, "done");
      expect(await marketingTalksTakeUp(r.ports.store, CLIENT, AT)).toBe(1);
      const t = (await taskOf(r, (await talkOf(r, id)).askerTask)).record;
      expect([t.agent, t.artifact, t.state])
        .toEqual(["copywriter", "consult", "queued"]);
      expect(await marketingTalksTakeUp(r.ports.store, CLIENT, AT)).toBe(0);
    });

  it("a talk asked in one period is still run in the next", async () => {
    const r = await m2aRig();
    const { id } = await asked(r);
    const steps = await marketingConsultSteps(r.ports.store, CLIENT,
      "2027-01-01-31d");
    expect(steps.map((s) => [s.by, s.key]))
      .toEqual([["marketing-strategist", id]]);
  });
});

describe("nobody confirms their own matter", () => {
  it("refuses an escalation to oneself", async () => {
    const r = await m2aRig();
    const { a } = await escalated(r, "copywriter", "copywriter");
    expect(a.ok).toBe(false);
    expect(a.message).toMatch(/yourself/);
  });
});

describe("a fault never counts as confirmed", () => {
  it("holds the task where the talks cannot be read", async () => {
    const r = await m2aRig();
    const h = await runFor(r, "copywriter", "start", "copy-deliverable");
    const broken = { ...r.ports.store, list: async (c: string,
      col: string, f?: never) => col === "consult"
      ? { ok: false, code: "failed", message: "down" }
      : r.ports.store.list(c as never, col as never, f) };
    expect(await marketingTalkGate(broken as never, h.task))
      .toMatch(/could not be read/);
  });
});

describe("no job closes with a talk open", () => {
  async function jobWithTalk(kind: string) {
    const r = await m2aRig();
    const env = { store: r.ports.store, now: () => AT };
    await r.ports.store.create("mubinflow-operator", "client-number", {
      client: "mubinflow-operator", n: 42, owner: CLIENT, at: AT });
    await r.ports.store.create(CLIENT, "client-file", { client: CLIENT,
      number: "C-0042", strict: false, createdAt: AT });
    const j = await marketingOpenJob(env, { client: CLIENT, kind,
      title: "Offer", by: { kind: "system", id: "test" } });
    if (!j.ok) throw new Error(j.message);
    const job = j.job.number;
    const h = await runFor(r, "copywriter", "start", "copy-deliverable");
    const t = await taskOf(r, h.task.id);
    const task = { ...t.record, jobNumber: job };
    await r.ports.store.replace(CLIENT, "task", task, t.version);
    const host = r.tools.forRun({ client: CLIENT, task, step: h.step,
      agent: "copywriter" as never });
    const a = await call(host, "consult",
      { to: "marketing-strategist", question: "Which tone?" });
    expect(a.ok, a.message).toBe(true);
    return { env, job };
  }
  const event = (job: string, kind: string, silence?: true) => ({
    client: CLIENT, job, by: { kind: "system" as const, id: "test" },
    kind: kind as never, ref: "r", what: "x",
    ...(silence ? { silence } : {}) });

  for (const [name, kind, silence] of [["delivered", "delivered", false],
    ["closed", "closed", false], ["closed for silence", "closed", true]] as
    const) {
    it(`refuses a job marked ${name}`, async () => {
      const { env, job } = await jobWithTalk("social");
      const a = await marketingLogEvent(env,
        event(job, kind, silence || undefined));
      expect(a.ok).toBe(false);
      expect(a.ok ? "" : a.message).toMatch(/not confirmed/);
    });
  }
});
