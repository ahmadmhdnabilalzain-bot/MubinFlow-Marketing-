// The one talk turn that runs unpaid: the ruling and each side's confirm
// of an intake talk. Everything else stays behind the payment gate.
import { describe, expect, it } from "vitest";
import {
  marketingConsultSteps, marketingFreeTalkTurn, marketingSpendGate,
  marketingStepGate,
} from "../../../src/marketing";
import { marketingWatched }
  from "../../../src/marketing/services/intake-watch-talk";
import { CLIENT, m2aRig } from "./m2a-kit";
import { answer, close, talkOf } from "./talk-kit";

const ID = "watch-o1-1";
const AT = "2026-12-07T09:00:00.000Z";
const LATER = "2031-01-01-31d";
const BAD = { ok: false, lost: false, reason: "it asks again",
  words: "I have read it and this is my finding." };

/** The watch refuses twice: the talk goes up on a safe road. */
async function raised() {
  const r = await m2aRig();
  const run = { cur: { client: CLIENT, order: "o1" } as never, refused: 0 };
  await marketingWatched(r.ports.store, run, BAD, "Where?", AT);
  await marketingWatched(r.ports.store, run, BAD, "Where?", AT);
  return r;
}
type Rig = Awaited<ReturnType<typeof raised>>;

const taskOf = async (r: Rig, agent: string) => {
  const c = await talkOf(r, ID);
  return agent === c.asker ? c.askerTask : c.consultTask;
};
const tasks = async (r: Rig) => {
  const l = await r.ports.store.list(CLIENT, "task",
    (t) => t.key === ID);
  if (!l.ok) throw new Error(l.message);
  return l.records.map((x) => x.record);
};
/** The agents whose talk task may run while nothing is paid. */
const free = async (r: Rig) => {
  const out: string[] = [];
  for (const t of await tasks(r)) {
    if (await marketingFreeTalkTurn(r.ports.store, CLIENT, t.id)) {
      out.push(t.agent);
    }
  }
  return out.sort();
};
const change = async (r: Rig, more: object) => {
  const got = await r.ports.store.get(CLIENT, "consult", ID);
  if (!got.ok) throw new Error(got.message);
  const w = await r.ports.store.replace(CLIENT, "consult",
    { ...got.record, ...more } as never, got.version);
  if (!w.ok) throw new Error(w.message);
};

describe("a talk turn before payment", () => {
  it("lets the one ruling and each side's one confirm run", async () => {
    const r = await raised();
    expect(await free(r)).toEqual(["managing-director"]);
    await answer(r, ID, "managing-director", "Ask it once.");
    // no second ruling: the manager's task is free no longer
    expect(await free(r)).toEqual(["account-manager",
      "client-onboarding"]);
    await close(r, ID, "account-manager", true);
    expect(await free(r)).toEqual(["client-onboarding"]);
    await close(r, ID, "client-onboarding", true);
    expect((await talkOf(r, ID)).state).toBe("confirmed");
    expect(await free(r)).toEqual([]);
  });

  it("passes the step gate for that turn and no other work", async () => {
    const r = await raised();
    const gate = marketingSpendGate(r.ports.store);
    const may = async (artifact: string, task?: string) =>
      (await marketingStepGate(r.ports.store, gate, { client: CLIENT,
        period: LATER, artifact, ...(task ? { task } : {}) })).ok;
    expect(await may("consult", await taskOf(r, "managing-director")))
      .toBe(true);
    // a third side holds no turn
    expect(await may("consult", await taskOf(r, "account-manager")))
      .toBe(false);
    for (const artifact of ["consult", "client-brief", "content-calendar",
      "copy-deliverable"]) {
      expect(await may(artifact), artifact).toBe(false);
      expect(await may(artifact, "another-task"), artifact).toBe(false);
    }
  });

  it("is not widened by what a record says", async () => {
    const r = await raised();
    const good = await talkOf(r, ID);
    for (const more of [{ channel: "escalation" }, { channel: "consult" },
      { to: "copywriter" }, { asker: "operations-manager" },
      { ruler: "operations-manager" }, { ruler: undefined }]) {
      await change(r, { ...good, ...more });
      expect(await free(r), JSON.stringify(more)).toEqual([]);
    }
  });

  it("does not run a task that is no talk turn", async () => {
    const r = await raised();
    const id = await taskOf(r, "managing-director");
    const got = await r.ports.store.get(CLIENT, "task", id);
    if (!got.ok) throw new Error(got.message);
    expect(got.record.step).toBe("loop-talk-turn");
    await r.ports.store.replace(CLIENT, "task",
      { ...got.record, step: "start" }, got.version);
    expect(await marketingFreeTalkTurn(r.ports.store, CLIENT, id))
      .toBe(false);
  });

  it("is taken up by a walk of a later period", async () => {
    const r = await raised();
    const steps = await marketingConsultSteps(r.ports.store, CLIENT, LATER);
    expect(steps.map((s) => [s.by, s.period, s.key]))
      .toEqual([["managing-director", LATER, ID]]);
  });
});
