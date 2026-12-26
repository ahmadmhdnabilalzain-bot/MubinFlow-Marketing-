// The offline token count behind check 8 (pool upgrade unit 8).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { tokensOf, fileTokens, TOKENIZER } from "./lib/token-count.mjs";
const REPO = path.resolve(import.meta.dirname, '..');

test("it counts tokens, not characters over four", () => {
  assert.equal(tokensOf(""), 0);
  assert.equal(tokensOf("hello world"), 2);
  const ids = "- 4ga: AED 5,000; 4gb: AED 8,000; 1,2,3.".repeat(50);
  assert.ok(tokensOf(ids) > ids.length / 4 * 1.2, "ids and numbers split");
});

test("a file is counted as its text, and recounted when it changes", () => {
  const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "tk-")), "a");
  assert.equal(fileTokens(f), 0, "a missing file is 0");
  fs.writeFileSync(f, "hello world");
  assert.equal(fileTokens(f), 2);
  fs.writeFileSync(f, "hello world hello world");
  assert.equal(fileTokens(f), 4);
});

test("it is offline: the package holds its own ranks, MIT licence", () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(REPO,
    "node_modules/gpt-tokenizer/package.json"), "utf8"));
  assert.equal(pkg.license, "MIT");
  assert.match(TOKENIZER, /cl100k_base/);
  assert.ok(!pkg.dependencies || !Object.keys(pkg.dependencies)
    .some((d) => /^(openai|@anthropic)/.test(d)), "no API client");
});
