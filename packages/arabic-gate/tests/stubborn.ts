// Both readers refuse, the writer repeats itself, the ruler rules each
// time and takes turns at "stands": the dearest text there is.
import { pointedText } from "../../../tools/lib/points-testkit.mjs";
import {
  marketingTalkMemory, type MarketingTalkShelf,
} from "@payroll/engine/marketing";
import { marketingArabicApproved } from "../src/approve";
import { CLEAN, failing, LINES, PASS, rewrite } from "./kit";

export function stubborn(talks: MarketingTalkShelf = marketingTalkMemory()) {
  const count = { ruler: 0 };
  const seat = (who: string, say: (task: string) => string) => ({
    seat: who === "editor" ? "arabic-editor" : who,
    model: who === "second" ? "opus-test" : "sonnet-test",
    ask: async (task: string) => task.startsWith("The ruling on the text")
      ? pointedText("CONFIRMED: yes\nSAID: I have it.")
      : pointedText(say(task)) });
  const run = (dies = Infinity, lines = LINES) => marketingArabicApproved(
    { subject: "t", lines }, {
      editor: seat("editor", () => failing("a")),
      second: seat("second", () => failing("a")),
      writer: seat("writer", () => rewrite("a", "سجّل الدخول إلى حسابك.")),
      ruler: seat("ruler", (task) => {
        if (count.ruler === dies) throw new Error("killed");
        count.ruler += 1;
        return JSON.stringify(
          task.includes("take your earlier decision back")
            ? { takeBack: false, words: "No." }
            : { stands: count.ruler % 2 === 0, words: "So." });
      }),
      talks, runTools: async () => CLEAN,
      now: () => "2026-12-25T09:00:00.000Z" } as never);
  return { run, count, talks };
}

