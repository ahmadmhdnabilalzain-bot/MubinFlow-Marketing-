// The ruling says the text does not stand and the writer hands back the
// very same line with "I put that right": nothing was acted. It is asked
// once more with the ruling, then held, and nothing is approved.
import { describe, expect, it } from "vitest";
import {
  marketingTalkDue, marketingTalkMemory,
} from "@payroll/engine/marketing";
import { marketingArabicApproved } from "../src/approve";
import { CLEAN, failing, LINES, PASS, rewrite, seat } from "./kit";

const NOW = () => "2026-12-25T09:00:00.000Z";
const FIXED = "سجّل الدخول إلى حسابك.";
// the same line to a reader: a direction mark, a stretch, doubled space
const DRESSED = "\u200Fسجّل  الدخـول إلى حسابك. ";
// characters nobody sees: joiners, isolates, a soft hyphen
const UNSEEN = "\u2067سجّل\u200C الدخول\u00AD إلى\u200D حسابك.\u2069";
const OTHER = "ادخل إلى حسابك.";
const ruled = JSON.stringify({ stands: false, words: "Say it plainly." });

const run = async (after: string[]) => {
  const d = { editor: seat("arabic-editor", "sonnet",
      [...Array.from({ length: 4 }, () => failing("a")), PASS]),
    second: seat("second", "opus", [PASS]),
    writer: seat("writer", "sonnet", [...Array.from({ length: 3 },
      () => rewrite("a", FIXED)), ...after.map((x) => rewrite("a", x))]),
    ruler: seat("ruler", "opus", [ruled]),
    talks: marketingTalkMemory(), runTools: async () => CLEAN, now: NOW };
  const r = await marketingArabicApproved({ subject: "t", lines: LINES }, d);
  return { d, r, t: (await d.talks.get("t:editor"))! };
};

describe("the same line back is not an act", () => {
  for (const [name, line] of [["to the letter", FIXED],
    ["but for marks and spaces", DRESSED],
    ["but for unseen characters", UNSEEN]] as const) {
    it(`${name}: asked once more, then held`, async () => {
      const { d, r, t } = await run([line, line]);
      expect(r.approved).toBe(false);
      expect(r.record.heldBecause).toContain("unchanged");
      expect(d.writer.asked).toHaveLength(5);
      expect(d.writer.asked[4]).toContain("Say it plainly.");
      expect(marketingTalkDue(t)).toBe(true);
    });
  }
  it("a changed line on the second ask is acted and read", async () => {
    const { r, t } = await run([FIXED, OTHER]);
    expect(r.approved).toBe(true);
    expect(marketingTalkDue(t)).toBe(false);
  });
});
