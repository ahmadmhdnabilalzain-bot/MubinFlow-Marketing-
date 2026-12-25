import { describe, expect, it } from "vitest";
import { changed } from "../change-parts";
import { MARKETING_ARTIFACTS } from "@payroll/contract";
import {
  marketingTriggers,
} from "../../../src/marketing/services/orchestrator-steps";
import { marketingReadView } from "../../../src/marketing";
import { fx, job, uid } from "../kit";
import { calendarBody, putVersion } from "./w1-kit";
import {
  CLIENT, PERIOD, askAsClient, m2aRig, scriptOf, stateOf, storeDoc, walkAll,
  getDoc,
} from "./m2a-kit";

const go = (r: Awaited<ReturnType<typeof m2aRig>>, o = {}) =>
  r.make(o).runClient({ client: CLIENT, period: PERIOD });
const lazy = (t: any) => ({ calls: [] as never[], actualCost: 0,
  ...(t ? {} : {}) });

describe("orchestrator: one at a time", () => {
  it("skips a client whose lease another owner holds", async () => {
    const r = await m2aRig();
    const l = await r.ports.store.acquireRunLease(r.host.capabilities.run,
      CLIENT, { owner: "someone-else", ttlSeconds: 600,
        purpose: "orchestrator" });
    expect(l.ok).toBe(true);
    const w = await go(r);
    expect(w.ok && [w.walk.skipped, w.walk.ran.length]).toEqual([true, 0]);
    expect(await stateOf(r)).toEqual(["client-brief@1 signed-off"]);
  });
  it("is not blocked by the action worker's lease on the client",
    async () => {
      const r = await m2aRig();
      const l = await r.ports.store.acquireRunLease(
        r.host.capabilities.worker, CLIENT, { owner: "the-worker",
          ttlSeconds: 600 });
      expect(l.ok).toBe(true);
      const w = await go(r);
      expect(w.ok && w.walk.skipped).toBe(false);
      expect(w.ok && w.walk.ran.length).toBeGreaterThan(0);
    });
  it("hands the lease back when the walk ends", async () => {
    const r = await m2aRig();
    await go(r);
    const l = await r.ports.store.acquireRunLease(r.host.capabilities.run,
      CLIENT, { owner: "next", ttlSeconds: 60,
        purpose: "orchestrator" });
    expect(l.ok).toBe(true);
  });
  it("makes each task once with twenty calls at one instant", async () => {
    const r = await m2aRig();
    await askAsClient(r, "00000000-0000-4000-8000-0000000000a1");
    const a = r.make({ owner: "one" });
    const b = r.make({ owner: "two" });
    const calls = Array.from({ length: 20 }, (_, i) => (i % 2 ? a : b)
      .runClient({ client: CLIENT, period: PERIOD }));
    const out = await Promise.all(calls);
    expect(out.every((x) => x.ok)).toBe(true);
    const tasks = await r.ports.store.list(CLIENT, "task");
    const ran = out.flatMap((x) => x.ok ? x.walk.ran : []);
    expect(tasks.ok && tasks.records.length).toBe(
      new Set(ran.map((x) => x.task)).size);
    expect(ran.length).toBe(new Set(ran.map((x) => x.task)).size);
    const runs = await r.ports.store.list(CLIENT, "agent-run");
    expect(runs.ok && runs.records.length).toBe(ran.length);
  }, 60_000);
  it("makes the same documents as one orchestrator alone", async () => {
    const solo = await m2aRig();
    await walkAll(solo);
    const r = await m2aRig();
    await askAsClient(r, "00000000-0000-4000-8000-0000000000a1");
    const a = r.make({ owner: "one" });
    const b = r.make({ owner: "two" });
    for (let i = 0; i < 6; i += 1) {
      await Promise.all([a, b].map((o) => o.runClient({ client: CLIENT,
        period: PERIOD })));
    }
    // The client's own approvals are M2b's; compare what both reach.
    const both = (await stateOf(r)).filter((x) => !x.includes("client-"));
    const one = (await stateOf(solo)).filter((x) => both.some((y) =>
      y.split(" ")[0] === x.split(" ")[0]));
    expect(both.length).toBeGreaterThan(3);
    expect(one).toEqual(both);
  }, 120_000);
});

describe("orchestrator: no loops", () => {
  it("stops a step that stayed open after its run, once", async () => {
    const r = await m2aRig({ script: (t) => lazy(t) });
    const w = await go(r);
    expect(w.ok && w.walk.stopped.length).toBeGreaterThan(0);
    const t = await r.ports.store.list(CLIENT, "task");
    expect(t.ok && t.records.every((x) =>
      x.record.state === "blocked"
        && x.record.blockedReason === "no-progress")).toBe(true);
    const box = await r.ports.notify.list(CLIENT, { kind: "operator" });
    const first = box.ok ? box.items.length : -1;
    expect(first).toBe(t.ok ? t.records.length : -2);
    await go(r);
    await go(r);
    const again = await r.ports.notify.list(CLIENT, { kind: "operator" });
    expect(again.ok && again.items.length).toBe(first);
    const runs = await r.ports.store.list(CLIENT, "agent-run");
    expect(runs.ok && runs.records.length).toBe(first);
  });
  it("reports the bound on runs, and tells the operator", async () => {
    const r = await m2aRig();
    const w = await go(r, { maxRuns: 3 });
    expect(w.ok && w.walk.boundReached).toBe(true);
    expect(w.ok && w.walk.ran.length).toBe(3);
    const box = await r.ports.notify.list(CLIENT, { kind: "operator" });
    expect(box.ok && box.items.length).toBeGreaterThan(0);
    const w2 = await go(r, { maxRuns: 3 });
    expect(w2.ok && [w2.walk.boundReached, w2.walk.ran.length])
      .toEqual([true, 0]);
  });
});

describe("orchestrator: the budget", () => {
  async function withPiece(actualCost: number) {
    const r = await m2aRig();
    await walkAll(r);
    const piece = fx("piece", CLIENT, { id: uid(1), jobs: [],
      actualCost: 0, state: "in-production" });
    const w = await r.ports.store.create(CLIENT, "piece", piece);
    if (!w.ok) throw new Error(w.message);
    if (actualCost > 0) {
      const spent = await r.ports.store.create(CLIENT, "media-job", job(10,
        CLIENT, { piece: uid(1), stepId: "shot-1-gen", actualCost,
          state: "rejected", result: "files/demo-bakery/out.mp4",
          attempt: 1, createdAt: "2026-12-06T09:10:00Z" }));
      if (!spent.ok) throw new Error(spent.message);
    }
    return r;
  }
  const ask = async (r: Awaited<ReturnType<typeof m2aRig>>) => {
    await askAsClient(r, uid(1));
    return go(r);
  };
  it("does not run a piece past its ceiling; the operator is told",
    async () => {
      const r = await withPiece(3_500_000);
      const w = await ask(r);
      expect(w.ok && w.walk.ran).toEqual([]);
      expect(w.ok && w.walk.stopped.some((s) => /ceiling/.test(s.why)))
        .toBe(true);
      const t = await r.ports.store.list(CLIENT, "task",
        (x) => x.todo.includes(uid(1)));
      expect(t.ok && t.records.map((x) => x.record.state))
        .toEqual(["blocked"]);
      const box = await r.ports.notify.list(CLIENT, { kind: "operator" });
      expect(box.ok && box.items.length).toBe(1);
    });
  it("runs a piece inside its ceiling", async () => {
    const r = await withPiece(0);
    const w = await ask(r);
    expect(w.ok && w.walk.ran.some((x) => x.artifact === "work-request"))
      .toBe(true);
  });
});

describe("orchestrator: work starts from a plan, never by itself", () => {
  it("derives no trigger from a calendar that is not released",
    async () => {
      const r = await m2aRig();
      const by = MARKETING_ARTIFACTS.find((a) =>
        a.id === "content-calendar")?.signOff;
      await putVersion(r, 1, "signed-off", { body: calendarBody(),
        envelope: { signOff: { by, date: "2026-12-06" } } });
      const v = await marketingReadView(r.ports, r.ports.store, CLIENT,
        PERIOD);
      if (!v.ok) throw new Error(v.message);
      expect(await marketingTriggers(r.ports.store, v.view)).toEqual([]);
      const g = await getDoc(r, "content-calendar", 1);
      if (!g.ok) throw new Error(g.message);
      await r.ports.store.replace(CLIENT, "document", { ...g.record,
        envelope: { ...g.record.envelope, status: "released",
          release: { by: "Faisal", date: "2026-12-06", level: 1 } } },
      g.version);
      const v2 = await marketingReadView(r.ports, r.ports.store, CLIENT,
        PERIOD);
      if (!v2.ok) throw new Error(v2.message);
      const t = await marketingTriggers(r.ports.store, v2.view);
      expect(t.length).toBeGreaterThan(0);
      expect((t as { from: object }[]).every((x) =>
        "document" in x.from)).toBe(true);
    });
  it("starts no per-piece document from nothing", async () => {
    const r = await m2aRig();
    await walkAll(r, {}, false);
    const l = await r.ports.store.list(CLIENT, "task",
      (t) => ["creative-brief", "copy-deliverable", "work-request",
        "design-deliverable"].includes(t.artifact));
    expect(l.ok && l.records.length).toBe(0);
  }, 60_000);
});

describe("orchestrator: fail closed", () => {
  it("takes no step when a fact cannot be read, and says why", async () => {
    const r = await m2aRig();
    const real = r.ports.store;
    const store = new Proxy(real, { get: (t, k) => k === "get"
      ? async (c: string, coll: string, key: string) => coll === "switch"
        ? { ok: false, code: "not-found", message: "gone" }
        : t.get(c, coll as never, key) : (t as any)[k] });
    const o = r.make();
    const o2 = (await import("../../../src/marketing")).marketingOrchestrator(
      { ...r.ports, store } as never, { run: r.host.capabilities.run,
        tools: r.tools, meter: r.meter });
    void o;
    const w = await o2.runClient({ client: CLIENT, period: PERIOD });
    expect(w.ok).toBe(false);
    expect(!w.ok && w.code).toBe("facts-unreadable");
    const t = await real.list(CLIENT, "task");
    expect(t.ok && t.records.length).toBe(0);
    const box = await r.ports.notify.list(CLIENT, { kind: "operator" });
    expect(box.ok && box.items.length).toBe(1);
  });
  it("refuses input that is not a client and a period", async () => {
    const r = await m2aRig();
    for (const x of [null, {}, { client: 1, period: "x" },
      { client: CLIENT, period: "2026-13" }]) {
      const w = await r.make().runClient(x);
      expect(w.ok).toBe(false);
    }
  });
});

describe("orchestrator: returned work carries its open items", () => {
  it("writes a return's open items into the author's next task",
    async () => {
      let returned = false;
      const r = await m2aRig({ script: (t) => {
        if (t.step === "sign-off" && t.artifact === "access-checklist"
          && t.version === 1 && !returned) {
          returned = true;
          return { calls: [{ tool: "signoff_decide", input: {
            client: CLIENT, ref: { artifact: "access-checklist",
              version: 1 }, kind: "sign-off", decision: "return",
            openItems: changed([{ item: "Add the ad account",
              owner: "client-onboarding" }]) } }] };
        }
        return scriptOf(t);
      } });
      await go(r);
      const l = await r.ports.store.list(CLIENT, "task", (t) =>
        t.artifact === "access-checklist" && t.step === "submit");
      expect(l.ok && l.records.length).toBe(1);
      expect(l.ok && l.records[0]!.record.todo)
        .toMatch(/Add the ad account/);
      const docs = await stateOf(r);
      // 4qp: the seat releases it in the same walk
      expect(docs).toContain("access-checklist@2 released");
    });
});

describe("orchestrator: Arabic", () => {
  const arabicReviews = async () => {
    const r = await m2aRig();
    await walkAll(r);
    const l = await r.ports.store.list(CLIENT, "task", (t) =>
      t.agent === "arabic-editor" && t.step === "review");
    if (!l.ok) throw new Error(l.message);
    return { r, tasks: l.records.map((x) => x.record) };
  };
  it("asks the Arabic editor to review only what carries Arabic",
    async () => {
      const { r, tasks } = await arabicReviews();
      expect(tasks.length).toBeGreaterThan(0);
      for (const t of tasks) {
        const d = await getDoc(r, t.artifact, t.version);
        expect(JSON.stringify(d.ok && d.record.body), t.artifact)
          .toMatch(/[\u0600-\u06FF]/);
      }
    }, 120_000);
});
