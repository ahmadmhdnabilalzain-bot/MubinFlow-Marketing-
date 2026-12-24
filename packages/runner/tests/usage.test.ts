import "./with-order";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync }
  from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { capRefusal, spendNote, gatedFetch, readUsage }
  from "../../../tools/lib/usage.mjs";
import { createRunner } from "../src";
import { ALL_SERVICES, ROOT, TASK, clock, fakeHost, scripted }
  from "./kit";

// a paid call that is not a render from a prompt (4tz: a render names
// its plan call), so the gateway's job, step and role are what is read
const URL = "https://api.elevenlabs.io/v1/audio-isolation";
const JOB = "C-0001-J001";
const real = globalThis.fetch;
let jobs: string, dir: string, sent: number;

const call = () => gatedFetch(URL, { method: "POST",
  body: JSON.stringify({}) });
const run = (task = { ...TASK, jobNumber: JOB }, root: string | undefined =
  jobs) => {
  const session = scripted(async () => { await call(); });
  const runner = createRunner({ root: ROOT, session, clock,
    services: ALL_SERVICES,
    limits: { maxTurns: 10, maxSeconds: 30, maxCostMicros: 5_000_000 },
    sink: { event: () => undefined }, ids: () => TASK.id,
    ...(root ? { jobsRoot: root } : {}) });
  return runner.run(task.client, { task, tools: fakeHost().host });
};

beforeEach(() => {
  jobs = mkdtempSync(path.join(tmpdir(), "jobs-"));
  dir = path.join(jobs, "clients", "C-0001", "jobs", `${JOB}-website`);
  mkdirSync(path.join(dir, "order-file"), { recursive: true });
  writeFileSync(path.join(dir, "order-file", "cap.json"),
    JSON.stringify({ capUsd: 0.5 }));
  sent = 0;
  globalThis.fetch = (async () => {
    sent++;
    return new Response("x", { status: 200, headers: {
      "character-cost": "2" } });
  }) as typeof fetch;
});
afterEach(() => { globalThis.fetch = real; });

describe("a step's paid call and the usage gateway", () => {
  it("reaches the gateway with the job, the step, the role", async () => {
    const r = await run();
    expect(r.ok).toBe(true);
    expect(sent).toBe(1);
    const [l] = readUsage(dir);
    expect(l).toMatchObject({ job: JOB, step: "access-checklist",
      role: "client-onboarding", provider: "elevenlabs", outcome: "ok" });
    expect(readFileSync(path.join(dir, "usage.jsonl"), "utf8"))
      .toContain(JOB);
  });
  it("is stopped by no money figure on a client's order", async () => {
    writeFileSync(path.join(dir, "order-file", "cap.json"),
      JSON.stringify({ capUsd: 0.0000001 }));
    await run();
    expect(sent).toBe(1);
    expect(readUsage(dir)).toHaveLength(1);
  });
  it("flags our own run past its figure and refuses nothing", () => {
    const own = path.join(jobs, "internal", "INT-proof", "order-file");
    mkdirSync(own, { recursive: true });
    writeFileSync(path.join(own, "cap.json"),
      JSON.stringify({ capUsd: 0.01 }));
    const who = { job: "INT-proof", step: "access-checklist",
      role: "client-onboarding", service: "website", root: jobs };
    expect(capRefusal(who)).toBeNull();
    expect(spendNote(who, "elevenlabs", 1)).toMatch(/expected figure/);
  });
  it("is refused when the task names no job", async () => {
    await run({ ...TASK } as never);
    expect(sent).toBe(0);
  });
});
