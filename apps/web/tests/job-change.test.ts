// The adjustment chat and the change order, driven through the job
// page's own route (LEDGER 4lo, 4ea, 4mm): chat text -> the free round
// -> a new direction becomes a change order (two rounds are included,
// LEDGER 4qr) -> no owner price: it waits
// -> the owner's price -> the order -> fake payment -> the paid round.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  marketingAdjustmentMade, marketingAdjustmentReviewed,
  type MarketingAdjustAgent, type MarketingAdjustAgentTurn,
} from "@payroll/marketing/marketing";
import { jobAct, jobOf } from "../src/server/data/mine-job";
import {
  setChangeOrderPrice, waitingChanges,
} from "../src/server/data/change-orders";
import { loadFixture } from
  "../../../packages/contract/tests/marketing-fixture";
import { CLIENT, jobWorld } from "./job-world";

type W = Awaited<ReturnType<typeof jobWorld>>;
let w: W;
beforeAll(async () => { w = await jobWorld(); }, 120_000);
afterAll(async () => {
  await w?.kit.close();
});
const form = (o: Record<string, string>) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(o)) f.set(k, v);
  return f;
};
const view = async () => {
  const r = await jobOf(w.owner, CLIENT, w.job);
  if (!r.ok) throw new Error(r.message);
  return r.value;
};
const slot = globalThis as unknown as { __mubinAdjust?:
  MarketingAdjustAgent };
const script = (turns: MarketingAdjustAgentTurn[]) => {
  let n = 0;
  slot.__mubinAdjust = async () => {
    const t = turns[n++];
    if (!t) throw new Error("the script ran out");
    return t;
  };
};
const say = (words: string) => jobAct(w.owner, CLIENT, w.job, "adjustSay",
  form({ words }));
const POINT = (target: string, change: string) => [{ target, change }];
const ASK = (what: string, target: string) => ({
  say: `I will ${what}. Shall I go ahead?`, request: what,
  points: POINT(target, what) });
const YES = { say: "Done: I have passed it on.", confirmed: true };
const agent = { kind: "agent", id: "web-developer" } as const;
const checker = { kind: "agent", id: "quality-reviewer" } as const;
const env = () => ({ store: w.kit.ports.store,
  now: () => new Date().toISOString() });

describe("the adjustment chat on the job page", () => {
  it("refuses before there is a build", async () => {
    script([ASK("make the phone larger", "header")]);
    const r = await say("bigger phone please");
    expect(r).toMatchObject({ ok: false, code: "no-build" });
  });
  it("takes a request, says it back, records it on confirm", async () => {
    const f = loadFixture("website-build");
    const { release: _r, ...base } = f["envelope"] as { release?: unknown };
    const put = await w.kit.ports.store.create(CLIENT, "document", {
      client: CLIENT, jobNumber: w.job, envelope: { ...base,
        client: CLIENT, version: 40, status: "signed-off",
        signOff: { by: "operations-manager", date: "2027-07-01" } },
      body: f["body"] } as never);
    expect(put.ok ? "" : put.message).toBe("");
    script([ASK("make the phone number larger", "header"), YES]);
    expect((await say("the phone number is small")).ok).toBe(true);
    expect((await view()).rounds).toHaveLength(0);
    expect((await say("yes")).ok).toBe(true);
    const v = await view();
    expect(v.rounds).toHaveLength(1);
    expect(v.chat.map((t) => t.from)).toEqual(["client", "agent",
      "client", "agent"]);
  });
  it("the make step and the review close the free round", async () => {
    const k = { client: CLIENT, job: w.job, round: 1 };
    expect((await marketingAdjustmentMade(env(), k, agent, "28px")).ok)
      .toBe(true);
    const r = await marketingAdjustmentReviewed(env(), k, checker,
      "approved", "28px");
    expect(r.ok && r.backToClient).toBe(true);
    expect((await view()).rounds[0]?.done).toBe(true);
  });
});

describe("a change that is not a revision is a change order", () => {
  it("opens a change order, not a round, and waits for the owner's "
    + "price", async () => {
    script([{ say: "I will start over with a new direction for the "
      + "whole site. Shall I go ahead?", request: "start over with a "
      + "new direction for the whole site", points: [{ target: "website",
      change: "new direction for the whole site",
      kind: "new-direction" }] }, YES]);
    await say("I want a totally new look");
    expect((await say("yes")).ok).toBe(true);
    const v = await view();
    expect(v.rounds).toHaveLength(1);
    expect(v.changeOrders).toHaveLength(1);
    expect(v.changeOrders[0]).toMatchObject({ n: 1,
      state: "awaiting-quote", reason: "not-a-revision" });
  });
  it("with no owner price the quote refuses and the job waits",
    async () => {
      const r = await jobAct(w.owner, CLIENT, w.job, "quoteChange",
        form({ n: "1" }));
      expect(r).toMatchObject({ ok: false, code: "no-price",
        message: "no price: the owner sets it" });
      expect((await view()).changeOrders[0]?.state)
        .toBe("awaiting-quote");
      const s = await jobAct(w.owner, CLIENT, w.job, "startChange",
        form({ n: "1" }));
      expect(s.ok).toBe(false);
    });
  it("a member may not act for the client", async () => {
    const r = await jobAct(w.member, CLIENT, w.job, "quoteChange",
      form({ n: "1" }));
    expect(r.ok).toBe(false);
  });
  it("the owner's page lists it as waiting for a price", async () => {
    const r = await waitingChanges(w.operator);
    expect(r.ok && r.value.map((c) => [c.client, c.n, c.state]))
      .toEqual([[CLIENT, 1, "awaiting-quote"]]);
  });
  it("a client may not read the page or set a price", async () => {
    const r = await waitingChanges(w.owner);
    expect(!r.ok && r.code).toBe("wrong-role");
    const s = await setChangeOrderPrice(w.owner, CLIENT, w.job, 1, "50");
    expect(s).toMatchObject({ ok: false, code: "wrong-role" });
    expect((await view()).changeOrders[0]?.ownerPriceFils).toBeUndefined();
  });
  it("a price must be AED with at most two decimals", async () => {
    for (const bad of ["", "0", "0.00", "-5", "12.345", "abc", "1e3"]) {
      const r = await setChangeOrderPrice(w.operator, CLIENT, w.job, 1,
        bad);
      expect(r.ok).toBe(false);
    }
    expect((await view()).changeOrders[0]?.state).toBe("awaiting-quote");
  });
  it("the owner sets the price: it is quoted and its order is made",
    async () => {
      const r = await setChangeOrderPrice(w.operator, CLIENT, w.job, 1,
        "50");
      expect(r.ok ? "" : r.message).toBe("");
      const co = (await view()).changeOrders[0];
      expect(co).toMatchObject({ state: "quoted", priceFils: 5000,
        ownerPriceFils: 5000 });
      const o = await w.w.book.order(CLIENT,
        `change-${w.job.toLowerCase()}-1`);
      expect(o).toMatchObject({ netFils: 5000, tier: "change",
        state: "awaiting-payment" });
    });
  it("a quoted price cannot be set again", async () => {
    const r = await setChangeOrderPrice(w.operator, CLIENT, w.job, 1,
      "1");
    expect(r.ok).toBe(false);
    expect((await view()).changeOrders[0]?.priceFils).toBe(5000);
  });
  it("an unpaid order starts no round", async () => {
    const r = await jobAct(w.owner, CLIENT, w.job, "startChange",
      form({ n: "1" }));
    expect(r.ok).toBe(false);
    expect((await view()).rounds).toHaveLength(1);
  });
  it("pays through the checkout path (fake payment), then the round "
    + "runs", async () => {
    const p = await jobAct(w.owner, CLIENT, w.job, "payChange",
      form({ n: "1" }));
    expect(p.ok && p.url).toMatch(/^\/checkout\/hosted\/scripted-session/);
    const session = String(p.url).split("/").pop() as string;
    const input = w.w.pending.get(session);
    if (!input) throw new Error("no pending payment");
    const c = w.w.callPending({ id: `evt-${session}`, kind: "paid",
      session, client: CLIENT, period: input.period,
      amount: input.amount, currency: "AED" });
    await w.w.callback(c.body, c.signature);
    const s = await jobAct(w.owner, CLIENT, w.job, "startChange",
      form({ n: "1" }));
    expect(s.ok ? "" : s.message).toBe("");
    const v = await view();
    expect(v.rounds).toHaveLength(2);
    expect(v.changeOrders[0]?.state).toBe("used");
    const steps = await w.kit.ports.store.list(CLIENT, "step-record",
      (x) => x.jobNumber === w.job && x.round === 2);
    expect(steps.ok && steps.records.map((x) => x.record.kind))
      .toEqual(["make"]);
  });
  it("the same payment starts no second round", async () => {
    const s = await jobAct(w.owner, CLIENT, w.job, "startChange",
      form({ n: "1" }));
    expect(s.ok).toBe(false);
    expect((await view()).rounds).toHaveLength(2);
  });
});
