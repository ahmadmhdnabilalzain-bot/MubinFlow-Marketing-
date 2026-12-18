// LEDGER 4ol: "Knowledge is shared; the only difference is that the
// judge is on Opus." The judge, the maker and the reviewer of a kind of
// piece get the same packs, standards and references from one function.
import { describe, expect, it } from "vitest";
import {
  MARKETING_FLOOR_PIECE_KINDS, MARKETING_JUDGE_SEAT,
  MARKETING_KNOWLEDGE_ROLES, marketingBriefFacts, marketingKnowledgeOf,
} from "../src";

const GUIDE = [{ id: "g-one", sentence: "Lead with one idea." }];

describe("the knowledge of a kind of piece", () => {
  it("is the same for the judge, the maker and the reviewer", () => {
    for (const kind of MARKETING_FLOOR_PIECE_KINDS) {
      const [maker, reviewer, judge] = MARKETING_KNOWLEDGE_ROLES.map(
        (role) => marketingKnowledgeOf(kind, role, { guidelines: GUIDE,
          agent: "graphic-designer" }));
      for (const other of [reviewer, judge]) {
        expect(other!.packs, `${kind} packs`).toEqual(maker!.packs);
        expect(other!.standards, `${kind} standards`)
          .toBe(maker!.standards);
        expect(other!.references, `${kind} references`)
          .toEqual(maker!.references);
      }
      expect(maker!.packs).toContain("judge-standards");
      expect(maker!.references.length).toBeGreaterThan(0);
    }
  });
  it("differs only in the seat, and the judge's is Opus", () => {
    const judge = marketingKnowledgeOf("post", "judge");
    expect(judge.seat).toBe(MARKETING_JUDGE_SEAT);
    expect(MARKETING_JUDGE_SEAT).toContain("opus");
    const maker = marketingKnowledgeOf("post", "maker",
      { agent: "graphic-designer" });
    expect(maker.seat).not.toBeNull();
  });
});

describe("the brief's facts", () => {
  const body = { snapshot: { tradeName: "Leaf & Ember",
    business: "A tea house in Al Quoz.", serviceLines: ["Tea", "Cakes"],
    markets: ["Dubai"] },
  channelsAndHistory: { claimedResults: "Rated 4.8 by 300 guests" } };
  it("are read one way: business, facts, real results", () => {
    const f = marketingBriefFacts(body as never);
    expect(f.business).toBe("Leaf & Ember");
    expect(f.facts.join("|")).toContain("tea house in Al Quoz");
    expect(f.facts.join("|")).toContain("Services: Tea; Cakes");
    expect(f.results).toEqual(["Claimed result: Rated 4.8 by 300 guests"]);
  });
  it("leave out a value that is not known, never guess it", () => {
    const f = marketingBriefFacts({ snapshot: { tradeName: "X" },
      channelsAndHistory: { claimedResults: { notKnown: true } } } as never);
    expect(f.results).toEqual([]);
  });
});
