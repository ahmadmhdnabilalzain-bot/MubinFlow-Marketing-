import { describe, expect, it } from "vitest";
import { marketingTalkOpen } from "../../src/marketing/talks";
import { marketingTalkNote } from "../../src/marketing/talk-asked";

describe("a note on a talk", () => {
  it("keeps the seat's words whole", () => {
    const t = marketingTalkOpen({ id: "t", client: "c",
      channel: "floor-judge", opener: "creative-director",
      to: "web-developer", question: "Crowded." }, "2026-12-25T00:00:00Z");
    const words = `${"a long reason ".repeat(80)}end`;
    const noted = marketingTalkNote(t, "web-developer", words,
      "2026-12-25T00:01:00Z");
    expect(noted.turns?.at(-1)?.text).toBe(words);
  });
});
