// Review of own-site-4 (LEDGER 4xx): a field repair changes only the
// field the council asked about.
import { describe, expect, it } from "vitest";
import { applyFieldAnswers } from "../../src/marketing/services/council-fields";

describe("field repair patches only the asked fields", () => {
  const issues = [{ path: "concepts.0.layout.1", limit: 80 }];
  it("drops a path the council did not ask about", () => {
    const doc = { concepts: [{ centralIdea: "Keep me",
      layout: ["a", "long long"] }] };
    const set = applyFieldAnswers(doc, { "concepts.0.layout.1": "short",
      "concepts.0.centralIdea": "Hand edit" }, issues);
    expect(set).toEqual(["concepts.0.layout.1"]);
    expect(doc.concepts[0]!.centralIdea).toBe("Keep me");
    expect(doc.concepts[0]!.layout[1]).toBe("short");
  });
  it("never writes through a prototype path", () => {
    const doc = { concepts: [] as unknown[] };
    const set = applyFieldAnswers(doc, { "constructor.name": "x",
      "__proto__.polluted": "x" }, issues);
    expect(set).toEqual([]);
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
  });
  it("ignores a value that is not a string", () => {
    const doc = { concepts: [{ layout: ["a", "b"] }] };
    expect(applyFieldAnswers(doc, { "concepts.0.layout.1": { x: 1 } },
      issues)).toEqual([]);
  });
});
