// The team queue's and the read-back's seats at the real knowledge door:
// each call names a seat of the roster and the pool of its order's
// service. The model command stands in.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { useSpawn } from "../../../tools/lib/claude-spawn.mjs";
import { fakeSeat } from "../../../tools/lib/door-ab-fake.mjs";
import { readerOf } from "../src/model-ask";
import { hostReadBack, readBackJob } from "../src/read-back-wiring";
import { teamDecideStep } from "../src/team-decide-step";
// @ts-expect-error plain module of the tools
import { barFor } from "../../../tools/lib/sector-bar.mjs";
// @ts-expect-error plain module of the tools
import { withSectorBar } from "../../../tools/lib/sector-bar-door.mjs";

// the review hold lifted for this file only; the real one stays
vi.mock("../../../tools/lib/gen-loop-config.mjs", async (real) => {
  const lib = await real<Record<string, any>>();
  return { ...lib, loopConfig: (at?: string) =>
    ({ ...lib.loopConfig(at), reviewHold: { held: false, lifts: [] } }) };
});
const SECTOR = { sector: "auto", sectorWords: "car workshop" };
const BAR = ["<bar>", ...barFor(SECTOR).points.map((p: { id: string }) =>
  `${p.id}: yes - seen`), "</bar>"].join("\n");

const root = fs.mkdtempSync(path.join(os.tmpdir(), "team-door-"));
beforeAll(() => useSpawn(fakeSeat(() => `clear\n${BAR}`)));
afterAll(() => useSpawn(null));

type Line = { agent?: string; packs?: unknown[] };
const agents = (job: string) => fs.readFileSync(path.join(root,
  "internal", job, "usage.jsonl"), "utf8").trim().split("\n")
  .map((l) => JSON.parse(l) as Line).filter((l) => l.packs)
  .map((l) => l.agent);
const seats = (job: string) => [...new Set(agents(job))];
const env = { MF_JOBS_ROOT: root };

describe("the queue and read-back seats at the knowledge door", () => {
  it("opens the team seat in the service asked for", async () => {
    const read = await readerOf(env, { job: "INT-team-c", capEnv: "X",
      channel: "team-queue", service: "paid-social" });
    for (const role of ["account-manager", "managing-director"]) {
      await read!({ role, system: "Judge.", task: "x" });
    }
    expect(seats("INT-team-c"))
      .toEqual(["account-manager", "managing-director"]);
  }, 120_000);
  it("opens the read-back's two seats over its intake", async () => {
    const read = await readerOf(env, { ...readBackJob("c"), capEnv: "X",
      channel: "read-back", service: "website" });
    await withSectorBar(() => SECTOR, async () => {
      for (const role of ["account-manager", "client-onboarding"]) {
        await read!({ role, system: "Judge.", task: "x" });
      }
    });
    expect(seats("INT-read-back-c"))
      .toEqual(["account-manager", "client-onboarding"]);
  }, 120_000);
  it("opens an order file's seat with that order in hand", async () => {
    const dir = fs.mkdtempSync(path.join(root, "orders-"));
    fs.mkdirSync(path.join(dir, "d"));
    fs.writeFileSync(path.join(dir, "d", "order.json"), JSON.stringify({
      service: "website", ...SECTOR, intake: { kind: "chat" } }));
    const make = await hostReadBack({ MF_JOBS_ROOT: root,
      MARKETING_ORDERS_DIR: dir });
    const got = await make.orders!.seat("d")!({ seat: "account-manager",
      system: "Judge.", task: "x", channel: "read-back" } as never);
    expect(got.text).toContain("clear");
  }, 120_000);
  it("hands the team step's seat the order's service", async () => {
    const asked: string[] = [];
    const store = { get: async () => ({ ok: true,
      record: { service: "paid-social" } }) };
    const one = { client: "c", order: "o1", kind: "launch-stuck",
      at: "2026-12-11T10:00:00.000Z" };
    const records = { list: async (t: string) => t === "senior-queue"
      ? [{ id: "k", value: one }] : [], get: async () => undefined,
      put: async () => {} };
    const step = teamDecideStep({ time: { iso: () => one.at },
      ports: { store } } as never, () => ({ records, ports: {},
      host: {} }) as never, async (_c, service) => {
      asked.push(service);
      return null;
    });
    await step.run();
    expect(asked).toContain("paid-social");
  });
});
