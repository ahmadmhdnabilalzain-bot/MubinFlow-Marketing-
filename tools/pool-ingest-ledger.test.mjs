// The ingest gate and the owner's record (fix-ledger-gate): a change
// to LEDGER.md passes while its generated digest is current, fails
// naming `npm run gen` when the digest is stale, and every other pool
// source still needs the baseline or an ingest record.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { digestOf } from "./lib/ledger-digest.mjs";
import { ingestFaults, sourceShas, BASELINE, GENERATED }
  from "./lib/pool-ingest-check.mjs";

const LEDGER = "# Ledger\n\n- **1aa** (2026-01-01) Owner said: "
  + "keep it plain. Rule: Every page stays plain.\n";
const put = (r, rel, text) => {
  fs.mkdirSync(path.dirname(path.join(r, rel)), { recursive: true });
  fs.writeFileSync(path.join(r, rel), text);
};
const NOTE = "# R\n\nEvery headline names the offer.\n";

/** A planted root at its baseline, ledger and digest current. */
function root() {
  const r = fs.mkdtempSync(path.join(os.tmpdir(), "ledger-gate-"));
  put(r, "LEDGER.md", LEDGER);
  put(r, GENERATED[0], digestOf(LEDGER));
  put(r, "docs/standards/r.md", NOTE);
  put(r, BASELINE, JSON.stringify({ files: sourceShas(r) }));
  return r;
}
const gen = (r, ledger) => put(r, GENERATED[0], digestOf(ledger));
const NEW = `${LEDGER}\n- **1ab** (2026-01-02) Owner said: be brief. `
  + "Rule: Every page stays short.\n";

test("a planted root at its baseline has no faults", () => {
  assert.deepEqual(ingestFaults(root()), []);
});

test("LEDGER.md changed and the digest current: pass", () => {
  const r = root();
  put(r, "LEDGER.md", NEW);
  gen(r, NEW);
  assert.deepEqual(ingestFaults(r), []);
});

test("LEDGER.md changed and the digest stale: fail naming gen", () => {
  const r = root();
  put(r, "LEDGER.md", NEW);
  const faults = ingestFaults(r);
  assert.equal(faults.length, 1);
  assert.match(faults[0], /^LEDGER\.md: .*rules-in-force\.md is stale/);
  assert.match(faults[0], /npm run gen/);
});

test("an ordinary pool file changed without ingest still fails", () => {
  const r = root();
  put(r, "docs/standards/r.md", `${NOTE}\nAnd one more line.\n`);
  put(r, "docs/standards/new.md", "# New\n\nA fresh note.\n");
  assert.deepEqual(ingestFaults(r), [
    "docs/standards/new.md: added outside an ingest",
    "docs/standards/r.md: changed outside an ingest"]);
});

test("a ledger change does not excuse another changed file", () => {
  const r = root();
  put(r, "LEDGER.md", NEW);
  gen(r, NEW);
  put(r, "docs/standards/r.md", `${NOTE}\nAnd one more line.\n`);
  assert.deepEqual(ingestFaults(r),
    ["docs/standards/r.md: changed outside an ingest"]);
});
