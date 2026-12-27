// The service's own door says yes only where the row is answered: words a
// row only noted are no yes.
import { describe, expect, it } from "vitest";
import { marketingMemoryStore } from "@payroll/marketing/marketing";
import { answerAlarm, raiseAlarm } from "../src/figures-alarm";
import type { FigureDeps } from "../src/figures-deps";

const C = "demo-bakery", AT = "2026-12-20T06:00:00.000Z";

describe("answering through the service", () => {
  it.each([["talk-held", "run o1 wish-judge/p1 x", false],
    ["talk-held", "run o1 logo/brief x", true]] as const)(
    "says yes for %s %s: %s", async (kind, subject, yes) => {
      const store = marketingMemoryStore();
      const d = { store, now: async () => AT } as unknown as FigureDeps;
      await raiseAlarm(d, C, kind, subject, "a held step", "your order");
      expect(await answerAlarm(d, C, kind, subject, { kind: "action",
        words: "I have looked at this one." })).toBe(yes);
      const got = await store.get(C, "alarm", `${kind}/${subject}`);
      expect(got.ok && got.record.answer !== undefined).toBe(yes);
    });
});
