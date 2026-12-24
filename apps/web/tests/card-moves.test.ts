// The client reads in one plain line how each concept moves (5bu).
import { describe, expect, it } from "vitest";
import type { MarketingStoreOps } from "@payroll/marketing/marketing";
import { cardSetOf } from "../src/server/data/card-concepts";
import ar from "../src/messages/ar.json";
import en from "../src/messages/en.json";

const doc = (artifact: string, body: Record<string, unknown>) => ({
  record: { jobNumber: "J", envelope: { artifact, version: 1 }, body } });
const docs = [doc("card-preview", { cards: [
  { card: "a", headline: "A", image: "i", outcome: "passed" },
  { card: "b", headline: "B", image: "j", outcome: "passed" }] }),
doc("concept-cards", { shown: ["a", "b"], kept: [
  { id: "a", filled: { suits: "film" } }, { id: "b", filled: {} }] })];
const store = { list: async (_c: string, _k: string,
  want: (d: unknown) => boolean) => ({ ok: true,
  records: docs.filter((d) => want(d.record)) }) };

describe("how a concept moves", () => {
  it("is carried from the card, and absent for an old card", async () => {
    const set = await cardSetOf(store as unknown as MarketingStoreOps,
      "c", "J");
    expect(set!.rows.map((r) => r.moves)).toEqual(["film", undefined]);
  });
  it("has a line in both languages for every kind", () => {
    for (const m of [en, ar]) {
      expect(Object.keys(m.appConcepts.moves)).toEqual(
        ["live-3d", "film", "made-3d"]);
    }
  });
});
