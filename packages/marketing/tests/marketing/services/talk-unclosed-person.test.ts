// A seat that keeps ending its run with the move still owed is told to
// the account manager, as every held talk is, and the answer gives it
// its turns again.
import { marketingTalkOpen } from "@payroll/engine/marketing";
import { describe, expect, it } from "vitest";
import { marketingMemoryStore } from "../../../src/marketing";
import {
  marketingTalkHeldRelease,
} from "../../../src/marketing/services/talks-held";
import {
  marketingTalkTurns, marketingTalksOwed, marketingTellUnclosed,
  marketingUnclosedMark,
} from "../../../src/marketing/services/talks-unclosed";

const C = "demo-bakery";
const AT = "2026-12-06T09:00:00.000Z";
const TASK = "00000000-0000-4000-8000-0000000000aa";

async function silent() {
  const store = marketingMemoryStore();
  const talk = marketingTalkOpen({ id: "t", client: C, channel: "consult",
    opener: "copywriter", to: "marketing-strategist", question: "q",
    consultTask: TASK }, AT);
  await store.create(C, "consult", talk);
  const task = { id: TASK, client: C, agent: "marketing-strategist",
    artifact: "consult", version: 1, key: "t", step: "start",
    builtFrom: [], period: "2026-12-01-31d", state: "running",
    todo: "Answer.", createdAt: AT } as never;
  expect((await store.create(C, "task", task)).ok).toBe(true);
  for (let n = 1; n <= 3; n += 1) {
    const marks = await marketingTalksOwed(store, task);
    const made = await store.create(C, "agent-run", { client: C,
      id: `00000000-0000-4000-8000-00000000000${n}`,
      agent: "marketing-strategist", task: TASK, model: "m",
      startedAt: AT, endedAt: AT, state: "done", actualCost: 0,
      usage: { inputTokens: 0, outputTokens: 0, cachedTokens: 0 },
      errorData: marketingUnclosedMark(marks!) } as never);
    expect(made.ok).toBe(true);
  }
  return { store, task };
}

describe("a silent seat", () => {
  it("is told to the account manager, and the answer releases it",
    async () => {
      const { store, task } = await silent();
      expect((await marketingTalkTurns(store, task))?.spent).toBe(true);
      const clock = { now: async () =>
        ({ ok: true as const, instant: AT }) };
      await marketingTellUnclosed({ store, clock: clock as never }, C, TASK);
      const l = await store.list(C, "alarm");
      const alarms = l.ok ? l.records.map((x) => x.record) : [];
      expect(alarms.map((a) => [a.kind, a.owner, a.subject]))
        .toEqual([["talk-held", "account-manager", "talk t"]]);
      expect(await marketingTalkHeldRelease(store, C, alarms[0]!,
        "account-manager", "Ask it once more.", AT)).toBe(true);
      expect((await marketingTalkTurns(store, task))?.spent).toBe(false);
    });
});
