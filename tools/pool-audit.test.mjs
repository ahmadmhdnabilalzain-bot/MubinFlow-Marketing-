// The audit aid (LEDGER 4tv): candidates with file and line.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { everything, render } from "./build-pool.mjs";
import { audit, format } from "./lib/pool-audit.mjs";
import { loadMap, SERVICES, SEGMENTS } from "./lib/pool-map.mjs";
import { REPO } from "./lib/knowledge-pool.mjs";

const put = (root, rel, text) => {
  fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
  fs.writeFileSync(path.join(root, rel), text);
};

function root(files) {
  const r = fs.mkdtempSync(path.join(os.tmpdir(), "audit-"));
  for (const [f, t] of Object.entries(files)) put(r, f, t);
  const map = structuredClone(loadMap(REPO));
  for (const s of SERVICES) for (const g of SEGMENTS) {
    map.services[s].segments[g].empty = "test";
  }
  put(r, "org/knowledge-map.json", render({ ...map, sources: [
    { match: "docs/standards", services: "all", segment: "rules" },
    { match: "skills/a", services: ["website"] }] }));
  for (const f of everything(r).files) put(r, f.file, f.text);
  return r;
}

test("planted: a never against an always on the same words", () => {
  const r = root({
    "docs/standards/r.md": "# R\n\nNever use stock photographs of "
      + "handshakes on a client's homepage hero.\n",
    "skills/a/SKILL.md": "# A\n\nAlways use stock photographs of "
      + "handshakes on a client's homepage hero.\n" });
  const a = audit({ root: r });
  assert.equal(a.conflict.length, 1);
  assert.match(a.conflict[0].at[0], /^docs\/standards\/r\.md:3$/);
  assert.match(a.conflict[0].at[1], /^skills\/a\/SKILL\.md:3$/);
});

test("planted: the same rule line twice, and one restated", () => {
  const line = "Every headline must name the offer in the first six words.";
  const r = root({
    "docs/standards/r.md": `# R\n\n${line}\n`,
    "skills/a/SKILL.md": `# A\n\n${line}\n\nEvery headline must name `
      + "the offer within its opening six words of text.\n" });
  const a = audit({ root: r });
  assert.equal(a.duplicate.length, 1);
  assert.ok(a.stale.length >= 1);
  assert.match(format(a), /docs\/standards\/r\.md:3/);
});

test("planted: the same line with different numbers is a conflict", () => {
  const r = root({
    "docs/standards/r.md": "# R\n\nA logo file must be at least 300 dpi "
      + "for every print job we send.\n",
    "skills/a/SKILL.md": "# A\n\nA logo file must be at least 150 dpi "
      + "for every print job we send.\n" });
  const a = audit({ root: r });
  assert.match(a.conflict[0].why, /numbers/);
});

test("the real pool audits without error, with a cap", () => {
  const a = audit({ limit: 3 });
  assert.ok(a.lines > 10000);
  for (const k of ["conflict", "duplicate", "stale"]) {
    assert.ok((a[k] ?? []).length <= 3);
  }
});
