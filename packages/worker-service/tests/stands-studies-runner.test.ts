// Studies-choice on the server's job runner: the manager's "stands" with
// one seat silent, then what starts the held step again. The runner, the
// alarms, the port's hold wrapper and release and the studies step are the
// real ones; only the model is a stand-in.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  marketingAnswerAlarm, marketingMemoryStore,
} from "@payroll/marketing/marketing";
import { afterEach, describe, expect, it, vi } from "vitest";
import { had, lifting, ruled } from "../../../tools/lib/had-testkit.mjs";
import { openingReceipt } from "../../../tools/lib/opening-receipt.mjs";
import { withOutcome } from "../../../tools/lib/run-outcome.mjs";
import { releaseRow } from "../../../tools/lib/talk-release.mjs";
import { judgeSeats } from "../../../tools/lib/talk-shelf.mjs";
import { runJobs } from "../src/jobs";
import { memoryRecords } from "../src/records";
import { SERVICE_DEFAULTS } from "../src/settings";
import type { JobPorts, WebsiteOrderPorts } from "../src/types";

const JOB = "INT-p";
const T0 = Date.parse("2026-12-01T06:00:00Z");
const HOUR = 3_600_000;
const SILENCES = ["none", "hung", "empty"] as const;
type Mode = typeof SILENCES[number];
type Ask = { task: string };

// marked as the real seats' door marks silence: no answer, no failed try
function silent(mode: Mode): never {
  const why = { none: "no such seat is available",
    hung: "the run timed out", empty: "the seat gave no answer" };
  throw Object.assign(new Error(why[mode]), { noAnswer: true });
}

/** The model: the second seat is silent until `back`. */
function model(mode: Mode) {
  const was = { second: 0, reworked: false, back: false };
  const reply = (task: string) => {
    const mark = lifting(task, "mood");
    if (mark) {
      if (task.startsWith("Below is a review you wrote")) return mark;
      was.second += 1;
      return was.back ? mark : silent(mode);
    }
    if (task.includes("did not agree")) return ruled("Keep it as it is.");
    if (task.includes("Your record:")) {
      was.reworked = true;
      return "the concept and moments, the first moment first";
    }
    if (task.includes("Do what the manager ruled")) {
      return had("Moved as ruled.");
    }
    if (task.includes("You are about to build")
      || task.includes("Confirm or not")) {
      return JSON.stringify({ settled: was.reworked,
        words: was.reworked ? "I can build it." : "Which moment first?" });
    }
    return task.includes("cannot yet build") ? "The first one."
      : had("I have the ruling.");
  };
  const ask = async ({ task }: Ask) => ({ text: reply(task), costUsd: 0 });
  return { ask, was };
}

const leased = (store: ReturnType<typeof marketingMemoryStore>) =>
  Object.assign(Object.create(store), {
    acquireRunLease: async () => ({ ok: true }),
    renewRunLease: async () => ({ ok: true }),
    releaseRunLease: async () => ({ ok: true }) });

/** The order file and the port's three doors the runner uses. */
function port(mode: Mode) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "st-run-"));
  process.env.MF_JOBS_ROOT = root;
  const file = path.join(root, JOB, "order.json");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify({ jobNumber: JOB }));
  const { ask, was } = model(mode);
  const seen = { runs: 0, passed: 0, releases: [] as string[] };
  const step = async () => {
    const got = await openingReceipt({ jobNumber: JOB, order: {}, file },
      { ask, jobsRoot: root }, { actions: ["website-studies"],
        material: "the concept and moments" });
    if (got.refusal) return { ok: false, code: "failed",
      message: got.refusal.message };
    seen.passed += 1;
    return { ok: true };
  };
  const website = { orders: async () => ["w1"],
    state: async () => ({ step: seen.passed ? "approve" : "build" }),
    maySpend: async () => ({ ok: true }),
    release: async (_c: string, _o: string, said: { by: string }) => {
      seen.releases.push(said.by);
      await releaseRow(file, JOB, said, judgeSeats({ job: JOB, ask }));
    },
    run: async () => {
      seen.runs += 1;
      return withOutcome(file, step, JOB, "build");
    } } as unknown as WebsiteOrderPorts;
  return { website, seen, was };
}

function world(mode: Mode) {
  vi.useFakeTimers({ toFake: ["Date"], now: T0 });
  const store = marketingMemoryStore();
  const { website, seen, was } = port(mode);
  const env = { records: memoryRecords(), settings: SERVICE_DEFAULTS,
    owner: "t", host: { run: {}, ports: { store: leased(store), notify: {
      put: async () => ({ ok: true }) } } },
    ports: { platforms: async () => [], posts: async () => [],
      websiteOrders: website } as unknown as JobPorts } as never;
  const tick = async (hours: number) => {
    vi.setSystemTime(T0 + hours * HOUR);
    await runJobs(env, "cafe", new Date().toISOString());
  };
  const open = async () => {
    const l = await store.list("cafe", "alarm", () => true);
    return l.ok ? l.records.map((r) => r.record)
      .filter((a) => !a.closedAt && !a.answer) : [];
  };
  // a talk's row takes words; a plain held row takes a go-on
  const answer = async () => {
    const [a] = await open();
    const say = (more: object) => marketingAnswerAlarm(store, "cafe",
      "talk-held", a!.subject, new Date().toISOString(),
      "account-manager",
      { kind: "action", words: "Make the change.", ...more });
    const got = await say({});
    if (!got.ok) expect((await say({ goOn: true })).ok).toBe(true);
  };
  return { tick, open, answer, seen, was };
}

afterEach(() => vi.useRealTimers());

describe.each(SILENCES)("studies-choice held, seat %s", (mode) => {
  it("is one open alarm, and ticks to day 10 ask the seat again",
    async () => {
      const w = world(mode);
      await w.tick(0);
      expect(w.seen.runs).toBe(1);
      expect(await w.open()).toHaveLength(1);
      const before = w.was.second;
      for (const h of [0.2, 1.1, 6.1, 24, 72, 240]) await w.tick(h);
      expect(w.was.second, `runs ${w.seen.runs}`).toBeGreaterThan(before);
    });

  it("goes on by itself once the seat answers again", async () => {
    const w = world(mode);
    await w.tick(0);
    w.was.back = true;
    for (const h of [1.1, 6.1, 24, 72]) await w.tick(h);
    expect(w.seen.passed, `runs ${w.seen.runs}`).toBe(1);
  });

  it("goes on once after a person's answer on day 3", async () => {
    const w = world(mode);
    await w.tick(0);
    await w.tick(72);
    await w.answer();
    for (const h of [73, 74, 80]) await w.tick(h);
    expect(w.seen.releases.filter((by) => by !== "clock"))
      .toEqual(["account-manager"]);
    expect([w.seen.passed, (await w.open()).length],
      `runs ${w.seen.runs}`).toEqual([1, 0]);
  });
});
