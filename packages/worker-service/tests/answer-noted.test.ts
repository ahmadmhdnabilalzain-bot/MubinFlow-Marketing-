// The service's own door says yes only where the row is answered: words a
// row only noted are no yes.
import { describe, expect, it } from "vitest";
import { marketingMemoryStore } from "@payroll/marketing/marketing";
import { answerAlarm, raiseAlarm } from "../src/figures-alarm";
import type { FigureDeps } from "../src/figures-deps";

const C = "demo-bakery", AT = "2026-12-20T06:00:00.000Z";

describe("answering through the service", () => {
  it.each([["run o1 wish-judge/p1 x", false, false],
    ["run o1 logo/brief x", false, false],
    ["run o1 logo/brief x", true, true]] as const)(
    "on %s with goOn %s says yes: %s", async (subject, goOn, yes) => {
      const kind = "talk-held";
      const store = marketingMemoryStore();
      const d = { store, now: async () => AT } as unknown as FigureDeps;
      await raiseAlarm(d, C, kind, subject, "a held step", "your order");
      expect(await answerAlarm(d, C, kind, subject, { kind: "action",
        words: "I have looked at this one.",
        ...(goOn ? { goOn: true as const } : {}) })).toBe(yes);
      const got = await store.get(C, "alarm", `${kind}/${subject}`);
      expect(got.ok && got.record.answer !== undefined).toBe(yes);
      // words that are no yes are kept on the row, not rolled back
      expect(got.ok && got.record.noted?.length).toBe(yes ? undefined : 1);
    });
});
