import { describe, expect, it } from "vitest";
import {
  marketingChanges, marketingPeriodPayment, marketingOrchestrator,
  marketingRequestRevision, marketingRevisionState,
} from "../../../src/marketing";
import { fx, uid } from "../kit";
import { paidOrder } from "./paid-kit";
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
  const ask = (r: Awaited<ReturnType<typeof peopleRig>>) =>
    marketingPeriodPayment(r.ports.store as never, r.client,
      "2026-12-01-31d");
  it("is unpaid with no paid order", async () => {
    expect(await ask(await peopleRig()))
      .toMatchObject({ paid: false, note: "no paid order" });
  });
  it("is paid by a paid order of the period", async () => {
    const r = await peopleRig();
    await paidOrder(r);
    expect(await ask(r)).toEqual({ period: "2026-12-01-31d", paid: true });
  });
});

const period = "2026-12-01-31d";
async function revRig(posts: number, pack: 1 | 2 | 0 = 1) {
  const r = await peopleRig();
  if (pack) await paidOrder(r, { package: pack });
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
      .toEqual({ pieces: 12, used: [{ piece: uid(700), kind: "minor" }] });
  });
  it("allows one free round of a social piece and refuses the second",
    async () => {
      const r = await revRig(9);
      expect(await ask(r, 0, "use a female voice")).toMatchObject(
        { ok: true, kind: "minor" });
      await keep(r, 1, 0, "minor");
      expect(await ask(r, 0, "use a female voice")).toMatchObject(
        { ok: false, code: "request-routing" });
      expect(await ask(r, 1, "use a female voice")).toMatchObject(
        { ok: true, kind: "minor" });
    });
  it("allows a rework for 3 of 12 pieces and refuses the 4th",
    async () => {
      const r = await revRig(9);
      await keep(r, 1, 0, "full");
      expect(await ask(r, 1, "a new idea please")).toMatchObject(
        { ok: true, kind: "full" });
      await keep(r, 2, 1, "full");
      await keep(r, 3, 2, "full");
      expect(await ask(r, 3, "a new idea please")).toMatchObject(
        { ok: false, code: "request-routing" });
    });
  it("sends an unclear request back, and writes nothing", async () => {
    const r = await revRig(9);
    expect(await ask(r, 0, "hmm, not feeling it")).toMatchObject(
      { ok: false, code: "ask-client", choices: ["minor", "full"] });
    expect((await marketingRevisionState(r.store, r.client, period))!
      .used).toEqual([]);
  });
  it("counts the paid package, not the posts due", async () => {
    for (const pack of [1, 2] as const) {
      const r = await revRig(3, pack);
      expect((await marketingRevisionState(r.store, r.client, period))!
        .pieces).toBe(pack * 12);
    }
  });
  it("refuses aloud with no paid order", async () => {
    const r = await revRig(3, 0);
    expect(await marketingRevisionState(r.store, r.client, period))
      .toBeNull();
    expect(await ask(r, 0, "use a female voice"))
      .toMatchObject({ ok: false, code: "unreadable" });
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
      expect(s).toEqual({ pieces: 12, used: [{ piece: uid(901),
        kind: "minor" }] });
      const c = await r.store.list(r.client, "client-change");
      expect(c.ok && c.records[0]!.record).toMatchObject({
        revision: "minor", wordsData: "female voice" });
      // its one free round is used: a second ask is a new order
      expect(await go(501)).toMatchObject(
        { ok: false, code: "request-routing" });
    });
});
