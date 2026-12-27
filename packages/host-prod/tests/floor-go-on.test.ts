// A floor talk held in a job with no order: the Account Manager is told,
// and their go-on starts one new run of the real command, which closes the
// talk. Scripted seats.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { expect, it } from "vitest";
import { marketingAnswerAlarm } from "@payroll/marketing/marketing";
import { marketingRound }
  from "../../marketing/src/marketing/services/figures-learning";
import { jobRowsStep } from "../src/job-rows-step";
import { freshDb, host } from "./kit";

const REPO = path.resolve(import.meta.dirname, "../../..");
const SEATS = path.join(REPO, "tools/lib/floor-seats-testkit.mts");
const JOB = "INT-floor-go-on";

type Run = (args: string[]) => Promise<{ code: number; out: string }>;

async function world() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "floor-go-on-"));
  const jobs = path.join(dir, "jobs");
  // the seats are loaded by the command's own loader, not this one
  const floor = spawnSync(process.execPath, ["--import", "tsx", "-e",
    `import(${JSON.stringify(pathToFileURL(SEATS).href)})`
    + ".then((m) => console.log(m.root()))"], { cwd: REPO,
    encoding: "utf8" }).stdout.trim().split("\n").at(-1)!;
  const command = (args: string[], quiet: number) => {
    const r = spawnSync(process.execPath, ["--import", "tsx",
      "tools/floor-guidelines.mjs", ...args, "--members", SEATS, "--root",
      floor, "--parts-dir", path.join(dir, "parts")], { cwd: REPO,
      encoding: "utf8", env: { ...process.env, MF_JOBS_ROOT: jobs,
        FG_ROOT: floor, QUIET: String(quiet) } });
    return { code: r.status ?? 1, out: r.stdout + r.stderr };
  };
  process.env["MF_JOBS_ROOT"] = jobs;
  const h = await host(await freshDb());
  expect(command(["--job", JOB], 1).code).toBe(1);
  const ran: string[] = [];
  // the rehearsal writes the repository's receipt: stood in for here
  const good: Run = async (args) => {
    ran.push(args[0]!);
    return args[0] === "--rehearse" ? { code: 0, out: "" }
      : command(args, 99);
  };
  const step = (run: Run = good) =>
    jobRowsStep(h, process.env, undefined, run).run();
  const open = async () => {
    const got = await h.ports.store.list("us", "alarm",
      (a) => a.kind === "talk-held" && !a.closedAt);
    return got.ok ? got.records.map((r) => r.record) : [];
  };
  const answer = async (goOn?: true) => {
    const [row] = await open();
    return marketingAnswerAlarm(h.ports.store, "us", "talk-held",
      row!.subject, h.time.iso(), "account-manager",
      { kind: "action", words: "Go on and run it again.", goOn,
        round: marketingRound(row!) });
  };
  const talks = () => (JSON.parse(fs.readFileSync(path.join(dir, "parts",
    "talks.json"), "utf8")) as { state: string }[]).map((t) => t.state);
  const end = async () => {
    delete process.env["MF_JOBS_ROOT"];
    await h.close();
  };
  await step();
  await step();
  return { ran, good, step, open, answer, talks, end };
}

/** One open row a person can answer: theirs to see, unanswered. */
const waiting = async (w: Awaited<ReturnType<typeof world>>) =>
  (await w.open()).map((a) => [a.owner, a.answer]);

it("starts one new run on the go-on, and the talk ends", async () => {
  const w = await world();
  try {
    expect(await waiting(w)).toEqual([["account-manager", undefined]]);
    // words alone buy nothing and start nothing
    expect(await w.answer()).toMatchObject({ ok: false, noted: true });
    await w.step();
    expect(w.ran).toEqual([]);
    expect(await w.answer(true)).toEqual({ ok: true });
    await w.step();
    await w.step();
    expect(w.ran).toEqual(["--rehearse", "--job"]);
    expect(await w.open()).toEqual([]);
    expect(w.talks()).toEqual(["confirmed"]);
  } finally { await w.end(); }
}, 180_000);

it.each([
  ["throws", async () => { throw new Error("the run fell over"); }],
  ["stops without a talk ended", async () => ({ code: 1, out: "no" })],
])("keeps the one row open where the run %s", async (_n, broken) => {
  const w = await world();
  try {
    await w.answer(true);
    for (let i = 0; i < 5; i += 1) await w.step(broken as Run);
    expect(await waiting(w)).toEqual([["account-manager", undefined]]);
    // and the next go-on still ends the talk
    await w.answer(true);
    await w.step();
    await w.step();
    expect(await w.open()).toEqual([]);
    expect(w.talks()).toEqual(["confirmed"]);
  } finally { await w.end(); }
}, 180_000);

it("leaves a run under way alone", async () => {
  const w = await world();
  try {
    await w.answer(true);
    let begun = () => {}, end = () => {};
    const started = new Promise<void>((done) => { begun = done; });
    const first = w.step(() => {
      begun();
      return new Promise((done) => {
        end = () => done({ code: 1, out: "stopped" });
      });
    });
    await started;
    await w.step();
    expect(w.ran).toEqual([]);
    expect((await w.open()).map((a) => Boolean(a.answer))).toEqual([true]);
    end();
    await first;
    expect(await waiting(w)).toEqual([["account-manager", undefined]]);
  } finally { await w.end(); }
}, 180_000);
