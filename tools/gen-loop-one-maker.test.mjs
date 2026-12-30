// One maker at a time per job (the owner, 24 December: never bought
// twice): a second run waits, reads what the first filed and buys nothing
// of its own. A dead holder's lock is freed.
import assert from "node:assert/strict";
import { execFile, spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { promisify } from "node:util";
import "tsx";
import { releaseHeld } from "./lib/talk-release.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");
const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), "one-maker-"));
const ARGS = ["--import", "tsx", "tools/fixtures/gen-loop-maker-run.mjs"];
const run = (dir, calls, ...more) => promisify(execFile)(process.execPath,
  [...ARGS, dir, calls, ...more], { cwd: ROOT });
const bought = (calls) => fs.readFileSync(calls, "utf8").trim()
  .split("\n").length;
const world = () => ({ dir: temp(), calls: path.join(temp(), "calls") });

test("two first runs at once buy what one run buys, 20 rounds",
  async () => {
    const alone = world();
    await run(alone.dir, alone.calls);
    const one = bought(alone.calls);
    assert.equal(one, 2);
    const got = [];
    const queue = Array.from({ length: 20 }, world);
    await Promise.all([1, 2, 3, 4].map(async () => {
      for (let w = queue.pop(); w; w = queue.pop()) {
        await Promise.all([run(w.dir, w.calls), run(w.dir, w.calls)]);
        got.push(bought(w.calls));
      }
    }));
    assert.deepEqual(got, Array(20).fill(one));
  });

// a task with model-drafted notes is worded anew by each run: the work
// is named by its place, never by its words
const worded = (w, words, ...more) => run(w.dir, w.calls, "", words,
  ...more);

test("two runs worded differently buy what one buys, 24 rounds",
  async () => {
    const got = [];
    const queue = Array.from({ length: 24 }, world);
    await Promise.all([1, 2, 3, 4].map(async () => {
      for (let w = queue.pop(); w; w = queue.pop()) {
        await Promise.all([worded(w, "a mug, warm"),
          worded(w, "a mug, bright")]);
        got.push(bought(w.calls));
      }
    }));
    assert.deepEqual(got, Array(24).fill(2));
  });

test("two jobs with the same words each buy their own", async () => {
  const w = world();
  await Promise.all(["job-1", "job-2"].map((id) =>
    worded(w, "a mug", "board", id)));
  assert.equal(bought(w.calls), 4);
});

test("a release opens one new take, however the next run words it",
  async () => {
    const w = world();
    await worded(w, "a mug, warm");
    releaseHeld(w.dir, "Once more.", "person", "job-1/made");
    await worded(w, "a mug, bright");
    await worded(w, "a mug, soft");
    assert.equal(bought(w.calls), 3);
  });

// killed at the render: its job is collected, the next make is the other.
// Killed at the judge: the take on file is judged again; this judge
// refuses it, so the second make is bought, as an uncut run buys. A judge
// that takes it buys nothing more.
for (const [step, calls, env] of [["render", 2], ["judge", 2],
  ["judge", 1, { ACCEPT: "1" }]]) {
  test(`the holder killed in the ${step}${env ? ", judge takes it" : ""
  }: the next goes on, nothing twice`, async () => {
    const w = world();
    const at = { cwd: ROOT, stdio: "ignore", env: { ...process.env, ...env } };
    const holder = spawn(process.execPath,
      [...ARGS, w.dir, w.calls, step], at);
    while (!fs.existsSync(`${w.calls}.hung`)) {
      assert.equal(holder.exitCode, null, "the holder ended early");
      await new Promise((done) => setTimeout(done, 50));
    }
    holder.kill("SIGKILL");
    await new Promise((done) => holder.on("exit", done));
    const next = await promisify(execFile)(process.execPath,
      [...ARGS, w.dir, w.calls], at);
    assert.match(next.stdout, /held|delivered/);
    assert.equal(bought(w.calls), calls);
  });
}
