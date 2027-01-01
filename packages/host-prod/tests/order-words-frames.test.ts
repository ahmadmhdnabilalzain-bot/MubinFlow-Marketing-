// LEDGER 5dp: the host's own frames round a seat. Each of these goes red
// when its one line in the host is undone.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ProdHost } from "../src/build";
import { gateSeat } from "../src/gate-seat";
import { withJobCap } from "../src/job-usage";
import { CARRIED } from "../src/order-words";
import { runnerSteps } from "../src/runner-steps";
import { wiringOf } from "../src/runner-wiring";
import { chatSession } from "../../../tools/lib/gen-loop-chat.mjs";
import { config } from "../../../tools/lib/gen-loop-testkit.mjs";
import { asRuling } from "../../../tools/lib/ruling-model.mjs";
import { chatFirst, ruledTask } from "../../../tools/lib/ruling-case.mjs";
import { orderFileInHand } from "../../../tools/lib/sector-bar-door.mjs";
import { withUsage } from "../../../tools/lib/usage.mjs";
import { freshDb, hand, host } from "./kit";

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), "frames-"));
const kept = { ...process.env };
afterEach(() => { process.env = { ...kept }; vi.useRealTimers(); });
const rule = () => asRuling(async () =>
  chatFirst(async () => ruledTask("q")));

it("the runner's host files the row of a lost ruling", async () => {
  const h = await host(await freshDb()) as ProdHost;
  await wiringOf(h, { MARKETING_OPERATOR_CLIENT: "ops" });
  await expect(withUsage({ role: "quality-reviewer", step: "release-gate" },
    rule)).rejects.toThrow(/no order in hand/);
  await vi.waitFor(async () => {
    const got = await h.ports.store.list("ops", "alarm");
    expect(got.ok && got.records).toHaveLength(1);
  });
}, 120_000);

describe("a job that is not the order file's own never reads it", () => {
  const ordered = () => {
    delete process.env["MF_ORDER_FILE"];
    delete process.env["MF_JOBS_ROOT"];
    const dir = tmp();
    fs.mkdirSync(path.join(dir, "c1"));
    const file = path.join(dir, "c1", "order.json");
    fs.writeFileSync(file, JSON.stringify({ jobNumber: "INT-mine" }));
    process.env["MARKETING_ORDERS_DIR"] = dir;
    return file;
  };
  it("as a runner task", async () => {
    const file = ordered();
    const seen: (string | undefined)[] = [];
    const run = withJobCap({ run: async () => {
      seen.push(orderFileInHand());
      return { ok: false, code: "unavailable", message: "stop" };
    } } as never, {} as never, tmp());
    for (const jobNumber of ["INT-other", "INT-mine"]) {
      await run.run("c1", { task: { client: "c1", jobNumber },
        tools: {} } as never);
    }
    expect(seen).toEqual([undefined, file]);
  });
  it("at the release gate", async () => {
    const file = ordered();
    const gate = gateSeat({ get: async () => ({ ok: false }) } as never);
    const read = (job: string) => gate({ client: "c1", job },
      async () => orderFileInHand());
    expect([await read("INT-other"), await read("INT-mine")])
      .toEqual([undefined, file]);
  });
});

it("the chat clock puts the chat's order in hand for its talk",
  async () => {
    const START = Date.UTC(2026, 11, 7, 9);
    vi.useFakeTimers({ toFake: ["Date"], now: START });
    const root = tmp();
    const seen: string[] = [];
    let on = false;
    const ask = async (a: { system?: string; task: string }) => {
      const settle = `${a.system}${a.task}`.includes('"settled"');
      if (settle && on) {
        seen.push(await rule().then(() => "ruled",
          (e: Error) => e.message));
      }
      return { costUsd: 0, text: settle ? "" : JSON.stringify({
        adjustments: [{ what: "shorter", where: "all",
          rule: "support/bar" }] }) };
    };
    const chat = { ask, config: config(false) };
    const now = hand(START);
    const h = await host(await freshDb(), { now });
    await h.ports.store.create("c1", "client-file", { client: "c1",
      number: "C-0001", strict: false,
      createdAt: new Date(START).toISOString() } as never);
    const dir = path.join(root, "internal", "INT-intake-c1");
    const session = chatSession({ run: async (r: {
      first?: string;
      emit(e: unknown): void }) => {
      r.emit({ kind: "message", text: "The price is shown first." });
      return { reason: "finished", turns: 1, costMicros: 0, usage: {} };
    } }, { ...chat, services: ["support"] });
    await withUsage({ job: "INT-intake-c1", dir, message: "m1" },
      () => session.run({ first: "What is the price?", emit: () => {} }))
      .catch(() => {});
    const step = runnerSteps(h, { env: { MF_JOBS_ROOT: root }, chat })
      .find((s) => s.id === "chat-talks")!;
    on = true;
    for (const m of [10, 70, 400, 800]) {
      vi.setSystemTime(START + m * 60_000);
      now.set(START + m * 60_000);
      await step.run();
    }
    expect(seen.length).toBeGreaterThan(0);
    for (const said of seen) expect(said).not.toMatch(/no order in hand/);
  }, 120_000);

const bare = (ports: object): string[] => Object.entries(ports)
  .filter(([, v]) => typeof v === "function"
    && !(v as { [CARRIED]?: string })[CARRIED]).map(([name]) => name);

it("the comments reader's ports carry the order", async () => {
  const h = await host(await freshDb()) as ProdHost;
  const wired = await wiringOf(h, { MARKETING_ORDERS_DIR: tmp(),
    MF_JOBS_ROOT: tmp() });
  const comments = wired.jobs?.comments as object | undefined;
  expect(Object.keys(comments ?? {}).length).toBeGreaterThan(0);
  expect(bare(comments!)).toEqual([]);
}, 120_000);
