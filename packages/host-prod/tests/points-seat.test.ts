// A talk filed through the pointed store pays its points call in its own
// job, under its order's service: the real knowledge door and usage log,
// only the model command stood in.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { marketingTalkOpen } from "@payroll/engine/marketing";
import {
  marketingIntakeJob, marketingPointsSeat,
} from "@payroll/marketing/marketing";
import { useSpawn } from "../../../tools/lib/claude-spawn.mjs";
import { fakeSeat } from "../../../tools/lib/door-ab-fake.mjs";
import { ALL_POINTS } from "../../../tools/lib/points-testkit.mjs";
import { pointsSeatOf } from "../src/points-seat";
import { freshDb, host } from "./kit";
import { paidOrder, signBrief } from "./seat-order";

const STAND = Symbol.for("mf.points-seat");
const all = globalThis as { [k: symbol]: unknown };
const was = all[STAND];
const root = fs.mkdtempSync(path.join(os.tmpdir(), "points-door-"));
beforeAll(() => {
  delete all[STAND];
  process.env["MF_JOBS_ROOT"] = root;
  useSpawn(fakeSeat(() => JSON.stringify({ points: ALL_POINTS })));
});
afterAll(() => {
  all[STAND] = was;
  useSpawn(null);
  delete process.env["MF_JOBS_ROOT"];
  marketingPointsSeat(undefined);
});

const lines = (dir: string) => fs.readdirSync(dir, { recursive: true })
  .map(String).filter((f) => f.endsWith("usage.jsonl"))
  .flatMap((f) => fs.readFileSync(path.join(dir, f), "utf8").trim()
    .split("\n").map((l) => JSON.parse(l) as Record<string, unknown>));

describe("the live points seat", () => {
  it("pays a website talk, a search talk and one of no order",
    async () => {
      const h = await host(await freshDb());
      await paidOrder(h, { client: "cafe", order: "web1",
        job: "C-0001-J001" });
      await paidOrder(h, { client: "cafe", order: "find1",
        job: "C-0001-J002", second: true,
        service: "search-optimisation" });
      signBrief(root, "web1");
      signBrief(root, "find1");
      marketingPointsSeat(pointsSeatOf({ MF_JOBS_ROOT: root },
        h.ports.store));
      // one names its order, one its job, one neither
      const talks = [["t1", { order: "web1" }],
        ["t2", { jobNumber: "C-0001-J002" }], ["t3", {}]] as const;
      for (const [id, about] of talks) {
        const talk = marketingTalkOpen({ id, client: "cafe",
          channel: "consult", opener: "copywriter",
          to: "creative-director", question: "Which offer leads?" },
        "2026-12-26T09:00:00.000Z");
        const made = await h.ports.store.create("cafe", "consult",
          { ...talk, ...about } as never);
        expect(made.ok ? "" : made.message).toBe("");
        const got = await h.ports.store.get("cafe", "consult", id);
        const turns = got.ok ? got.record.turns ?? [] : [];
        expect(turns[0]?.points?.["known"], id).toBeDefined();
      }
      const paid = lines(root).filter((l) => l["outcome"] !== "pending");
      const by = Object.fromEntries(paid.map((l) =>
        [String(l["order"]), [l["job"], l["service"]]]));
      console.log(JSON.stringify(by));
      expect(paid).toHaveLength(3);
      expect(by["web1"]).toEqual(["C-0001-J001", ["website"]]);
      expect(by["find1"]).toEqual(["C-0001-J002", ["seo-geo"]]);
      expect(by["null"]![0]).toBe(marketingIntakeJob("cafe"));
      expect(by["null"]![1]).toHaveLength(5);
      await h.close();
    }, 120_000);
});
