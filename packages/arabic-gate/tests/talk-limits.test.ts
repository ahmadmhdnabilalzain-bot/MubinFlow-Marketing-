// The most model calls one text can take, over 4,000 runs of scripted
// seats that answer at random from a fixed seed.
import { pointedText } from "../../../tools/lib/points-testkit.mjs";
import { expect, it } from "vitest";
import { marketingTalkMemory } from "@payroll/engine/marketing";
import {
  MARKETING_TALK_ASKS, MARKETING_TALK_ROUNDS, MARKETING_TALK_RULING_ASKS,
} from "@payroll/contract";
import {
  marketingArabicApproved, MARKETING_ARABIC_MAX_REWRITES,
} from "../src/approve";
import { CLEAN, failing, LINES, PASS, rewrite } from "./kit";

/** The most of each call over the runs. */
async function most(sameBack: boolean) {
  let x = 7;
  const coin = () => (x = (x * 48271) % 2147483647) % 2 === 0;
  const max = { total: 0, editor: 0, second: 0, writer: 0, ruler: 0,
    receipts: 0, rewrites: 0 };
  let turn = 0;
  for (let i = 0; i < 4000; i += 1) {
    const c = { editor: 0, second: 0, writer: 0, ruler: 0, receipts: 0,
      rewrites: 0 };
    const seat = (who: "editor" | "second" | "writer" | "ruler",
      say: (task: string) => string) => ({ seat: who === "editor"
      ? "arabic-editor" : who, model: who === "second" ? "opus-test"
      : "sonnet-test", ask: async (task: string) => {
        if (task.startsWith("The ruling on the text")) {
          c.receipts += 1;
          return pointedText(coin() || coin()
            ? "CONFIRMED: yes\nSAID: I have it."
            : "CONFIRMED: no\nSAID: Not so.");
        }
        c[who] += 1;
        return pointedText(say(task));
      } });
    const read = () => coin() ? PASS : failing("a");
    try {
      await marketingArabicApproved({ subject: "t", lines: LINES }, {
        editor: seat("editor", read), second: seat("second", read),
        writer: seat("writer", () => {
          c.rewrites += 1;
          // two wordings by turns (a number would be a fault of its own),
          // and where `sameBack`, now and then the last one again
          if (!sameBack || coin() || coin()) turn += 1;
          return rewrite("a", turn % 2
            ? "سجّل الدخول إلى حسابك." : "سجّل الدخول إلى حسابك هنا.");
        }),
        // the take-back is a question of its own, with its own field
        ruler: seat("ruler", (task) => JSON.stringify(
          task.includes("take your earlier decision back")
            ? { takeBack: coin(), words: "So." }
            : { stands: coin(), words: "So." })),
        talks: marketingTalkMemory(), runTools: async () => CLEAN,
        now: () => "2026-12-25T09:00:00.000Z" } as never);
    } catch { /* a talk held for a person ends the run */ }
    const total = c.editor + c.second + c.writer + c.ruler + c.receipts;
    for (const k of Object.keys(c) as (keyof typeof c)[]) {
      max[k] = Math.max(max[k], c[k]);
    }
    max.total = Math.max(max.total, total);
  }
  return max;
}

it("keeps the working limits and the calls of one text", {
  timeout: 500_000 }, async () => {
    expect([MARKETING_ARABIC_MAX_REWRITES, MARKETING_TALK_ROUNDS,
      MARKETING_TALK_ASKS, MARKETING_TALK_RULING_ASKS])
      .toEqual([3, 3, 3, 2]);
    // rewrites 5: three, the one a ruling sends back, and one more on the
    // manager's own no. ruler 10: six ruling questions (the same question,
    // once answered, rests) and, over these seeded runs, at most four
    // take-back questions (one for each "stands" after "does not stand")
    // no ruling lifts a reader, so no lifted text is read again
    expect(await most(false)).toEqual({ total: 37, editor: 5, second: 5,
      writer: 4, ruler: 10, receipts: 16, rewrites: 4 });
    // a writer that repeats itself takes the same calls, one rewrite more
    expect(await most(true)).toEqual({ total: 37, editor: 5, second: 5,
      writer: 5, ruler: 10, receipts: 16, rewrites: 5 });
});
