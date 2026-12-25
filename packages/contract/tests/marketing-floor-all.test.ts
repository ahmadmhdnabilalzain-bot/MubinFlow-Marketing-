// The floor is the whole reference list (LEDGER 4nt), pinned.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { verdict as cdVerdict } from "./cd-kit";
import {
  MARKETING_FLOOR_CRITERIA, MARKETING_FLOOR_PIECE_KINDS,
  MARKETING_EXTRA_ASPECTS, MARKETING_FLOOR_SITES, MARKETING_REFERENCES,
  MarketingCdVerdict, MarketingVisualVerdict, marketingAspectsOf,
  marketingCdRequired, marketingPicturesOf,
  marketingVisualCoverageProblems,
  marketingFloorCompare, marketingReferencesOf, marketingVisualEvidenceOf,
  marketingVisualKindOf, marketingVisualKey, marketingVisualShownProblems,
  marketingVisualState, MarketingFloorPieceKind,
  type MarketingFloorScores, type MarketingVisualEvidence,
} from "../src";

const org = (f: string) => JSON.parse(readFileSync(
  new URL(`../../../org/${f}`, import.meta.url), "utf8"));
/** A floor site's id is its address without scheme or closing slash. */
const slug = (u: string) => u.replace(/^https?:\/\//, "")
  .replace(/\/$/, "").toLowerCase().replace(/^horizonx\.so$/, "horizonx");
const ids = new Set(MARKETING_REFERENCES.map((r) => r.id));

describe("org/reference-floor.json holds the whole list", () => {
  it("every floor site, and horizonx.so, is a website reference", () => {
    for (const s of MARKETING_FLOOR_SITES) {
      expect(ids.has(slug(s.url)), s.url).toBe(true);
    }
    expect(ids.has("horizonx")).toBe(true);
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
  it("4wy: the digital card page is judged by no one", () => {
    expect([...MARKETING_FLOOR_PIECE_KINDS]).not.toContain("card-page");
    expect(MarketingFloorPieceKind.safeParse("card-page").success)
      .toBe(false);
    expect(marketingVisualKindOf("card-page")).toBeNull();
  });
  it("4wy: a card page verdict of the past still reads as filed", () => {
    for (const p of ["lab/w-floor-all/verdict-card-en-390.json",
      "lab/w-references-wired/verdict.json"]) {
      const v = JSON.parse(readFileSync(
        new URL(`../../../${p}`, import.meta.url), "utf8"));
      expect(v.kind, p).toBe("card-page");
      expect(MarketingVisualVerdict.safeParse(v).success, p).toBe(true);
      expect(marketingVisualCoverageProblems(v as never, {}), p)
        .toEqual(["card-page is judged no more"]);
    }
  });
  it("a document artifact maps to a kind that exists", () => {
    expect(marketingVisualKindOf("website-build")).toBe("page");
    expect(marketingVisualKindOf("business-kit")).toBe("kit");
    expect(marketingVisualKindOf("client-brief")).toBeNull();
    for (const a of Object.keys(org("reference-floor.json").artifacts)) {
      expect(marketingVisualKindOf(a), a).not.toBeNull();
    }
  });
});

const row = (n: number | null): MarketingFloorScores =>
  Object.fromEntries(MARKETING_FLOOR_CRITERIA.map((c) => [c, n])) as
  MarketingFloorScores;
// A verdict made before the cut (LEDGER 4op) does not count; `at` is a
// day after it, `old` one before it.
const at = "2026-12-18T09:00:00.000Z";
const old = "2026-12-17T09:00:00.000Z";

/** A verdict by the contract's own comparison: each reference listed
 * scores 6 everywhere (originality too), ours scores `ours`. */
const refs0 = (o: { refs: string[] }) => o.refs;
export function verdict(o: { kind: MarketingFloorPieceKind; ours: number;
  refs: string[]; notSeen?: string[]; subject?: string; version?: string;
  floor?: Record<string, number>; aspect?: Record<string, number> }) {
  const references = o.refs.map((id) => { const n = o.floor?.[id] ?? 6;
    return { id, scores: row(n), originality: n }; });
  const c = marketingFloorCompare(row(o.ours), references.map(
    (r) => r.scores), { ours: o.ours, floor: references.map(
      (r) => r.originality) });
  const notSeen = o.notSeen ?? [];
  const extra = marketingAspectsOf(o.kind).filter((a) =>
    (MARKETING_EXTRA_ASPECTS as readonly string[]).includes(a));
  const aspects = Object.fromEntries(extra.map((a) => [a, { ours:
    o.aspect?.[a] ?? o.ours, refs: Object.fromEntries(refs0(o).map(
      (id) => [id, 6])) }]));
  const aspectFalls = Object.entries(aspects).flatMap(([aspect, s]) =>
    s.ours < 6 ? [{ aspect, ours: s.ours, floor: 6 }] : []);
  const pass = c.falls.length === 0 && notSeen.length === 0
    && aspectFalls.length === 0 && references.length > 0;
  return { aspects, aspectFalls, kind: o.kind, subject: o.subject ?? "k1",
    version: o.version ?? "1", judge: "claude-test", costUsd: 0.1,
    references, notSeen, ours: row(o.ours), oursOriginality: o.ours,
    ...c, notes: [], outcome: pass ? "pass" as const : "fail" as const,
    at, ...(marketingCdRequired(o.kind, at) ? { cd: MarketingCdVerdict
      .parse(cdVerdict({ kind: o.kind })) } : {}) };
}

/** Every reference with a picture and each aspect of the kind shown. */
const entry = (kind: MarketingFloorPieceKind, skip: string[] = []) =>
  marketingPicturesOf({ pictures: ["a.png"], aspects: Object.fromEntries(
    marketingAspectsOf(kind).filter((a) => !skip.includes(a)).map(
      (a) => [a, { pictures: ["x.png"] }])) });
const pics = (kind: MarketingFloorPieceKind): MarketingVisualEvidence =>
  Object.fromEntries(marketingReferencesOf(kind).map((r) =>
    [r.id, entry(kind)]));
const all = (kind: MarketingFloorPieceKind) =>
  marketingReferencesOf(kind).map((r) => r.id);

describe("a verdict beside every reference of its kind", () => {
  it("passes when ours is above every reference", () => {
    const v = verdict({ kind: "post", ours: 9, refs: all("post") });
    expect(MarketingVisualVerdict.safeParse(v).success).toBe(true);
    expect(v.outcome).toBe("pass");
  });
  it("fails when ours is below one reference only", () => {
    const refs = all("post");
    const v = verdict({ kind: "post", ours: 8, refs,
      floor: { [refs[2]!]: 9.5 } });
    expect(v.outcome).toBe("fail");
    expect(v.falls.length).toBeGreaterThan(0);
  });
  it("refuses a pass whose figures are not what the scores give", () => {
    const refs = all("post");
    const v = verdict({ kind: "post", ours: 8, refs,
      floor: { [refs[2]!]: 9.5 } });
    const r = MarketingVisualVerdict.safeParse({ ...v, outcome: "pass" });
    expect(r.success).toBe(false);
  });
  it("refuses a pass while a reference is not seen", () => {
    const [first, ...rest] = all("post");
    const v = verdict({ kind: "post", ours: 9, refs: rest,
      notSeen: [first!] });
    expect(v.outcome).toBe("fail");
    const bad = MarketingVisualVerdict.safeParse({ ...v, outcome: "pass" });
    expect(bad.success).toBe(false);
  });
  it("refuses a reference of another kind", () => {
    const v = verdict({ kind: "post", ours: 9,
      refs: [...all("post"), "granola.ai"] });
    expect(MarketingVisualVerdict.safeParse(v).success).toBe(false);
  });
  it("refuses a verdict that judged no reference at all", () => {
    const v = verdict({ kind: "post", ours: 9, refs: [] });
    expect(v.outcome).toBe("fail");
    expect(MarketingVisualVerdict.safeParse({ ...v, outcome: "pass" })
      .success).toBe(false);
  });
});

describe("the gate over a piece", () => {
  const want = { kind: "post" as const, subject: "k1", version: "1" };
  const good = verdict({ kind: "post", ours: 9,
    refs: all("post") });
  const ev = pics("post");
  const ask = (vs: object[], e = ev, un: string[] = []) =>
    marketingVisualShownProblems(vs as never, want, e, "shown", un);

  it("lets a piece through with a passing verdict of its version", () => {
    expect(ask([good])).toEqual([]);
  });
  it("refuses with no verdict at all", () => {
    expect(ask([])[0]).toContain("no passing verdict");
  });
  it("refuses a verdict below one reference", () => {
    const refs = all("post");
    const low = verdict({ kind: "post", ours: 8, refs,
      floor: { [refs[1]!]: 9.5 } });
    expect(ask([low])[0]).toContain("no passing verdict");
  });
  it("refuses a pass of another version", () => {
    const old = verdict({ kind: "post", ours: 9, version: "0",
      refs: all("post") });
    expect(ask([old])[0]).toContain("no passing verdict");
  });
  it("refuses a pass that missed a reference with pictures", () => {
    const [, ...rest] = all("post");
    const miss = verdict({ kind: "post", ours: 9, refs: rest,
      notSeen: [] });
    expect(ask([miss])[0]).toContain("out of date");
  });
  it("refuses a pass filed before a reference gained pictures", () => {
    const [first, ...rest] = all("post");
    const early = verdict({ kind: "post", ours: 9, refs: rest });
    const e = Object.fromEntries(rest.map((id) => [id, entry("post")]));
    expect(ask([early], e, [first!])).toEqual([]);
    expect(ask([early], { ...e, [first!]: entry("post") }, [first!])[0])
      .toContain("not judged beside");
  });
  it("blocks while a reference is not seen, until marked unreachable",
    () => {
      const [first] = all("post");
      const s = marketingVisualState("post", {});
      expect(s.notSeen).toContain(first);
      const open = marketingVisualState("post", {}, [first!]);
      expect(open.notSeen).not.toContain(first);
    });
  it("has a stable key and reads the evidence file's shape", () => {
    expect(marketingVisualKey({ kind: "post", subject: "s", version: "2",
      at })).toBe(`post/s/2/${at}`);
    const asList = marketingVisualEvidenceOf({ references: [
      { id: "a", pictures: ["x.png"] }, { id: "b", pictures: [] }] });
    const asMap = marketingVisualEvidenceOf({ references: {
      a: { pictures: ["x.png"] }, b: {} } });
    expect(Object.keys(asList)).toEqual(["a"]);
    expect([...asList["a"]!]).toEqual(["x.png"]);
    expect(Object.keys(asMap)).toEqual(["a"]);
    expect(marketingVisualEvidenceOf(null)).toEqual({});
  });
});

describe("4nu the gate reads the category's aspects", () => {
  const want = { kind: "post" as const, subject: "k1", version: "1" };
  const refs = all("post");
  const ask = (vs: object[], e: MarketingVisualEvidence) =>
    marketingVisualShownProblems(vs as never, want, e, "shown");

  it("4nu refuses a piece below one aspect of one reference", () => {
    const low = verdict({ kind: "post", ours: 9, refs,
      aspect: { texture: 3 } });
    expect(low.aspectFalls.map((f) => f.aspect)).toEqual(["texture"]);
    expect(low.outcome).toBe("fail");
    expect(ask([low], pics("post"))[0]).toContain("no passing");
    const lie = { ...low, outcome: "pass" as const };
    expect(MarketingVisualVerdict.safeParse(lie).success).toBe(false);
  });
  it("4nu passes when ours is level on every aspect", () => {
    const ok = verdict({ kind: "post", ours: 9, refs });
    expect(Object.keys(ok.aspects).sort()).toEqual(
      marketingAspectsOf("post").filter((a) =>
        (MARKETING_EXTRA_ASPECTS as readonly string[]).includes(a)).sort());
    expect(ask([ok], pics("post"))).toEqual([]);
  });
  it("4nu refuses while the category is not closed", () => {
    const ok = verdict({ kind: "post", ours: 9, refs });
    const open = { ...pics("post"), [refs[0]!]: entry("post",
      ["icons"]) };
    expect(ask([ok], open)[0]).toContain("category not closed: "
      + `${refs[0]} lacks icons`);
  });
  it("4nu treats an aspect marked absent as closed, not as judged", () => {
    const ok = verdict({ kind: "post", ours: 9, refs });
    const e = { ...pics("post"), [refs[0]!]: marketingPicturesOf({
      pictures: ["a.png"], aspects: Object.fromEntries(marketingAspectsOf(
        "post").map((a) => [a, a === "icons" ? { absent: "none" }
        : { pictures: ["x"] }])) }) };
    expect(ask([ok], e)).toEqual([]);
  });
  it("4nu refuses a pass that did not judge an aspect a reference shows",
    () => {
      const ok = verdict({ kind: "post", ours: 9, refs });
      const { texture: _t, ...rest } = ok.aspects;
      const thin = { ...ok, aspects: rest };
      expect(ask([thin], pics("post"))[0]).toContain(
        "texture was not judged");
    });
  it("4nu has no evidence with aspects, so nothing passes", () => {
    const ok = verdict({ kind: "post", ours: 9, refs });
    const bare = Object.fromEntries(refs.map((id) => [id, ["a.png"]]));
    expect(ask([ok], bare as never)[0]).toContain("category not closed");
  });
  it("4nu reads an evidence file's aspects and its notSeen", () => {
    const e = marketingVisualEvidenceOf({ references: { a: { pictures: ["p"],
      aspects: { icons: { pictures: ["i"] }, texture: { absent: "flat" },
        forms: {} } } , b: { notSeen: "blocked", pictures: ["p"] } } });
    expect(e["a"]?.aspects).toEqual({ icons: "pictures", texture: "absent" });
    expect(e["b"]).toBeUndefined();
  });
});

describe("org/visual-evidence.json, as the lead filed it", () => {
  const raw = org("visual-evidence.json");
  const ev = marketingVisualEvidenceOf(raw);
  const entries = raw.entries as { id: string; notSeen?: unknown;
    pages: { pictures: string[] }[] }[];

  it("every entry id is a reference id", () => {
    for (const e of entries) {
      expect(ids.has(e.id), `${e.id} is in no group`).toBe(true);
    }
  });
  it("a reference with no entry yet is reported, not an error", () => {
    const filed = new Set(entries.map((e) => e.id));
    const waiting = [...ids].filter((id) => !filed.has(id));
    expect(waiting.length).toBeGreaterThanOrEqual(0);
    expect(waiting.every((id) => ev[id] === undefined)).toBe(true);
  });
  it("reads every page's pictures; a notSeen entry is not seen", () => {
    for (const e of entries) {
      const n = e.pages.flatMap((p) => p.pictures).length;
      if (e.notSeen) expect(ev[e.id], e.id).toBeUndefined();
      else expect(ev[e.id]?.length ?? 0, e.id).toBe(n);
    }
    expect(Object.keys(ev).length).toBeGreaterThan(0);
  });
  it("what is filed is seen by the gate's own state", () => {
    const st = marketingVisualState("post", ev);
    expect(st.judge.length).toBeGreaterThan(0);
    expect(st.notSeen.length + st.judge.length)
      .toBe(marketingReferencesOf("post").length);
  });
});

describe("the rubric beside the floor (LEDGER 4oh)", () => {
  const kind = "post" as const;
  const refs = all(kind);
  const day = "2026-12-18T09:00:00.000Z";
  const base = { ...verdict({ kind, ours: 9, refs }), at: day,
    cd: undefined };
  const cd = (o: object = {}) => cdVerdict({ kind, ...o });
  const ok = (v: object) => MarketingVisualVerdict.safeParse(v).success;
  it("a pass of the day of 4oh needs a passing rubric", () => {
    expect(base.outcome).toBe("pass");
    expect(ok(base)).toBe(false);
    expect(ok({ ...base, cd: cd({ score: 9,
      piece: { results: ["r"] } }) })).toBe(true);
  });
  it("a pass beside a rubric that fails is refused", () => {
    const low = cd({ score: 6, piece: { results: ["r"] } });
    expect(ok({ ...base, cd: low })).toBe(false);
    expect(ok({ ...base, cd: low, outcome: "fail" })).toBe(true);
  });
  it("a fail needs no rubric; an older pass stands until judged again",
    () => {
      expect(ok({ ...base, outcome: "fail" })).toBe(true);
      expect(ok({ ...base, at: old })).toBe(true);
    });
  it("the gate holds a pass without the rubric from showing", () => {
    const want = { kind, subject: "k1", version: "1" };
    const ev = pics(kind);
    const show = (v: object) => marketingVisualShownProblems([v as never],
      want, ev, "shown");
    expect(show({ ...base, outcome: "pass" })).toHaveLength(1);
    expect(show({ ...base, cd: cd({ score: 9,
      piece: { results: ["r"] } }) })).toEqual([]);
    // LEDGER 4op: an older pass is void; it stands in the file only
    expect(show({ ...base, at: old })).toHaveLength(1);
    expect(show({ ...base, at: undefined })).toHaveLength(1);
  });
});
