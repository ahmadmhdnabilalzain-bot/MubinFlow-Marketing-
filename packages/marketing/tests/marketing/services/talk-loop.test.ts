// A talk between agents ends only when the one who opened it confirms:
// consult and escalation, through the tool host.
import { describe, expect, it } from "vitest";
import { marketingConsultSteps, marketingTalkHold }
  from "../../../src/marketing";
import { CLIENT, handOversOf, m2aRig, runFor } from "./m2a-kit";

type Rig = Awaited<ReturnType<typeof m2aRig>>;
type Ans = { ok: boolean; message: string; output?: any };
const call = async (h: { call(n: string, i: unknown): Promise<unknown> },
  tool: string, more: object = {}) =>
  (await h.call(tool, { client: CLIENT, ...more })) as Ans;
const Q = "Which tone suits a Ramadan offer?";

const talkOf = async (r: Rig, id: string) => {
  const t = await r.ports.store.get(CLIENT, "consult", id);
  if (!t.ok) throw new Error(t.message);
  return t.record;
};
/** The host of the task where `agent` makes its next move of a talk. */
async function moveOf(r: Rig, id: string, agent: string) {
  const c = await talkOf(r, id);
  const at = agent === c.asker ? c.askerTask : c.consultTask;
  const t = await r.ports.store.get(CLIENT, "task", at);
  if (!t.ok) throw new Error(`no task for ${agent}: ${t.message}`);
  expect(t.record.agent).toBe(agent);
  return { task: t.record, host: r.tools.forRun({ client: CLIENT,
    agent: agent as never, task: t.record, step: { kind: "start",
      artifact: t.record.artifact, version: 1, by: agent } as never }) };
}
const answer = async (r: Rig, id: string, by: string, text: string) =>
  call((await moveOf(r, id, by)).host, "consult_answer",
    { consult: id, answer: text });
const close = async (r: Rig, id: string, by: string, settled: boolean,
  words = "I go on warm.") => call((await moveOf(r, id, by)).host,
  "talk_close", { talk: id, settled, words });
const done = (h: Awaited<ReturnType<typeof runFor>>) =>
  call(h.host, "task_update", { task: h.task.id, status: "done" });

async function asked(r: Rig) {
  const h = await runFor(r, "copywriter", "start", "copy-deliverable");
  const a = await call(h.host, "consult",
    { to: "marketing-strategist", question: Q });
  expect(a.ok, a.message).toBe(true);
  return { h, id: a.output.consult as string };
}

describe("consult: no end without the asker's confirmation", () => {
  it("refuses the asker's finish after the answer, then frees it",
    async () => {
      const r = await m2aRig();
      const { h, id } = await asked(r);
      expect((await answer(r, id, "marketing-strategist", "Warm.")).ok)
        .toBe(true);
      expect((await talkOf(r, id)).state).toBe("answered");
      const no = await done(h);
      expect(no.ok).toBe(false);
      expect(no.message).toContain(id);
      expect(no.message).toContain("talk_close");
      expect((await marketingTalkHold(r.ports.store, CLIENT)))
        .toContain(id);
      const c = await close(r, id, "copywriter", true);
      expect(c.ok, c.message).toBe(true);
      expect((await talkOf(r, id)).state).toBe("confirmed");
      expect((await done(h)).ok).toBe(true);
      expect(await marketingTalkHold(r.ports.store, CLIENT)).toBeNull();
    });
  it("lets the colleague neither confirm nor leave without answering",
    async () => {
      const r = await m2aRig();
      const { id } = await asked(r);
      const c = await moveOf(r, id, "marketing-strategist");
      const left = await call(c.host, "task_update",
        { task: c.task.id, status: "done" });
      expect(left.ok).toBe(false);
      await answer(r, id, "marketing-strategist", "Warm.");
      const mine = await call(c.host, "talk_close",
        { talk: id, settled: true, words: "Mine." });
      expect(mine.ok).toBe(false);
    });
  it("asks again in the same talk and both see it whole", async () => {
    const r = await m2aRig();
    const { h, id } = await asked(r);
    await answer(r, id, "marketing-strategist", "Warm.");
    const a = await close(r, id, "copywriter", false, "Warm how?");
    expect(a.ok, a.message).toBe(true);
    const c = await moveOf(r, id, "marketing-strategist");
    for (const w of [Q, "Warm.", "Warm how?"]) {
      expect(c.task.todo).toContain(w);
    }
    const out = await done(h);
    expect(out.ok).toBe(false);
    expect(out.message).toContain(`consult ${id}`);
    expect(await marketingTalkHold(r.ports.store, CLIENT)).toContain(id);
  });
  it("goes up after three rounds, and both confirm the ruling",
    async () => {
      const r = await m2aRig();
      const { id } = await asked(r);
      for (let n = 1; n <= 3; n += 1) {
        await answer(r, id, "marketing-strategist", `Answer ${n}.`);
        const a = await close(r, id, "copywriter", false, `No ${n}.`);
        expect(a.ok, a.message).toBe(true);
      }
      const ruler = (await talkOf(r, id)).ruler!;
      expect(ruler).toBeDefined();
      expect((await answer(r, id, ruler, "Warm, final.")).ok).toBe(true);
      const no = await close(r, id, "copywriter", false, "Still no.");
      expect(no.ok).toBe(false);
      expect((await close(r, id, "copywriter", true)).ok).toBe(true);
      expect((await talkOf(r, id)).state).toBe("answered");
      expect((await close(r, id, "marketing-strategist", true)).ok)
        .toBe(true);
      expect((await talkOf(r, id)).state).toBe("confirmed");
    });
  it("takes up a talk whose run was lost", async () => {
    const r = await m2aRig();
    const { h, id } = await asked(r);
    const c = await moveOf(r, id, "marketing-strategist");
    const t = await r.ports.store.get(CLIENT, "task", c.task.id);
    if (t.ok) await r.ports.store.replace(CLIENT, "task",
      { ...t.record, state: "failed" }, t.version);
    const steps = await marketingConsultSteps(r.ports.store, CLIENT,
      h.task.period!);
    expect(steps.map((s) => [s.key, s.by]))
      .toContainEqual([id, "marketing-strategist"]);
  });
  it("leaves a record from before today blocking nothing", async () => {
    const r = await m2aRig();
    await r.ports.store.create(CLIENT, "consult", { id: "old-1",
      client: CLIENT, asker: "copywriter", to: "marketing-strategist",
      askerTask: "t-old", consultTask: "t-old2", n: 1, question: Q,
      state: "answered", answer: "Warm.",
      askedAt: "2026-12-01T00:00:00Z",
      answeredAt: "2026-12-01T01:00:00Z" });
    expect(await marketingTalkHold(r.ports.store, CLIENT)).toBeNull();
  });
});

describe("escalation to an agent: the raiser confirms", () => {
  it("is a talk the raiser closes after the answer", async () => {
    const r = await m2aRig();
    const h = await runFor(r, "copywriter", "start", "copy-deliverable");
    const e = await call(h.host, "escalate", { to: "creative-director",
      reason: "conflict", summary: "Two directions disagree.",
      urgent: false });
    expect(e.ok, e.message).toBe(true);
    const id = e.output.talk as string;
    expect((await answer(r, id, "creative-director", "Take the first."))
      .ok).toBe(true);
    expect(await marketingTalkHold(r.ports.store, CLIENT)).toContain(id);
    expect((await close(r, id, "copywriter", true)).ok).toBe(true);
    expect(await marketingTalkHold(r.ports.store, CLIENT)).toBeNull();
  });
});

// The same through the orchestrator, the agents played by a script.
async function walk(confirms: boolean) {
  let asked = false;
  const results: unknown[] = [];
  const r = await m2aRig({ script: (t) => {
    // the hand-overs a task names are confirmed first (channel of A)
    const handed = handOversOf(t);
    if (handed.length > 0 && !t.todo.startsWith("You asked")) {
      return { calls: handed } as never;
    }
    if (t.artifact === "consult") {
      return { calls: [{ tool: "consult_answer", input: { client: CLIENT,
        consult: t.key, answer: "Warm." } }] } as never;
    }
    if (t.todo.startsWith("You asked")) {
      const talk = /Talk "([^"]+)"/.exec(t.todo)![1];
      return { calls: confirms ? [{ tool: "talk_close", input: {
        client: CLIENT, talk, settled: true, words: "Warm it is." } }]
        : [] } as never;
    }
    if (asked) return { calls: [] } as never;
    asked = true;
    return { calls: [{ tool: "consult", input: { client: CLIENT,
      to: t.agent === "copywriter" ? "marketing-strategist"
        : "copywriter", question: Q } }] } as never;
  } });
  await (await import("./m2a-kit")).askAsClient(r,
    "00000000-0000-4000-8000-0000000000a1");
  const w = await r.make().runClient({ client: CLIENT,
    period: "2026-12-01-31d" });
  expect(w.ok).toBe(true);
  const l = await r.ports.store.list(CLIENT, "consult");
  results.push(...(l.ok ? l.records.filter((x) => x.record.channel
    === "consult").map((x) => x.record.state) : []));
  return { r, states: results,
    hold: await marketingTalkHold(r.ports.store, CLIENT) };
}

describe("consult: through the orchestrator", () => {
  it("ends confirmed and holds nothing", async () => {
    const w = await walk(true);
    expect(w.states).toEqual(["confirmed"]);
    expect(w.hold).toBeNull();
  });
  it("withheld, stays answered and holds delivery", async () => {
    const w = await walk(false);
    expect(w.states).toEqual(["answered"]);
    expect(w.hold).toContain("waits for");
  });
});
