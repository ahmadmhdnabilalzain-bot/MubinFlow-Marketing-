// Two faults of the paid council run of order mubinflow-ae-site: its
// seats' calls never reached the order's usage log (LEDGER 4la), and
// its Opus draft was stopped by a limit that did not fit the work.
import { barLines } from "./with-order";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync }
  from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MARKETING_COUNCIL_LIMIT_SECONDS } from "@payroll/contract";
import type { SessionRequest } from "../src/types";
import { ROOT } from "./kit";
import { cleanBlocksFor, useTestPool }
  from "../../../tools/lib/clean-testkit.mjs";

// the council step is a clean step (LEDGER 5cn): a planted pool
useTestPool();

const seen: SessionRequest[] = [];
// every string of a request, its line breaks real again
const flat = (v: unknown) => JSON.stringify(v).replaceAll("\\n", "\n")
  .replaceAll("\"", "\n");
let hangs = false;
vi.mock("../src/sdk-session", () => ({ sdkSession: () => ({
  run: async (r: SessionRequest) => {
    seen.push(r);
    r.emit({ kind: "message",
      text: `{"ok": true}${barLines(flat(r))}${cleanBlocksFor(flat(r))}` });
    return { reason: "finished", turns: 1, costMicros: 20_000,
      usage: { inputTokens: 1, outputTokens: 1, cachedTokens: 0 } };
  } }) }));
vi.mock("@anthropic-ai/claude-agent-sdk", () => ({
  query: (o: { options: { abortController: AbortController;
    model: string; systemPrompt?: unknown } }) =>
    (async function* () {
      if (hangs) {
        await new Promise((_, no) => o.options.abortController.signal
          .addEventListener("abort", () => no(new Error("aborted"))));
      }
      yield { type: "result", subtype: "success",
        result: `{"v":1}${barLines(flat(o.options.systemPrompt))}${
          cleanBlocksFor(flat(o))}`,
        total_cost_usd: 0.01, modelUsage: { [o.options.model]: {} } };
    })() }));

const JOB = "INT-meter-test";
let jobs: string, saved: Record<string, string | undefined>;
const lines = () => readFileSync(path.join(jobs, "internal", JOB,
  "usage.jsonl"), "utf8").trim().split("\n").map((l) => JSON.parse(l));
const ask = (phase: string) => ({ phase, system: "s",
  prompt: "data\n\nQuestion: say ok",
  signal: new AbortController().signal } as never);

beforeEach(() => {
  jobs = mkdtempSync(path.join(tmpdir(), "council-jobs-"));
  mkdirSync(path.join(jobs, "internal", JOB), { recursive: true });
  saved = { r: process.env["MF_JOBS_ROOT"], j: process.env["MF_USAGE_JOB"],
    s: process.env["MF_SPEND_ROOT"] };
  process.env["MF_JOBS_ROOT"] = jobs;
  process.env["MF_SPEND_ROOT"] = path.join(jobs, "spend");
  delete process.env["MF_USAGE_JOB"];
  seen.length = 0; hangs = false;
});
afterEach(() => {
  vi.useRealTimers();
  for (const [k, v] of [["MF_JOBS_ROOT", saved["r"]],
    ["MF_USAGE_JOB", saved["j"]],
    ["MF_SPEND_ROOT", saved["s"]]] as const) {
    if (v === undefined) delete process.env[k]; else process.env[k] = v;
  }
});

describe("METERING: every council call is in the order's usage log", () => {
  it("logs each ask of each seat, every phase, step council, its role "
    + "and model", async () => {
    const { marketingCouncilMembers } = await import(
      "../src/council-members");
    const seats = marketingCouncilMembers(JOB, { root: ROOT,
      service: "website" });
    const phases = ["brainstorm", "draft", "review", "distinct", "bench"];
    for (const s of seats) for (const p of phases) await s.ask(ask(p));
    // spend went to this test's own root, whatever else runs beside it
    expect(existsSync(path.join(jobs, "spend"))
      && readdirSync(path.join(jobs, "spend")).length > 0).toBe(true);
    const got = lines().filter((l) => l.outcome === "ok");
    expect(got.length).toBe(seats.length * phases.length);
    expect(got.every((l) => l.job === JOB && l.step === "council"
      && l.provider === "anthropic")).toBe(true);
    const roles = new Set(got.map((l) => `${l.role}/${l.model}`));
    expect([...roles].sort()).toEqual([
      "creative-director/claude-opus-5-6",
      "marketing-strategist/claude-sonnet-5-6",
      "web-developer/claude-sonnet-5-6"]);
  }, 60_000);
  it("logs a failed ask too, never silently", async () => {
    const { marketingCouncilMembers } = await import(
      "../src/council-members");
    const [opus] = marketingCouncilMembers(JOB, { root: ROOT,
      service: "website" });
    const a = ask("draft");
    (a as { signal: AbortSignal }).signal = AbortSignal.abort();
    await expect(opus!.ask(a)).rejects.toThrow();
    const [first, last] = lines();
    expect(first.outcome).toBe("pending");
    expect(last.outcome).not.toBe("ok");
    expect(last.step).toBe("council");
  });
});

describe("TIMING: a limit fits the phase and the model", () => {
  it("gives an Opus draft the room it needs, more than a Sonnet one",
    async () => {
      const { marketingCouncilMembers } = await import(
        "../src/council-members");
      const seats = marketingCouncilMembers(JOB, { root: ROOT,
        service: "website" });
      for (const s of seats) await s.ask(ask("draft"));
      const by = (n: number) => seen[n]!.limits;
      // the paid run: an Opus draft was at 70 s and 17 tool calls
      expect(by(0).maxSeconds).toBeGreaterThan(150);
      expect(by(0).maxTurns).toBeGreaterThan(40);
      expect(by(1).maxSeconds).toBeLessThan(by(0).maxSeconds);
    }, 60_000);
  it("keeps every limit inside the council's own five minutes",
    async () => {
      const { askLimits } = await import("../src/council-member");
      for (const model of ["claude-opus-5-6", "claude-sonnet-5-6"]) {
        for (const p of ["brainstorm", "draft", "review", "distinct",
          "bench"]) {
          const l = askLimits({ maxTurns: 1, maxSeconds: 1, model,
            perPhaseLimits: true }, p);
          expect(l.maxSeconds, `${model} ${p}`).toBeLessThanOrEqual(
            MARKETING_COUNCIL_LIMIT_SECONDS);
        }
      }
    });
  it("still stops a plain ask that hangs", async () => {
    vi.useFakeTimers();
    hangs = true;
    const { marketingCouncilMembers } = await import(
      "../src/council-members");
    const [, sonnet] = marketingCouncilMembers(JOB, { root: ROOT,
      service: "website" });
    const done = sonnet!.ask(ask("bench")).catch((e: Error) => e.message);
    await vi.advanceTimersByTimeAsync(61_000);
    expect(await done).toMatch(/abort/);
  });
});

describe("DOOR: a sitting carries the pool of its service only (4tz)", () => {
  it("files one service's pool, not all six, and is refused with none",
    async () => {
      const { marketingCouncilMembers } = await import(
        "../src/council-members");
      const [seat] = marketingCouncilMembers(JOB, { root: ROOT,
        service: "social-content" });
      await seat!.ask(ask("draft"));
      const l = lines().find((x) => x.outcome === "ok");
      expect(l.pool.services).toEqual(["social-content"]);
      const [bare] = marketingCouncilMembers(JOB, { root: ROOT });
      await expect(bare!.ask(ask("draft"))).rejects.toThrow(/no service/);
    }, 60_000);
});
