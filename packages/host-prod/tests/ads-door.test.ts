// What the knowledge door hands each ads seat: the copywriter writes the
// ad from the copywriter's packs, and the ads specialist sets the click
// cap in one call of its own, on its own model, from its pack's bidding
// and budget pages. The door is real; the model command stands in.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { useSpawn } from "../../../tools/lib/claude-spawn.mjs";
import { fakeSeat } from "../../../tools/lib/door-ab-fake.mjs";
import { isSilence } from "../../../tools/lib/seat-silence.mjs";
import { bidderOf } from "../src/ads-bidder";
import { adsMaker, panelReadOver } from "../src/ads-maker";
import { askOf, decideOf, readerOf } from "../src/model-ask";
import { marketingRuling } from "@payroll/contract/ruling";
import runtime from "../../../org/runtime.json";

const root = fs.mkdtempSync(path.join(os.tmpdir(), "ads-door-"));
const env = { MF_JOBS_ROOT: root };
let calls = 0;
beforeAll(() => useSpawn(fakeSeat(() => { calls += 1;
  return '{"cpcAed": 1.4, "reason": "small budget", "verdict": "clear",'
    + ' "why": "plain", "ads": [{"platform": "youtube",'
    + ' "en": "Warm bread"}]}'; })));
afterAll(() => useSpawn(null));

type Line = { role?: string; model?: string; agent?: string;
  rules?: { services: string[]; modules: { id: string }[] } };
/** The calls that carry the ledger's rules: no page of the old pool is
 * read (5dt). */
const usage = (job: string): Line[] => fs.readFileSync(path.join(root,
  "internal", job, "usage.jsonl"), "utf8").trim().split("\n")
  .map((l) => JSON.parse(l) as Line).filter((l) => l.rules);
const ruled = (l: Line) => {
  expect(l.rules!.services).toContain("social-campaigns");
  expect(l.rules!.modules.length).toBeGreaterThan(0);
};

const form = { order: "o1", client: "c", goal: "visits",
  emirates: ["dubai"], languages: ["english"], accounts: {} } as never;
const line = { platform: "youtube", adAccountId: "a", dailyAed: 19,
  days: 30, totalAed: 570 } as const;

describe("the ads seats at the knowledge door", () => {
  it("asks the ads specialist once, with the ads service's rules", async () => {
    calls = 0;
    const decide = await decideOf(env, { job: "INT-door-bid", capEnv: "X",
      service: "paid-social", decision: "click-cap" });
    expect(await bidderOf(decide, async () => form)("c", "o1", line))
      .toEqual({ aed: 1.4, why: "small budget" });
    expect(calls).toBe(1);
    const got = usage("INT-door-bid").at(-1)!;
    expect(got.agent).toBe("ppc-specialist");
    ruled(got);
    expect(got.model).toBe("claude-sonnet-5-6");
  }, 120_000);
  it("sends a manager's ruling on the ruling model", async () => {
    const decide = await decideOf(env, { job: "INT-door-ruled", capEnv: "X",
      service: "paid-social", decision: "click-cap" });
    await marketingRuling(() =>
      bidderOf(decide, async () => form)("c", "o1", line))();
    expect(usage("INT-door-ruled").at(-1)!.model)
      .toBe(runtime.rulingModel);
  }, 120_000);
  it("has the copywriter write, with the ads service's rules", async () => {
    const ask = await askOf(env, { job: "INT-door-copy", capEnv: "X",
      service: "paid-social" });
    const make = adsMaker({ ask, form: async () => form,
      brief: async () => ({ business: "K", sector: "bakery",
        goals: "visits", tone: "warm" }) });
    // the owner holds the review (4ts): the draft is made, not final
    await expect(make("c", "o1", { platforms: [line] } as never))
      .rejects.toThrow(/review held/);
    const got = usage("INT-door-copy")[0]!;
    expect(got.agent).toBe("copywriter");
    ruled(got);
  }, 120_000);
  it("reads on the reader's own model from the roster", async () => {
    const read = await readerOf(env, { job: "INT-door-seat", capEnv: "X",
      service: "paid-social", channel: "reader-panel" });
    await read!({ role: "quality-reviewer", system: "Judge.", task: "x" });
    expect(usage("INT-door-seat").at(-1)!.model).toBe("claude-opus-5-6");
  }, 120_000);
  it("refuses a role that is not on the roster, before any call",
    async () => {
      calls = 0;
      const job = { job: "INT-door-none", capEnv: "X",
        service: "paid-social", channel: "reader-panel" };
      const q = { role: "ads-reader", system: "s", task: "t" };
      await expect((await readerOf(env, job))!(q))
        .rejects.toThrow(/not on the roster/);
      await expect((await askOf(env, job))!(q))
        .rejects.toThrow(/not on the roster/);
      expect(calls).toBe(0);
    }, 120_000);
  it("has no reader that names no service", () => {
    // @ts-expect-error the door opens a service's pool: it must be named
    const none = () => readerOf(env, { job: "INT-door-none" });
    expect(none).toBeTypeOf("function");
  });
  it("has a roster reader judge the ad", async () => {
    const read = await readerOf(env, { job: "INT-door-read", capEnv: "X",
      service: "paid-social", channel: "reader-panel" });
    expect(await panelReadOver(read!)({ role: "", question: "Clear?",
      material: "Warm bread" })).toMatchObject({ verdict: "clear" });
    expect(usage("INT-door-read").at(-1)!.agent).toBe("gulf-reader");
  }, 120_000);
});

describe("a click cap ruled on", () => {
  it("shows the specialist the ruling whole and that cap", async () => {
    let task = "";
    const bid = bidderOf(async (q) => { task = q.task;
      return '{"cpcAed": 1, "reason": "lower"}'; }, async () => ({
      goal: "visits", emirates: ["dubai"], languages: ["english"] }) as never);
    await bid("c", "o1", { platform: "meta", dailyAed: 50, days: 30,
      bid: { aed: 3, why: "busy season" } } as never,
    "Set it lower: the budget is small.");
    expect(task).toContain("Set it lower: the budget is small.");
    expect(task).toContain("AED 3, because: busy season");
  });
});

describe("a click cap with no answer", () => {
  const read = async () => ({ goal: "visits", emirates: ["dubai"],
    languages: ["english"] }) as never;
  const line = { platform: "youtube", dailyAed: 19, days: 30 } as never;
  const failed = (bid: ReturnType<typeof bidderOf>) =>
    bid("c", "o1", line).then(() => null, (e: unknown) => e);
  it("is a silence where no model door is joined", async () => {
    expect(isSilence(await failed(bidderOf(null, read)))).toBe(true);
  });
  it("is not where the answer cannot be read", async () => {
    const e = await failed(bidderOf(async () => "no idea", read));
    expect(e).toBeInstanceOf(Error);
    expect(isSilence(e)).toBe(false);
  });
});

describe("a panel reader's reply with no words", () => {
  it.each(["", "...", "-"])("is no reading: %j", async (why) => {
    const read = panelReadOver(async () =>
      JSON.stringify({ verdict: "clear", why }));
    expect(await read({ role: "r", question: "q", material: "m" }))
      .toMatchObject({ verdict: "failed" });
  });
});
