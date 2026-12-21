// The pool report pages (LEDGER 4vo): one page a service under
// docs/pool-report/, in step with the pool. These tests fail when a
// page is missing, stale, or leaves out one of the owner's questions.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { REPO, SERVICES } from "./lib/knowledge-pool.mjs";
import { GIT_HEAD, doorOf, pagePath, renderPage, stalePages, storedGit }
  from "./lib/pool-page.mjs";

const ASKED = [GIT_HEAD, "## What it includes",
  "## Common knowledge copied into it", "## How an agent uses it",
  "## What cannot be used", "## Context size"];
const stored = (s) => fs.readFileSync(path.join(REPO, pagePath(s)),
  "utf8");

test("4vo: every service has a page that answers every question", () => {
  for (const s of SERVICES) {
    const page = stored(s);
    for (const q of ASKED) assert.ok(page.includes(`\n${q}\n`),
      `${s}: no "${q}"`);
    assert.match(page, /stable door prefix \(cached\) \| \d+ \| \d+/);
  }
});

test("4vo: the pages are in step with the pool (git block aside)", () => {
  assert.deepEqual(stalePages(), [], "run node tools/pool.mjs report "
    + "--all");
});

test("4vo: planted: a page with an old number is stale", () => {
  const s = SERVICES[0];
  const page = stored(s);
  const git = storedGit(page);
  assert.equal(renderPage(s, git), page);
  assert.notEqual(renderPage(s, git), page.replace(/(\d+) sources, /,
    "1 sources, "));
});

test("4vo: the git block is the only part of its day", () => {
  const s = SERVICES[1];
  const a = renderPage(s, ["one"]);
  const b = renderPage(s, ["another", "day"]);
  const cut = (p) => p.slice(p.indexOf("\nIngest journal:"));
  assert.equal(cut(a), cut(b));
  assert.deepEqual(storedGit(b), ["another", "day"]);
});

test("4vo: the door figures of a page are the door's own", () => {
  const s = "seo-geo";
  const d = doorOf(s);
  assert.ok(d.chars > 100000 && d.cards > 20 && d.files.length > 10);
  assert.ok(stored(s).includes(`| ${d.chars} | ${d.tokens} |`));
});
