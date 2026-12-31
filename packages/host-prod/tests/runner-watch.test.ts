// The runner's watch over its own side: a fault in one duty never
// silences another, and a service that stopped answering is on the queue.
import { describe, expect, it } from "vitest";
import { pgKeyValue, pgRecords } from "../src/kv";
import { runnerSteps } from "../src";
import { freshDb, hand, host } from "./kit";

const START = Date.UTC(2026, 11, 23, 9), KEY = "ab".repeat(32);
async function world() {
  const db = await freshDb(), clock = hand(START);
  const h = await host(db, { now: clock });
  process.env[h.config.database.secretsKeyEnv] = KEY;
  const records = pgRecords(db, h.time.iso);
  const steps = runnerSteps(h, { env: {} }, "a");
  const run = (id: string) => steps.find((s) => s.id === id)!.run();
  const queue = async () => (await records.list<{ kind: string;
    status: string; client: string }>("senior-queue")).map((x) => x.value);
  return { db, clock, h, records, run, queue, steps };
}

describe("the kept copies and the team's notices", () => {
  it("are apart: a sweep that throws silences nothing", async () => {
    const w = await world();
    const kept = pgKeyValue(w.db, "host-backup-copy", w.h.time.iso);
    await kept.put("demo/J-1/k1", "not json");
    await kept.put("retired/demo/J-1/k1", "not a date");
    await w.records.put("senior-queue", "demo/J-1/launch", { client: "demo",
      kind: "launch-stuck", status: "open", seat: "account-manager",
      at: w.h.time.iso() });
    await w.run("notify-watch");
    expect(await w.records.get("team-told", "demo/J-1/launch"))
      .toBeDefined();
    // and the sweep says what it could not do
    await expect(w.run("backup-sweep")).rejects.toThrow(/retired/);
  });
});

describe("a service whose heartbeat is lost", () => {
  const beat = (at: number, state = "working") => ({ owner: "svc",
    at: new Date(at).toISOString(), state, aliveFor: 60,
    running: [{ client: "demo", parallel: 1, since: "t" }], waiting: [] });
  it("is put on the queue, and taken off when it answers", async () => {
    const w = await world();
    await w.records.put("heartbeat", "svc", beat(START));
    await w.run("service-watch");
    expect(await w.queue()).toEqual([]);
    w.clock.add(10 * 60_000);
    await w.run("service-watch");
    expect(await w.queue()).toMatchObject([{ kind: "service-silent",
      status: "open", client: "demo" }]);
    await w.records.put("heartbeat", "svc", beat(START + 10 * 60_000));
    await w.run("service-watch");
    expect((await w.queue()).filter((m) => m.status === "open"))
      .toEqual([]);
  });
  it("is not a matter once it said it stopped", async () => {
    const w = await world();
    await w.records.put("heartbeat", "svc", beat(START, "stopped"));
    w.clock.add(3_600_000);
    await w.run("service-watch");
    expect(await w.queue()).toEqual([]);
  });
});
