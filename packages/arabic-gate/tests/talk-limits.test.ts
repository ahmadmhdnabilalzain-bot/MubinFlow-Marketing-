// The most model calls one text can take, over 4,000 runs of scripted
// seats that answer at random from a fixed seed.
import { expect, it } from "vitest";
import { marketingTalkMemory } from "@payroll/engine/marketing";
import {
  MARKETING_TALK_ASKS, MARKETING_TALK_ROUNDS, MARKETING_TALK_RULING_ASKS,
} from "@payroll/contract";
import {
  marketingArabicApproved, MARKETING_ARABIC_MAX_REWRITES,
} from "../src/approve";
import { CLEAN, failing, LINES, PASS, rewrite } from "./kit";

it("keeps the working limits and the calls of one text", {
  timeout: 500_000 }, async () => {
    expect([MARKETING_ARABIC_MAX_REWRITES, MARKETING_TALK_ROUNDS,
      MARKETING_TALK_ASKS, MARKETING_TALK_RULING_ASKS])
      .toEqual([3, 3, 3, 2]);
    let x = 7;
    const coin = () => (x = (x * 48271) % 2147483647) % 2 === 0;
    const max = { total: 0, editor: 0, second: 0, writer: 0, ruler: 0,
      receipts: 0, rewrites: 0 };
    for (let i = 0; i < 4000; i += 1) {
      const c = { editor: 0, second: 0, writer: 0, ruler: 0, receipts: 0,
        rewrites: 0 };
      const seat = (who: "editor" | "second" | "writer" | "ruler",
        say: (task: string) => string) => ({ seat: who === "editor"
        ? "arabic-editor" : who, model: who === "second" ? "opus-test"
        : "sonnet-test", ask: async (task: string) => {
          if (task.startsWith("The ruling on the text")) {
            c.receipts += 1;
            return coin() || coin() ? "CONFIRMED: yes\nSAID: I have it."
              : "CONFIRMED: no\nSAID: Not so.";
          }
          c[who] += 1;
          return say(task);
        } });
      const read = () => coin() ? PASS : failing("a");
      try {
        await marketingArabicApproved({ subject: "t", lines: LINES }, {
          editor: seat("editor", read), second: seat("second", read),
          writer: seat("writer", () => {
            c.rewrites += 1;
            return rewrite("a", "سجّل الدخول إلى حسابك.");
          }),
          ruler: seat("ruler", () => JSON.stringify(
            { stands: coin(), words: "So." })),
          talks: marketingTalkMemory(), runTools: async () => CLEAN,
          now: () => "2026-12-25T09:00:00.000Z" } as never);
      } catch { /* a talk held for a person ends the run */ }
      const total = c.editor + c.second + c.writer + c.ruler + c.receipts;
      for (const k of Object.keys(c) as (keyof typeof c)[]) {
        max[k] = Math.max(max[k], c[k]);
      }
      max.total = Math.max(max.total, total);
    }
    // three rewrites, the one a ruling sends back, and one question more
    // where that one returns the ruled line unchanged: then held, no other
    expect(max).toEqual({ total: 31, editor: 5, second: 4, writer: 5,
      ruler: 6, receipts: 12, rewrites: 5 });
});
