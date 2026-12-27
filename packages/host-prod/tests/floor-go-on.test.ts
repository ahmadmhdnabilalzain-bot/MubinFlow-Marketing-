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
import { jobRowsStep } from "../src/job-rows-step";
import { freshDb, host } from "./kit";

const REPO = path.resolve(import.meta.dirname, "../../..");
const SEATS = path.join(REPO, "tools/lib/floor-seats-testkit.mts");
const JOB = "INT-floor-go-on";

it("starts one new run on the go-on, and the talk ends", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "floor-go-on-"));
  const jobs = path.join(dir, "jobs");
  // the seats are loaded by the command's own loader, not this one
  const floor = spawnSync(process.execPath, ["--import", "tsx", "-e",
    `import(${JSON.stringify(pathToFileURL(SEATS).href)})`
    + ".then((m) => console.log(m.root()))"], { cwd: REPO,
    encoding: "utf8" }).stdout.trim().split("\n").at(-1)!;
  const ran: string[] = [];
  const command = (args: string[], quiet: number) => {
    const r = spawnSync(process.execPath, ["--import", "tsx",
      "tools/floor-guidelines.mjs", ...args, "--members", SEATS, "--root",
      floor, "--parts-dir", path.join(dir, "parts")], { cwd: REPO,
      encoding: "utf8", env: { ...process.env, MF_JOBS_ROOT: jobs,
        FG_ROOT: floor, QUIET: String(quiet) } });
    return { code: r.status ?? 1, out: r.stdout + r.stderr };
  };
  // the rehearsal writes the repository's receipt: stood in for here
  const floorRun = async (args: string[]) => {
    ran.push(args[0]!);
    return args[0] === "--rehearse" ? { code: 0, out: "" }
      : command(args, 99);
  };
  process.env["MF_JOBS_ROOT"] = jobs;
  const h = await host(await freshDb());
  try {
    expect(command(["--job", JOB], 1).code).toBe(1);
    const step = jobRowsStep(h, process.env, floorRun);
    const open = async () => {
      const got = await h.ports.store.list("us", "alarm",
        (a) => a.kind === "talk-held" && !a.closedAt);
      return got.ok ? got.records.map((r) => r.record) : [];
    };
    await step.run();
    await step.run();
    const [row, ...more] = await open();
    expect([more.length, row!.owner, ran]).toEqual([0, "account-manager",
      []]);
    const answer = (goOn?: true) => marketingAnswerAlarm(h.ports.store,
      "us", "talk-held", row!.subject, h.time.iso(), "account-manager",
      { kind: "action", words: "Go on and run it again.", goOn });
    // words alone buy nothing and start nothing
    expect(await answer()).toMatchObject({ ok: false, noted: true });
    await step.run();
    expect(ran).toEqual([]);
    expect(await answer(true)).toEqual({ ok: true });
    await step.run();
    await step.run();
    expect(ran).toEqual(["--rehearse", "--job"]);
    expect(await open()).toEqual([]);
    const talks = JSON.parse(fs.readFileSync(path.join(dir, "parts",
      "talks.json"), "utf8")) as { state: string }[];
    expect(talks.map((t) => t.state)).toEqual(["confirmed"]);
  } finally {
    delete process.env["MF_JOBS_ROOT"];
    await h.close();
  }
}, 180_000);
