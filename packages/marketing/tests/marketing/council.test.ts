import { describe, expect, it } from "vitest";
import {
  MarketingCouncilRecord, MARKETING_COUNCIL_LIMIT_MS,
} from "@payroll/contract";
import { marketingCouncilConcepts, runMarketingCouncil } from
  "../../src/marketing";
import {
  conceptProblems, councilConcepts,
} from "../../src/marketing/services/council-concepts";
import { input, member, REF_MARK, three } from "./council-kit";

const seeded = () => { let n = 0; return () => ((n += 1) * 0.37) % 1; };
const run = (m = three(), o = {}) => runMarketingCouncil(input, m,
  { rng: seeded(), ...o });

describe("the council's happy path", () => {
  it("returns five, with who drafted and who backed each", async () => {
    const r = await run();
    expect(r.status).toBe("accepted");
    expect(r.picks).toHaveLength(5);
    for (const p of r.picks) {
      expect(p.backers.length).toBeGreaterThan(0);
      expect(p.backers).not.toContain(p.draft.drafter);
    }
    expect(MarketingCouncilRecord.safeParse(r).success).toBe(true);
    expect(r.seats.map((s) => s.vendor)).toEqual(["alpha", "beta", "alpha"]);
    expect(r.bench?.result).toBe("won");
  });
  it("passes the concept contract's breadth gates", async () => {
    const r = await run();
    const list = marketingCouncilConcepts(r.picks);
    expect(new Set(list.map((c) => c.headline)).size).toBe(5);
    expect(list.filter((c) => c.product.led).length).toBeGreaterThan(2);
  });
  it("shows reviewers no drafter and no draft id", async () => {
    const m = three();
    await run(m);
    const p = m[0]!.calls.find((c) => c.phase === "review")!.prompt;
    expect(p).not.toMatch(/alpha-\d|beta-\d|gamma-\d|"drafter"|"id"/);
  });
  it("shows the bench no hint of which set is which", async () => {
    const m = three();
    await run(m);
    const p = m[0]!.calls.find((c) => c.phase === "bench")!;
    const frame = (p.system + p.prompt).split("\n").filter((l) =>
      !/^\d\./.test(l)).join("\n");
    expect(frame).not.toMatch(/council|owner|reference|alpha|member/i);
    expect(p.prompt).toContain(REF_MARK);
  });
});

describe("the time limit", () => {
  it("refuses, as a record, a run past five minutes", async () => {
    let t = 0;
    const m = three({ tick: () => { t += 200_000; } });
    const r = await run(m, { now: () => t });
    expect(r.status).toBe("refused");
    expect(r.refusedWhy).toMatch(/limit/);
    expect(r.elapsedMs).toBeGreaterThan(MARKETING_COUNCIL_LIMIT_MS);
    expect(r.withinTarget).toBe(false);
  });
  it("cannot be set above five minutes", async () => {
    const r = await run(three(), { limitMs: 10 * 60_000 });
    expect(r.limitMs).toBe(MARKETING_COUNCIL_LIMIT_MS);
  });
  it("stops a member that never answers", async () => {
    const m = [member("a", { hang: true }), member("b"), member("c")];
    const t0 = Date.now();
    const r = await run(m, { limitMs: 60 });
    expect(Date.now() - t0).toBeLessThan(2000);
    expect(r.status).toBe("refused");
    expect(m[0]!.calls[0]!.signal.aborted).toBe(true);
  });
  it("is never accepted by the record's own rule", () => {
    const base = { job: "x", status: "accepted", seats: [], notes: [],
      drafts: [], dropped: [], reviews: [], picks: [], elapsedMs: 300_001,
      targetMs: 120_000, limitMs: 300_000, withinTarget: false,
      phaseMs: { brainstorm: 0, draft: 0, review: 0, bench: 0 },
      costUsd: 0 };
    const e = MarketingCouncilRecord.safeParse(base);
    expect(e.success).toBe(false);
    expect(JSON.stringify(e.error?.issues)).toMatch(/past the limit/);
  });
  it("marks a run inside two minutes as within the target", async () => {
    expect((await run()).withinTarget).toBe(true);
  });
});

describe("who sits", () => {
  it("refuses fewer than three members", async () => {
    const r = await run([member("a"), member("b", { vendor: "v" })]);
    expect(r.status).toBe("refused");
  });
  it("refuses three members of one vendor", async () => {
    const r = await run([member("a", { vendor: "v" }),
      member("b", { vendor: "v" }), member("c", { vendor: "v" })]);
    expect(r.status).toBe("refused");
  });
  it("records a member that failed, and refuses below three", async () => {
    const m = three();
    m[1] = member("beta", { fail: "draft" });
    const r = await run(m);
    expect(r.status).toBe("refused");
    expect(r.seats[1]!.failures[0]!.phase).toBe("draft");
    expect(r.refusedWhy).toMatch(/only 2 members/);
  });
  it("records an answer that is not the asked shape", async () => {
    const m = three();
    m[2] = member("gamma", { vendor: "alpha", text: (p) =>
      p === "review" ? '{"backs":["D1"],"comment":"x"}' : undefined });
    const r = await run(m);
    expect(r.status).toBe("refused");
    expect(r.seats[2]!.failures[0]!.why).toMatch(/6 different drafts/);
  });
});

describe("the gates on a draft and on the five", () => {
  const ai = (n: number) => `Smart AI for everyone ${n}`;
  it("drops a draft whose headline says AI, with the reason", async () => {
    const m = three();
    m[0] = member("alpha", { headline: ai });
    const r = await run(m);
    expect(r.dropped.filter((d) => d.drafter === "alpha")).toHaveLength(3);
    expect(r.dropped[0]!.why).toMatch(/AI/);
    expect(r.drafts.some((d) => d.drafter === "alpha")).toBe(false);
  });
  it("does not count a drafter's back of its own draft", async () => {
    const r = await run();
    for (const p of r.picks) expect(p.backers).not.toContain(p.draft
      .drafter);
  });
  it("never picks two drafts with one headline", async () => {
    const same = () => "One headline for all";
    const r = await run(three({ headline: same }));
    expect(r.status).toBe("refused");
  });
  it("refuses a draft naming a screen that was not given", async () => {
    const m = three();
    m[0] = member("alpha", { text: (p) => p === "draft" ? JSON.stringify({
      concepts: [1, 2, 3].map((n) => ({ headline: `h${n}`, message: `m${n}`,
        idea: `i${n}`, layout: `l${n}`, sections: ["a", "b", "c"],
        type: "t", colour: "c", hero: "h", productAndWork: "p",
        motion: "m", statement: "S1", shows: "product",
        screenIds: ["invented"], sampleLabelled: true })) })
      : undefined });
    const r = await run(m);
    expect(r.dropped.map((d) => d.why).join()).toMatch(/not a given/);
  });
});

describe("the blind bench", () => {
  it("refuses a set that loses to the owner's five", async () => {
    const r = await run(three({ bench: "reference" }));
    expect(r.status).toBe("refused");
    expect(r.refusedWhy).toMatch(/lost the blind bench/);
    expect(r.bench?.result).toBe("lost");
  });
  it("accepts a tie", async () => {
    const r = await run(three({ bench: "tie" }));
    expect(r.status).toBe("accepted");
    expect(r.bench?.result).toBe("tied");
  });
  it("judges whichever order the sets are shown in", async () => {
    const seen = new Set<string>();
    for (let k = 0; k < 8; k += 1) {
      const m = three();
      await runMarketingCouncil(input, m);
      for (const c of m[0]!.calls.filter((x) => x.phase === "bench")) {
        seen.add(c.prompt.slice(0, 16));
      }
    }
    expect(seen.size).toBeGreaterThan(1);
  });
});

describe("the record", () => {
  it("adds up each member's cost", async () => {
    const r = await run(three({ costUsd: 0.25 }));
    expect(r.costUsd).toBeCloseTo(0.25 * 12, 5);
    expect(r.seats[0]!.costUsd).toBeCloseTo(1, 5);
  });
});

describe("the concept contract on the five", () => {
  it("refuses five that share a headline, a message or too few "
    + "statements", async () => {
    const r = await run();
    const five = councilConcepts(r.picks);
    expect(conceptProblems(five, true)).toEqual([]);
    const same = five.map((c) => ({ ...c, headline: "One",
      message: "Two", statement: "S1" }));
    const bad = conceptProblems(same, true).join(" | ");
    expect(bad).toMatch(/share the headline/);
    expect(bad).toMatch(/share the message/);
    expect(bad).toMatch(/strategy statements/);
  });
  it("refuses a software business with fewer than three led", async () => {
    const r = await run();
    const five = councilConcepts(r.picks).map((c, i) => i < 3 ? {
      ...c, product: { ...c.product, led: false, shows: "none" as const,
        screenIds: [], screens: "none" as const,
        sampleDataLabelled: false } } : c);
    expect(conceptProblems(five, true).join()).toMatch(/at least 3/);
    expect(conceptProblems(five, false)).toEqual([]);
  });
});
