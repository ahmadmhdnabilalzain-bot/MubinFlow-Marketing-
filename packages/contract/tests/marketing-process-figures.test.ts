import { describe, expect, it } from "vitest";
import {
  marketingProcessFieldIn, marketingProcessFigureIn,
} from "../src/marketing-process-figures";

describe("what a client is never told of how the work was made", () => {
  it.each([
    "72 agents worked on this study",
    "Made by 31 agent runs over a day",
    "The agents ran for nine hours",
    "It cost the agency AED 400 to make",
    "The agency's own cost was low",
    "Machine time came to 40 minutes",
    "How many runs did it take?",
    "تم بجهد ٧٢ وكيل",
    "وقت الآلة كان قصيرا",
  ])("finds %s", (text) => {
    expect(marketingProcessFigureIn(text)).not.toBeNull();
  });

  it("leaves what a client may read", () => {
    for (const ok of ["Three short films of 30 seconds: AED 1,200",
      "A run of posts in the month's first week", "Your cost per click",
      "What costs you customers today", "Our method is plain",
      "The agency will reply within a day"]) {
      expect(marketingProcessFigureIn(ok), ok).toBeNull();
    }
  });

  it("finds a field that carries such a figure, however deep", () => {
    expect(marketingProcessFieldIn({ a: [{ b: { agentRuns: 3 } }] }))
      .toBe("agentRuns");
    expect(marketingProcessFieldIn({ tiers: [{ costMicros: 5 }] }))
      .toBe("costMicros");
    expect(marketingProcessFieldIn({ tiers: [{ totalMonthly: "10.00" }] }))
      .toBeNull();
  });
});
