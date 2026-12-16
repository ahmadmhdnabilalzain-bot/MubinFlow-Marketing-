import assert from "node:assert/strict";
import test from "node:test";
import {
  FORMAT_NOTE, parseArgs, reviewFile, systemText, wrapLong,
} from "./gemini-review.mjs";

test("parseArgs reads media until the next flag", () => {
  const a = parseArgs(["--role", "creative-director", "--task", "t.md",
    "--frameworks", "a.md,b.md", "--media", "x.jpg", "y.png",
    "--out", "o.md"]);
  assert.deepEqual(a.media, ["x.jpg", "y.png"]);
  assert.deepEqual(a.frameworks, ["a.md", "b.md"]);
  assert.equal(a.out, "o.md");
});

test("parseArgs refuses a missing or unknown argument", () => {
  assert.throws(() => parseArgs(["--role", "r"]), /--task is required/);
  assert.throws(() => parseArgs(["--zap"]), /unknown argument/);
});

test("systemText joins the pack and the named frameworks", () => {
  const t = systemText("creative-director", ["critique-method.md"]);
  assert.match(t, /Creative Director/);
  assert.match(t, /# Framework: critique-method\.md/);
  assert.throws(() => systemText("creative-director", ["nope.md"]),
    /framework not found/);
  assert.throws(() => systemText("no-such-role", []), /no pack/);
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
    outputTokens: 2, thoughtTokens: 1 }, "gemini-4-carbon", "0.0001");
  assert.match(f, /^Answer\.\n\n---\n\nModel: gemini-4-carbon\n/);
  assert.match(f, /Tokens: 5 in, 2 out, 1 thinking\nCost: USD 0\.0001\n$/);
  assert.match(FORMAT_NOTE, /80 characters/);
});
