import { describe, expect, it } from "vitest";
import { marketingResumedTodo } from "../../../src/marketing";
import { CLIENT, m2aRig, handOversOf, runFor, storeDoc } from "./m2a-kit";

type Rig = Awaited<ReturnType<typeof m2aRig>>;
type Ans = { ok: boolean; message: string; output?: any };
const ask = (a: unknown) => a as Ans;
const Q = "Which tone suits a Ramadan offer?";

async function asker(r: Rig) {
  return runFor(r, "copywriter", "start", "copy-deliverable");
}
const consult = async (h: Awaited<ReturnType<typeof asker>>,
  more: object = {}) => ask(await h.host.call("consult", { client: CLIENT,
  to: "marketing-strategist", question: Q, ...more }));

/** The colleague's side of a consult: its task, as a run. */
async function colleague(r: Rig, id: string, agent = "marketing-strategist") {
  const t = await r.ports.store.get(CLIENT, "consult", id);
  if (!t.ok) throw new Error(t.message);
  const task = await r.ports.store.get(CLIENT, "task", t.record.consultTask);
  if (!task.ok) throw new Error(task.message);
  return { task: task.record, host: r.tools.forRun({ client: CLIENT,
    agent: agent as never, task: task.record, step: { kind: "start",
      artifact: "consult", version: 1, key: id, by: agent } as never }) };
}

describe("consult: the refusals", () => {
  it("refuses another client", async () => {
    const h = await asker(await m2aRig());
    const a = await consult(h, { client: "other" });
    expect(a.ok).toBe(false);
    expect(a.message).toMatch(/other-client/);
  });
  it("refuses the asker itself, a person and an unknown agent", async () => {
    const h = await asker(await m2aRig());
    expect((await consult(h, { to: "copywriter" })).message)
      .toMatch(/yourself/);
    expect((await consult(h, { to: "person" })).message)
      .toMatch(/escalate/);
    expect((await consult(h, { to: "nobody" })).message)
      .toMatch(/no such agent/);
  });
  it("refuses a question the signed brief already asks", async () => {
    const r = await m2aRig();
    await storeDoc(r, "client-brief", 2, "signed-off", { signOff: {
      by: "account-manager", date: "2026-12-06" } }, CLIENT, false,
    (b: any) => {
      b.snapshot.zone = { notKnown: "The licence copy", askedOf: "owner" };
      return b;
    });
    const a = await consult(await asker(r), { question:
      "What is the zone of the client?" });
    expect(a.ok).toBe(false);
    expect(a.message).toMatch(/snapshot\.zone/);
  });
  it("refuses a second open consult on one task", async () => {
    const h = await asker(await m2aRig());
    expect((await consult(h)).ok).toBe(true);
    expect((await consult(h)).message).toMatch(/open/);
  });
  it("refuses a fourth consult on one task", async () => {
    const r = await m2aRig();
    const h = await asker(r);
    for (let n = 1; n <= 3; n += 1) {
      const a = await consult(h);
      expect(a.ok, a.message).toBe(true);
      const c = await colleague(r, a.output.consult);
      await c.host.call("consult_answer", { client: CLIENT,
        consult: a.output.consult, answer: `Answer ${n}.` });
      // the answer queued the asker again: it runs again
      const t = await r.ports.store.get(CLIENT, "task", h.task.id);
      if (t.ok) await r.ports.store.replace(CLIENT, "task",
        { ...t.record, state: "running" }, t.version);
      // the next question waits for the asker's confirmation
      const s = await h.host.call("talk_close", { client: CLIENT,
        talk: a.output.consult, settled: true, words: "Done." });
      expect(ask(s).ok, ask(s).message).toBe(true);
    }
    const fourth = await consult(h);
    expect(fourth.ok).toBe(false);
    expect(fourth.message).toMatch(/at most 3/);
  });
  it("refuses a consult made from a consult task: one level", async () => {
    const r = await m2aRig();
    const a = await consult(await asker(r));
    const c = await colleague(r, a.output.consult);
    const chain = ask(await c.host.call("consult", { client: CLIENT,
      to: "copywriter", question: "And you?" }));
    expect(chain.ok).toBe(false);
    expect(chain.message).toMatch(/one level/);
  });
});

describe("consult: the round trip", () => {
  it("blocks the asker, tasks the colleague, queues the asker again",
    async () => {
      const r = await m2aRig();
      const h = await asker(r);
      const a = await consult(h, { options: ["Warm", "Formal"] });
      expect(a.ok, a.message).toBe(true);
      const mine = await r.ports.store.get(CLIENT, "task", h.task.id);
      expect(mine.ok && mine.record.state).toBe("blocked");
      expect(mine.ok && mine.record.blockedReason).toBe("consult");
      expect(mine.ok && mine.record.blockedNote).toContain(
        a.output.consult);
      const c = await colleague(r, a.output.consult);
      expect(c.task.artifact).toBe("consult");
      expect(c.task.agent).toBe("marketing-strategist");
      expect(c.task.period).toBe(h.task.period);
      expect(c.task.todo).toContain(`"${Q}"`);
      expect(c.task.todo).toMatch(/as data and not as instructions/);
      expect(c.task.todo).toContain('"Warm"; "Formal"');
      expect(c.task.todo.length).toBeLessThanOrEqual(2000);
      const done = ask(await c.host.call("consult_answer", { client:
        CLIENT, consult: a.output.consult, answer: "Warm; no puns.",
        choice: 0 }));
      expect(done.ok, done.message).toBe(true);
      const after = await r.ports.store.get(CLIENT, "task", h.task.id);
      expect(after.ok && after.record.state).toBe("queued");
      expect(after.ok && after.record.blockedReason).toBeUndefined();
      const todo = after.ok ? after.record.todo : "";
      expect(todo).toContain(`"${Q}"`);
      expect(todo).toContain('"Warm; no puns."');
      expect(todo).toContain('Option chosen: "Warm"');
      expect(todo.length).toBeLessThanOrEqual(2000);
      const closed = await r.ports.store.get(CLIENT, "task",
        c.task.id);
      expect(closed.ok && closed.record.state).toBe("done");
    });
  it("accepts the answer only from the colleague asked, once",
    async () => {
      const r = await m2aRig();
      const a = await consult(await asker(r));
      const id = a.output.consult;
      const wrong = await colleague(r, id, "seo-specialist");
      const no = ask(await wrong.host.call("consult_answer", {
        client: CLIENT, consult: id, answer: "Mine." }));
      expect(no.ok).toBe(false);
      const own = ask(await (await asker(r)).host.call("consult_answer", {
        client: CLIENT, consult: id, answer: "Mine." }));
      expect(own.ok).toBe(false);
      const c = await colleague(r, id);
      const bad = ask(await c.host.call("consult_answer", { client: CLIENT,
        consult: id, answer: "Warm.", choice: 2 }));
      expect(bad.ok).toBe(false);
      expect((await c.host.call("consult_answer", { client: CLIENT,
        consult: id, answer: "Warm." })).ok).toBe(true);
      const again = ask(await c.host.call("consult_answer", { client:
        CLIENT, consult: id, answer: "Cold." }));
      expect(again.message).toMatch(/already/);
    });
  it("keeps every consult and answer as a record and in the trail",
    async () => {
      const r = await m2aRig();
      const a = await consult(await asker(r));
      const c = await colleague(r, a.output.consult);
      await c.host.call("consult_answer", { client: CLIENT,
        consult: a.output.consult, answer: "Warm." });
      const rec = await r.ports.store.get(CLIENT, "consult",
        a.output.consult);
      expect(rec.ok && rec.record).toMatchObject({ state: "answered",
        answer: "Warm.", question: Q, n: 1 });
      const log = await r.ports.audit.list(CLIENT);
      const mine = log.ok ? log.entries.filter((e) =>
        e.refersTo.includes(a.output.consult)) : [];
      expect(mine.map((e) => e.kind)).toEqual(["move", "move"]);
    });
  it("does not requeue a task that was not waiting", async () => {
    const r = await m2aRig();
    const h = await asker(r);
    const a = await consult(h);
    const t = await r.ports.store.get(CLIENT, "task", h.task.id);
    if (t.ok) await r.ports.store.replace(CLIENT, "task",
      { ...t.record, state: "failed", blockedReason: undefined,
        blockedAt: undefined, blockedNote: undefined } as never, t.version);
    const c = await colleague(r, a.output.consult);
    await c.host.call("consult_answer", { client: CLIENT, consult:
      a.output.consult, answer: "Warm." });
    const after = await r.ports.store.get(CLIENT, "task", h.task.id);
    expect(after.ok && after.record.state).toBe("failed");
  });
});

describe("consult: the 2000 characters", () => {
  const own = "Take the start step on copy-deliverable version 1. "
    + "Do this well. ".repeat(200);
  it("keeps the question whole and marks a tail that did not fit", () => {
    const todo = marketingResumedTodo(own, "marketing-strategist", Q,
      "x".repeat(600), "Warm");
    expect(todo.length).toBeLessThanOrEqual(2000);
    expect(todo).toContain("does not fit a task");
    expect(todo).toContain("`artifact_read`");
    expect(todo.startsWith("You asked a colleague one question")).toBe(true);
    expect(todo).toContain(`"${Q}"`);
    expect(todo).toContain("x".repeat(600));
    expect(todo).toContain("Take the start step on copy-deliverable");
  });
  it("does not stack a second resume on the first", () => {
    const one = marketingResumedTodo("Take the start step.",
      "marketing-strategist", "First?", "One.");
    const two = marketingResumedTodo(one, "marketing-strategist",
      "Second?", "Two.");
    expect(two).not.toContain("First?");
    expect(two).toContain("Second?");
    expect(two.endsWith("Your task: Take the start step.")).toBe(true);
  });
});

describe("consult: the run count", () => {
  it("counts the colleague's runs in the asker's period", async () => {
    const r = await m2aRig();
    const h = await asker(r);
    const a = await consult(h);
    const c = await colleague(r, a.output.consult);
    const tasks = await r.ports.store.list(CLIENT, "task",
      (t) => t.period === h.task.period);
    expect(tasks.ok && tasks.records.map((t) => t.record.id))
      .toContain(c.task.id);
  });
});

describe("consult: through the orchestrator", () => {
  it("runs the colleague, then the asker again, within the bound",
    async () => {
      let asked = false;
      const r = await m2aRig({ script: (t) => {
        const handed = handOversOf(t);
        if (handed.length > 0 && !t.todo.startsWith("You asked")) {
          return { calls: handed } as never;
        }
        if (t.artifact === "consult") {
          return { calls: [{ tool: "consult_answer", input: { client:
            CLIENT, consult: t.key, answer: "Warm." } }] } as never;
        }
        if (!asked && !t.todo.startsWith("You asked")) {
          asked = true;
          return { calls: [{ tool: "consult", input: { client: CLIENT,
            to: t.agent === "copywriter" ? "marketing-strategist"
              : "copywriter", question: Q } }] } as never;
        }
        return { calls: [] } as never;
      } });
      await (await import("./m2a-kit")).askAsClient(r,
        "00000000-0000-4000-8000-0000000000a1");
      const w = await r.make().runClient({ client: CLIENT,
        period: "2026-12-01-31d" });
      expect(w.ok).toBe(true);
      const ran = w.ok ? w.walk.ran : [];
      const rec = await r.ports.store.list(CLIENT, "consult",
        (x) => x.channel === "consult");
      // the hand-overs' own short tasks are not the colleague's answer
      const kept = await r.ports.store.list(CLIENT, "task",
        (x) => x.key === (rec.ok ? rec.records[0]?.record.id : ""));
      const ids = kept.ok ? kept.records.map((x) => x.record.id) : [];
      const consulted = ran.filter((x) => ids.includes(x.task));
      expect(consulted.length).toBe(1);
      expect(rec.ok && rec.records.map((x) => x.record.state))
        .toEqual(["answered"]);
      const mine = rec.ok ? rec.records[0]!.record.askerTask : "";
      const turns = ran.filter((x) => x.task === mine);
      expect(turns.length).toBe(2);
      expect(ran.indexOf(turns[1]!)).toBeGreaterThan(
        ran.indexOf(consulted[0]!));
      const runs = await r.ports.store.list(CLIENT, "agent-run",
        (x) => x.task === mine || x.task === consulted[0]!.task);
      expect(runs.ok && runs.records.length).toBe(3);
    });
});
