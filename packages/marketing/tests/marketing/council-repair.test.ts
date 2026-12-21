// One repair turn per seat per round (LEDGER 4lc): a shape or reading
// slip is asked once more with the exact problem; a content rule is not
// repaired; a second failure drops the seat. Repairs are in run.json.
import { describe, expect, it } from "vitest";
import {
  MarketingCouncilRun, type MarketingCouncilInput,
} from "@payroll/contract";
import {
  marketingCouncilQuestionAt, marketingRunCouncil,
} from "../../src/marketing";
import { hasArabic } from "../../src/marketing/services/council-arabic";
import {
  brainstormPrompt, draftPrompt, refillReviewPrompt, reviewPrompt,
} from "../../src/marketing/services/council-prompts";
import { withRepair } from "../../src/marketing/services/council-repair";
import {
  core, draftOf, input, member, resetJudge, three,
} from "./council-kit";

const seeded = () => { let n = 0; return () => ((n += 1) * 0.37) % 1; };
const go = (i: MarketingCouncilInput, m: ReturnType<typeof three>) =>
  marketingRunCouncil(i, m, { rng: seeded() });
const REPAIRED = "REPAIR (the council's own note to you";
const whole = core.files.map((f) => f.replace(/^skills\//, ""));

type M = ReturnType<typeof member>;
type Asked = { phase: string; prompt: string };
/** `m` answers badly (`bad` gives the text) to every ask that is not a
 * repair, or to every ask when `always`; else the member answers. */
function flaky(m: M, bad: (phase: string) => string | undefined,
  always = false): M & { asks: Asked[] } {
  const asks: Asked[] = [];
  return { ...m, asks, async ask(a) {
    asks.push({ phase: a.phase, prompt: a.prompt });
    const text = bad(a.phase);
    if (text !== undefined && (always || !a.prompt.includes(REPAIRED))) {
      return { text, costUsd: 0.01 };
    }
    return m.ask(a);
  } };
}
/** The member's own draft answer with a layout name over 80 characters
 * (a list that is too long: code cannot cut words, so it is asked). */
const longLayout = (m: M) => (text: string) => {
  const o = JSON.parse(text) as { concepts: { layout: string[] }[] };
  o.concepts.forEach((c) => { c.layout[0] = "x".repeat(90); });
  return JSON.stringify(o);
};
const slip = (p: string) => p === "draft" ? "not json at all" : undefined;
const drafts = (a: { asks: Asked[] }) =>
  a.asks.filter((x) => x.phase === "draft");

describe("a repair turn for a shape or reading slip", () => {
  it("fixes a list that is too long", async () => {
    resetJudge();
    const m = three();
    const base = m[0]!;
    const a = flaky(base, () => undefined);
    const ask = a.ask;
    a.ask = async (x) => {
      if (x.phase === "draft" && x.prompt.includes("FIELD REPAIR")) {
        a.asks.push({ phase: x.phase, prompt: x.prompt });
        // LEDGER 4xx: only the faulty fields come back, each to be fixed
        const paths = [...x.prompt.matchAll(/^- (\S+): now/gm)]
          .map((q) => q[1]!);
        return { text: JSON.stringify(Object.fromEntries(paths.map((q) =>
          [q, "A short line"]))), costUsd: 0.01 };
      }
      const got = await ask(x);
      return x.phase === "draft" && !x.prompt.includes(REPAIRED)
        ? { ...got, text: longLayout(base)(got.text) } : got;
    };
    m[0] = a;
    const r = await go(input, m);
    expect(r.status).toBe("accepted");
    expect(r.repairs).toHaveLength(1);
    const [f] = r.repairs!;
    expect(f).toMatchObject({ seat: "alpha", phase: "draft", fixed: true });
    expect(f!.problem).toMatch(/layout.*80/);
    expect(drafts(a)).toHaveLength(2);
    expect(drafts(a)[1]!.prompt).toContain("FIELD REPAIR");
    expect(drafts(a)[1]!.prompt).toMatch(/layout/);
    expect(r.drafts.some((d) => d.drafter === "alpha")).toBe(true);
    expect(r.seats[0]!.failures).toEqual([]);
    expect(MarketingCouncilRun.safeParse(r).success).toBe(true);
  });
  it("fixes a pack file that was not read", async () => {
    resetJudge();
    const m = three();
    const base = member("alpha", { vendor: "anthropic", reads: true,
      files: whole });
    let first = true;
    m[0] = { ...base, async ask(a) {
      const got = await base.ask(a);
      if (a.phase === "brainstorm" && first) {
        first = false;
        return { ...got, filesRead: whole.slice(0, -1) };
      }
      return got;
    } };
    const r = await go(input, m);
    expect(r.status).toBe("accepted");
    expect(r.repairs).toHaveLength(1);
    expect(r.repairs![0]).toMatchObject({ seat: "alpha",
      phase: "brainstorm", fixed: true });
    expect(r.repairs![0]!.problem).toContain(whole.at(-1));
    const note = base.calls.find((c) => c.prompt.includes(REPAIRED))!;
    expect(note.prompt).toContain("Read those files whole");
  });
  it("gives a content-rule failure no repair", async () => {
    resetJudge();
    const w = member("alpha", { headline: () => "Smart AI for you" });
    const r = await go(input, [w, ...three().slice(1)]);
    expect(r.dropped.map((d) => d.why).join()).toMatch(/AI/);
    expect(r.repairs).toBeUndefined();
    expect(w.calls.filter((c) => c.phase === "draft")).toHaveLength(1);
  });
  it("gives a wrong statement no repair", async () => {
    resetJudge();
    const w = member("alpha", { text: (p) => p === "draft"
      ? JSON.stringify({ concepts: [1, 2].map((n) => ({
        ...JSON.parse(draftOf("alpha", n)), statement: "S1" })) })
      : undefined });
    const r = await go(input, [w, ...three().slice(1)]);
    expect(r.repairs).toBeUndefined();
    expect(w.calls.filter((c) => c.phase === "draft")).toHaveLength(1);
  });
  it("drops the seat when the second answer fails too", async () => {
    resetJudge();
    const m = three();
    const a = flaky(m[0]!, slip, true);
    m[0] = a;
    const r = await go(input, m);
    expect(r.status).toBe("refused");
    expect(drafts(a)).toHaveLength(2);
    expect(r.repairs).toHaveLength(1);
    expect(r.repairs![0]).toMatchObject({ seat: "alpha", fixed: false });
    expect(r.seats[0]!.failures).toHaveLength(1);
    expect(r.seats[0]!.failures[0]!.phase).toBe("draft");
  });
  it("writes no repairs field when none was needed", async () => {
    resetJudge();
    const r = await go(input, three());
    expect(r.repairs).toBeUndefined();
  });
});

describe("the repair note keeps the packet and Arabic out", () => {
  const AR = "نحن نصنع مواقع جميلة للشركات في الإمارات";
  it("a Gemini seat's repair prompt keeps the prefix, holds no Arabic",
    async () => {
      resetJudge();
      const g = member("alpha", { vendor: "google", model: "gemini-3-pro" });
      const a = flaky(g, slip);
      const m = [member("beta", { vendor: "anthropic" }), a,
        member("gamma", { vendor: "anthropic" })];
      const r = await marketingRunCouncil({ ...input,
        brief: `${input.brief}\n${AR}` }, m, { rng: seeded() });
      expect(r.repairs?.[0]).toMatchObject({ seat: "alpha", fixed: true });
      const used = drafts(a);
      expect(used).toHaveLength(2);
      expect(hasArabic(used[1]!.prompt)).toBe(false);
      const at = marketingCouncilQuestionAt(used[0]!.prompt);
      expect(used[1]!.prompt.startsWith(used[0]!.prompt.slice(0, at)))
        .toBe(true);
    });
});

describe("where the question starts in every prompt", () => {
  const kept = { logo: "logo.svg", colours: ["0A0A0A"] };
  const body = JSON.parse(draftOf("alpha", 1));
  const shown = [{ label: "D1", draft: { ...body, id: "a-1",
    drafter: "alpha" } }];
  const prompts = {
    brainstorm: brainstormPrompt(input, kept),
    round2: draftPrompt(input, kept, [], false, ["S1", "S2"], []),
    refill: draftPrompt(input, kept, [], false, ["S1"], [], "avoid x"),
    review: reviewPrompt(input, kept, shown, 1),
    refillReview: refillReviewPrompt(input, kept, shown),
  };
  it("is found in each, short enough to be a task", () => {
    for (const [name, p] of Object.entries(prompts)) {
      const at = marketingCouncilQuestionAt(p);
      expect(at, name).toBeGreaterThan(0);
      expect(p.length - at, name).toBeLessThan(1700);
      expect(p.slice(0, at), name).toContain("[DATA");
    }
  });
  it("puts the repair note before the question, not in it", () => {
    const p = prompts.round2;
    const at = marketingCouncilQuestionAt(p);
    const r = withRepair(p, "cites holds at most 12 ids");
    const to = marketingCouncilQuestionAt(r);
    expect(r.slice(to)).toBe(p.slice(at));
    expect(r.startsWith(p.slice(0, at))).toBe(true);
    expect(r.slice(at, to)).toContain("cites holds at most 12 ids");
  });
});
