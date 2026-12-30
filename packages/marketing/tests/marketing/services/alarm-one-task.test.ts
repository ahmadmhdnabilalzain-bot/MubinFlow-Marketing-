// A standing row is asked once an opening: one task for the account
// manager, one for the operations manager once it went up, and none when
// another period begins, however long the row stands.
import { describe, expect, it } from "vitest";
import {
  marketingFigureSteps, marketingMemoryStore, marketingOpenJob,
} from "../../../src/marketing";
import { marketingEnsureTask }
  from "../../../src/marketing/services/orchestrator-tasks";
import { marketingHeldAlarm }
  from "../../../src/marketing/services/talks-held";

const CLIENT = "rimal-cafe";
const day = (n: number) => new Date(Date.UTC(2026, 11, 7 + n, 9))
  .toISOString();

async function world() {
  const store = marketingMemoryStore();
  await store.create(CLIENT, "client-number", { client: CLIENT, n: 7,
    owner: CLIENT, at: day(0) });
  await store.create(CLIENT, "client-file", { client: CLIENT,
    number: "C-0007", strict: true, createdAt: day(0) } as never);
  const job = await marketingOpenJob({ store, now: () => day(0) },
    { client: CLIENT, kind: "website", title: "Site", order: "o-1",
      by: { kind: "agent", id: "operations-manager" } });
  if (!job.ok) throw new Error(job.message);
  await marketingHeldAlarm(store, CLIENT, "picture order-1", "a picture",
    "the shop has no picture", day(0), "run", "account-manager");
  const walk = async (period: string, at: string) => {
    for (const s of await marketingFigureSteps(store, CLIENT, period, at)) {
      const got = await marketingEnsureTask(store, CLIENT, s,
        { docs: [], period } as never, at);
      if (!got.ok) throw new Error(got.message);
    }
  };
  const goUp = async () => {
    const got = await store.get(CLIENT, "alarm",
      "talk-held/picture order-1");
    if (!got.ok) throw new Error(got.message);
    await store.replace(CLIENT, "alarm",
      { ...got.record, escalatedAt: day(2) }, got.version);
  };
  /** A task made under the form of key used before. */
  const storedOld = async () => {
    const got = await marketingEnsureTask(store, CLIENT, { kind: "start",
      artifact: "escalation", version: 1, period: "2026-12-01-31d",
      key: "alarm-talk-held-picture-order-1", by: "account-manager" },
    { docs: [], period: "2026-12-01-31d" } as never, day(0));
    if (!got.ok) throw new Error(got.message);
  };
  const asked = async () => {
    const got = await store.list(CLIENT, "task");
    if (!got.ok) throw new Error(got.message);
    return got.records.map((r) => r.record.agent).sort();
  };
  return { walk, goUp, asked, storedOld };
}

describe("a row that stands past the end of the plan", () => {
  it("keeps the step stored under the key used before", async () => {
    const w = await world();
    await w.storedOld();
    await w.walk("2026-12-01-31d", day(0));
    await w.walk("2027-01-02-1d", day(26));
    expect(await w.asked()).toEqual(["account-manager"]);
  });

  it("gets no task in any later period", async () => {
    const w = await world();
    await w.walk("2026-12-01-31d", day(0));
    await w.goUp();
    await w.walk("2026-12-01-31d", day(2));
    const once = ["account-manager", "operations-manager"];
    expect(await w.asked()).toEqual(once);
    for (let n = 25; n < 65; n++) {
      await w.walk(`${day(n).slice(0, 10)}-1d`, day(n));
    }
    expect(await w.asked()).toEqual(once);
  });
});
