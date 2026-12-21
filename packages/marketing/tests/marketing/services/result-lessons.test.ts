// Results teach the agents (LEDGER 4wl): a winning trait is proposed
// with its figures as quoted evidence, a thin one refused, one that stops
// holding is retired by a role that may decide it, a rule that breaks an
// owner or pack rule or an approved lesson is refused in words, a
// seasonal win is marked, and a client's lessons reach only that
// client's tasks, the maker's and the reviewer's alike. Every post here
// is an invented fixture; no client exists.
import { describe, expect, it } from "vitest";
import {
  marketingLessonMatch, marketingMemoryLessonStore,
  marketingResultLessons, marketingRetireResultLessons,
  marketingResultTraitReadings, type ResultPost,
} from "../../../src/marketing";

const A = "fixture-client-a";
const B = "fixture-client-b";
const AT = "2026-12-20T10:00:00.000Z";
const base = { client: A, sector: "dates", period: "2026-11", at: AT };

let n = 0;
const posts = (count: number, value: number, traits: object,
  o: Partial<ResultPost> = {}): ResultPost[] =>
  Array.from({ length: count }, () => ({ id: `p${++n}`,
    channel: "instagram", date: "2026-10-08", impressions: 5000, value,
    traits: traits as Record<string, string>, ...o }));

const mix = () => [...posts(6, 0.024, { format: "reel-15s" }),
  ...posts(6, 0.012, { format: "carousel-5" })];

const approve = (s: ReturnType<typeof marketingMemoryLessonStore>,
  id: string) => {
  const l = s.get(A, id)!;
  return s.replace({ ...l, status: "approved", decidedBy: "account-manager",
    decidedAt: AT, reason: "the figures hold" });
};

describe("a winning trait is proposed", () => {
  it("files a client lesson with the figures as quoted evidence", () => {
    const s = marketingMemoryLessonStore();
    const run = marketingResultLessons(s, { ...base, posts: mix() });
    const win = run.proposed.find((l) => l.rule.startsWith("Do use"))!;
    expect(win).toMatchObject({ status: "proposed", scope: "client",
      client: A, artifacts: ["content-calendar"], trigger: "retro",
      roles: ["social-media-manager", "creative-director"] });
    expect(win.rule).toBe("Do use the reel-15s format on instagram.");
    expect((win.quotes ?? []).join(" ")).toMatch(/6 posts, 30000 impress/);
    expect((win.quotes ?? []).join(" ")).toContain("lift 1.33");
    expect(win.rule).not.toMatch(/%|impress|lift|median/);
    const lose = run.proposed.find((l) => l.rule.startsWith("Do not"))!;
    expect(lose.rule).toBe("Do not use the carousel-5 format on "
      + "instagram.");
    expect(s.list(A)).toHaveLength(2);
  });
  it("is judged against the client's own median, not a fixed bar", () => {
    const r = marketingResultTraitReadings(mix());
    const reel = r.find((x) => x.value === "reel-15s")!;
    expect(reel).toMatchObject({ lift: 1.33, direction: "win" });
    expect(reel.own).toBeCloseTo(0.018, 6);
    // The same figures on a cost metric: lower is better.
    const c = marketingResultTraitReadings(mix(), true);
    expect(c.find((x) => x.value === "reel-15s")!.direction)
      .toBe("lose");
  });
  it("refreshes an open proposal in a later period, not a second", () => {
    const s = marketingMemoryLessonStore();
    marketingResultLessons(s, { ...base, posts: mix() });
    const again = marketingResultLessons(s, { ...base, period: "2026-12",
      posts: mix() });
    expect(again.proposed).toHaveLength(0);
    expect(again.refreshed).toHaveLength(2);
    expect(s.list(A)).toHaveLength(2);
    expect(s.list(A)[0]!.quotes).toHaveLength(2);
  });
});

describe("a thin trait is refused", () => {
  it("names the posts or impressions that are missing", () => {
    const s = marketingMemoryLessonStore();
    const few = [...posts(4, 0.03, { format: "story-9s" }),
      ...posts(8, 0.012, { format: "carousel-5" })];
    const run = marketingResultLessons(s, { ...base, posts: few });
    expect(run.thin[0]!.why).toMatch(/4 post\(s\).*at least 5/);
    expect(s.list(A).some((l) => l.rule.includes("story-9s")))
      .toBe(false);
    const quiet = [...posts(6, 0.03, { format: "story-9s" },
      { impressions: 1200 }), ...posts(8, 0.012, { format: "x" })];
    const r2 = marketingResultLessons(marketingMemoryLessonStore(),
      { ...base, posts: quiet });
    expect(r2.thin.some((t) => /impressions behind it/.test(t.why)))
      .toBe(true);
  });
  it("leaves out posts with too few impressions altogether", () => {
    const r = marketingResultTraitReadings(posts(9, 0.05, { format: "a" },
      { impressions: 400 }));
    expect(r).toHaveLength(0);
  });
});

describe("a trait that stops holding is retired", () => {
  it("is named, then retired by the account manager only", () => {
    const s = marketingMemoryLessonStore();
    const first = marketingResultLessons(s, { ...base, posts: mix() });
    const win = first.proposed.find((l) => l.rule.startsWith("Do use"))!;
    approve(s, win.id);
    const flat = [...posts(6, 0.018, { format: "reel-15s" }),
      ...posts(6, 0.018, { format: "carousel-5" })];
    const next = marketingResultLessons(s, { ...base, period: "2026-12",
      posts: flat });
    expect(next.retire.map((x) => x.id)).toContain(win.id);
    expect(next.retire[0]!.why).toMatch(/no longer a|not in the latest/);
    const maker = marketingRetireResultLessons(s, A, next.retire,
      "social-media-manager", AT);
    expect(maker.retired).toHaveLength(0);
    expect(maker.refused[0]!.why).toMatch(/signer of its artifact or the/);
    const done = marketingRetireResultLessons(s, A, next.retire,
      "account-manager", AT);
    expect(done.retired).toContain(win.id);
    expect(s.get(A, win.id)).toMatchObject({ status: "retired",
      decidedBy: "account-manager" });
    expect(marketingLessonMatch(s.list(A), [], "social-media-manager",
      "content-calendar")).toHaveLength(0);
  });
  it("goes when the trait gets thin", () => {
    const s = marketingMemoryLessonStore();
    const l = marketingResultLessons(s, { ...base, posts: mix() })
      .proposed[0]!;
    const thinner = [...posts(3, 0.024, { format: "reel-15s" }),
      ...posts(8, 0.012, { format: "carousel-5" })];
    const next = marketingResultLessons(s, { ...base, period: "2026-12",
      posts: thinner });
    expect(next.retire.some((x) => x.id === l.id
      || s.get(A, x.id)!.rule.includes("reel"))).toBe(true);
    expect(next.retire.map((x) => x.why).join(" ")).toMatch(/thin now/);
  });
});

describe("a contradicting lesson is refused in words", () => {
  const withTrait = (traits: object) => [...posts(6, 0.03, traits),
    ...posts(8, 0.012, { format: "carousel-5" })];
  it("refuses a trait that claims compliance (owner rule)", () => {
    const run = marketingResultLessons(marketingMemoryLessonStore(),
      { ...base, posts: withTrait({ topic: "certified-organic" }) });
    expect(run.refused[0]!.why).toMatch(/no claim of compliance, cert/);
  });
  it("refuses another country's calendar (UAE only)", () => {
    const run = marketingResultLessons(marketingMemoryLessonStore(),
      { ...base, posts: withTrait({ topic: "saudi-launch" }) });
    expect(run.refused[0]!.why).toMatch(/UAE only/);
  });
  it("refuses a trait a pack rule forbids", () => {
    const run = marketingResultLessons(marketingMemoryLessonStore(),
      { ...base, posts: withTrait({ hookStyle: "countdown" }),
        rules: [{ dimension: "hookStyle", pattern: /countdown/,
          why: "pack rule: no false urgency in a hook" }] });
    expect(run.refused[0]!.why).toContain("no false urgency");
  });
  it("refuses a trait that is copy, not a label", () => {
    const run = marketingResultLessons(marketingMemoryLessonStore(),
      { ...base, posts: withTrait({ hookStyle: "Forty days to go!" }) });
    expect(run.refused[0]!.why).toMatch(/plain lower-case label/);
  });
  it("refuses a win that an approved lesson says to avoid", () => {
    const s = marketingMemoryLessonStore();
    const first = marketingResultLessons(s, { ...base, posts: mix() });
    const lose = first.proposed.find((l) => l.rule.startsWith("Do not"))!;
    approve(s, lose.id);
    const flipped = [...posts(6, 0.03, { format: "carousel-5" }),
      ...posts(6, 0.012, { format: "reel-15s" })];
    const run = marketingResultLessons(s, { ...base, period: "2026-12",
      posts: flipped });
    expect(run.refused.map((r) => r.why).join(" ")).toMatch(
      /contradicts a lesson already approved/);
  });
});

describe("a seasonal win is marked", () => {
  it("names the season in the rule and the evidence", () => {
    const s = marketingMemoryLessonStore();
    const ram = posts(6, 0.03, { format: "reel-15s" },
      { season: "ramadan", date: "2026-03-05" });
    const run = marketingResultLessons(s, { ...base,
      posts: [...ram, ...posts(8, 0.012, { format: "carousel-5" })] });
    const w = run.proposed.find((l) => l.rule.includes("reel"))!;
    expect(w.rule).toBe("Do use the reel-15s format on instagram in the "
      + "ramadan period only.");
    expect(w.evidence).toContain("season=ramadan");
  });
  it("marks summer and National Day by their dates", () => {
    const r = marketingResultTraitReadings([
      ...posts(6, 0.03, { format: "reel-15s" }, { date: "2026-07-20" }),
      ...posts(6, 0.03, { format: "story-9s" }, { date: "2026-12-02" }),
      ...posts(6, 0.01, { format: "carousel-5" })]);
    expect(r.find((x) => x.value === "reel-15s")!.season).toBe("summer");
    expect(r.find((x) => x.value === "story-9s")!.season)
      .toBe("national-day");
    expect(r.find((x) => x.value === "carousel-5")!.season).toBeNull();
  });
  it("does not mark a trait that holds in ordinary weeks", () => {
    const run = marketingResultLessons(marketingMemoryLessonStore(),
      { ...base, posts: mix() });
    expect(run.proposed.every((l) => !l.evidence.includes("season=r")))
      .toBe(true);
  });
});

describe("a client's lessons reach that client's tasks only", () => {
  it("shows maker and reviewer the same, and no other client's", () => {
    const s = marketingMemoryLessonStore();
    const run = marketingResultLessons(s, { ...base, posts: mix() });
    run.proposed.forEach((l) => approve(s, l.id));
    const maker = marketingLessonMatch(s.list(A), s.agency(),
      "social-media-manager", "content-calendar");
    const judge = marketingLessonMatch(s.list(A), s.agency(),
      "creative-director", "content-calendar");
    expect(maker.map((l) => l.id)).toEqual(judge.map((l) => l.id));
    expect(maker).toHaveLength(2);
    expect(marketingLessonMatch(s.list(B), s.agency(),
      "social-media-manager", "content-calendar")).toHaveLength(0);
  });
});
