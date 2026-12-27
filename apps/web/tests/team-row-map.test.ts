// One map from a row to the code's answers: every declared reply the code
// reads is offered by some row, and every press a row offers is an answer
// the code takes.
import { describe, expect, it } from "vitest";
import { MarketingAlarm, MarketingAlarmReply } from "@payroll/contract";
import {
  marketingPressAnswer, marketingRowButtons,
} from "@payroll/marketing/marketing";

const AT = "2026-12-20T09:00:00.000Z";
const row = (subject: string, more: object = {}) => MarketingAlarm.parse({
  client: "c1", kind: "talk-held", subject, raisedAt: AT, answerBy: AT,
  owner: "account-manager", figures: "x", clientWords: "x", shelf: "run",
  ...more });

const draft = { en: "a", ar: "ب", print: "p1" };
const ROWS = [row("talk 1", { draft, shelf: undefined }),
  row("talk 2", { waits: true, shelf: undefined }),
  row("talk 3", { figures: "support entry x", shelf: undefined }),
  row("run J-1 wish-judge/p1"), row("run J-1 set-face/p1"),
  row("list 1a J-1 x y"), row("chat o-1", { shelf: "chat" }),
  row("ads-ask o-1", { agreedAed: 50, waitsOn: "ads-over-budget" }),
  row("new date ch1"), row("maker ch1 copy", { shelf: "client-words" })];

const reads = (MarketingAlarmReply as unknown as {
  options: { shape: { do: { value: string } } }[] }).options
  .map((o) => o.shape.do.value);

describe("the answers of a row", () => {
  it("offers every declared reply the code reads", () => {
    const offered = new Set<string>(ROWS.flatMap((r) =>
      marketingRowButtons(r).map((b) => b.press)));
    expect(reads.filter((r) => !offered.has(r))).toEqual([]);
  });

  it("offers no press the code does not read", () => {
    for (const r of ROWS) {
      for (const { press } of marketingRowButtons(r)) {
        const a = marketingPressAnswer(press, { words: "x", print: "p1",
          dailyAed: 50, date: AT }) as { reply?: { do: string } };
        const acts = press === "words" || press === "dealt"
          || "goOn" in a || "settled" in a || "date" in a
          || reads.includes(a.reply?.do ?? "");
        expect(acts, `${r.subject}: ${press}`).toBe(true);
        if (a.reply) {
          expect(MarketingAlarmReply.safeParse(a.reply).success,
            `${r.subject}: ${press}`).toBe(true);
        }
      }
    }
  });
});
