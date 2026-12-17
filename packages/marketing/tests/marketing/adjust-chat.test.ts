// The adjustment chat (LEDGER 4lo, 4lc): chat text -> confirmed
// request -> round recorded -> make step started -> review step ->
// round done, the changed build back with the client. Each refusal
// has its own test; tests/faults in lab/w-adjust-guide plant a fault
// in each rule and show the matching test failing.
import { describe, expect, it } from "vitest";
import {
  marketingAdjustChat, marketingAdjustmentAsked, marketingAdjustmentMade,
  marketingAdjustmentReviewed, marketingFinalApproval, marketingMemoryStore,
  marketingOpenJob, MARKETING_ADJUSTMENT_ROUNDS, MARKETING_BUILD_MAKER,
  MARKETING_BUILD_REVIEWER, type MarketingAdjustAgent,
  type MarketingAdjustAgentTurn, type MarketingJobEnv, type MarketingStore,
} from "../../src/marketing";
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
const ASK: MarketingAdjustAgentTurn = { say: SAY,
  request: "make the phone number larger" };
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
      expect(a.ok && a.say).toBe(SAY);
      expect(await count(w)).toBe(0);
      const b = await c.reply(C, w.job, "yes please", me);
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
      const bad = { say: "Okay.", request: "make the phone larger" };
      const r = await chat(w, [bad, bad, bad]).reply(C, w.job, "bigger",
        me);
      expect(r.ok).toBe(false);
    });
  it("one request for each confirmed message", async () => {
    const w = await world();
    const two = { say: "Done, and I will also move the logo.",
      confirmed: true, request: "also move the logo" };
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
    const ap = await marketingFinalApproval(w.env, me, { client: C,
      jobNumber: w.job, version: 40, at: w.now(), approvedBy: { name:
        "Layla", role: "founder" }, proof: "chat" });
    expect(ap.ok).toBe(true);
    const r = await chat(w, [ASK]).reply(C, w.job, "bigger phone", me);
    expect(!r.ok && r.code).toBe("approved");
    const f = await marketingAdjustmentAsked(w.env, C, w.job, me, "x");
    expect(!f.ok && f.code).toBe("approved");
  });
  it("rounds used up: refused in the chat and in the form", async () => {
    const w = await world();
    for (let i = 0; i < MARKETING_ADJUSTMENT_ROUNDS; i++) {
      const a = await marketingAdjustmentAsked(w.env, C, w.job, me,
        `change ${i + 1}`);
      expect(a.ok).toBe(true);
      const k = { client: C, job: w.job, round: i + 1 };
      await marketingAdjustmentMade(w.env, k, maker, "done");
      await marketingAdjustmentReviewed(w.env, k, checker, "approved",
        "done");
    }
    const r = await chat(w, [ASK]).reply(C, w.job, "one more", me);
    expect(!r.ok && r.code).toBe("rounds-used");
    const f = await marketingAdjustmentAsked(w.env, C, w.job, me, "x");
    expect(!f.ok && f.code).toBe("rounds-used");
  });
  it("the order's own rounds are the limit", async () => {
    const w = await world();
    const c = chat(w, [ASK, YES, ASK], 1);
    await c.reply(C, w.job, "bigger phone", me);
    expect((await c.reply(C, w.job, "yes", me)).ok).toBe(true);
    const k = { client: C, job: w.job, round: 1 };
    await marketingAdjustmentMade(w.env, k, maker, "done");
    await marketingAdjustmentReviewed(w.env, k, checker, "approved", "d");
    const r = await c.reply(C, w.job, "another", me);
    expect(!r.ok && r.code).toBe("rounds-used");
  });
});
