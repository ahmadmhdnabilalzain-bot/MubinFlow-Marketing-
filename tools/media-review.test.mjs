import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import test from "node:test";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  FORMAT_NOTE, buildSystem, checkPremium, parseArgs,
  premiumNote, premiumVerdict, reviewFile,
  wrapLong,
} from "./media-review.mjs";

test("parseArgs reads media until the next flag", () => {
  const a = parseArgs(["--role", "creative-director", "--task", "t.md",
<<<<<<< HEAD
    "--frameworks", "a.md,b.md", "--media", "x.jpg", "y.png",
    "--out", "o.md", "--maker", "film-editor", "--piece",
    "item-1"]);
||||||| merged common ancestors
    "--frameworks", "a.md,b.md", "--media", "x.jpg", "y.png",
    "--out", "o.md", "--maker", "film-editor"]);
=======
    "--media", "x.jpg", "y.png",
    "--out", "o.md", "--maker", "film-editor"]);
>>>>>>> origin/claude/w-fourth-join
  assert.deepEqual(a.media, ["x.jpg", "y.png"]);
  assert.equal(a.out, "o.md");
});

test("parseArgs refuses a missing or unknown argument", () => {
  assert.throws(() => parseArgs(["--role", "r"]), /--task is required/);
  assert.throws(() => parseArgs(["--zap"]), /unknown argument/);
});

test("5dt: the system text is the seat's agent file and no pack page",
  () => {
    const { text, sent } = buildSystem("creative-director");
    assert.match(text, /Creative Director/);
    assert.deepEqual(sent, ["agents/creative-director/agent.md"]);
    assert.throws(() => buildSystem("no-such-role"), /no agent file/);
  });

test("parseArgs reads --kit and --business", () => {
  const a = parseArgs(["--role", "creative-director", "--task", "t.md",
    "--kit", "picture", "--business", "b.md", "--out", "o.md",
    "--maker", "film-editor", "--piece", "item-1"]);
  assert.equal(a.kit, "picture");
  assert.equal(a.business, "b.md");
});

test("the business read follows the seat's own text", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "biz-"));
  const biz = path.join(dir, "business.md");
  fs.writeFileSync(biz, "Category: invented test case\n");
  const { text, sent } = buildSystem("creative-director", { business: biz });
  assert.equal(sent.length, 2);
  assert.match(text, /# Business read\n\n/);
  assert.match(text, /invented test case/);
  assert.throws(() => buildSystem("creative-director",
    { business: "/no/such/read.md" }), /business read not found/);
});

test("wrapLong breaks at spaces and loses no word", () => {
  const line = "- " + "word ".repeat(40).trim();
  const out = wrapLong(`short\n${line}`);
  for (const l of out.split("\n")) assert.ok(l.length <= 80);
  assert.equal(out.replace(/\s+/g, " "), `short ${line}`
    .replace(/\s+/g, " "));
  assert.ok(out.split("\n")[2].startsWith("  word"));
});

test("reviewFile ends with model, tokens and cost", () => {
  const f = reviewFile({ text: "Answer.\n", inputTokens: 5,
    outputTokens: 2, thoughtTokens: 1 }, "claude-opus-5-5", "0.0001");
  assert.match(f, /^Answer\.\n\n---\n\nModel: claude-opus-5-5\n/);
  assert.match(f, /Tokens: 5 in, 2 out, 1 thinking\nCost: USD 0\.0001\n$/);
  const g = reviewFile({ text: "A.\n", inputTokens: 1, outputTokens: 1,
    thoughtTokens: 0 }, "m", "0", ["skills/a.md", "skills/b.md"]);
  assert.match(g, /Files sent \(2\):\n- skills\/a\.md\n- skills\/b\.md\n/);
  assert.match(FORMAT_NOTE, /80 characters/);
});

test("parseArgs reads --refs apart from --media", () => {
  const a = parseArgs(["--role", "r", "--task", "t", "--out", "o",
    "--maker", "film-editor", "--piece", "item-1", "--kit", "picture",
    "--media", "a.jpg",
    "--refs", "r1.png", "r2.png", "r3.png"]);
  assert.deepEqual(a.media, ["a.jpg"]);
  assert.deepEqual(a.refs, ["r1.png", "r2.png", "r3.png"]);
});

test("kit picture needs 3 to 5 reference shots", () => {
  assert.throws(() => checkPremium("picture", []), /needs at least 3/);
  assert.throws(() => checkPremium("picture", ["a", "b"]), /got 2/);
  // no ceiling: nothing breaks with more to compare against (4za)
  assert.equal(checkPremium("picture", "abcdef".split("")), true);
  assert.equal(checkPremium("picture", ["a", "b", "c"]), true);
  assert.equal(checkPremium("picture", "abcde".split("")), true);
  assert.equal(checkPremium("web", []), false);
  assert.throws(() => checkPremium("web", ["a"]), /belongs to kit/);
});

test("the premium note names the work and the references", () => {
  const n = premiumNote(["d/w.png"], ["r/a.jpg", "r/b.jpg", "r/c.jpg"]);
  assert.match(n, /first files are the work:\n- w\.png/);
  assert.match(n, /- a\.jpg\n- b\.jpg\n- c\.jpg/);
  assert.match(n, /Premium verdict <file name>: not premium/);
  assert.match(n, /returned whatever else passes/);
});

test("a not-premium verdict, or none, returns the work", () => {
  const work = ["x/one.png", "x/two.png"];
  const ok = premiumVerdict("Notes.\nPremium verdict one.png: premium\n"
    + "Premium verdict two.png: premium\n", work);
  assert.equal(ok.returned, false);
  const no = premiumVerdict("Premium verdict one.png: premium\n"
    + "**Premium verdict two.png: not premium**\n", work);
  assert.equal(no.returned, true);
  assert.deepEqual(no.verdicts[1], ["two.png", "not premium"]);
  const gap = premiumVerdict("Premium verdict one.png: premium\n", work);
  assert.equal(gap.returned, true);
  assert.deepEqual(gap.verdicts[1], ["two.png", "missing"]);
  assert.equal(premiumVerdict("It is lovely.", work).returned, true);
});

// cd-judge and the image-effects beat load it too
test("the tool loads under plain node, with no loader", () => {
  const r = spawnSync(process.execPath, [fileURLToPath(new URL(
    "./media-review.mjs", import.meta.url))], { encoding: "utf8" });
  assert.match(r.stderr, /--role is required/);
});
