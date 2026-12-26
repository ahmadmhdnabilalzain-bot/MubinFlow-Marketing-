import path from 'node:path';
// An entry whose text says it replaces an earlier id has a row for that
// id in org/ledger-supersedes.json (LEDGER 4uh).
import test from "node:test";
import assert from "node:assert/strict";
import { unrecorded } from "./lib/ledger-replaced.mjs";
import { fixtureRoot } from "./lib/ledger-fixture.mjs";
const REPO = path.resolve(import.meta.dirname, '..');

const LEDGER = `# Project Ledger

- **5aa** (2026-12-10) Owner: "a". Rule: six workers run.
- **5bb** (2026-12-11) Owner: "b". Rule: this replaces the count of 5aa.
- **5cc** (2026-12-12) Owner: "c". Rule: in place of 5aa and 5bb, nine run.
- **5dd** (2026-12-13) Owner: "d". Rule: a change any other way fails (5aa).
- **5ee** (2026-12-13) Owner: "e". Rule: nothing in 5aa changes.
`;
const row = (by) => ({ by, why: "x", gone: "all" });
const root = (supersedes) => fixtureRoot({ ledger: LEDGER, scope: {},
  supersedes });

test("planted: a stated replacement with no row fails", () => {
  assert.deepEqual(unrecorded(root({})), [
    "5aa: 5bb says it replaces it, no row says so",
    "5aa: 5cc says it replaces it, no row says so",
    "5bb: 5cc says it replaces it, no row says so"]);
});

test("a row naming the later entry passes; a mention is no claim", () => {
  assert.deepEqual(unrecorded(root({ "5aa": row(["5bb", "5cc"]),
    "5bb": row(["5cc"]) })), []);
});

test("planted: a row that lacks the later id still fails", () => {
  assert.deepEqual(unrecorded(root({ "5aa": row(["5bb"]),
    "5bb": row(["5cc"]) })),
    ["5aa: 5cc says it replaces it, no row says so"]);
});

test("the real ledger records every replacement it states", () => {
  assert.deepEqual(unrecorded(REPO), []);
});
