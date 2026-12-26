// The adjustment chat, driven through the job page's own route
// (LEDGER 4lo, 4qr, 4qy): chat text -> two rounds -> a further ask
// is outside the order: nobody prices it, the client is told it can be
// added as a new order, and no round opens.
import { createCited } from
  "../../../packages/marketing/tests/marketing/services/inputs-kit";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { MARKETING_ROUNDS_TEXT } from "@payroll/contract";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  marketingAdjustmentMade, marketingAdjustmentReviewed,
  type MarketingAdjustAgent, type MarketingAdjustAgentTurn,
} from "@payroll/marketing/marketing";
import { jobAct, jobOf } from "../src/server/data/mine-job";
import { OUTSIDE_ORDER } from "../src/lib/outside-order";
import { loadFixture } from
  "../../../packages/contract/tests/marketing-fixture";
import { CLIENT, jobWorld } from "./job-world";

const walk = (d: string): string[] => readdirSync(d).flatMap((n) => {
  const p = join(d, n);
  return statSync(p).isDirectory() ? walk(p) : [p];
});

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
    const put = await createCited(w.kit.ports.store, CLIENT, {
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


describe("a third change is refused plainly (4qr, 4qy)", () => {
  it("two rounds are included; the third opens none and is refused",
    async () => {
      script([ASK("make the logo larger", "logo"), YES,
        ASK("make the menu larger", "menu")]);
      await say("now the logo");
      expect((await say("yes")).ok).toBe(true);
      const k = { client: CLIENT, job: w.job, round: 2 };
      await marketingAdjustmentMade(env(), k, agent, "logo");
      await marketingAdjustmentReviewed(env(), k, checker, "approved",
        "logo");
      expect((await view()).rounds).toHaveLength(2);
      const r = await say("and the menu too");
      expect(r.ok).toBe(true);
      const st = await w.kit.ports.store.get(CLIENT, "adjust-chat", w.job);
      expect(st.ok && st.record.turns.at(-1)?.text)
        .toContain(MARKETING_ROUNDS_TEXT.used.en);
      const v = await view();
      expect(v.rounds).toHaveLength(2);
      expect(v.requestRoutings).toEqual([]);
    });
  it("4qy: no screen, action or command sets or adjusts a price on an "
    + "order", async () => {
    for (const act of ["quoteChange", "payChange", "startChange"] as const) {
      const r = await jobAct(w.owner, CLIENT, w.job, act,
        form({ n: "1" }));
      expect(r).toMatchObject({ ok: false, code: "outside-order",
        message: OUTSIDE_ORDER.en });
    }
    expect((await view()).requestRoutings).toEqual([]);
    for (const gone of ["src/app/operator/changes",
      "src/server/data/request-routings.ts"]) {
      expect(existsSync(gone), gone).toBe(false);
    }
    const src = [...walk("src"), ...walk("../../packages/marketing/src")]
      .filter((f) => /\.(ts|tsx)$/.test(f))
      .filter((f) => new RegExp("setPrice|setChangePrice|"
        + "RequestRoutingSetPrice|RequestRoutingQuote")
        .test(readFileSync(f, "utf8")));
    expect(src).toEqual([]);
  });
});
