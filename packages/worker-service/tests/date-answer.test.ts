// A date refused through the account manager's door still keeps the words
// said with it: the answer runs in one transaction.
import { expect, it } from "vitest";
import { marketingMemoryStore } from "@payroll/marketing/marketing";
import { answerAlarm } from "../src/figures-alarm";

const C = "demo-bakery";
const NOW = "2026-12-07T09:00:00.000Z";

it("a past date is refused, the words noted", async () => {
  const store = marketingMemoryStore();
  const subject = "new date 11111111-1111-4111-8111-111111111111";
  const made = await store.create(C, "alarm", { client: C,
    kind: "talk-held", subject, raisedAt: NOW, answerBy: NOW,
    figures: "A post waits for a date.", clientWords: "A post waits.",
    owner: "account-manager" } as never);
  expect(made.ok).toBe(true);
  const ok = await answerAlarm({ store, now: async () => NOW } as never, C,
    "talk-held", subject, { kind: "action", words: "Set it for Monday.",
      date: "2026-12-01T10:00:00Z" });
  expect(ok).toBe(false);
  const row = await store.get(C, "alarm", `talk-held/${subject}`);
  expect(row.ok && row.record.noted?.map((n) => n.words))
    .toEqual(["Set it for Monday."]);
  expect(row.ok && row.record.closedAt).toBeUndefined();
});
