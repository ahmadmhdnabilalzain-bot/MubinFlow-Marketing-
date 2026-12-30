// Every road from the server to a seat reaches the seat: the real door,
// the server's own environment, and only the last program stood in.
import {
  appendFileSync, chmodSync, existsSync, mkdirSync, mkdtempSync,
  readFileSync, readdirSync, rmSync, writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { sdkSee } from "@payroll/marketing-intake-reader";
import {
  doorSession, modelSorter, newStats, runnerIntakeLooker,
  runnerIntakeWatch, sdkAsk,
} from "@payroll/marketing-runner";
import { claudeSeatDrafter } from "@payroll/marketing-worker-service";
import { decideOf, readerOf } from "../src/model-ask";
import { SEAT_ROADS } from "./seat-roads-list";

// the last program of the SDK roads; each package holds its own copy
const sdk = vi.hoisted(() => {
  const calls: string[] = [];
  return { calls, module: () => ({
    query: (a: { options: { model: string } }) => (async function* () {
      calls.push(a.options.model);
      yield { type: "result", subtype: "success", total_cost_usd: 0.001,
        result: '{"kinds":["fact"]}', usage: {},
        modelUsage: { [a.options.model]: {} } };
    })() }) };
});
vi.mock("../../runner/node_modules/@anthropic-ai/claude-agent-sdk/sdk.mjs",
  () => sdk.module());
vi.mock(
  "../../intake-reader/node_modules/@anthropic-ai/claude-agent-sdk/sdk.mjs",
  () => sdk.module());

const ROOT = path.resolve(import.meta.dirname, "../../..");
const box = mkdtempSync(path.join(tmpdir(), "seat-roads-"));
const called = path.join(box, "called.log");
const ORDERS = path.join(box, "orders");

/** `claude` on PATH: notes the call and answers, the bar's points too
 * where the system text lists them. */
const CLAUDE = `#!/usr/bin/env node
const fs = require("node:fs");
const a = process.argv;
const at = (f) => a[a.indexOf(f) + 1];
const system = (a.includes("--system-prompt-file")
  ? fs.readFileSync(at("--system-prompt-file"), "utf8")
  : at("--system-prompt")) + "\\n" + fs.readFileSync(0, "utf8");
fs.appendFileSync(${JSON.stringify(called)}, "called\\n");
const ids = (system.split("### The points, by number\\n")[1] ?? "")
  .split("\\n\\nAfter your answer")[0].match(/^- [a-z0-9-]+-\\d+:/gm) ?? [];
const bar = ids.map((l) => l.slice(2) + " met by these words here");
let out = JSON.stringify({ en: "We will look into it today.",
  ar: "سننظر في الأمر اليوم.", settled: true });
if (ids.length) out += "\\n<bar>\\n" + bar.join("\\n") + "\\n</bar>";
console.log(JSON.stringify({ type: "result", result: out,
  total_cost_usd: 0.001, usage: {}, session_id: "s",
  modelUsage: { [at("--model")]: {} } }));
`;

const SERVER_UNSET = ["MF_USAGE_SERVICE", "MF_ORDER_FILE",
  "MF_USAGE_ORDER", "MF_USAGE_JOB", "MF_USAGE_STEP", "MF_USAGE_ROLE"];
const kept = { ...process.env };

beforeAll(() => {
  mkdirSync(path.join(box, "bin"));
  writeFileSync(path.join(box, "bin", "claude"), CLAUDE);
  chmodSync(path.join(box, "bin", "claude"), 0o755);
  mkdirSync(path.join(ORDERS, "C-0001"), { recursive: true });
  writeFileSync(path.join(ORDERS, "C-0001", "order.json"),
    JSON.stringify({ sector: "restaurant" }));
  for (const k of SERVER_UNSET) delete process.env[k];
  Object.assign(process.env, { MF_JOBS_ROOT: path.join(box, "jobs"),
    MARKETING_ORDERS_DIR: ORDERS,
    PATH: `${path.join(box, "bin")}${path.delimiter}${process.env.PATH}` });
});
afterAll(() => {
  process.env = kept;
  rmSync(box, { recursive: true, force: true });
});

const asked = () => existsSync(called)
  ? readFileSync(called, "utf8").length : 0;
const store = (orders: object[]) => ({ list: async () =>
  ({ ok: true, records: orders.map((record) => ({ record })) }) }) as never;
const drafter = (orders: object[]) => claudeSeatDrafter(ROOT,
  path.join(box, "jobs"), store(orders));
const ask = (extra: object) => ({ seat: "account-manager", round: 1,
  client: "C-0001", matter: "delivery", topic: "other",
  lang: "en" as const, email: "a@b.ae", message: "Where is it?",
  ...extra });
const paid = (id: string, service: string) =>
  ({ id, service, state: "paid" });

let ran = 0;
const session = doorSession({ run: async (r: any) => {
  ran += 1;
  const has = (n: string) => r.tools?.some((t: any) => t.name === n);
  if (has("seen")) {
    await r.dispatch("seen", { shows: "a dish", own: true, sharp: true,
      privateData: false, face: false, child: false });
  }
  if (has("reading")) {
    await r.dispatch("reading", { ok: true, lost: false, reason: "",
      words: "fine" });
  }
  return { reason: "finished", turns: 1, costMicros: 1, usage: {} };
} } as never, { estimateUsd: 0.1 });
const cfg = () => ({ root: ROOT, session, limits: { maxTurns: 4,
  maxSeconds: 60, maxCostMicros: 150_000 } });

/** Each walked road, by its id in the list. */
const WALKS: Record<string, () => Promise<void>> = {
  "support, no order, none bought": async () => {
    const before = asked();
    const r = await drafter([])(ask({}));
    expect(r).toMatchObject({ ok: true });
    expect(asked()).toBeGreaterThan(before);
  },
  "support, no order, website bought": async () => {
    const r = await drafter([paid("o1", "website")])(ask({}));
    expect(r).toMatchObject({ ok: true });
  },
  "support, on a website order": async () => {
    const r = await drafter([paid("o1", "website")])(
      ask({ seat: "web-developer", order: "o1" }));
    expect(r).toMatchObject({ ok: true });
  },
  "support, on a social order": async () => {
    const r = await drafter([paid("o2", "organic-social")])(
      ask({ order: "o2" }));
    expect(r).toMatchObject({ ok: true });
  },
  "intake picture looker": async () => {
    const before = ran;
    await runnerIntakeLooker(cfg(), newStats())({ client: "C-0001",
      service: "website", name: "a.png", extension: "png",
      bytes: new Uint8Array([1]), needs: [{ what: "a photo" }] } as never);
    expect(ran).toBeGreaterThan(before);
  },
  "intake chat watch": async () => {
    const before = ran;
    await runnerIntakeWatch(cfg(), newStats())({ client: "C-0001",
      service: "website", turns: [], reply: "hello", brief: {},
      deliverables: [], figures: [], lang: "en" } as never);
    expect(ran).toBeGreaterThan(before);
  },
  "intake sorter": async () => {
    const before = sdk.calls.length;
    const r = await modelSorter(sdkAsk()).sort("C-0001",
      { statements: ["We sell bread"], textHash: "h" } as never);
    expect(r).toMatchObject({ ok: true });
    expect(sdk.calls.length).toBeGreaterThan(before);
  },
  "ads reader panel": async () => {
    const before = asked();
    const read = await readerOf(process.env, { job: "INT-ads-readers",
      channel: "reader-panel", service: "paid-social" });
    await read!({ role: "account-manager", system: "Read.", task: "a" });
    expect(asked()).toBeGreaterThan(before);
  },
  "ads click cap": async () => {
    const before = asked();
    const decide = await decideOf(process.env, { job: "INT-ads-bids",
      service: "paid-social", decision: "click-cap" });
    await decide!({ role: "ppc-specialist", system: "Decide.", task: "a" });
    expect(asked()).toBeGreaterThan(before);
  },
  "intake file reader": async () => {
    const before = sdk.calls.length;
    await sdkSee()({ client: "C-0001", system: "Read.", prompt: "Read it.",
      parts: [], signal: new AbortController().signal,
      takes: () => true } as never);
    expect(sdk.calls.length).toBeGreaterThan(before);
  },
};

describe("every road from the server to a seat", () => {
  for (const [name, walk] of Object.entries(WALKS)) {
    it(`reaches the seat: ${name}`, walk, 200_000);
  }

  it("names a walk or a reason for every road", () => {
    for (const [file, r] of Object.entries(SEAT_ROADS)) {
      for (const w of r.walks) expect(Object.keys(WALKS), file).toContain(w);
      expect(r.walks.length > 0 || !!r.notWalked, file).toBe(true);
    }
  });

  it("lists every file of the server that can reach a model", () => {
    const reaches = new RegExp(["tools/claude-seat", "claude-ask",
      "claudeAsk", "claude-agent-sdk", "sdkSee", "sdkSession",
      "gatedCommand", "gatedReader", "gatedFetch", "prompt-write",
      "media-gen"].join("|"));
    const files = (d: string): string[] => readdirSync(d,
      { withFileTypes: true }).flatMap((e) => e.isDirectory()
      ? files(path.join(d, e.name)) : [path.join(d, e.name)]);
    const found = ["host-prod", "worker-service", "runner", "arabic-gate"]
      .flatMap((p) => files(path.join(ROOT, "packages", p, "src")))
      .filter((f) => reaches.test(readFileSync(f, "utf8")
        .replace(/^\s*(\/\/|\*|\/\*\*).*$/gm, "")))
      .map((f) => path.relative(path.join(ROOT, "packages"), f));
    expect(found.sort()).toEqual(Object.keys(SEAT_ROADS).sort());
  });
});
