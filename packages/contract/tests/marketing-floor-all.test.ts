// The floor is the whole reference list (LEDGER 4nt), pinned.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  MARKETING_FLOOR_CRITERIA, MARKETING_FLOOR_PIECE_KINDS,
  MARKETING_FLOOR_SITES, MARKETING_REFERENCES, MarketingVisualVerdict,
  marketingFloorCompare, marketingReferencesOf, marketingVisualEvidenceOf,
  marketingVisualKindOf, marketingVisualKey, marketingVisualShownProblems,
  marketingVisualState, type MarketingFloorPieceKind,
  type MarketingFloorScores, type MarketingVisualEvidence,
} from "../src";

const org = (f: string) => JSON.parse(readFileSync(
  new URL(`../../../org/${f}`, import.meta.url), "utf8"));
const slug = (u: string) => u.replace(/^https?:\/\//, "")
  .replace(/\/$/, "").toLowerCase().replace(/[^a-z0-9]+/g, "-")
  .replace(/^-|-$/g, "");
const ids = new Set(MARKETING_REFERENCES.map((r) => r.id));

describe("org/reference-floor.json holds the whole list", () => {
  it("every floor site, and horizonx.so, is a website reference", () => {
    for (const s of MARKETING_FLOOR_SITES) {
      expect(ids.has(slug(s.url)), s.url).toBe(true);
    }
    expect(ids.has("horizonx-so")).toBe(true);
  });
  it.each([["seo-rivals.json", "seo"], ["brand-rivals.json", "brand"],
    ["social-rivals.json", "social"]])("every rival of %s is in it",
  (file, group) => {
    const rivals = org(file).rivals as { id: string }[];
    expect(rivals.length).toBeGreaterThan(0);
    for (const r of rivals) {
      const hit = MARKETING_REFERENCES.find((x) => x.id === r.id);
      expect(hit?.group, `${file}: ${r.id} is missing`).toBe(group);
    }
  });
  it("every kind of piece is judged beside at least one reference", () => {
    expect(org("reference-floor.json").kinds)
      .toEqual([...MARKETING_FLOOR_PIECE_KINDS]);
    for (const k of MARKETING_FLOOR_PIECE_KINDS) {
      expect(marketingReferencesOf(k).length, k).toBeGreaterThan(0);
    }
  });
  it("the card references are the brand group's card judges", () => {
    const card = marketingReferencesOf("card-page").map((r) => r.id);
    expect(card).toContain("blinq.me");
    expect(card).not.toContain("looka.com");
    expect(card).not.toContain("granola-ai");
  });
  it("a document artifact maps to a kind that exists", () => {
    expect(marketingVisualKindOf("website-build")).toBe("page");
    expect(marketingVisualKindOf("business-kit")).toBe("kit");
    expect(marketingVisualKindOf("proposal")).toBeNull();
    for (const a of Object.keys(org("reference-floor.json").artifacts)) {
      expect(marketingVisualKindOf(a), a).not.toBeNull();
    }
  });
});

const row = (n: number | null): MarketingFloorScores =>
  Object.fromEntries(MARKETING_FLOOR_CRITERIA.map((c) => [c, n])) as
  MarketingFloorScores;
const at = "2026-12-17T09:00:00.000Z";

/** A verdict by the contract's own comparison: each reference listed
 * scores 6 everywhere (originality too), ours scores `ours`. */
export function verdict(o: { kind: MarketingFloorPieceKind; ours: number;
  refs: string[]; notSeen?: string[]; subject?: string; version?: string;
  floor?: Record<string, number> }) {
  const references = o.refs.map((id) => { const n = o.floor?.[id] ?? 6;
    return { id, scores: row(n), originality: n }; });
  const c = marketingFloorCompare(row(o.ours), references.map(
    (r) => r.scores), { ours: o.ours, floor: references.map(
      (r) => r.originality) });
  const notSeen = o.notSeen ?? [];
  const pass = c.falls.length === 0 && notSeen.length === 0
    && references.length > 0;
  return { kind: o.kind, subject: o.subject ?? "k1",
    version: o.version ?? "1", judge: "claude-test", costUsd: 0.1,
    references, notSeen, ours: row(o.ours), oursOriginality: o.ours,
    ...c, notes: [], outcome: pass ? "pass" as const : "fail" as const,
    at };
}

const pics = (kind: MarketingFloorPieceKind): MarketingVisualEvidence =>
  Object.fromEntries(marketingReferencesOf(kind).map((r) =>
    [r.id, ["a.png"]]));
const all = (kind: MarketingFloorPieceKind) =>
  marketingReferencesOf(kind).map((r) => r.id);

describe("a verdict beside every reference of its kind", () => {
  it("passes when ours is above every reference", () => {
    const v = verdict({ kind: "card-page", ours: 9, refs: all("card-page") });
    expect(MarketingVisualVerdict.safeParse(v).success).toBe(true);
    expect(v.outcome).toBe("pass");
  });
  it("fails when ours is below one reference only", () => {
    const refs = all("card-page");
    const v = verdict({ kind: "card-page", ours: 8, refs,
      floor: { [refs[2]!]: 9.5 } });
    expect(v.outcome).toBe("fail");
    expect(v.falls.length).toBeGreaterThan(0);
  });
  it("refuses a pass whose figures are not what the scores give", () => {
    const refs = all("card-page");
    const v = verdict({ kind: "card-page", ours: 8, refs,
      floor: { [refs[2]!]: 9.5 } });
    const r = MarketingVisualVerdict.safeParse({ ...v, outcome: "pass" });
    expect(r.success).toBe(false);
  });
  it("refuses a pass while a reference is not seen", () => {
    const [first, ...rest] = all("card-page");
    const v = verdict({ kind: "card-page", ours: 9, refs: rest,
      notSeen: [first!] });
    expect(v.outcome).toBe("fail");
    const bad = MarketingVisualVerdict.safeParse({ ...v, outcome: "pass" });
    expect(bad.success).toBe(false);
  });
  it("refuses a reference of another kind", () => {
    const v = verdict({ kind: "card-page", ours: 9,
      refs: [...all("card-page"), "granola-ai"] });
    expect(MarketingVisualVerdict.safeParse(v).success).toBe(false);
  });
  it("refuses a verdict that judged no reference at all", () => {
    const v = verdict({ kind: "card-page", ours: 9, refs: [] });
    expect(v.outcome).toBe("fail");
    expect(MarketingVisualVerdict.safeParse({ ...v, outcome: "pass" })
      .success).toBe(false);
  });
});

describe("the gate over a piece", () => {
  const want = { kind: "card-page" as const, subject: "k1", version: "1" };
  const good = verdict({ kind: "card-page", ours: 9,
    refs: all("card-page") });
  const ev = pics("card-page");
  const ask = (vs: object[], e = ev, un: string[] = []) =>
    marketingVisualShownProblems(vs as never, want, e, "shown", un);

  it("lets a piece through with a passing verdict of its version", () => {
    expect(ask([good])).toEqual([]);
  });
  it("refuses with no verdict at all", () => {
    expect(ask([])[0]).toContain("no passing verdict");
  });
  it("refuses a verdict below one reference", () => {
    const refs = all("card-page");
    const low = verdict({ kind: "card-page", ours: 8, refs,
      floor: { [refs[1]!]: 9.5 } });
    expect(ask([low])[0]).toContain("no passing verdict");
  });
  it("refuses a pass of another version", () => {
    const old = verdict({ kind: "card-page", ours: 9, version: "0",
      refs: all("card-page") });
    expect(ask([old])[0]).toContain("no passing verdict");
  });
  it("refuses a pass that missed a reference with pictures", () => {
    const [, ...rest] = all("card-page");
    const miss = verdict({ kind: "card-page", ours: 9, refs: rest,
      notSeen: [] });
    expect(ask([miss])[0]).toContain("out of date");
  });
  it("refuses a pass filed before a reference gained pictures", () => {
    const [first, ...rest] = all("card-page");
    const early = verdict({ kind: "card-page", ours: 9, refs: rest });
    const e = Object.fromEntries(rest.map((id) => [id, ["a.png"]]));
    expect(ask([early], e, [first!])).toEqual([]);
    expect(ask([early], { ...e, [first!]: ["new.png"] }, [first!])[0])
      .toContain("not judged beside");
  });
  it("blocks while a reference is not seen, until marked unreachable",
    () => {
      const [first] = all("card-page");
      const s = marketingVisualState("card-page", {});
      expect(s.notSeen).toContain(first);
      const open = marketingVisualState("card-page", {}, [first!]);
      expect(open.notSeen).not.toContain(first);
    });
  it("has a stable key and reads the evidence file's shape", () => {
    expect(marketingVisualKey({ kind: "post", subject: "s", version: "2",
      at })).toBe(`post/s/2/${at}`);
    const asList = marketingVisualEvidenceOf({ references: [
      { id: "a", pictures: ["x.png"] }, { id: "b", pictures: [] }] });
    const asMap = marketingVisualEvidenceOf({ references: {
      a: { pictures: ["x.png"] }, b: {} } });
    expect(asList).toEqual({ a: ["x.png"] });
    expect(asMap).toEqual({ a: ["x.png"] });
    expect(marketingVisualEvidenceOf(null)).toEqual({});
  });
});
