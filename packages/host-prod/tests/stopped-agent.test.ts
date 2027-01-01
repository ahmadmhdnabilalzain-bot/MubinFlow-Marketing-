// Owner's order, task 4: a clock step or a kind of unit that keeps
// failing files a row for the agent it declares, proved by breaking it.
import { rowNameOf } from "../src/work-names";
import { describe, expect, it } from "vitest";
import { DEFAULT_KINDS } from "../src/config";
import { pgRecords } from "../src/kv";
import { runnerTick } from "../src/runner";
import { runnerSteps } from "../src/runner-steps";
import { unitStopped } from "../src/stopped";
import { freshDb, host } from "./kit";

type Row = { seat: string; status: string };
const row = async (h: Awaited<ReturnType<typeof host>>, key: string) =>
  await pgRecords(h.db, h.time.iso).get<Row>("senior-queue", key);

describe("a broken clock step reaches its declared agent", () => {
  it("each step the runner ticks", async () => {
    let at = Date.UTC(2026, 11, 7, 9);
    const h = await host(await freshDb(), { now: () => at });
    const steps = runnerSteps(h, {}, "t").map((s) => ({ ...s,
      run: async () => { throw new Error("broken"); } }));
    expect(steps.filter((s) => !s.agent).map((s) => s.id)).toEqual([]);
    for (let i = 0; i < 3; i += 1) {
      await runnerTick(h, steps, "t");
      at += 7 * 3_600_000;
    }
    for (const s of steps) {
      expect(await row(h, `host/stopped/${s.id}`), s.id)
        .toMatchObject({ seat: s.agent, status: "open" });
    }
    await h.close();
  });

  it("each kind of unit out of tries", async () => {
    const h = await host(await freshDb());
    const agentKinds = DEFAULT_KINDS.filter((x) => x.agent);
    expect(agentKinds.length).toBeGreaterThan(0);
    for (const k of agentKinds) {
      const payload = { platform: "x", order: "O-1", post: "P", mark: "72h",
        day: "2026-12-07", body: '{"id":"evt"}', piece: "p", task: { id: "T" },
        job: { piece: "p", act: "export" },
        run: { task: { period: "2026-12" } },
        input: { timeline: "c/other/aaaa.json" }, accountId: "a1" };
      await unitStopped(h)({ client: "walk-bakery", kind: k.kind, payload },
        "boom");
      expect(await row(h, `walk-bakery/stopped/${rowNameOf({ ...k,
        payload })}`), k.kind)
        .toMatchObject({ seat: k.agent, status: "open" });
    }
    await h.close();
  });
});
