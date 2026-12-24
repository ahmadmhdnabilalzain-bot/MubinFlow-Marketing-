import { describe, expect, it } from "vitest";
import { MarketingConceptCardsBody } from "../src";
// @ts-expect-error a plain module of the tools, without types
import { ARABIC_FIELDS, EXTRA } from "../../../tools/lib/card-text-rules.mjs";

// The card step files how often each part was asked afresh
// (tools/lib/card-held.mjs). The record must take it, or no card
// is ever filed and the client is shown none.
const body = { mode: "paid", rounds: 1, seats: [], drafted: 0,
  gateDropped: [], readerDropped: [], costUsd: 0, sheetBytes: 0,
  status: "held", reasons: [], kept: [], shown: [],
  at: "2026-12-23T08:00:00.000Z" };

describe("audit-finish: the concept cards record", () => {
  it("takes the count of parts asked afresh", () => {
    expect(MarketingConceptCardsBody.safeParse(body).success).toBe(true);
    const got = MarketingConceptCardsBody.safeParse(
      { ...body, asked: { "writer-1": 2 } });
    expect(got.success ? got.data.asked : got.error.message)
      .toEqual({ "writer-1": 2 });
  });

  it("takes every field a card writer files", () => {
    const words = Object.fromEntries([...EXTRA, ...ARABIC_FIELDS]
      .map((f: string) => [f, "Words"]));
    const card = { id: "card-1", lens: "a", total: 90, scores: {},
      filled: { id: "card-1", lens: "a", idea: "a", firstScreen: "a",
        headline: "a", lead: "a", look: "a", motion: "a",
        sectorPattern: "a", ...words, suits: "live-3d" } };
    const got = MarketingConceptCardsBody.safeParse(
      { ...body, kept: [card] });
    expect(got.success ? "taken" : got.error.message).toBe("taken");
  });
});
