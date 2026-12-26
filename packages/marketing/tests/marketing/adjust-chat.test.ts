// The adjustment chat (LEDGER 4lo, 4lc): chat text -> confirmed
// request -> round recorded -> make step started -> review step ->
// round done, the changed build back with the client. Each refusal
// has its own test; tests/faults in lab/w-adjust-guide plant a fault
// in each rule and show the matching test failing.
import { describe, expect, it } from "vitest";
import {
  MARKETING_OUTSIDE_ORDER, marketingAdjustmentRefusal,
  marketingAdjustChat, marketingAdjustmentAsked, marketingAdjustmentMade,
  marketingAdjustmentReviewed, marketingFinalApproval, marketingMemoryStore,
  marketingOpenJob, MARKETING_ADJUSTMENT_ROUNDS, MARKETING_BUILD_MAKER,
  MARKETING_BUILD_REVIEWER, type MarketingAdjustAgent,
  type MarketingAdjustAgentTurn, type MarketingJobEnv, type MarketingStore,
} from "../../src/marketing";
import {
  MARKETING_REVISION_ROUNDS, MARKETING_ROUNDS_TEXT, marketingRoundLine,
} from "@payroll/contract";
import { passFloor } from "./floor-kit";
import { loadFixture } from "../../../contract/tests/marketing-fixture";
import { createCited } from "./services/inputs-kit";
import { KIT_ORDER } from "./services/yes-kit";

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
    title: "Site", order: KIT_ORDER, by: op });
  const job = j.ok ? j.job.number : "";
  if (build) {
    const f = loadFixture("website-build");
    const { release: _r, ...base } = f["envelope"] as { release?: unknown };
    const r = await createCited(store, C, { client: C,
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
    + "round, in the form and in the chat, with no new order",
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
    expect(r.ok && r.requestRouting).toBeUndefined();
    expect(r.ok && r.round).toBeUndefined();
    expect(await count(w)).toBe(2);
    const co = await w.store.list(C, "job-request-routing");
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
    // A job is written once, so the count is tried on a new record.
    const job = await w.store.get(C, "job", w.job) as { record: object };
    const save = (revisionRounds: unknown) => w.store.create(C, "job",
      { ...job.record, number: "C-0042-J002", revisionRounds } as never);
    expect(await save("two"))
      .toMatchObject({ ok: false, code: "invalid-record" });
    // The control: the same write with a number is taken.
    expect((await save(2)).ok).toBe(true);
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
      expect(b.ok && b.say).toContain(marketingRoundLine(1).ar);
    });
  it("4qr: a paid new order cannot open a third round", async () => {
    const w = await world();
    for (let i = 1; i <= 2; i++) {
      await marketingAdjustmentAsked(w.env, C, w.job, me, `c${i}`);
      const k = { client: C, job: w.job, round: i };
      await marketingAdjustmentMade(w.env, k, maker, "done");
      await marketingAdjustmentReviewed(w.env, k, checker, "approved",
        "d");
    }
    const r = await marketingAdjustmentAsked(w.env, C, w.job, me, "x",
      undefined, "request-routing-1");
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
  it("a full rework is routed to a new order, not a round",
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
      expect(r.ok && r.requestRouting).toBe(1);
      expect(await count(w)).toBe(0);
      const co = await w.store.get(C, "job-request-routing", `${w.job}/001`);
      expect(co.ok && co.record.reason).toBe("not-a-revision");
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
