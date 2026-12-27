// Forty days on a row the managers only answered in words: each is asked
// once, and once a person has it no agent is asked again.
import { describe, expect, it } from "vitest";
import {
  marketingAnswerAlarm, marketingClientRow, marketingMemoryStore,
  marketingOpenJob,
} from "../../../src/marketing";
import { marketingFigureSteps }
  from "../../../src/marketing/services/orchestrator-figures";
import { marketingEnsureTask }
  from "../../../src/marketing/services/orchestrator-tasks";

const C = "rimal-cafe";
const SUBJECT = "picture J-3 p3";
const day = (n: number) => new Date(Date.UTC(2026, 11, 7 + n, 9))
  .toISOString();

async function world() {
  const store = marketingMemoryStore();
  await store.create(C, "client-number", { client: C, n: 7, owner: C,
    at: day(0) });
  await store.create(C, "client-file", { client: C, number: "C-0007",
    strict: true, createdAt: day(0) } as never);
  await marketingOpenJob({ store, now: () => day(0) }, { client: C,
    kind: "website", title: "Site", order: "o-1",
    by: { kind: "agent", id: "operations-manager" } });
  await marketingClientRow(store, C, SUBJECT, "A picture waits.", day(0));
  const walk = async (n: number) => {
    // the paid month ends at day 25; each day after is its own period
    const period = n < 25 ? "2026-12-07-25d" : `${day(n).slice(0, 10)}-1d`;
    for (const s of await marketingFigureSteps(store, C, period, day(n))) {
      const got = await marketingEnsureTask(store, C, s,
        { docs: [], period } as never, day(n));
      if (!got.ok) throw new Error(got.message);
    }
  };
  const tasks = async () => {
    const got = await store.list(C, "task",
      (t) => t.artifact === "escalation");
    return got.ok ? got.records.map((r) => r.record.agent).sort() : [];
  };
  const goUp = async (n: number) => {
    const got = await store.get(C, "alarm", `talk-held/${SUBJECT}`);
    if (!got.ok) throw new Error(got.message);
    await store.replace(C, "alarm", { ...got.record, escalatedAt: day(n),
      escalatedTo: "operations-manager" }, got.version);
  };
  const words = (n: number) => marketingAnswerAlarm(store, C, "talk-held",
    SUBJECT, day(n), "account-manager",
    { kind: "action", words: "I will look at it." });
  return { walk, tasks, goUp, words };
}

describe("forty days of a row answered in words", () => {
  it("asks each manager once: two tasks on day 40, as on day 3",
    async () => {
      const w = await world();
      const counts: number[] = [];
      for (let n = 0; n <= 40; n++) {
        if (n === 1) expect(await w.words(1)).toEqual({ ok: true });
        if (n === 2) await w.goUp(2);
        await w.walk(n);
        counts.push((await w.tasks()).length);
      }
      expect([counts[0], counts[2], counts[20], counts[30], counts[40]])
        .toEqual([1, 2, 2, 2, 2]);
      expect(await w.tasks())
        .toEqual(["account-manager", "operations-manager"]);
    });

  it("asks no agent about a row a person already has", async () => {
    const w = await world();
    await w.walk(0);
    await w.words(1);
    // sent up long ago and no task made since: it is a person's
    await w.goUp(2);
    for (let n = 9; n <= 40; n++) await w.walk(n);
    expect(await w.tasks()).toEqual(["account-manager"]);
  });
});
