// The adjustment chat (LEDGER 4lo, 4lc): chat text -> confirmed
// request -> round recorded -> make step started -> review step ->
// round done, the changed build back with the client. Each refusal
// has its own test; tests/faults in lab/w-adjust-guide plant a fault
// in each rule and show the matching test failing.
import { describe, expect, it } from "vitest";
import {
  marketingChangeOrderOpen, marketingChangeOrderOrderId,
  marketingChangeOrderPaid, marketingAdjustmentRefusal,
  marketingChangeOrderQuote, marketingChangeOrderRound,
  marketingChangeOrderSetPrice,
  marketingAdjustChat, marketingAdjustmentAsked, marketingAdjustmentMade,
  marketingAdjustmentReviewed, marketingFinalApproval, marketingMemoryStore,
  marketingOpenJob, MARKETING_ADJUSTMENT_ROUNDS, MARKETING_BUILD_MAKER,
  MARKETING_BUILD_REVIEWER, type MarketingAdjustAgent,
  type MarketingAdjustAgentTurn, type MarketingJobEnv, type MarketingStore,
} from "../../src/marketing";
import {
  MARKETING_REVISION_ROUNDS, MARKETING_ROUNDS_TEXT,
} from "@payroll/contract";
import { passFloor } from "./floor-kit";
import { loadFixture } from "../../../contract/tests/marketing-fixture";

const OP = "operator-own", C = "rimal-cafe";
const op = { kind: "agent", id: "operations-manager" } as const;
const maker = { kind: "agent", id: MARKETING_BUILD_MAKER } as const;
const checker = { kind: "agent", id: MARKETING_BUILD_REVIEWER } as const;
const me = { kind: "client", id: "owner" } as const;

async function world(build = true) {
  const store: MarketingStore = marketingMemoryStore();
  let t = 0;
  const now = () => new Date(Date.UTC(2026, 11, 16, 9, 0, t++))
    .toISOString();
  const env: MarketingJobEnv = { store, now };
  await store.create(OP, "client-number", { client: OP, n: 42, owner: C,
    at: now() });
  await store.create(C, "client-file", { client: C, number: "C-0042",
    strict: true, createdAt: now() });
  const j = await marketingOpenJob(env, { client: C, kind: "website",
    title: "Site", by: op });
  const job = j.ok ? j.job.number : "";
  if (build) {
    const f = loadFixture("website-build");
    const { release: _r, ...base } = f["envelope"] as { release?: unknown };
    const r = await store.create(C, "document", { client: C,
      jobNumber: job, envelope: { ...base, client: C, version: 40,
        status: "signed-off", signOff: { by: "operations-manager",
          date: "2027-07-01" } }, body: f["body"] } as never);
    expect(r.ok ? "" : r.message).toBe("");
  }
  const clock = { now: async () => ({ ok: true as const,
    instant: now() }) } as never;
  return { env, store, job, now, clock };
}
type W = Awaited<ReturnType<typeof world>>;

/** An agent that follows a script, one turn for each client message. */
const scripted = (turns: MarketingAdjustAgentTurn[]):
MarketingAdjustAgent & { seen: number } => {
  const a = Object.assign(async () => {
    const t = turns[a.seen++];
    if (!t) throw new Error("the script ran out");
    return t;
  }, { seen: 0 });
  return a;
};
const chat = (w: W, turns: MarketingAdjustAgentTurn[], rounds?: number) =>
  marketingAdjustChat({ ports: { store: w.store, clock: w.clock },
    agent: scripted(turns), ...(rounds ? { rounds } : {}) });
const SAY = "I will make the phone number larger. Shall I do that?";
const POINT = [{ target: "header", change: "make the phone number larger" }];
const ASK: MarketingAdjustAgentTurn = { say: SAY,
  request: "make the phone number larger", points: POINT };
const YES: MarketingAdjustAgentTurn = { say: "Done: I have passed it on.",
  confirmed: true };
const count = async (w: W) => {
  const r = await w.store.list(C, "job-adjustment");
  return r.ok ? r.records.length : -1;
};

describe("chat text to a confirmed request, to the review step", () => {
  it("runs the whole chain, and the round is done only after review",
    async () => {
      const w = await world();
      const c = chat(w, [ASK, YES]);
      const a = await c.reply(C, w.job, "the phone number is too small",
        me);
      expect(a.ok ? "" : a.message).toBe("");
      expect(a.ok && a.say).toContain(SAY);
      expect(await count(w)).toBe(0);
      const b = await c.reply(C, w.job, "yes please", me);
      expect(b.ok ? "" : b.message).toBe("");
      expect(b.ok && b.round).toBe(1);
      const r = await w.store.get(C, "job-adjustment", `${w.job}/001`);
      expect(r.ok && r.record.request).toBe("make the phone number larger");
      expect(r.ok && r.record.done).toBe(false);
      const mk = await w.store.list(C, "step-record");
      expect(mk.ok && mk.records.map((x) => [x.record.kind,
        x.record.role, x.record.done])).toEqual([["make",
        MARKETING_BUILD_MAKER, false]]);
      const k = { client: C, job: w.job, round: 1 };
      const made = await marketingAdjustmentMade(w.env, k, maker,
        "Phone number set at 28px");
      expect(made.ok ? "" : made.message).toBe("");
      const st = await w.store.list(C, "step-record");
      expect(st.ok && st.records.map((x) => [x.record.kind,
        x.record.role, x.record.done])).toEqual([["make",
        MARKETING_BUILD_MAKER, true], ["review", MARKETING_BUILD_REVIEWER,
        false]]);
      expect((await w.store.get(C, "job-adjustment", `${w.job}/001`))
        .ok && true).toBe(true);
      const back = await marketingAdjustmentReviewed(w.env, k, checker,
        "approved", "Phone number set at 28px");
      expect(back.ok && back.backToClient).toBe(true);
      const done = await w.store.get(C, "job-adjustment", `${w.job}/001`);
      expect(done.ok && done.record.done).toBe(true);
    });
  it("a review that asks for changes leaves the round open", async () => {
    const w = await world();
    await marketingAdjustmentAsked(w.env, C, w.job, me, "bigger phone");
    const k = { client: C, job: w.job, round: 1 };
    await marketingAdjustmentMade(w.env, k, maker, "28px");
    const r = await marketingAdjustmentReviewed(w.env, k, checker,
      "changes-asked", "28px");
    expect(r.ok && r.backToClient).toBe(false);
    const rd = await w.store.get(C, "job-adjustment", `${w.job}/001`);
    expect(rd.ok && rd.record.done).toBe(false);
  });
  it("only the roster's maker makes and its reviewer reviews",
    async () => {
      const w = await world();
      await marketingAdjustmentAsked(w.env, C, w.job, me, "bigger phone");
      const k = { client: C, job: w.job, round: 1 };
      expect((await marketingAdjustmentMade(w.env, k, op, "x")).ok)
        .toBe(false);
      await marketingAdjustmentMade(w.env, k, maker, "28px");
      expect((await marketingAdjustmentReviewed(w.env, k, maker,
        "approved", "28px")).ok).toBe(false);
    });
});

describe("what the chat refuses", () => {
  it("unconfirmed: a request said back is not recorded", async () => {
    const w = await world();
    const c = chat(w, [ASK, { say: "Which page is it on?" }]);
    await c.reply(C, w.job, "the phone number is too small", me);
    await c.reply(C, w.job, "hmm, let me think", me);
    expect(await count(w)).toBe(0);
  });
  it("a confirmation with nothing said back is refused and held",
    async () => {
      const w = await world();
      const c = chat(w, [YES, YES, YES]);
      const r = await c.reply(C, w.job, "yes", me);
      expect(r.ok).toBe(false);
      expect(!r.ok && r.code).toBe("agent-refused");
      expect(await count(w)).toBe(0);
    });
  it("the request must be said back to the client word for word",
    async () => {
      const w = await world();
      const bad = { say: "Okay.", request: "make the phone larger",
        points: POINT };
      const r = await chat(w, [bad, bad, bad]).reply(C, w.job, "bigger",
        me);
      expect(r.ok).toBe(false);
    });
  it("one request for each confirmed message", async () => {
    const w = await world();
    const two = { say: "Done, and I will also move the logo.",
      confirmed: true, request: "also move the logo", points: POINT };
    const c = chat(w, [ASK, two, two, two]);
    await c.reply(C, w.job, "the phone number is too small", me);
    const r = await c.reply(C, w.job, "yes, and move the logo", me);
    expect(r.ok).toBe(false);
    expect(await count(w)).toBe(0);
  });
  it("a confirmed request is recorded once: the next yes finds nothing",
    async () => {
      const w = await world();
      const c = chat(w, [ASK, YES, YES, YES, YES]);
      await c.reply(C, w.job, "bigger phone", me);
      expect((await c.reply(C, w.job, "yes", me)).ok).toBe(true);
      const again = await c.reply(C, w.job, "yes", me);
      expect(again.ok).toBe(false);
      expect(!again.ok && again.code).toBe("round-open");
    });
  it("a withdrawn request cannot be confirmed later", async () => {
    const w = await world();
    const c = chat(w, [ASK, { say: "No problem.", withdrawn: true }, YES,
      YES, YES]);
    await c.reply(C, w.job, "bigger phone", me);
    await c.reply(C, w.job, "no, leave it", me);
    expect((await c.reply(C, w.job, "yes", me)).ok).toBe(false);
    expect(await count(w)).toBe(0);
  });
  it("no build: refused, and nothing is recorded", async () => {
    const w = await world(false);
    const r = await chat(w, [ASK]).reply(C, w.job, "bigger phone", me);
    expect(!r.ok && r.code).toBe("no-build");
    const f = await marketingAdjustmentAsked(w.env, C, w.job, me, "x");
    expect(!f.ok && f.code).toBe("no-build");
  });
  it("approved already: refused in the chat and in the form", async () => {
    const w = await world();
    await passFloor(w.env, C, w.job, 40);
    const ap = await marketingFinalApproval(w.env, me, { client: C,
      jobNumber: w.job, version: 40, at: w.now(), approvedBy: { name:
        "Layla", role: "founder" }, proof: "chat" });
    expect(ap.ok).toBe(true);
    const r = await chat(w, [ASK]).reply(C, w.job, "bigger phone", me);
    expect(!r.ok && r.code).toBe("approved");
    const f = await marketingAdjustmentAsked(w.env, C, w.job, me, "x");
    expect(!f.ok && f.code).toBe("approved");
  });
  it("4qr: two rounds are included and the third is refused as a "
    + "round, in the form and in the chat, with no change order",
  async () => {
    const w = await world();
    for (let i = 0; i < MARKETING_ADJUSTMENT_ROUNDS; i++) {
      const a = await marketingAdjustmentAsked(w.env, C, w.job, me,
        `change ${i + 1}`);
      expect(a.ok && a.round).toBe(i + 1);
      const k = { client: C, job: w.job, round: i + 1 };
      await marketingAdjustmentMade(w.env, k, maker, "done");
      await marketingAdjustmentReviewed(w.env, k, checker, "approved",
        "done");
    }
    const f = await marketingAdjustmentAsked(w.env, C, w.job, me, "x");
    expect(!f.ok && f.code).toBe("rounds-used");
    expect(!f.ok && f.message).toContain(MARKETING_ROUNDS_TEXT.used.en);
    expect(!f.ok && f.message).toContain(MARKETING_ROUNDS_TEXT.used.ar);
    const c = chat(w, []);
    const r = await c.reply(C, w.job, "now the logo", me);
    expect(r.ok && r.say).toContain(MARKETING_ROUNDS_TEXT.used.en);
    expect(r.ok && r.say).toContain(MARKETING_ROUNDS_TEXT.used.ar);
    expect(r.ok && r.changeOrder).toBeUndefined();
    expect(r.ok && r.round).toBeUndefined();
    expect(await count(w)).toBe(2);
    const co = await w.store.list(C, "job-change-order");
    expect(co.ok && co.records.length).toBe(0);
  });
  it("4qr: two rounds by default, a number on the job and on each round",
    async () => {
      expect(MARKETING_ADJUSTMENT_ROUNDS).toBe(2);
      expect(MARKETING_REVISION_ROUNDS).toBe(2);
      const w = await world();
      const j = await w.store.get(C, "job", w.job);
      expect(j.ok && j.record.revisionRounds).toBe(2);
      await marketingAdjustmentAsked(w.env, C, w.job, me, "one");
      const r = await w.store.get(C, "job-adjustment", `${w.job}/001`);
      expect(r.ok && r.record.of).toBe(2);
    });
  it("4qr: the count is a number: a round 3 or a text count cannot "
    + "be stored", async () => {
    const w = await world();
    const rec = { client: C, jobNumber: w.job, round: 3, of: 2,
      request: "x", askedAt: w.now(), done: false };
    const three = await w.store.create(C, "job-adjustment", rec as never);
    expect(three.ok).toBe(false);
    const text = await w.store.create(C, "job-adjustment",
      { ...rec, round: 1, of: "two" } as never);
    expect(text.ok).toBe(false);
    const jobText = await w.store.replace(C, "job", { ...(await w.store
      .get(C, "job", w.job) as { record: object }).record,
    revisionRounds: "two" } as never, 1);
    expect(jobText.ok).toBe(false);
  });
  it("4qr: the client is told up front and each round names itself",
    async () => {
      const w = await world();
      const c = chat(w, [ASK, YES]);
      const a = await c.reply(C, w.job, "the phone is small", me);
      expect(a.ok && a.say).toContain(MARKETING_ROUNDS_TEXT.included.en);
      expect(a.ok && a.say).toContain(MARKETING_ROUNDS_TEXT.included.ar);
      const b = await c.reply(C, w.job, "yes", me);
      expect(b.ok && b.say).toContain("Round 1 of 2");
      expect(b.ok && b.say).toContain("الجولة 1 من 2");
    });
  it("4qr: a paid change order cannot open a third round", async () => {
    const w = await world();
    for (let i = 1; i <= 2; i++) {
      await marketingAdjustmentAsked(w.env, C, w.job, me, `c${i}`);
      const k = { client: C, job: w.job, round: i };
      await marketingAdjustmentMade(w.env, k, maker, "done");
      await marketingAdjustmentReviewed(w.env, k, checker, "approved",
        "d");
    }
    const r = await marketingAdjustmentAsked(w.env, C, w.job, me, "x",
      undefined, "change-order-1");
    expect(!r.ok && r.code).toBe("rounds-used");
  });
  it("vague feedback is refused: the agent must ask the client",
    async () => {
      const w = await world();
      const vague = { say: "I will make it better. Shall I?",
        request: "make it better", points: [{ target: "header",
          change: "make it better" }] };
      const r = await chat(w, [vague, vague, vague]).reply(C, w.job,
        "make it better", me);
      expect(!r.ok && r.code).toBe("agent-refused");
      expect(!r.ok && r.message).toContain("not clear and workable");
      const st = await w.store.get(C, "adjust-chat", w.job);
      expect(st.ok && st.record.pending).toBeUndefined();
    });
  it("a point that names no delivered item is vague", async () => {
    const w = await world();
    const bad = { ...ASK, points: [{ target: "the vibe",
      change: "make the phone number larger" }] };
    const r = await chat(w, [bad, bad, bad]).reply(C, w.job, "x", me);
    expect(r.ok).toBe(false);
  });
  it("a request with no points is refused", async () => {
    const w = await world();
    const { points: _p, ...bare } = ASK;
    const r = await chat(w, [bare, bare, bare]).reply(C, w.job, "x", me);
    expect(r.ok).toBe(false);
  });
  it("a full rework is routed to a change order, not a round",
    async () => {
      const w = await world();
      const rework = { say: "I will start over with a new direction for "
        + "the whole site. Shall I?", request: "start over with a new "
        + "direction for the whole site", points: [{ target: "website",
        change: "new direction for the whole site", kind:
          "new-direction" }] };
      const c = chat(w, [rework, YES]);
      await c.reply(C, w.job, "I want a totally new look", me);
      const r = await c.reply(C, w.job, "yes", me);
      expect(r.ok && r.changeOrder).toBe(1);
      expect(await count(w)).toBe(0);
      const co = await w.store.get(C, "job-change-order", `${w.job}/001`);
      expect(co.ok && co.record.reason).toBe("not-a-revision");
    });
});

const QUOTE = 1836; // fils; the pricing rule is open (LEDGER 4ml)

describe("a change order opens a round only once it is paid (4ea)", () => {
  async function opened() {
    const w = await world();
    const o = await marketingChangeOrderOpen(w.env, me, { client: C,
      job: w.job, request: "a new look", reason: "not-a-revision" });
    expect(o.ok && o.n).toBe(1);
    return { w, k: { client: C, job: w.job, n: 1 } };
  }
  const OID = marketingChangeOrderOrderId("C-0042-J001", 1);
  const LATE = "2027-01-01T00:00:00.000Z";
  const paidOrder = (net: number, state = "paid", at = LATE,
    id = OID) => ({ id, client: C, period: { start: "2026-12-01",
      end: "2026-12-31", days: 31 }, tier: "website",
    lines: [{ kind: "service",
      description: "Change", quantity: 1, unitFils: net, netFils: net }],
    netFils: net, vat: { rateBp: 0, amountFils: 0 }, grossFils: net,
    creditFils: 0, state, notices: [], createdAt: at });
  it("a quote needs a price from the caller: none, zero, fractions refused",
    async () => {
      const { w, k } = await opened();
      for (const bad of [0, -5, 1.5, Number.NaN, undefined as never]) {
        const r = await marketingChangeOrderQuote(w.env, k, op, bad);
        expect(!r.ok && r.code).toBe("no-price");
      }
      const co = await w.store.get(C, "job-change-order", `${w.job}/001`);
      expect(co.ok && co.record.state).toBe("awaiting-quote");
    });
  it("only a person sets the price, once, before the quote", async () => {
    const { w, k } = await opened();
    for (const by of [me, op]) {
      const r = await marketingChangeOrderSetPrice(w.env, k, by, 5000);
      expect(!r.ok && r.code).toBe("not-the-owner");
    }
    const owner = { kind: "person", id: "owner" } as const;
    for (const bad of [0, -1, 1.5, Number.NaN]) {
      const r = await marketingChangeOrderSetPrice(w.env, k, owner, bad);
      expect(!r.ok && r.code).toBe("no-price");
    }
    expect((await marketingChangeOrderSetPrice(w.env, k, owner, 5000)).ok)
      .toBe(true);
    expect((await marketingChangeOrderQuote(w.env, k, owner, 5000)).ok)
      .toBe(true);
    const late = await marketingChangeOrderSetPrice(w.env, k, owner, 1);
    expect(!late.ok && late.code).toBe("wrong-state");
  });
  it("unquoted and unpaid: no round opens", async () => {
    const { w, k } = await opened();
    const r = await marketingChangeOrderRound(w.env, k, me);
    expect(!r.ok && r.code).toBe("unpaid");
    expect(await count(w)).toBe(0);
  });
  it("quoted but unpaid: no round opens", async () => {
    const { w, k } = await opened();
    const q = await marketingChangeOrderQuote(w.env, k, op,
      QUOTE);
    expect(q.ok).toBe(true);
    const r = await marketingChangeOrderRound(w.env, k, me);
    expect(!r.ok && r.code).toBe("unpaid");
    expect(await count(w)).toBe(0);
  });
  it("an order not paid, or at another price, does not pay it",
    async () => {
      const { w, k } = await opened();
      const q = await marketingChangeOrderQuote(w.env, k, op,
        QUOTE);
      const price = q.ok ? q.priceFils : 0;
      await w.store.create(C, "signup-order", paidOrder(price,
        "awaiting-payment") as never);
      expect((await marketingChangeOrderPaid(w.env, k, op, OID)).ok)
        .toBe(false);
      const w2 = await opened();
      const q2 = await marketingChangeOrderQuote(w2.w.env, w2.k, op,
        QUOTE);
      expect(q2.ok).toBe(true);
      await w2.w.store.create(C, "signup-order", paidOrder(price + 1) as never);
      expect((await marketingChangeOrderPaid(w2.w.env, w2.k, op, OID))
        .ok).toBe(false);
    });
  it("paid at the quote: the round opens once, with its make step",
    async () => {
      const { w, k } = await opened();
      const q = await marketingChangeOrderQuote(w.env, k, op,
        QUOTE);
      const mk = await w.store.create(C, "signup-order", paidOrder(q.ok
        ? q.priceFils : 0) as never);
      expect(mk.ok ? "" : mk.message).toBe("");
      const pd = await marketingChangeOrderPaid(w.env, k, op, OID);
      expect(pd.ok ? "" : pd.message).toBe("");
      const r = await marketingChangeOrderRound(w.env, k, me);
      expect(r.ok && r.round).toBe(1);
      const rd = await w.store.get(C, "job-adjustment", `${w.job}/001`);
      expect(rd.ok && rd.record.paidBy).toBe("change-order-1");
      const again = await marketingChangeOrderRound(w.env, k, me);
      expect(!again.ok && again.code).toBe("unpaid");
    });
  const quoted = async () => {
    const { w, k } = await opened();
    const q = await marketingChangeOrderQuote(w.env, k, op,
      QUOTE);
    return { w, k, price: q.ok ? q.priceFils : 0 };
  };
  it("an order that does not name this change order cannot pay it",
    async () => {
      const { w, k, price } = await quoted();
      await w.store.create(C, "signup-order", paidOrder(price, "paid",
        LATE, "some-other-order") as never);
      const r = await marketingChangeOrderPaid(w.env, k, op,
        "some-other-order");
      expect(!r.ok && r.message).toContain("does not name");
    });
  it("the order that paid for a job cannot pay a change order",
    async () => {
      const { w, k, price } = await quoted();
      await w.store.create(C, "signup-order", paidOrder(price) as never);
      const j2 = await marketingOpenJob(w.env, { client: C,
        kind: "website", title: "Other", order: OID, by: op });
      expect(j2.ok).toBe(true);
      const r = await marketingChangeOrderPaid(w.env, k, op, OID);
      expect(!r.ok && r.message).toContain("payment of a job");
    });
  it("an order made before the quote cannot pay it", async () => {
    const { w, k, price } = await quoted();
    await w.store.create(C, "signup-order", paidOrder(price, "paid",
      "2026-01-01T00:00:00.000Z") as never);
    const r = await marketingChangeOrderPaid(w.env, k, op, OID);
    expect(!r.ok && r.message).toContain("before the quote");
  });
  it("a failed read refuses: the change orders, and the job's records",
    async () => {
      const { w, k, price } = await quoted();
      await w.store.create(C, "signup-order", paidOrder(price) as never);
      const bad = (coll: string) => ({ ...w.store,
        transaction: (c: string, fn: (tx: never) => Promise<never>) =>
          w.store.transaction(c, (tx) => fn({ ...tx,
            list: (cn: string, cl: string, f?: never) => cl === coll
              ? Promise.resolve({ ok: false, code: "x", message: "down" })
              : tx.list(cn, cl as never, f) } as never) as never) });
      const env = { ...w.env, store: bad("job-change-order") as never };
      const r = await marketingChangeOrderPaid(env, k, op, OID);
      expect(!r.ok && r.message).toContain("could not be read");
      const down = { ...w.store, list: (cn: string, cl: string, f?: never) =>
        cl === "job-approval" ? Promise.resolve({ ok: false, code: "x",
          message: "down" }) : w.store.list(cn, cl as never, f) };
      const no = await marketingAdjustmentRefusal(down as never, C, w.job);
      expect(no?.code).toBe("read-failed");
      const down2 = { ...w.store, list: (cn: string, cl: string,
        f?: never) => cl === "job-adjustment" ? Promise.resolve({
        ok: false, code: "x", message: "down" })
        : w.store.list(cn, cl as never, f) };
      const no2 = await marketingAdjustmentRefusal(down2 as never, C,
        w.job);
      expect(no2?.code).toBe("read-failed");
    });
  it("a paid round counts as one of the two", async () => {
    const { w, k } = await opened();
    const q = await marketingChangeOrderQuote(w.env, k, op,
      QUOTE);
    await w.store.create(C, "signup-order", paidOrder(q.ok
      ? q.priceFils : 0) as never);
    await marketingChangeOrderPaid(w.env, k, op, OID);
    await marketingChangeOrderRound(w.env, k, me);
    const kk = { client: C, job: w.job, round: 1 };
    await marketingAdjustmentMade(w.env, kk, maker, "done");
    await marketingAdjustmentReviewed(w.env, kk, checker, "approved", "d");
    const free = await marketingAdjustmentAsked(w.env, C, w.job, me,
      "the second");
    expect(free.ok && free.round).toBe(2);
  });
});

describe("the rounds an order includes", () => {
  it("the order's own rounds are the limit", async () => {
    const w = await world();
    const c = chat(w, [ASK, YES], 1);
    await c.reply(C, w.job, "bigger phone", me);
    expect((await c.reply(C, w.job, "yes", me)).ok).toBe(true);
    const k = { client: C, job: w.job, round: 1 };
    await marketingAdjustmentMade(w.env, k, maker, "done");
    await marketingAdjustmentReviewed(w.env, k, checker, "approved", "d");
    const r = await c.reply(C, w.job, "another", me);
    expect(r.ok && r.say).toContain(MARKETING_ROUNDS_TEXT.used.en);
    expect(await count(w)).toBe(1);
    const st = await w.store.get(C, "adjust-chat", w.job);
    expect(st.ok && st.record.pending).toBeUndefined();
  });
});
