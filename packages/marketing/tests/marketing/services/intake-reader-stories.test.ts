// A client with nothing online is asked every story, and only their own
// words close a line (LEDGER 5dq).
import { describe, expect, it } from "vitest";
import { marketingFloorOf }
  from "../../../src/marketing/services/intake-chat-floor";
import { marketingLineRefusal, marketingLinesMissing, marketingIntakeLine }
  from "../../../src/marketing/services/intake-lines";

const AT = "2026-12-25T00:00:00Z";
const start = (service: string) => ({ service, sector: "software",
  uploads: [], floor: {}, turns: [{ from: "client", text: "hi" }] });
const asksStory = (service: string, field: string, value: string) => {
  const r = marketingFloorOf(start(service) as never,
    { floor: [{ field, value }] } as never, AT);
  return marketingLinesMissing({ ...start(service), floor: r.floor } as never)
    .includes("storyStart");
};

describe("an address that is not their website", () => {
  it.each([
    ["website", "site", "instagram.com/demo.cakes"],
    ["organic-social", "site", "none, only instagram.com/demo.cakes"],
    ["search-optimisation", "site", "none, e-mail owner@demo.ae"],
    ["paid-social", "site", "none yet, we will buy demo.ae"],
    ["logo-identity", "website", "demo.ae, not live yet"],
  ])("%s keeps the stories after %s = %s", (service, field, value) => {
    expect(asksStory(service, field, value)).toBe(true);
  });
});

describe("a line closes only on what was said", () => {
  it("a story the client never told is not recorded", () => {
    const story = "we opened after seeing that nobody near us sold what we "
      + "make, so we started at home and grew by word of mouth among our "
      + "friends and neighbours";
    const r = marketingFloorOf(start("website") as never,
      { floor: [{ field: "steps", value: story }] } as never, AT);
    expect(r.floor["steps"]).toBeUndefined();
  });
  it.each(["we will see", "good"])("%s closes no buyer", (v) => {
    expect(marketingLineRefusal(
      marketingIntakeLine("website", "buyer")!, v)).toBeDefined();
  });
});
