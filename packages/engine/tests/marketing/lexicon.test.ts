import { describe, expect, it } from "vitest";
import {
  LEXICON_SEED, LEXICON_SENSITIVE, lexiconAttest, lexiconCheckText,
  lexiconFind, lexiconSensitiveScan, lexiconSixMarkets,
} from "../../src/marketing";
import type { LexiconEntry, LexiconSource } from "../../src/marketing";

const use = (owner: string, country: LexiconSource["country"],
  published: string): LexiconSource => ({ owner, country, published,
  url: `https://stand-in.example/${owner}`, dateRead: "2026-12-10",
  kind: "use" });
const word = (sources: LexiconSource[], over: Partial<LexiconEntry> = {}):
  LexiconEntry => ({ id: "w", word: "وش", gloss: "what", register: "slang",
  claimed: ["sa"], sources, ...over });
const ASOF = "2026-12-10";

describe("attestation", () => {
  it("passes on two owners, same country, recent", () => {
    const v = lexiconAttest(word([use("A", "sa", "2026-03-01"),
      use("B", "sa", "2025-11-01")]), "sa", ASOF);
    expect(v.status).toBe("attested");
    expect(v.owners).toHaveLength(2);
  });
  it("counts two posts of one owner as one", () => {
    const v = lexiconAttest(word([use("A", "sa", "2026-03-01"),
      use("a ", "sa", "2026-04-01")]), "sa", ASOF);
    expect(v.status).toBe("single-owner");
  });
  it("gives nothing for another country", () => {
    const e = word([use("A", "ae", "2026-03-01"),
      use("B", "ae", "2026-04-01")]);
    expect(lexiconAttest(e, "sa", ASOF).status).toBe("wrong-country");
    expect(lexiconAttest(e, "ae", ASOF).status).toBe("attested");
  });
  it("rejects old slang but accepts old formal words", () => {
    const old = [use("A", "sa", "2023-01-01"), use("B", "sa", "2022-01-01")];
    expect(lexiconAttest(word(old), "sa", ASOF).status).toBe("stale");
    expect(lexiconAttest(word(old, { register: "formal" }), "sa", ASOF)
      .status).toBe("attested");
  });
  it("never counts a reference page as use", () => {
    const ref: LexiconSource = { ...use("A", "sa", "2026-01-01"),
      kind: "reference" };
    expect(lexiconAttest(word([ref, { ...ref, owner: "B" }]), "sa", ASOF)
      .status).toBe("reference-only");
  });
  it("refuses a bad date and an empty source list", () => {
    const bad = word([use("A", "sa", "soon"), use("B", "sa", "2026-02-30")]);
    expect(lexiconAttest(bad, "sa", ASOF).status).toBe("single-owner");
    expect(lexiconAttest(word([]), "sa", ASOF).status).toBe("not-attested");
    expect(lexiconAttest(word([]), "sa", "x").status).toBe("not-attested");
  });
});

describe("the seed", () => {
  it("passes no word by itself: all are reference only", () => {
    for (const e of LEXICON_SEED) {
      for (const c of e.claimed) {
        expect(lexiconAttest(e, c, ASOF).status).toBe("reference-only");
      }
    }
  });
  it("holds a dated source for every entry", () => {
    for (const e of LEXICON_SEED) {
      expect(e.sources.length).toBeGreaterThan(0);
      for (const s of e.sources) {
        expect(s.dateRead).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        expect(s.url).toMatch(/^https:\/\//);
      }
    }
  });
});

describe("the text check", () => {
  it("flags an unattested word with its place", () => {
    const text = "وش رأيك في العرض";
    const f = lexiconCheckText(text, "sa", ASOF);
    expect(f).toHaveLength(1);
    expect(text.slice(f[0]!.start, f[0]!.end)).toBe("وش");
    expect(f[0]!.verdict.status).toBe("reference-only");
  });
  it("stays quiet for an attested word and plain text", () => {
    const e = word([use("A", "sa", "2026-03-01"),
      use("B", "sa", "2026-04-01")]);
    expect(lexiconCheckText("وش رأيك", "sa", ASOF, [e])).toEqual([]);
    expect(lexiconCheckText("ما رأيك في العرض", "sa", ASOF)).toEqual([]);
  });
  it("flags a word attested elsewhere but not in the target", () => {
    const e = word([use("A", "ae", "2026-03-01"),
      use("B", "ae", "2026-04-01")]);
    const f = lexiconCheckText("وش رأيك", "sa", ASOF, [e]);
    expect(f[0]!.verdict.status).toBe("wrong-country");
  });
  it("matches with an attached particle", () => {
    expect(lexiconFind("ووش هذا", "وش")).toHaveLength(1);
    expect(lexiconFind("وشاح", "وش")).toHaveLength(0);
    expect(lexiconFind(5, "وش")).toEqual([]);
  });
  it("runs the six-market test", () => {
    const rows = lexiconSixMarkets("wsh-what", ASOF);
    expect(rows.map((r) => r.country)).toEqual(
      ["ae", "sa", "kw", "qa", "bh", "om"]);
    expect(rows.find((r) => r.country === "ae")!.status)
      .toBe("wrong-country");
    expect(lexiconSixMarkets("none", ASOF)).toEqual([]);
  });
});

describe("religious and royal terms", () => {
  it("finds a term and routes it to a person", () => {
    const hits = lexiconSensitiveScan("عرض بمناسبة ولي العهد والحمد لله");
    expect(hits.map((h) => h.id)).toEqual(["crown-prince", "alhamdulillah"]);
    expect(hits[0]!.area).toBe("royal");
    expect(hits[0]!.action).toContain("a person releases");
  });
  it("is quiet on ordinary copy", () => {
    expect(lexiconSensitiveScan("خصم على القهوة")).toEqual([]);
  });
  it("holds each term once with a level", () => {
    const ids = LEXICON_SENSITIVE.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
