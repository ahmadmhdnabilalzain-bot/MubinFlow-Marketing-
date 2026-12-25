import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  MarketingCouncilRecord, MarketingCouncilRun, MARKETING_COUNCIL_LIMIT_MS,
  type MarketingCouncilDraft,
} from "@payroll/contract";
import {
  marketingCouncilConcepts, marketingCouncilRecordBody, marketingRunCouncil,
} from "../../src/marketing";
import {
  choose, draftProblems, similar,
} from "../../src/marketing/services/council-gates";
import {
  assignScreens, assignStatements,
} from "../../src/marketing/services/council-assign";
import { readPairs } from "../../src/marketing/services/council-distinct";
import {
  brandProblems, conceptProblems, councilConcepts,
} from "../../src/marketing/services/council-concepts";
import {
  BRAND, core, draftOf, FILES, input, member, REF_MARK, resetJudge, three,
} from "./council-kit";
import { marketingBuildCouncilCore } from "../../src/marketing";

/** A call that carries the core: not the bench, not the judge, not the
 * seat's confirmation of the ruling. */
const NOT_BENCH = (k: { phase: string; prompt: string }) =>
  k.phase !== "bench" && k.phase !== "distinct"
  && !k.prompt.startsWith("Confirm the ruling");
const seeded = () => { let n = 0; return () => ((n += 1) * 0.37) % 1; };
const run = (m = three(), o = {}) => marketingRunCouncil(input, m,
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
    expect(MarketingCouncilRun.safeParse(r).success).toBe(true);
    expect(r.seats.map((s) => s.model)).toEqual(
      ["claude-opus-5-5", "claude-sonnet-5-5", "claude-sonnet-5-5"]);
    expect(r.bench?.result).toBe("won");
  });
  it("passes the concept contract's breadth gates", async () => {
    const r = await run();
    const list = marketingCouncilConcepts(r.picks);
    expect(new Set(list.map((c) => c.headline)).size).toBe(5);
    expect(list.every((c) => c.fitBy === "creative-director")).toBe(true);
  });
  it("shows reviewers no drafter and no draft id", async () => {
    const m = three();
    await run(m);
    const p = m[0]!.calls.find((c) => c.phase === "review")!.prompt;
    expect(p).not.toMatch(/alpha-\d|beta-\d|gamma-\d|"drafter"|"id"/);
  });
  it("opens rounds 1, 2 and 3 with the same block, for the cache",
    async () => {
      const m = three();
      await run(m);
      for (const seat of m) {
        const [one, two, three3] = ["brainstorm", "draft", "review"]
          .map((ph) => seat.calls.find((c) => c.phase === ph)!.prompt);
        // the packet is the block before round 1's question
        const stable = one!.slice(0, one!.indexOf("\n\nRound 1"));
        expect(stable.length).toBeGreaterThan(500);
        expect(two!.startsWith(stable)).toBe(true);
        expect(three3!.startsWith(stable)).toBe(true);
      }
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
    const base = { job: "x", status: "accepted", coreHash: core.hash,
      seats: [], notes: [],
      drafts: [], dropped: [], reviews: [], picks: [], elapsedMs: 300_001,
      targetMs: 120_000, limitMs: 300_000, withinTarget: false,
      phaseMs: { brainstorm: 0, draft: 0, review: 0, distinct: 0,
        bench: 0 },
      costUsd: 0, talks: [] };
    const e = MarketingCouncilRun.safeParse(base);
    expect(e.success).toBe(false);
    expect(JSON.stringify(e.error?.issues)).toMatch(/past the limit/);
  });
  it("marks a run inside two minutes as within the target", async () => {
    expect((await run()).withinTarget).toBe(true);
  });
});

describe("who sits", () => {
  const client = { ...input, job: "C-0001-J001" };
  it("refuses a cheap seat on a client job, and says which", async () => {
    const m = three();
    m[1] = { ...member("beta", { vendor: "google" }),
      model: "claude-haiku-5-5" };
    const r = await marketingRunCouncil(client, m);
    expect(r.status).toBe("refused");
    expect(r.refusedWhy).toMatch(/no cheap seat.*beta on claude-haiku/);
    expect(m[1]!.calls).toHaveLength(0);
  });
  it("does not take gemini-4-neon for a cheap seat", async () => {
    const m = three();
    m[1] = { ...member("beta", { vendor: "google" }),
      model: "gemini-4-neon" };
    expect((await marketingRunCouncil(client, m)).status).toBe("accepted");
  });
  it("lets an internal job sit a cheap model, and a client job a "
    + "strong one", async () => {
    const m = three();
    m[1] = { ...member("beta", { vendor: "google" }),
      model: "claude-haiku-5-5" };
    expect((await run(m)).status).toBe("accepted");
    expect((await marketingRunCouncil(client, three())).status)
      .toBe("accepted");
  });
  it("refuses fewer than three members", async () => {
    const r = await run([member("a"), member("b", { vendor: "v" })]);
    expect(r.status).toBe("refused");
  });
  it("refuses three members of one model (4nb)", async () => {
    const r = await run(["alpha", "beta", "gamma"].map((id) =>
      member(id, { model: "claude-sonnet-5-5" })));
    expect(r.status).toBe("refused");
    expect(r.refusedWhy).toMatch(/one model/);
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
    expect(r.dropped.filter((d) => d.drafter === "alpha")).toHaveLength(2);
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
    m[0] = member("alpha", { text: (p) => p === "draft"
      ? JSON.stringify({ concepts: [1, 2].map((n) => ({
        ...JSON.parse(draftOf("alpha", n)), screenIds: ["invented"] })) })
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
  it("shows the sets in the order chance gives, either way", async () => {
    const first = async (rng: () => number) => {
      const m = three();
      await marketingRunCouncil(input, m, { rng });
      return m[0]!.calls.find((x) => x.phase === "bench")!.prompt
        .split("\n")[1]!;
    };
    expect(await first(() => 0.1)).toContain(REF_MARK);
    expect(await first(() => 0.9)).not.toContain(REF_MARK);
  });
});

describe("the record", () => {
  it("adds up each member's cost", async () => {
    const r = await run(three({ costUsd: 0.25 }));
    // 13 rounds' asks and each of the two other seats' confirmation
    expect(r.costUsd).toBeCloseTo(0.25 * 15, 5);
    expect(r.seats[0]!.costUsd).toBeCloseTo(1.25, 5);
  });
});

describe("the concept contract on the five", () => {
  it("refuses five that share a headline, a message or too few "
    + "statements", async () => {
    const r = await run();
    const five = councilConcepts(r.picks);
    expect(conceptProblems(five)).toEqual([]);
    const same = five.map((c) => ({ ...c, headline: "One",
      leadBelief: "B", heroTreatment: "H",
      message: "Two", statement: "S1" }));
    const bad = conceptProblems(same).join(" | ");
    expect(bad).toMatch(/share the headline/);
    expect(bad).toMatch(/share the message/);
    expect(bad).toMatch(/strategy statements/);
  });
});

describe("the website knowledge core", () => {
  it("holds the never list and the bar whole, always", () => {
    const c = marketingBuildCouncilCore(FILES, { sector: "x",
      stage: "build" });
    expect(c.files).toEqual(["skills/website-guide/anti-patterns-2.md",
      "skills/website-guide/anti-patterns.md",
      "skills/website-guide/minimum-bar.md"].sort());
    expect(c.ruleIds).toEqual(expect.arrayContaining(["L1", "M1", "T1"]));
  });
  it("chooses sections by stage and sector, with a stable hash", () => {
    const heads = (sector: string, stage: "concept" | "build") =>
      marketingBuildCouncilCore(FILES, { sector, stage }).sections
        .map((s) => s.heading);
    expect(heads("x", "concept")).toEqual(["Colour", "Typography",
      "Concept"]);
    expect(heads("x", "build")).toEqual(["Performance gates"]);
    expect(marketingBuildCouncilCore(FILES, { sector: "software",
      stage: "concept" }).hash).toBe(core.hash);
    expect(core.hash).toMatch(/^[a-f0-9]{64}$/);
    // Spacing is not a chosen section: its ids may not be cited
    expect(core.ruleIds).not.toContain("G11");
    expect(core.ruleIds).toContain("G1");
  });
  it("refuses a root without the never list", () => {
    expect(() => marketingBuildCouncilCore(FILES.slice(0, 2),
      { sector: "x", stage: "concept" })).toThrow(/not all there/);
  });
  it("records the core hash of every member, and what each cited", async () => {
    const r = await run();
    expect(r.coreHash).toBe(core.hash);
    for (const s of r.seats) {
      expect(s.core?.hash).toBe(core.hash);
      expect(s.cited).toEqual(["L1", "G1"]);
    }
  });
  it("sends every member the core in its prompt", async () => {
    const m = three();
    await run(m);
    for (const x of m) {
      for (const c of x.calls.filter(NOT_BENCH)) {
        expect(c.prompt).toContain(core.hash.slice(0, 16));
        expect(c.prompt).toContain("### L1. Item L1");
      }
      const rv = x.calls.find((k) => k.phase === "review")!.prompt;
      expect(rv).toContain("### G1. Balance");
      expect(rv).not.toContain("### G11.");
    }
  });
  it("refuses a member that does not carry the core hash", async () => {
    const m = three();
    m[1] = member("beta", { noCore: true });
    const r = await run(m);
    expect(r.status).toBe("refused");
    expect(r.seats[1]!.failures[0]!.why).toMatch(/does not carry/);
  });
  it("refuses a pack-reading member that read no website guide", async () => {
    const m = three();
    m[0] = member("alpha", { reads: true, files: ["taste/SKILL.md"] });
    const r = await run(m);
    expect(r.status).toBe("refused");
    expect(r.seats[0]!.failures[0]!.why).toMatch(/read no file of the web/);
  });
  const wholeFiles = core.files.map((f) => f.replace(/^skills\//, ""));
  it("accepts a pack-reading member that read every whole file of the "
    + "core", async () => {
    const m = three();
    m[0] = member("alpha", { vendor: "anthropic", reads: true,
      files: wholeFiles });
    const r = await run(m);
    expect(r.status).toBe("accepted");
    expect(r.seats[0]!.core?.filesRead).toEqual(wholeFiles);
  });
  it("refuses a pack-reading member that read only part of the core",
    async () => {
      const m = three();
      m[0] = member("alpha", { vendor: "anthropic", reads: true,
        files: wholeFiles.slice(0, 1) });
      const r = await run(m);
      expect(r.status).toBe("refused");
      expect(r.seats[0]!.failures[0]!.why).toMatch(/whole files.*minimum-bar/);
    });
  it("tells a pack-reading member where to read the core, not the text",
    async () => {
      const m = three();
      m[0] = member("alpha", { vendor: "anthropic", reads: true,
        files: wholeFiles });
      await run(m);
      for (const c of m[0]!.calls.filter(NOT_BENCH)) {
        expect(c.prompt).toContain("Read these files of your pack");
        expect(c.prompt).toContain("- website-guide/anti-patterns.md".replace(
          "website-guide", "skills/website-guide"));
        expect(c.prompt).not.toContain("### L1. Item L1");
      }
      const other = m[1]!.calls.find((k) => k.phase === "draft")!.prompt;
      expect(other).toContain("### L1. Item L1");
    });
  it("refuses a core whose hash is not the hash of its text", async () => {
    const bad = { ...input, core: { ...core, text: `${core.text} x` } };
    const r = await marketingRunCouncil(bad, three());
    expect(r.status).toBe("refused");
    expect(r.refusedWhy).toMatch(/hash/);
  });
  it("drops a draft that cites an item the core does not hold", async () => {
    const m = three();
    m[0] = member("alpha", { cites: ["Z99"] });
    const r = await run(m);
    expect(r.dropped.filter((d) => d.drafter === "alpha")).toHaveLength(2);
    expect(r.dropped[0]!.why).toMatch(/Z99 is not an item/);
  });
  it("is never accepted by the record when a seat lacks the core", async () => {
    const r = await run();
    const bad = { ...r, seats: r.seats.map((s, i) => i === 0 ? { ...s,
      core: { hash: "", readsPacks: false, filesRead: [] } } : s) };
    const e = MarketingCouncilRun.safeParse(bad);
    expect(e.success).toBe(false);
    expect(JSON.stringify(e.error?.issues)).toMatch(/does not carry/);
    const bare = { ...r, seats: r.seats.map((s, i) => i === 0 ? { ...s,
      core: { hash: core.hash, readsPacks: true, filesRead: ["taste/x.md"] }
    } : s) };
    expect(JSON.stringify(MarketingCouncilRun.safeParse(bare).error
      ?.issues)).toMatch(/read no file of the website-guide/);
  });
});

describe("the council-record artifact of the order", () => {
  const fixture = JSON.parse(readFileSync(path.resolve(__dirname,
    "../../../contract/tests/fixtures/marketing/council-record.json"),
  "utf8"));
  const doc = async () => {
    const r = await run();
    return { envelope: fixture.envelope, body: marketingCouncilRecordBody(r) };
  };
  it("is the body the order's gates accept", async () => {
    const out = MarketingCouncilRecord.safeParse(await doc());
    expect(out.success ? [] : out.error.issues).toEqual([]);
  });
  it("names the five as the written concepts are named", async () => {
    const r = await run();
    expect(marketingCouncilRecordBody(r).five).toEqual(
      marketingCouncilConcepts(r.picks).map((c) => c.id));
  });
  it("says another model of the same vendor when two models sit",
    async () => {
      expect((await doc()).body.timing.thirdVendor)
        .toBe("another-model-same-vendor");
    });
  it("refuses to make a record from a refused council", async () => {
    const r = await run(three({ bench: "reference" }));
    expect(() => marketingCouncilRecordBody(r)).toThrow(/refused/);
  });
});

describe("the brand of the signed intake (LEDGER 4lu)", () => {
  const kept = { logo: "logo.svg", colours: ["0A0A0A"] };
  it("is in every member's packet", async () => {
    const m = three();
    await run(m);
    for (const c of m[0]!.calls.filter(NOT_BENCH)) {
      if (c.phase === "review") continue;
      expect(c.prompt).toContain("logo file: logo.svg");
      expect(c.prompt).toContain("colours: 0A0A0A");
    }
  });
  it("sets the kept logo and brand colours on a draft that wrote "
    + "them wrong (am-11), the gate stays a backstop", async () => {
    const m = three();
    m[0] = member("alpha", { logo: "other.svg" });
    m[1] = member("beta", { vendor: "google",
      palette: ["112233", "445566"] });
    const r = await run(m);
    expect(r.dropped.filter((d) => /logo|palette/.test(d.why))).toEqual([]);
    const mine = r.drafts.filter((d) => d.drafter !== "gamma");
    expect(mine.length).toBeGreaterThan(0);
    for (const d of r.drafts) {
      expect(d.logo).toBe("logo.svg");
      expect(d.palette).toContain("0A0A0A");
    }
    const bad = { ...r.drafts[0]!, logo: "other.svg",
      palette: ["112233", "445566"] };
    const why = draftProblems(bad, input, kept).join(" | ");
    expect(why).toMatch(/replaces the logo/);
    expect(why).toMatch(/brand colour 0A0A0A is not in its palette/);
  });
  it("refuses five where one drops the logo or a colour", async () => {
    const r = await run();
    expect(brandProblems(r.picks, kept)).toEqual([]);
    const bad = r.picks.map((p, i) => i === 0 ? { ...p, draft: { ...p.draft,
      logo: "x.svg", palette: ["112233", "445566"] } } : p);
    const out = brandProblems(bad, kept).join(" | ");
    expect(out).toMatch(/council-1: it replaces the logo/);
    expect(out).toMatch(/council-1: the brand colour 0A0A0A/);
  });
  it("refuses a brand the client has not confirmed", async () => {
    const r = await marketingRunCouncil({ ...input,
      brandSource: { ...BRAND, confirmedByClient: false } }, three());
    expect(r.status).toBe("refused");
    expect(r.refusedWhy).toMatch(/not confirmed the brand/);
  });
  it("refuses no brand with no approved logo yet", async () => {
    const r = await marketingRunCouncil({ ...input,
      brandSource: { kind: "none" } }, three());
    expect(r.status).toBe("refused");
    expect(r.refusedWhy).toMatch(/logo job comes first/);
  });
});

describe("five totally different concepts (the owner's rule)", () => {
  const raw = JSON.parse(readFileSync(path.resolve(__dirname,
    "fixtures-council-twins.json"), "utf8")) as Record<string, unknown>[];
  /** The two drafts of the first live run (concepts 4 and 5), in full. */
  const twins = raw.map((d, i) => ({ layout: [`a${i}`, "b", "c"],
    palette: [], screenIds: [], heroTreatment: `hero ${i}`,
    ...Object.fromEntries(Object.entries(d).map(
      ([k, v]) => [k, Array.isArray(v) ? v.join(" ") : v])) }) as
    unknown as MarketingCouncilDraft);
  const rank = (d: MarketingCouncilDraft, n: number) => ({ draft: d,
    backers: ["x"], score: 10 - n });
  it("takes only one of two concepts that share a statement and a gate",
    () => {
      const got = choose(twins.map(rank));
      expect(got).toHaveLength(1);
    });
  it("takes one of two that share only a statement", () => {
    const [a, b] = twins as [MarketingCouncilDraft, MarketingCouncilDraft];
    const far = { ...b, leadBelief: "Prices printed on a wall build trust",
      heroTreatment: "A wall of prices",
      message: "Every service has one fixed AED price",
      centralIdea: "A long wall of engraved prices", headline: "Wall" };
    expect(choose([rank(a, 0), rank(far, 1)])).toHaveLength(1);
  });
  it("takes one of two that share only a near-identical belief", () => {
    const [a, b] = twins as [MarketingCouncilDraft, MarketingCouncilDraft];
    const other = { ...b, statement: "S9" };
    expect(choose([rank(a, 0), rank(other, 1)])).toHaveLength(1);
  });
  it("takes both when nothing is shared", () => {
    const [a, b] = twins as [MarketingCouncilDraft, MarketingCouncilDraft];
    const far = { ...b, statement: "S9", headline: "Wall",
      heroTreatment: "A wall of prices", layout: ["wall", "tariff", "start"],
      leadBelief: "Prices printed on a wall build trust",
      message: "Every service has one fixed AED price",
      centralIdea: "A long wall of engraved prices" };
    expect(choose([rank(a, 0), rank(far, 1)])).toHaveLength(2);
  });
  it("sees the lead beliefs of the twins as nearly the same", () => {
    expect(similar(twins[0]!.leadBelief, twins[1]!.leadBelief)).toBe(true);
  });
  it("does not call two different ideas alike", () => {
    expect(similar("A lit wall of engraved AED prices the camera walks",
      "An architectural drafting table with a spine into eight bays"))
      .toBe(false);
  });
  it("refuses a council whose drafts carry fewer than five statements",
    async () => {
      const few = { ...input, statements: input.statements.slice(0, 4) };
      const r = await marketingRunCouncil(few, three());
      expect(r.status).toBe("refused");
      expect(r.refusedWhy).toMatch(/at least five are needed/);
    });
  it("picks five with five different statements", async () => {
    const r = await run();
    expect(new Set(r.picks.map((p) => p.draft.statement)).size).toBe(5);
  });
});

describe("the judge of distinctness", () => {
  it("clears the five and records its verdict", async () => {
    const r = await run();
    expect(r.distinct?.judge).toBe("alpha");
    expect(r.distinct?.rounds).toHaveLength(1);
    expect(r.distinct?.rounds[0]!.pairs).toEqual([]);
  });
  it("sees the five without who drafted them", async () => {
    const m = three();
    await run(m);
    const c = m[0]!.calls.find((k) => k.phase === "distinct")!;
    expect(c.prompt).toContain("centralIdea");
    expect(c.prompt).not.toMatch(/alpha-\d|beta-\d|gamma-\d|drafter/);
  });
  it("drops the lower ranked of a named pair and takes the five again",
    async () => {
      resetJudge();
      const m = three({ same: (n) => n === 0 ? [[1, 2]] : [] });
      const r = await run(m);
      expect(r.status).toBe("accepted");
      expect(r.distinct?.rounds).toHaveLength(2);
      const [first, second] = r.distinct!.rounds;
      const [a, b] = first!.pairs[0]!;
      expect(first!.picks.indexOf(a!)).toBeLessThan(first!.picks.indexOf(b!));
      expect(second!.picks).not.toContain(b);
      expect(r.picks.map((p) => p.draft.id)).not.toContain(b);
    });
  it("refuses a five where the judge still names a pair", async () => {
    resetJudge();
    const r = await run(three({ same: () => [[1, 2]] }));
    expect(r.status).toBe("refused");
    expect(r.refusedWhy).toMatch(/still names a pair|totally different/);
  });
  it("refuses when the judge gives no verdict", async () => {
    const m = three();
    m[0] = member("alpha", { vendor: "anthropic", text: (p) =>
      p === "distinct" ? "no idea" : undefined });
    const r = await run(m);
    expect(r.status).toBe("refused");
    expect(r.seats[0]!.failures.at(-1)?.phase).toBe("distinct");
  });
  it("is never accepted by the record unless the last round was clean",
    async () => {
      const r = await run();
      const named = { ...r, distinct: { judge: "alpha", rounds: [{
        picks: ["a-1", "b-1"], pairs: [["a-1", "b-1"]], why: "x" }] } };
      const e = MarketingCouncilRun.safeParse(named);
      expect(JSON.stringify(e.error?.issues)).toMatch(/has not cleared/);
      expect(MarketingCouncilRun.safeParse({ ...r, distinct: undefined })
        .success).toBe(false);
    });
  it("reads only pairs inside the five", () => {
    expect(readPairs('{"same":[[4,1]],"why":"gate"}', 5).pairs)
      .toEqual([[0, 3]]);
    expect(() => readPairs('{"same":[[1,9]],"why":"x"}', 5)).toThrow();
    expect(() => readPairs('{"same":[[2,2]],"why":"x"}', 5)).toThrow();
  });
});

describe("an answer with a key more than asked", () => {
  it("is read: the keys asked for count, the rest are set aside", async () => {
    const extra = (p: string) => (text: string) => {
      const o = JSON.parse(text);
      return JSON.stringify({ ...o, files_opened: ["website-guide/x.md"] });
    };
    const base = member("alpha", { vendor: "anthropic" });
    const ask = base.ask.bind(base);
    const m = three();
    m[0] = { ...base, async ask(a) {
      const r = await ask(a);
      return a.phase === "brainstorm" || a.phase === "bench" ? r
        : { ...r, text: extra(a.phase)(r.text) };
    } };
    const r = await run(m);
    expect(r.status).toBe("accepted");
  });
});

describe("each draft slot has its own statement", () => {
  const ids = ["alpha", "beta", "gamma"];
  it("deals six different statements to six slots", () => {
    const got = assignStatements(input, ids, 2, seeded());
    const all = [...got.values()].flat();
    expect(all).toHaveLength(6);
    expect(new Set(all).size).toBe(6);
    expect([...got.keys()]).toEqual(ids);
    expect(all.every((s) => input.statements.some((x) => x.id === s)))
      .toBe(true);
  });
  it("deals every slot its own screens, none to two slots", () => {
    const got = assignScreens(input, ids, 2, seeded());
    const all = [...got.values()].flat(2);
    expect(all.length).toBeGreaterThan(5);
    expect(new Set(all).size).toBe(all.length);
    expect([...got.values()].every((p) => p.length === 2)).toBe(true);
  });
  it("deals no screens when there are fewer than slots", () => {
    const few = { ...input, screens: ["home", "plan"] };
    expect([...assignScreens(few, ids, 2, seeded()).values()].flat(2))
      .toEqual([]);
  });
  it("lists a member's screens per concept, and the ids it may cite",
    async () => {
      const m = three();
      await run(m);
      const p = m[0]!.calls.find((c) => c.phase === "draft")!.prompt;
      expect(p).toMatch(/- concept 1: \w+/);
      expect(p).toContain("Item ids you may cite: ");
    });
  it("drops a draft that shows a screen dealt to another concept",
    async () => {
      const m = three();
      m[0] = member("alpha", { vendor: "anthropic", screens: ["figures",
        "orders"] });
      const r = await run(m);
      const why = r.dropped.filter((d) => d.drafter === "alpha")
        .map((d) => d.why).join(" | ");
      expect(why).toMatch(/not a screen dealt to this concept/);
    });
  it("refuses fewer statements than slots", () => {
    expect(() => assignStatements({ ...input,
      statements: input.statements.slice(0, 5) }, ids, 2, seeded()))
      .toThrow(/needs its own/);
  });
  it("tells each member its own statements, and only those", async () => {
    const m = three();
    await run(m);
    const dealt = m.map((x) => /order: ([S0-9, ]+)\./.exec(x.calls.find(
      (c) => c.phase === "draft")!.prompt.replace(/\s+/g, " "))![1]!);
    expect(new Set(dealt.join(", ").split(", ")).size).toBe(6);
  });
  it("drops a draft that is not on its given statement", async () => {
    const m = three();
    m[0] = member("alpha", { vendor: "anthropic", text: (p) => p === "draft"
      ? JSON.stringify({ concepts: [1, 2].map((n) => ({
        ...JSON.parse(draftOf("alpha", n)), statement: "S8" })) })
      : undefined });
    const r = await run(m);
    const why = r.dropped.filter((d) => d.drafter === "alpha")
      .map((d) => d.why).join(" | ");
    expect(why).toMatch(/is not the statement given/);
    expect(r.drafts.some((d) => d.drafter === "alpha")).toBe(false);
  });
  it("refuses a council with fewer statements than draft slots",
    async () => {
      const r = await marketingRunCouncil({ ...input, statements:
        input.statements.slice(0, 5) }, three());
      expect(r.status).toBe("refused");
      expect(r.refusedWhy).toMatch(/needs its own/);
    });
});
