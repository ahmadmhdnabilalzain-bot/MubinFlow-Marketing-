import { describe, expect, it } from "vitest";
import {
  marketingChanges, marketingPeriodPayment, marketingOrchestrator,
  marketingRequestRevision, marketingRevisionState,
} from "../../../src/marketing";
import { fx, uid } from "../kit";
import { peopleRig, setSwitch, storePost } from "./people-kit";
import {
  CLIENT, PERIOD, askAsClient, m2aRig, walkAll,
} from "./m2a-kit";

describe("the orchestrator and an unpaid period", () => {
  async function withPiece() {
    const r = await m2aRig();
    await walkAll(r);
    const piece = fx("piece", CLIENT, { id: uid(1), jobs: [],
      actualCost: 0, state: "in-production" });
    const w = await r.ports.store.create(CLIENT, "piece", piece);
    if (!w.ok) throw new Error(w.message);
    await askAsClient(r, uid(1));
    return r;
  }
  const walk = (r: Awaited<ReturnType<typeof m2aRig>>, paid: boolean) =>
    marketingOrchestrator(r.ports, { run: r.host.capabilities.run,
      tools: r.tools, meter: r.meter,
      maySpend: async () => paid ? { ok: true }
        : { ok: false, reason: "payment: not paid" } })
      .runClient({ client: CLIENT, period: PERIOD });

  it("holds a spending step, with the reason", async () => {
    const r = await withPiece();
    const w = await walk(r, false);
    expect(w.ok && w.walk.ran.some((x) => x.artifact === "work-request"))
      .toBe(false);
    expect(w.ok && w.walk.stopped.some((s) => /payment/.test(s.why)))
      .toBe(true);
  });
  it("blocks the task for payment, and resumes it once paid", async () => {
    const r = await withPiece();
    const first = await walk(r, false);
    expect(first.ok && first.walk.stopped.length).toBeGreaterThan(0);
    const tasks = await r.ports.store.list(CLIENT, "task");
    const held = tasks.ok ? tasks.records.filter((t) =>
      t.record.blockedReason === "payment") : [];
    expect(held.length).toBeGreaterThan(0);
    expect(held[0]!.record.state).toBe("blocked");
    // the period is paid: the next walk takes it up by itself
    const second = await walk(r, true);
    expect(second.ok && second.walk.ran.some((x) =>
      x.artifact === "work-request")).toBe(true);
    const after = await r.ports.store.get(CLIENT, "task",
      held[0]!.record.id);
    expect(after.ok && after.record.blockedReason).toBeUndefined();
  });
  it("runs it when the period is paid", async () => {
    const r = await withPiece();
    const w = await walk(r, true);
    expect(w.ok && w.walk.ran.some((x) => x.artifact === "work-request"))
      .toBe(true);
  });
});

describe("is the period paid", () => {
  it("is unpaid with no approved plan", async () => {
    const r = await peopleRig();
    const m = await marketingPeriodPayment(r.ports.store as never,
      r.client, "2026-12-01-31d");
    expect(m).toMatchObject({ paid: false, note: "no approved plan" });
  });
});

describe("a paid period", () => {
  async function planned(charge: string | null) {
    const r = await peopleRig();
    const store = r.host.ports.store as any;
    const c = fx("charge", r.client, { id: uid(61),
      state: charge ?? "succeeded",
      ...(charge === "succeeded" ? {} : { invoice: undefined }) });
    if (charge) { const x = await store.create(r.client, "charge", c);
      if (!x.ok) throw new Error(x.message); }
    const a = fx("plan-approval", r.client, { id: uid(62),
      period: "2026-12-01-31d", ...(charge ? { charge: uid(61) } : {}) });
    const w = await store.create(r.client, "plan-approval", a);
    return { r, ok: w.ok, store };
  }
  it("is paid when the charge succeeded", async () => {
    const { r, store } = await planned("succeeded");
    expect(await marketingPeriodPayment(store, r.client, "2026-12-01-31d"))
      .toEqual({ period: "2026-12-01-31d", paid: true });
  });
  it("is unpaid while the charge is pending or failed", async () => {
    for (const st of ["pending", "failed"]) {
      const { r, store } = await planned(st);
      expect(await marketingPeriodPayment(store, r.client, "2026-12-01-31d"))
        .toMatchObject({ paid: false, note: `charge ${st}` });
    }
  });
});

const period = "2026-12-01-31d";
async function revRig(posts: number) {
  const r = await peopleRig();
  await setSwitch(r, { planApproved: false });
  const store = r.host.ports.store as any;
  for (let i = 0; i < posts; i += 1) {
    const w = await store.create(r.client, "post", fx("post", r.client,
      { id: uid(700 + i), state: "ready", dueAt: "2026-12-08T06:00:00Z" }));
    if (!w.ok) throw new Error(w.message);
  }
  return { ...r, store, period,
    changes: marketingChanges(r.ports as any) };
}
type R = Awaited<ReturnType<typeof revRig>>;

/** Keeps a revision as the service does, without the queue's action. */
async function keep(r: R, i: number, piece: number, kind: string) {
  const w = await r.store.create(r.client, "client-change", {
    id: uid(300 + i), client: r.client,
    by: { userId: "u-owner", name: "Owner", role: "client-owner" },
    about: { type: "piece", post: uid(700 + piece),
      action: uid(800 + piece) }, revision: kind,
    wordsData: "words", at: "2026-12-09T06:00:00Z" });
  if (!w.ok) throw new Error(w.message);
}
const ask = (r: R, piece: number, words: string, chosen?: any) =>
  marketingRequestRevision({ store: r.store, changes: {
    ask: async () => ({ ok: true }) } as never },
  { client: r.client, period, piece: uid(700 + piece),
    action: uid(800 + piece), words, id: uid(400 + piece),
    session: "s", ...(chosen ? { chosen } : {}) });

describe("revisions of a period", () => {
  it("reads the package size and what is used", async () => {
    const r = await revRig(9);
    await keep(r, 1, 0, "minor");
    expect(await marketingRevisionState(r.store, r.client, period))
      .toEqual({ pieces: 9, used: [{ piece: uid(700), kind: "minor" }] });
  });
  it("allows two revision rounds of one piece and refuses the third",
    async () => {
      const r = await revRig(9);
      await keep(r, 1, 0, "minor");
      expect(await ask(r, 0, "use a female voice")).toMatchObject(
        { ok: true, kind: "minor" });
      await keep(r, 2, 0, "minor");
    expect(await ask(r, 0, "use a female voice")).toMatchObject(
      { ok: false, code: "request-routing" });
    expect(await ask(r, 1, "use a female voice")).toMatchObject(
      { ok: true, kind: "minor" });
    });
  it("allows a rework for 2 of 9 pieces and refuses the 3rd",
    async () => {
      const r = await revRig(9);
      await keep(r, 1, 0, "full");
      expect(await ask(r, 1, "a new idea please")).toMatchObject(
        { ok: true, kind: "full" });
      await keep(r, 2, 1, "full");
      expect(await ask(r, 2, "a new idea please")).toMatchObject(
        { ok: false, code: "request-routing" });
    });
  it("sends an unclear request back, and writes nothing", async () => {
    const r = await revRig(9);
    expect(await ask(r, 0, "hmm, not feeling it")).toMatchObject(
      { ok: false, code: "ask-client", choices: ["minor", "full"] });
    expect((await marketingRevisionState(r.store, r.client, period))!
      .used).toEqual([]);
  });
  it("counts the package on the plan, not the posts due", async () => {
    const r = await revRig(3);
    const w = await r.store.create(r.client, "plan-approval", fx(
      "plan-approval", r.client, { id: uid(62), period: period,
        packageSize: 17 }));
    if (!w.ok) throw new Error(w.message);
    expect((await marketingRevisionState(r.store, r.client, period))!
      .pieces).toBe(17);
    // 17 pieces allow 4 full reworks, though only 3 posts are due
    for (let i = 0; i < 3; i += 1) await keep(r, i + 1, i, "full");
    expect(await ask(r, 3, "a new idea please")).toMatchObject(
      { ok: true, kind: "full" });
  });
  it("creates a new order when a request goes past the allowance",
    async () => {
      const r = await revRig(9);
      await keep(r, 1, 0, "minor");
      await keep(r, 2, 0, "minor");
      const a = await ask(r, 0, "use a female voice");
      expect(a).toMatchObject({ ok: false, code: "request-routing",
        order: uid(400), offer: "new-piece" });
      const o = await r.store.get(r.client, "revision-order", uid(400));
      expect(o.ok && o.record).toMatchObject({ piece: uid(700),
        kind: "minor", reason: "revision-used", state: "open", period: period,
        wordsData: "use a female voice" });
      // asking again keeps the one order
      expect(await ask(r, 0, "use a female voice")).toMatchObject(
        { code: "request-routing" });
      const all = await r.store.list(r.client, "revision-order");
      expect(all.ok && all.records).toHaveLength(1);
    });
  it("keeps the kind as a field through the real service",
    async () => {
      const r = await revRig(0);
      const w = await r.store.create(r.client, "post", fx("post",
        r.client, { id: uid(901), state: "ready",
          dueAt: "2026-12-08T06:00:00Z" }));
      expect(w.ok).toBe(true);
      const act = await storePost(r, 1);
      const go = (id: number) => marketingRequestRevision(
        { store: r.store, changes: r.changes }, { client: r.client,
          period, piece: uid(901), action: act.id, words: "female voice",
          id: uid(id), session: r.owner });
      expect(await go(500)).toMatchObject({ ok: true, kind: "minor" });
      const s = await marketingRevisionState(r.store, r.client, period);
      expect(s).toEqual({ pieces: 1, used: [{ piece: uid(901),
        kind: "minor" }] });
      const c = await r.store.list(r.client, "client-change");
      expect(c.ok && c.records[0]!.record).toMatchObject({
        revision: "minor", wordsData: "female voice" });
      // the piece waits no longer: a second ask on it is refused
      expect(await go(501)).toMatchObject({ ok: false, code: "refused" });
    });
});
