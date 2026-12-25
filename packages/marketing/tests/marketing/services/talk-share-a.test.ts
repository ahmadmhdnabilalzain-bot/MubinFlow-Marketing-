// Hand-overs (share A): each receiver in scope confirms the exact version
// it received, or asks back; only that ends it. Through the real tool
// host, walk and hold.
import { describe, expect, it } from "vitest";
import {
  marketingConsultSteps, marketingHandOverOpen, marketingHandOverSteps,
  marketingReadView, marketingReceivers, marketingTalkHold,
} from "../../../src/marketing";
import {
  CLIENT, PERIOD, askAsClient, handOversOf, m2aRig, scriptOf, storeDoc,
  walkAll, type M2aRig,
} from "./m2a-kit";

const DOC = "creative-direction";
const MAKER = "creative-director";
const AT = "2026-12-06T09:00:00.000Z";
const signed = { signOff: { by: "account-manager",
  date: "2026-12-06" } };
type Ans = { ok: boolean; message: string; output?: any };
type Host = { call(n: string, i: unknown): Promise<unknown> };
const call = async (h: Host, tool: string, more: object = {}) =>
  (await h.call(tool, { client: CLIENT, ...more })) as Ans;

async function view(r: M2aRig) {
  const v = await marketingReadView(r.ports, r.ports.store, CLIENT,
    PERIOD);
  if (!v.ok) throw new Error(v.message);
  return v.view;
}
const talks = async (r: M2aRig) => {
  const l = await r.ports.store.list(CLIENT, "consult",
    (c) => c.channel === "hand-over" && c.ref?.artifact === DOC);
  if (!l.ok) throw new Error(l.message);
  return l.records.map((x) => x.record);
};
const talkOf = async (r: M2aRig, to: string) =>
  (await talks(r)).find((t) => t.asker === to)!;

/** A signed-off creative direction, handed over. */
async function handed(version = 1) {
  const r = await m2aRig();
  await storeDoc(r, DOC, version, "signed-off", signed);
  expect(await marketingHandOverOpen(r.ports.store, await view(r), AT))
    .toBe(true);
  return r;
}

/** A task of `agent` built from that version, and its tool host. */
async function reading(r: M2aRig, agent: string, version = 1) {
  const task = { id: crypto.randomUUID(), client: CLIENT, agent: agent as never,
    artifact: "copy-deliverable" as never, step: "start" as const,
    version: 1, todo: "Write it.", period: PERIOD, createdAt: AT,
    builtFrom: [{ artifact: DOC as never, version }],
    state: "running" as const };
  await r.ports.store.create(CLIENT, "task", task);
  return { task, host: hostOf(r, task) };
}
const hostOf = (r: M2aRig, task: any) => r.tools.forRun({ client: CLIENT,
  agent: task.agent, task, step: { kind: "start",
    artifact: task.artifact, version: task.version,
    by: task.agent } as never });
/** The host of the task where `agent` makes its next move of a talk. */
async function moveOf(r: M2aRig, id: string, agent: string) {
  const c = await r.ports.store.get(CLIENT, "consult", id);
  if (!c.ok) throw new Error(c.message);
  const at = agent === c.record.asker ? c.record.askerTask
    : c.record.consultTask;
  const t = await r.ports.store.get(CLIENT, "task", at);
  if (!t.ok) throw new Error(`no task for ${agent}`);
  return { task: t.record, host: hostOf(r, t.record) };
}
const finish = (h: { host: Host; task: { id: string } }) =>
  call(h.host, "task_update", { task: h.task.id, status: "done" });
const close = (h: Host, id: string, settled: boolean,
  words = "Received and usable.") =>
  call(h, "talk_close", { talk: id, settled, words });

describe("hand-over: who receives", () => {
  it("is the catalogue's consumers in scope, never the maker", async () => {
    const r = await handed();
    const all = await talks(r);
    const to = all.map((t) => t.asker).sort();
    const v = await view(r);
    const doc = v.docs.find((d) => d.envelope.artifact === DOC)!;
    expect(to).toEqual([...marketingReceivers(doc, v.scope)].sort());
    expect(to).toContain("copywriter");
    expect(to).not.toContain(MAKER);
    expect(all.every((t) => t.to === MAKER && t.state === "answered"
      && t.ref?.version === 1)).toBe(true);
  });
  it("leaves out an agent the client's scope leaves out", async () => {
    const r = await handed();
    const v = await view(r);
    const doc = v.docs.find((d) => d.envelope.artifact === DOC)!;
    expect(marketingReceivers(doc, v.scope)).toContain("film-producer");
    expect(marketingReceivers(doc, [])).not.toContain("film-producer");
  });
  it("is not opened twice, and a new version is a new one", async () => {
    const r = await handed();
    const n = (await talks(r)).length;
    await marketingHandOverOpen(r.ports.store, await view(r), AT);
    expect((await talks(r)).length).toBe(n);
    await storeDoc(r, DOC, 2, "signed-off", signed);
    await marketingHandOverOpen(r.ports.store, await view(r), AT);
    const all = await talks(r);
    expect(all.length).toBe(2 * n);
    expect(all.filter((t) => t.ref?.version === 2).length).toBe(n);
  });
  it("opens nothing for a version not yet passed", async () => {
    const r = await m2aRig();
    await storeDoc(r, DOC, 1, "in-review");
    await marketingHandOverOpen(r.ports.store, await view(r), AT);
    expect(await talks(r)).toEqual([]);
  });
});

describe("hand-over: no end without the receiver's word", () => {
  it("blocks the reading task and delivery, then frees both", async () => {
    const r = await handed();
    const h = await reading(r, "copywriter");
    const t = await talkOf(r, "copywriter");
    const no = await finish(h);
    expect(no.ok).toBe(false);
    expect(no.message).toContain(t.id);
    expect(no.message).toContain("talk_close");
    expect(await marketingTalkHold(r.ports.store, CLIENT)).toContain(t.id);
    for (const x of await talks(r)) {
      if (x.asker === "copywriter") continue;
      const o = await reading(r, x.asker);
      expect((await close(o.host, x.id, true)).ok).toBe(true);
    }
    expect((await close(h.host, t.id, true)).ok).toBe(true);
    expect((await finish(h)).ok).toBe(true);
    expect((await talks(r)).every((x) => x.state === "confirmed"))
      .toBe(true);
  });
  it("takes a second confirmation of the same receiver as done",
    async () => {
      const r = await handed();
      const t = await talkOf(r, "copywriter");
      const a = await reading(r, "copywriter");
      const b = await reading(r, "copywriter");
      expect((await close(a.host, t.id, true)).ok).toBe(true);
      expect((await close(b.host, t.id, true)).ok).toBe(true);
      expect((await talkOf(r, "copywriter")).turns!.length).toBe(3);
    });
  it("lets nobody confirm for another", async () => {
    const r = await handed();
    const t = await talkOf(r, "copywriter");
    for (const who of ["graphic-designer", MAKER]) {
      const h = await reading(r, who);
      const a = await close(h.host, t.id, true);
      expect(a.ok, who).toBe(false);
    }
    expect((await talkOf(r, "copywriter")).state).toBe("answered");
  });
  it("asks back: the maker answers, the receiver's task waits and then "
    + "confirms", async () => {
    const r = await handed();
    const h = await reading(r, "copywriter");
    const t = await talkOf(r, "copywriter");
    const q = await close(h.host, t.id, false, "Which tone?");
    expect(q.ok, q.message).toBe(true);
    const held = await r.ports.store.get(CLIENT, "task", h.task.id);
    expect(held.ok && held.record.blockedReason).toBe("consult");
    const m = await moveOf(r, t.id, MAKER);
    expect(m.task.todo).toContain("Which tone?");
    expect((await call(m.host, "consult_answer",
      { consult: t.id, answer: "Warm." })).ok).toBe(true);
    const back = await r.ports.store.get(CLIENT, "task", h.task.id);
    expect(back.ok && back.record.state).toBe("queued");
    expect(back.ok && back.record.todo).toContain("Warm.");
    const c = hostOf(r, back.ok ? back.record : h.task);
    expect((await close(c, t.id, true)).ok).toBe(true);
    expect((await talkOf(r, "copywriter")).state).toBe("confirmed");
  });
  it("does not hold the maker's other work built on that version",
    async () => {
      const r = await handed();
      const h = await reading(r, "copywriter");
      const t = await talkOf(r, "copywriter");
      await close(h.host, t.id, false, "Which tone?");
      expect((await finish(await reading(r, MAKER))).ok).toBe(true);
    });
  it("waits for the client's approval before a short task", async () => {
    const r = await handed();
    const approval = [{ kind: "client-approve", artifact: DOC,
      version: 1, by: "client", period: PERIOD }];
    expect(await marketingHandOverSteps(r.ports.store, CLIENT, PERIOD,
      approval as never, AT)).toEqual([]);
  });
  it("goes up after three rounds and ends on both confirming", async () => {
    const r = await handed();
    let h = await reading(r, "copywriter");
    const id = (await talkOf(r, "copywriter")).id;
    for (let n = 1; n <= 3; n += 1) {
      const a = await close(h.host, id, false, `No ${n}.`);
      expect(a.ok, a.message).toBe(true);
      if (n === 3) break;
      const m = await moveOf(r, id, MAKER);
      await call(m.host, "consult_answer",
        { consult: id, answer: `Yes ${n}.` });
      const back = await moveOf(r, id, "copywriter");
      h = { task: back.task as never, host: back.host };
    }
    const ruler = (await talkOf(r, "copywriter")).ruler!;
    expect(ruler).toBeDefined();
    const m = await moveOf(r, id, ruler);
    expect((await call(m.host, "consult_answer",
      { consult: id, answer: "Warm, final." })).ok).toBe(true);
    const asker = await moveOf(r, id, "copywriter");
    expect((await close(asker.host, id, false, "Still no.")).ok)
      .toBe(false);
    expect((await close(asker.host, id, true)).ok).toBe(true);
    expect((await talkOf(r, "copywriter")).state).toBe("answered");
    const maker = await moveOf(r, id, MAKER);
    expect((await close(maker.host, id, true)).ok).toBe(true);
    expect((await talkOf(r, "copywriter")).state).toBe("confirmed");
  });
  it("takes up a maker's run that was lost", async () => {
    const r = await handed();
    const h = await reading(r, "copywriter");
    const id = (await talkOf(r, "copywriter")).id;
    await close(h.host, id, false, "Which tone?");
    const m = await moveOf(r, id, MAKER);
    const t = await r.ports.store.get(CLIENT, "task", m.task.id);
    if (t.ok) await r.ports.store.replace(CLIENT, "task",
      { ...t.record, state: "failed" }, t.version);
    const steps = await marketingConsultSteps(r.ports.store, CLIENT,
      PERIOD);
    expect(steps.map((s) => [s.key, s.by])).toContainEqual([id, MAKER]);
  });
  it("leaves a consult from before today blocking nothing", async () => {
    const r = await m2aRig();
    await r.ports.store.create(CLIENT, "consult", { id: "old-1",
      client: CLIENT, asker: "copywriter", to: MAKER, askerTask: "a",
      consultTask: "b", n: 1, question: "Which tone?", state: "answered",
      answer: "Warm.", askedAt: AT, answeredAt: AT });
    expect(await marketingTalkHold(r.ports.store, CLIENT)).toBeNull();
  });
});

describe("hand-over: the receiver with no task of its own", () => {
  const sweeps = async (r: M2aRig, steps: any[] = []) =>
    marketingHandOverSteps(r.ports.store, CLIENT, PERIOD, steps, AT);
  it("gets one short task for all that wait, once nothing else runs",
    async () => {
      const r = await handed();
      await storeDoc(r, "content-calendar", 1, "signed-off", signed);
      await marketingHandOverOpen(r.ports.store, await view(r), AT);
      const running = [{ kind: "start", artifact: "copy-deliverable",
        version: 1, by: "copywriter", period: PERIOD }];
      expect(await sweeps(r, running)).toEqual([]);
      const steps = await sweeps(r);
      const mine = steps.filter((s) => s.by === "copywriter");
      expect(mine.length).toBe(1);
      const t = await r.ports.store.list(CLIENT, "task",
        (x) => x.agent === "copywriter" && x.artifact === "consult");
      expect(t.ok && t.records.length).toBe(1);
      const task = t.ok ? t.records[0]!.record : undefined;
      const waits = await r.ports.store.list(CLIENT, "consult", (c) =>
        c.channel === "hand-over" && c.asker === "copywriter");
      expect(handOversOf(task!).length)
        .toBe(waits.ok ? waits.records.length : -1);
      expect(handOversOf(task!).length).toBeGreaterThan(1);
      const h = hostOf(r, task);
      expect((await finish({ host: h, task: task! })).ok).toBe(false);
      for (const c of handOversOf(task!)) {
        expect((await call(h, c.tool, c.input)).ok).toBe(true);
      }
      expect((await finish({ host: h, task: task! })).ok).toBe(true);
      expect((await sweeps(r)).filter((s) => s.by === "copywriter"))
        .toEqual([]);
    });
  it("is taken up again when its run was lost", async () => {
    const r = await handed();
    const first = await sweeps(r);
    const l = await r.ports.store.list(CLIENT, "task",
      (x) => x.agent === "copywriter" && x.artifact === "consult");
    const t = l.ok ? l.records[0]! : undefined;
    await r.ports.store.replace(CLIENT, "task",
      { ...t!.record, state: "failed" }, t!.version);
    expect(await sweeps(r)).toEqual(first);
  });
});

describe("hand-over: through the orchestrator", () => {
  const run = async (confirms: boolean) => {
    const r = await m2aRig({ script: (t) => {
      const s = scriptOf(t);
      return confirms || t.agent !== "copywriter" ? s
        : { ...s, calls: s.calls.filter((c) => c.tool !== "talk_close") };
    } });
    await askAsClient(r, "00000000-0000-4000-8000-0000000000a1");
    await walkAll(r, {}, false);
    const l = await r.ports.store.list(CLIENT, "consult",
      (c) => c.channel === "hand-over");
    return { r, all: l.ok ? l.records.map((x) => x.record) : [],
      hold: await marketingTalkHold(r.ports.store, CLIENT) };
  };
  it("confirms every hand-over and holds nothing", async () => {
    const w = await run(true);
    expect(w.all.length).toBeGreaterThan(0);
    expect(w.all.filter((t) => t.state !== "confirmed")).toEqual([]);
    expect(w.hold).toBeNull();
  }, 60_000);
  it("holds delivery while one receiver withholds", async () => {
    const w = await run(false);
    const open = w.all.filter((t) => t.state !== "confirmed");
    expect(open.length).toBeGreaterThan(0);
    expect(open.every((t) => t.asker === "copywriter")).toBe(true);
    expect(w.hold).toContain("copywriter");
  }, 60_000);
});
