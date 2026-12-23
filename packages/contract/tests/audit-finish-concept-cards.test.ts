import { describe, expect, it } from "vitest";
import { MarketingConceptCardsBody } from "../src";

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
});
