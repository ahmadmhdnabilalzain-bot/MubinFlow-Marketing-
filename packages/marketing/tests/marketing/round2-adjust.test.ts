// The reply of a request outside the order carries the same line the
// chat record has.
import { KIT_ORDER } from "./services/yes-kit";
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

describe("a request outside the order", () => {
  it("says so in the reply too", async () => {
    const w = await world();
    const request = "redo the whole design in another style";
    const c = chat(w, [{ say: `${request}. Shall I?`, request,
      points: [{ target: "header", change: request,
        kind: "new-direction" }] }, YES]);
    await c.reply(C, w.job, "start over", me);
    const b = await c.reply(C, w.job, "yes", me);
    expect(b.ok && b.requestRouting).toBe(1);
    expect(b.ok && b.say).toContain(MARKETING_OUTSIDE_ORDER.en);
    expect(b.ok && b.say).toContain(MARKETING_OUTSIDE_ORDER.ar);
  });
});
