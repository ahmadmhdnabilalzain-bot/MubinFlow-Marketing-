// A held row's task names the answers it takes and what each does: an
// agent never has to guess the one that moves the work.
import { describe, expect, it } from "vitest";
import { marketingMemoryStore } from "../../../src/marketing";
import { marketingAlarmStepKey, marketingFigureTodo }
  from "../../../src/marketing/services/orchestrator-figures";

const C = "c1";
const AT = "2026-12-27T09:00:00.000Z";
const task = async (subject: string) => {
  const store = marketingMemoryStore();
  const row = { client: C, kind: "talk-held" as const, subject,
    raisedAt: AT, answerBy: AT, figures: "held", clientWords: "Held.",
    owner: "account-manager" as const, shelf: "run" as const };
  await store.create(C, "alarm", row as never);
  return await marketingFigureTodo(store, C, { kind: "start",
    artifact: "escalation", version: 1, period: "2026-12",
    by: "account-manager", key: marketingAlarmStepKey(row) } as never);
};

describe("a held row's task", () => {
  it.each([
    ["list 1a J-1 social-paper x", [/"goOn": true \(buys/, /"do":"stop"/]],
    ["maker 1", [/"goOn": true \(the maker works on it again\)/,
      /"settled": true \(the client's piece goes back.*stay with us/]],
    ["unmade 1", [/"settled": true \(the client's piece goes back/]],
    ["ceiling 1", [/"goOn": true/, /"settled": true/]],
    ["run J-1 wish-judge/p1", [/"do":"stop"/, /"do":"go-on"/]],
    ["run J-1 set-face/p1,p2", [/"do":"remake"/, /"do":"go-on"/]],
    ["not taken p1", [/"settled": true/]],
  ] as const)("names the answers of %s", async (subject, names) => {
    const got = await task(subject);
    expect(got).toContain(`subject "${subject}"`);
    for (const name of names) expect(got).toMatch(name);
  });
});
