// The website steps read the clean pool and nothing beside it (LEDGER
// 5cn). Each planted fault below must be stopped by code.
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { after, before, test } from "node:test";
import { CleanRefusal, cutOld, familyOf, inCleanStep, useCleanSeams,
  cleanPrefix }
  from "./lib/clean-door.mjs";
import { casesFor, choiceFaults, sheetsOf } from "./lib/clean-cases.mjs";
import { assemble } from "./lib/model-door.mjs";
import { retrieve } from "./lib/pool-retrieve.mjs";
import { gatedCommand, withUsage } from "./lib/usage.mjs";
import { choice, plantedLoad, plantPool, SITES, TAKEN, useTestPool }
  from "./lib/clean-testkit.mjs";

let pool;
before(() => { pool = useTestPool(); });
after(() => useCleanSeams({}));

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), "clean-job-"));
const WEB = ["website"];

test("the steps of a website's look are clean, words are not", () => {
  for (const s of ["creative-direction", "website-concept",
    "website-concept-draft", "concept-cards", "website-design",
    "website-visuals-review", "website-motion", "website-build-home-draft",
    "build-match", "bar-judge", "bar-fresh", "concept-bench",
    "concept-independent", "website-build-case-choice",
    "website-interaction-intent", "website-interaction-plan",
    "website-interaction-module-write", "website-design-moments"]) {
    assert.ok(familyOf(s, WEB), s);
  }
  for (const s of ["website-copy", "website-brief", "assessment-website",
    "intake/start"]) {
    assert.equal(familyOf(s, WEB), null, s);
  }
  assert.equal(familyOf("website-design", ["social-content"]), null);
});

test("a clean call carries the four pages and no old page", () => {
  const k = assemble("creative-director", undefined,
    { service: "website", step: "website-concept" });
  for (const d of ["rules", "blacklist", "standard", "finder"]) {
    assert.match(k.text, new RegExp(`Planted ${d} page`));
  }
  const old = k.pool.carried.whole.filter((f) => !f.startsWith("clean-pool/")
    && !f.startsWith("docs/benchmarks/makers/"));
  assert.deepEqual(old, []);
  assert.deepEqual(k.packs, []);
  assert.equal(k.passages.length, 0);
});

test("a step of words still reads the old pool", () => {
  const k = assemble("copywriter", undefined,
    { service: "website", step: "website-copy" });
  assert.equal(k.clean, undefined);
  assert.ok(k.packs.length > 0);
});

test("planted: a clean step that asks for an old page is refused", () => {
  assert.throws(() => inCleanStep(() => retrieve({ services: ["website"],
    role: "creative-director", kind: "make", query: "hero motion scroll" })),
  CleanRefusal);
});

test("an old page's lines pasted into a task are cut", () => {
  const line = fs.readFileSync("skills/website-guide/owner-guide.md", "utf8")
    .split("\n").find((l) => l.trim().length >= 70);
  const got = cutOld(`Keep this task line.\n${line}`);
  assert.equal(got.text, "Keep this task line.");
  assert.ok(got.cut.length > 0);
});

test("a missing page of the pool stops the step", () => {
  const root = plantPool();
  fs.rmSync(path.join(root, "clean-pool/websites/finder.md"));
  useCleanSeams({ root, load: plantedLoad });
  assert.throws(() => assemble("creative-director", undefined,
    { service: "website", step: "website-design" }), /finder\.md is missing/);
  useCleanSeams({ root: pool, load: plantedLoad });
});

test("the choice needs three to five cases, one of another trade", () => {
  assert.deepEqual(choiceFaults(choice, SITES), []);
  assert.ok(choiceFaults({ ...choice, cases: choice.cases.slice(0, 2) },
    SITES).length);
  assert.ok(choiceFaults({ ...choice, otherTrade: "zulu" }, SITES).length);
  assert.ok(choiceFaults({ cases: [{ site: "zulu", why: "not there at all" },
    ...choice.cases.slice(0, 2)], otherTrade: "zulu" }, SITES).length);
});

test("planted: a missing sheet stops the step", async () => {
  const root = plantPool();
  fs.rmSync(path.join(root,
    "clean-pool/websites/pictures/alpha/alpha-2-motion.webp"));
  await assert.rejects(sheetsOf("alpha", false, { root, dir: tmp(),
    load: plantedLoad }), /alpha-2-motion\.webp is missing/);
});

test("the sheets are the visit and motion ones, the phone's when asked",
  async () => {
    const names = async (p) => (await sheetsOf("alpha", p,
      { dir: tmp(), load: plantedLoad })).map((s) => s.name);
    assert.deepEqual(await names(false), ["alpha-1-visit.webp",
      "alpha-2-motion.webp"]);
    assert.equal((await names(true)).length, 3);
  });

const open = (dir, o = {}) => casesFor({ family: "concept",
  step: "website-concept", dir, task: "a concept", judging: false,
  ask: async () => JSON.stringify(choice), ...o });

test("a made step records what was opened and taken", async () => {
  const dir = tmp();
  const c = await open(dir);
  const k = c.into({});
  assert.equal(k.images.length, 6);
  assert.match(k.guides, /# charlie/);
  const a = c.take({ text: `The concept.\n${TAKEN}` });
  assert.equal(a.text, "The concept.");
  const rec = JSON.parse(fs.readFileSync(path.join(dir,
    "clean-record.jsonl"), "utf8"));
  assert.equal(rec.opened.length, 3);
  assert.deepEqual(rec.taken[0], { site: "alpha", part: 4,
    what: "the order of the arrival" });
});

test("planted: a record without a case, a case never opened and a line "
  + "with no part are refused", async () => {
  const c = await open(tmp());
  assert.throws(() => c.take({ text: "No block." }), /no <taken> block/);
  assert.throws(() => c.take({ text: "x\n<taken>\nzulu | part 4 | the lot\n"
    + "</taken>" }), /"zulu" was not opened/);
  assert.throws(() => c.take({ text: "x\n<taken>\nalpha | the hero | all of "
    + "it here\n</taken>" }), /names no part/);
});

test("planted: a broken blacklist line turns the review back", async () => {
  const c = await open(tmp(), { judging: true, step: "website-concept" });
  assert.match(c.into({}).guides, /blacklist by number/);
  const a = c.take({ text: `verdict: approved\n${TAKEN}\n<blacklist>\n`
    + "beats the cases: yes - the movement is richer than theirs\n"
    + "B25: broken - the whole page sits still\n</blacklist>" });
  assert.equal(a.barAnswers.B25.yes, false);
  assert.equal(a.barAnswers["beats-cases"], undefined);
  assert.throws(() => c.take({ text: `ok\n${TAKEN}` }), /no <blacklist>/);
});

test("planted: a judge must say whether the work beats the cases",
  async () => {
    const c = await open(tmp(), { judging: true });
    const judged = (said) => ({ text: `verdict: approved\n${TAKEN}\n`
      + `<blacklist>\n${said}\n</blacklist>` });
    assert.throws(() => c.take(judged("none")), /beats the cases/);
    const a = c.take(judged("beats the cases: no - theirs move, ours "
      + "stands\nnone"));
    assert.equal(a.barAnswers["beats-cases"].yes, false);
  });

const JOB = "INT-w-clean-door";
const spec = (query) => ({ provider: "anthropic",
  model: "claude-sonnet-5-6", query, estimateUsd: 0.01 });

/** A call through the real gateway with a stand-in for the model; the
 * case choice is planted on the job, so nothing is paid for it. */
async function through(step, answer) {
  const root = tmp();
  const dir = path.join(root, "internal", JOB);
  fs.mkdirSync(path.join(dir, "clean-cases"), { recursive: true });
  fs.writeFileSync(path.join(dir, "clean-cases", "concept.json"),
    JSON.stringify(choice));
  let seen;
  const a = await withUsage({ job: JOB, step, role: "creative-director",
    service: "website", root }, () => gatedCommand(spec("Plan the concept"),
    async (k) => { seen = k; return { text: answer, costUsd: 0 }; }));
  return { a, seen, dir };
}

test("through the gateway: cases go in, the record comes out", async () => {
  const { a, seen, dir } = await through("website-concept",
    `The idea.\n${TAKEN}`);
  assert.equal(a.text, "The idea.");
  assert.equal(seen.images.length, 6);
  assert.match(seen.text, /Planted rules page/);
  assert.ok(fs.existsSync(path.join(dir, "clean-record.jsonl")));
  const usage = fs.readFileSync(path.join(dir, "usage.jsonl"), "utf8");
  assert.match(usage, /"clean":true/);
});

test("through the gateway: a made step with no record is refused",
  async () => {
    await assert.rejects(through("website-concept", "The idea alone."),
      CleanRefusal);
  });

test("each seat is served its how-to pages first, in order", () => {
  const files = (family) => cleanPrefix(family).files.slice(0, 2)
    .map((f) => path.basename(f, ".md"));
  assert.deepEqual(files("concept"), ["how-to-think", "how-to-move"]);
  assert.deepEqual(files("build"), ["how-to-build", "how-to-move"]);
});
