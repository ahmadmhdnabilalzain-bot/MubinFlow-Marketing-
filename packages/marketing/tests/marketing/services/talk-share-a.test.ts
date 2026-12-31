// Hand-overs (share A): whoever uses a document in a job confirms it.
// Built from it or opened in the task; handing in the work is the word,
// a question back the other way. Through the real tool host and walk.
import {
  MARKETING_ARTIFACTS, MARKETING_LIFECYCLE,
} from "@payroll/contract";
import { describe, expect, it } from "vitest";
import {
  marketingConsultSteps, marketingOpenJob, marketingReadView,
  marketingTalkHold,
} from "../../../src/marketing";
import { marketingToolHost }
  from "./pointed-host";
import { marketingOk } from "../../../src/marketing/ports";
import {
  marketingActFiled,
} from "../../../src/marketing/services/talks-acted";
import {
  marketingEnsureTask,
} from "../../../src/marketing/services/orchestrator-tasks";
import {
  CLIENT, PERIOD, askAsClient, m2aRig, storeDoc, submission, walkAll,
  type M2aRig,
} from "./m2a-kit";
import { filedNo } from "./no-after-ruling";

const DOC = "creative-direction";
const MAKER = "creative-director";
const AT = "2026-12-06T09:00:00.000Z";
const signed = { signOff: { by: "account-manager",
  date: "2026-12-06" } };
type Ans = { ok: boolean; message: string; output?: any };
type Host = { call(n: string, i: unknown): Promise<unknown> };
const call = async (h: Host, tool: string, more: object = {}) =>
  (await h.call(tool, { client: CLIENT, ...more })) as Ans;

const talks = async (r: M2aRig) => {
  const l = await r.ports.store.list(CLIENT, "consult",
    (c) => c.channel === "hand-over");
  if (!l.ok) throw new Error(l.message);
  return l.records.map((x) => x.record);
};
const talkOf = async (r: M2aRig, to: string) =>
  (await talks(r)).find((t) => t.asker === to)!;

/** A rig holding a signed-off creative direction. */
async function held() {
  const r = await m2aRig();
  await storeDoc(r, DOC, 1, "signed-off", signed);
  return r;
}

/** A task of `agent` built from that version, and its tool host. */
async function reading(r: M2aRig, agent: string, version = 1) {
  const task = { id: crypto.randomUUID(), client: CLIENT,
    agent: agent as never, artifact: "copy-deliverable" as never,
    step: "start" as const, version: 1, todo: "Write it.",
    period: PERIOD, createdAt: AT, state: "running" as const,
    builtFrom: version === 0 ? [] : [{ artifact: DOC as never, version }] };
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
type Hand = { host: Host; task: { id: string } };
const row = (version = 1, words = "I take its tone for the copy.",
  more: object = {}) =>
  ({ ref: { artifact: DOC, version }, words, ...more });
const finish = (h: Hand, used: object[] = [row()]) =>
  call(h.host, "task_update",
    { task: h.task.id, status: "done", used });
const read = (h: Hand, version?: number) => call(h.host, "artifact_read",
  { artifact: DOC, ...(version ? { version } : {}) });
const close = (h: Host, id: string, settled: boolean,
  words = "Received and usable.") =>
  call(h, "talk_close", { talk: id, settled, words });
/** A task that opened the document: its talk waits for this agent. */
async function opened(r: M2aRig, agent = "copywriter") {
  const h = await reading(r, agent, 0);
  const a = await read(h);
  expect(a.ok, a.message).toBe(true);
  return { h, id: (await talkOf(r, agent)).id };
}

type Row = { needsWhen?: { artifact: string }[];
  cites?: { artifact: string }[] };

describe("hand-over: what is used", () => {
  it.each(["needsWhen", "cites"] as const)("a task is built from its %s "
    + "inputs too, each a talk for it", async (kind) => {
    // the first such input that another agent makes
    const maker = (id: string) => MARKETING_ARTIFACTS.find((a) =>
      a.id === id)!.producer as string;
    const [artifact, used] = Object.entries(
      MARKETING_LIFECYCLE as unknown as Record<string, Row>)
      .flatMap(([id, x]) => (x[kind] ?? []).map(
      (n) => [id, n.artifact] as const))
      .find(([id, u]) => maker(id) !== maker(u))!;
    const by = maker(artifact);
    const r = await m2aRig();
    const signer = MARKETING_ARTIFACTS.find((a) => a.id === used)!.signOff;
    await storeDoc(r, used, 1, "signed-off", signer === null ? {}
      : { signOff: { by: signer, date: "2026-12-06" } });
    const v = await marketingReadView(r.ports, r.ports.store, CLIENT,
      PERIOD);
    if (!v.ok) throw new Error(v.message);
    const step = { kind: "start", artifact, version: 1, period: PERIOD, by };
    const made = await marketingEnsureTask(r.ports.store, CLIENT,
      step as never, v.view, AT);
    expect(made.ok).toBe(true);
    const l = await r.ports.store.list(CLIENT, "task",
      (t) => t.artifact === artifact);
    const task = l.ok ? l.records[0]!.record : undefined;
    expect(task!.builtFrom).toContainEqual({ artifact: used, version: 1 });
    const t = (await talks(r)).find((x) => x.ref?.artifact === used)!;
    expect([t.asker, t.state]).toEqual([by, "answered"]);
    expect(task!.todo).toContain(t.id);
  });
  it("a document opened in a task joins it at that version", async () => {
    const r = await held();
    const { h, id } = await opened(r);
    const t = await r.ports.store.get(CLIENT, "task", h.task.id);
    expect(t.ok && t.record.builtFrom)
      .toEqual([{ artifact: DOC, version: 1 }]);
    expect(await marketingTalkHold(r.ports.store, CLIENT)).toContain(id);
    await read(h);
    expect((await talks(r)).length).toBe(1);
  });
  it("makes no talk of a right to read that nobody uses, and none of a "
    + "maker reading its own", async () => {
    const r = await held();
    await opened(r, MAKER).catch(() => undefined);
    expect(await talks(r)).toEqual([]);
  });
});

describe("hand-over: no end without the receiver's word", () => {
  it("handing in confirms the version and frees delivery", async () => {
    const r = await held();
    const { h, id } = await opened(r);
    expect((await finish(h)).ok).toBe(true);
    const t = await talkOf(r, "copywriter");
    expect([t.id, t.state, t.ref?.version]).toEqual([id, "confirmed", 1]);
    expect(t.turns!.at(-1)!.by).toBe("copywriter");
    expect(await marketingTalkHold(r.ports.store, CLIENT)).toBeNull();
  });
  it("confirms what the task was built from without a read", async () => {
    const r = await held();
    expect((await finish(await reading(r, "copywriter"))).ok).toBe(true);
    expect((await talkOf(r, "copywriter")).state).toBe("confirmed");
  });
  it("tells of a version that moved, and confirms that one too", async () => {
    const r = await held();
    const { h } = await opened(r);
    await storeDoc(r, DOC, 2, "signed-off", signed);
    const no = await finish(h);
    expect(no.ok).toBe(false);
    expect(no.message).toContain("version 2");
    expect((await talkOf(r, "copywriter")).state).toBe("answered");
    expect((await read(h, 2)).ok).toBe(true);
    expect((await finish(h, [row(), row(2, "Version 2 changes my tone.")]))
      .ok).toBe(true);
    const all = await talks(r);
    expect(all.map((t) => [t.ref?.version, t.state]).sort())
      .toEqual([[1, "confirmed"], [2, "confirmed"]]);
  });
  it("is not held by a newer version not yet passed", async () => {
    const r = await held();
    const { h } = await opened(r);
    await storeDoc(r, DOC, 2, "draft");
    expect((await finish(h)).ok).toBe(true);
  });
  it("two tasks may each confirm the same version", async () => {
    const r = await held();
    const a = await opened(r);
    const b = await reading(r, "copywriter");
    expect((await finish(a.h)).ok).toBe(true);
    expect((await finish(b)).ok).toBe(true);
    expect((await close(b.host, a.id, true)).ok).toBe(true);
  });
  it("lets nobody confirm for another", async () => {
    const r = await held();
    await opened(r);
    const t = await talkOf(r, "copywriter");
    for (const who of ["graphic-designer", MAKER]) {
      const h = await reading(r, who, 0);
      const a = await close(h.host, t.id, true);
      expect(a.ok, who).toBe(false);
    }
    expect((await talkOf(r, "copywriter")).state).toBe("answered");
  });
  it("asks back: the maker answers, the receiver's task waits and then "
    + "confirms", async () => {
    const r = await held();
    const { h } = await opened(r);
    const t = await talkOf(r, "copywriter");
    const q = await close(h.host, t.id, false, "Which tone?");
    expect(q.ok, q.message).toBe(true);
    const waiting = await r.ports.store.get(CLIENT, "task", h.task.id);
    expect(waiting.ok && waiting.record.blockedReason).toBe("consult");
    const m = await moveOf(r, t.id, MAKER);
    expect(m.task.todo).toContain("Which tone?");
    expect((await call(m.host, "consult_answer",
      { consult: t.id, answer: "Warm." })).ok).toBe(true);
    const back = await r.ports.store.get(CLIENT, "task", h.task.id);
    expect(back.ok && back.record.state).toBe("queued");
    expect(back.ok && back.record.todo).toContain("Warm.");
    const c = hostOf(r, back.ok ? back.record : h.task);
    const early = await call(c, "task_update",
      { task: h.task.id, status: "done" });
    expect(early.message).toContain(t.id);
    expect((await close(c, t.id, true)).ok).toBe(true);
    expect((await talkOf(r, "copywriter")).state).toBe("confirmed");
  });
  it("does not hold the maker's other work built on that version",
    async () => {
      const r = await held();
      const { h } = await opened(r);
      const t = await talkOf(r, "copywriter");
      await close(h.host, t.id, false, "Which tone?");
      // the maker uses no other's document here, so it sends no rows
      expect((await finish(await reading(r, MAKER), [])).ok).toBe(true);
    });
  it("goes up after three rounds and ends on both confirming", async () => {
    const r = await held();
    const o = await opened(r);
    const id = o.id;
    let h = o.h;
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
      { consult: id, answer: "Warm, final.", stands: true })).ok)
      .toBe(true);
    const asker = await moveOf(r, id, "copywriter");
    await filedNo(r.ports.store, CLIENT, id, "copywriter", "Still no.",
      await close(asker.host, id, false, "Still no."));
    expect((await call((await moveOf(r, id, ruler)).host, "consult_answer",
      { consult: id, answer: "It stands.", stands: true })).ok).toBe(true);
    expect((await close(asker.host, id, true)).ok).toBe(true);
    expect((await talkOf(r, "copywriter")).state).toBe("answered");
    const maker = await moveOf(r, id, MAKER);
    expect((await close(maker.host, id, true)).ok).toBe(true);
    expect((await talkOf(r, "copywriter")).state).toBe("confirmed");
  });
  it("takes up a maker's run that was lost", async () => {
    const r = await held();
    const { h, id } = await opened(r);
    await close(h.host, id, false, "Which tone?");
    const m = await moveOf(r, id, MAKER);
    const t = await r.ports.store.get(CLIENT, "task", m.task.id);
    if (t.ok) await r.ports.store.replace(CLIENT, "task",
      { ...t.record, state: "failed" }, t.version);
    const steps = await marketingConsultSteps(r.ports.store, CLIENT,
      PERIOD);
    expect(steps.map((s) => [s.key, s.by])).toContainEqual([id, MAKER]);
  });
});

describe("hand-over: each order holds only its own", () => {
  const [A, B] = ["C-0042-J001", "C-0042-J002"];
  /** The client's folder with its two orders. */
  async function orders(r: M2aRig) {
    const store = r.ports.store;
    await store.create("mubinflow-operator", "client-number", {
      client: "mubinflow-operator", n: 42, owner: CLIENT, at: AT });
    await store.create(CLIENT, "client-file", { client: CLIENT,
      number: "C-0042", strict: false, createdAt: AT });
    for (const title of ["Website", "Social media month"]) {
      const j = await marketingOpenJob({ store, now: () => AT }, {
        client: CLIENT, kind: "website", title,
        by: { kind: "agent", id: "project-manager" } });
      expect(j, JSON.stringify(j)).toMatchObject({ ok: true });
    }
  }
  /** An order's task that opened the document. */
  async function ordered(r: M2aRig, job: string) {
    const task = { id: crypto.randomUUID(), client: CLIENT, jobNumber: job,
      agent: "copywriter" as never, artifact: "copy-deliverable" as never,
      step: "start" as const, version: 1, todo: "Write it.",
      period: PERIOD, createdAt: AT, state: "running" as const,
      builtFrom: [] };
    const made = await r.ports.store.create(CLIENT, "task", task);
    expect(made, JSON.stringify(made)).toMatchObject({ ok: true });
    const h = { task, host: hostOf(r, task) };
    expect((await read(h)).ok).toBe(true);
    return h;
  }
  it("a talk for each order, carrying its number", async () => {
    const r = await held();
    await orders(r);
    const a = await ordered(r, A!);
    await ordered(r, B!);
    expect((await talks(r)).map((t) => t.jobNumber).sort())
      .toEqual([A, B]);
    expect((await finish(a)).ok).toBe(true);
    const store = r.ports.store;
    expect(await marketingTalkHold(store, CLIENT, A)).toBeNull();
    expect(await marketingTalkHold(store, CLIENT, B)).toContain(B);
  });
  it("takes the number of an order's own document", async () => {
    const r = await m2aRig();
    await orders(r);
    await storeDoc(r, DOC, 1, "signed-off", signed);
    const l = await r.ports.store.list(CLIENT, "document",
      (d) => d.envelope.artifact === DOC);
    if (!l.ok) throw new Error(l.message);
    const d = l.records[0]!.record;
    const w = await r.ports.store.create(CLIENT, "document", { ...d,
      jobNumber: A!, envelope: { ...d.envelope, version: 2 } });
    expect(w, JSON.stringify(w)).toMatchObject({ ok: true });
    await opened(r);
    expect((await talkOf(r, "copywriter")).jobNumber).toBe(A);
  });
});

describe("hand-over: through the orchestrator", () => {
  it("every use of another's document ends confirmed", async () => {
    const r = await m2aRig();
    await askAsClient(r, "00000000-0000-4000-8000-0000000000a1");
    await walkAll(r, {}, false);
    const all = await talks(r);
    const done = await r.ports.store.list(CLIENT, "task",
      (t) => t.state === "done" && t.artifact !== "consult");
    const docs = await r.ports.store.list(CLIENT, "document", () => true);
    if (!done.ok || !docs.ok) throw new Error("not read");
    const uses = done.records.flatMap(({ record: t }) => t.builtFrom
      .filter((b) => b.artifact !== t.artifact && docs.records.some(
        ({ record: d }) => d.envelope.artifact === b.artifact
          && d.envelope.version === b.version
          && d.envelope.author !== t.agent))
      .map((b) => ({ t, b })));
    expect(uses.length).toBeGreaterThan(0);
    expect(uses.filter(({ t, b }) => !all.some((c) => c.asker === t.agent
      && c.ref?.artifact === b.artifact && c.ref.version === b.version
      && c.state === "confirmed"))).toEqual([]);
    expect(await marketingTalkHold(r.ports.store, CLIENT)).toBeNull();
  }, 60_000);
});

describe("hand-over: the receiver's own words, or no hand-in", () => {
  const open = async () => {
    const r = await held();
    const { h } = await opened(r);
    return { r, h };
  };
  it("refuses a hand-in with no row, and stays unconfirmed", async () => {
    const { r, h } = await open();
    const no = await finish(h, []);
    expect(no.ok).toBe(false);
    expect(no.message).toContain(`${DOC}@1`);
    expect((await talkOf(r, "copywriter")).state).toBe("answered");
  });
  it("opens on an event, with no words put in either mouth", async () => {
    const { r } = await open();
    const t = await talkOf(r, "copywriter");
    expect(t.turns!.map((x) => x.kind)).toEqual(["event"]);
    expect(t.question).toBe(
      `creative-director handed ${DOC}@1 to copywriter.`);
  });
  it("keeps the receiver's sentence as the confirmation", async () => {
    const { r, h } = await open();
    expect((await finish(h)).ok).toBe(true);
    const t = await talkOf(r, "copywriter");
    expect(t.turns!.at(-1)!.text).toBe("I take its tone for the copy.");
  });
  it("refuses a row for a version it did not read", async () => {
    const { r, h } = await open();
    const no = await finish(h, [row(2)]);
    expect(no.ok).toBe(false);
    expect((await talkOf(r, "copywriter")).state).toBe("answered");
  });
  it("sends a doubt back to the maker and waits", async () => {
    const { r, h } = await open();
    const words = "The price in it is not the order's.";
    const no = await finish(h, [row(1, words, { wrong: true })]);
    expect(no.ok).toBe(false);
    const t = await talkOf(r, "copywriter");
    expect([t.state, t.turns!.at(-1)!.text]).toEqual(["open", words]);
    expect((await finish(h)).ok).toBe(false);
    expect((await talkOf(r, "copywriter")).state).toBe("open");
  });
  it("takes one row for a document listed twice", async () => {
    const r = await held();
    const ref = { artifact: DOC, version: 1 };
    const task = { id: crypto.randomUUID(), client: CLIENT,
      agent: "copywriter" as never, artifact: "copy-deliverable" as never,
      step: "start" as const, version: 1, todo: "Write it.",
      period: PERIOD, createdAt: AT, state: "running" as const,
      builtFrom: [ref, ref] as never };
    await r.ports.store.create(CLIENT, "task", task);
    const done = await finish({ task, host: hostOf(r, task) });
    expect(done.ok, done.message).toBe(true);
    expect((await talkOf(r, "copywriter")).state).toBe("confirmed");
  });
  it("asks a submit too, which names no client", async () => {
    const { r, h } = await open();
    const no = (await h.host.call("artifact_submit",
      submission("copy-deliverable", 1, "for-review"))) as Ans;
    expect(no.ok).toBe(false);
    expect(no.message).toContain("used");
    expect((await talkOf(r, "copywriter")).state).toBe("answered");
  });
  it("holds a patch that submits to the same rule", async () => {
    const { r, h } = await open();
    const no = await call(h.host, "artifact_patch", { artifact:
      "copy-deliverable", then: "submit", as: "draft",
      patches: [{ path: "body.x", value: 1 }] });
    expect(no.ok).toBe(false);
    expect(no.message).toContain("used");
    expect((await talkOf(r, "copywriter")).state).toBe("answered");
  });
  it("asks a submit for the row, which names no client", async () => {
    const { r, h } = await open();
    const no = await h.host.call("artifact_submit",
      submission("copy-deliverable", 1, "draft")) as Ans;
    expect(no.ok).toBe(false);
    expect(no.message).toContain("`used` your own sentence");
    expect((await talkOf(r, "copywriter")).state).toBe("answered");
  });
});

describe("two tasks of one agent on one document", () => {
  it("both hand in when they finish side by side", async () => {
    const r = await held();
    const a = await reading(r, "copywriter");
    const b = await reading(r, "copywriter");
    const got = await Promise.all([finish(a),
      finish(b, [row(1, "I take its promise for the post.")])]);
    expect(got.map((x) => x.message ?? "")).toEqual(["", ""]);
    expect(got.map((x) => x.ok)).toEqual([true, true]);
    expect((await talkOf(r, "copywriter")).state).toBe("confirmed");
  });
});

describe("a doubt beside a sister task of the same agent", () => {
  const wrong = (words: string) => [row(1, words, { wrong: true })];
  const plain = [row(1, "I take its promise for the post.")];
  const sisters = async () => {
    const r = await held();
    return { r, a: await reading(r, "copywriter"),
      b: await reading(r, "copywriter") };
  };

  it("two doubts side by side: one goes up, the other is told what to do",
    async () => {
      const { a, b } = await sisters();
      const got = await Promise.all([finish(a, wrong("The budget is off.")),
        finish(b, wrong("The audience is off."))]);
      const said = got.map((x) => x.message).sort();
      expect(said[0]).toMatch(/you have questioned|hand in again/);
      expect(said[1]).toContain("went to the maker");
    });

  const taskState = async (r: M2aRig, id: string) => {
    const t = await r.ports.store.get(CLIENT, "task", id);
    return t.ok ? t.record.state : t.message;
  };
  const move = async (r: M2aRig, id: string, who: string, tool: string,
    more: object) => (await moveOf(r, id, who)).host.call(tool as never,
      { client: CLIENT, ...more } as never) as Promise<Ans>;
  /** A doubts, B hands in beside it. */
  const doubted = async () => {
    const s = await sisters();
    const got = await Promise.all([
      finish(s.a, wrong("The budget is off.")), finish(s.b, plain)]);
    return { ...s, got, id: (await talkOf(s.r, "copywriter")).id };
  };

  it("holds the sister until the talk is confirmed", async () => {
    const { r, b, got, id } = await doubted();
    expect(got[1]!.ok).toBe(false);
    expect(got[1]!.message).toContain("another task of yours");
    expect(await taskState(r, b.task.id)).toBe("blocked");
    expect((await move(r, id, MAKER, "consult_answer",
      { consult: id, answer: "It is the order's budget." })).ok).toBe(true);
    expect((await finish(b, plain)).ok).toBe(false);
    expect((await move(r, id, "copywriter", "talk_close", { talk: id,
      settled: true, words: "I use that budget." })).ok).toBe(true);
    expect(await taskState(r, b.task.id)).toBe("queued");
    const done = await finish(b, plain);
    expect(done.message ?? "").toBe("");
  });

  it("still holds where the ruling says the document does not stand",
    async () => {
      const { r, b, id } = await doubted();
      for (let n = 1; n <= 3; n += 1) {
        await move(r, id, MAKER, "consult_answer",
          { consult: id, answer: `Answer ${n}.` });
        if (n < 3) {
          await move(r, id, "copywriter", "talk_close",
            { talk: id, settled: false, words: `Not yet ${n}.` });
        }
      }
      const up = await talkOf(r, "copywriter");
      await move(r, id, up.ruler!, "consult_answer",
        { consult: id, answer: "Correct the budget.", stands: false });
      for (const who of ["copywriter", MAKER]) {
        expect((await move(r, id, who, "talk_close",
          { talk: id, settled: true, words: "I have it." })).ok).toBe(true);
      }
      expect((await talkOf(r, "copywriter")).state).toBe("confirmed");
      expect(await taskState(r, b.task.id)).toBe("blocked");
      // the maker's new version, read and confirmed: only then it runs
      await storeDoc(r, DOC, 2, "in-review");
      await r.ports.store.transaction(CLIENT, async (tx) => marketingOk({
        done: await marketingActFiled(tx, CLIENT,
          { artifact: DOC, version: 2, author: MAKER } as never, undefined,
          { now: AT, period: PERIOD }) }));
      expect(await taskState(r, b.task.id)).toBe("blocked");
      expect((await move(r, id, "copywriter", "talk_close",
        { talk: id, settled: true, words: "Corrected." })).ok).toBe(true);
      expect(await taskState(r, b.task.id)).toBe("queued");
    });
  it("still holds after a ruling a side has not confirmed", async () => {
    const { r, b, id } = await doubted();
    for (let n = 1; n <= 3; n += 1) {
      await move(r, id, MAKER, "consult_answer",
        { consult: id, answer: `Answer ${n}.` });
      if (n < 3) {
        await move(r, id, "copywriter", "talk_close",
          { talk: id, settled: false, words: `Not yet ${n}.` });
      }
    }
    const up = await talkOf(r, "copywriter");
    expect(up.ruler).toBeDefined();
    await move(r, id, up.ruler!, "consult_answer",
      { consult: id, answer: "The order's budget stands.",
        stands: true });
    expect((await move(r, id, "copywriter", "talk_close",
      { talk: id, settled: false, words: "No." })).ok).toBe(true);
    expect((await finish(b, plain)).ok).toBe(false);
    expect(await taskState(r, b.task.id)).toBe("blocked");
  });

  it("a doubt from another process, while the piece is filed, is not "
    + "lost", async () => {
    const { r, a, b } = await sisters();
    const own = r.ports.store;
    let late: Ans | undefined;
    // b's process: its own store object over the same records. a's doubt
    // arrives from the first process just after b's task is filed.
    const store = { ...own, transaction: async (c: string,
      fn: (tx: any) => Promise<any>) => {
      let filed = false;
      const out = await own.transaction(c, (tx: any) => fn({ ...tx,
        replace: (...x: any[]) => {
          filed ||= x[1] === "task";
          return tx.replace(...x);
        } }) as never);
      if (filed && !late) late = await finish(a, wrong("Off."));
      return out;
    } };
    const host = marketingToolHost({ ...r.ports, store: store as never },
      r.flagger, {}).forRun({ client: CLIENT, agent: "copywriter" as never,
      task: b.task as never, step: { kind: "start",
        artifact: b.task.artifact, version: 1, by: "copywriter" } as never });
    const got = await finish({ task: b.task, host: host as never }, plain);
    expect(got.message ?? "").toBe("");
    expect(late!.message).toContain("`consult`");
  });

  it("leaves the talk open when the work is not filed", async () => {
    const { r, a } = await sisters();
    const no = await call(a.host, "artifact_patch", { artifact:
      "copy-deliverable", then: "submit", as: "draft", used: plain,
      patches: [{ path: "body.x", value: 1 }] });
    expect(no.ok).toBe(false);
    expect((await talkOf(r, "copywriter")).state).toBe("answered");
  });

  it("a doubt after the sister confirmed is never dropped", async () => {
    const { a, b } = await sisters();
    expect((await finish(a, plain)).ok).toBe(true);
    const got = await finish(b, wrong("The budget is off."));
    expect(got.ok).toBe(false);
    expect(got.message).toContain("`consult`");
  });
});
