// The per-process cache of the pool (fix-council-speed): what a call
// carries is the same with and without it, and a changed pool is read
// afresh (LEDGER 4ut cache, 4vc same knowledge for maker and judge).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { everything, render } from "./build-pool.mjs";
import { writeCopies } from "./lib/pool-copies.mjs";
import { open, sourcesOf, clearPoolCaches, REPO, SERVICES, SEGMENTS }
  from "./lib/knowledge-pool.mjs";
import { assemble } from "./lib/model-door.mjs";
import { loadMap, poolStamp } from "./lib/pool-map.mjs";

const sha = (v) => crypto.createHash("sha256").update(JSON.stringify(v))
  .digest("hex");
const put = (root, rel, text) => {
  fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
  fs.writeFileSync(path.join(root, rel), text);
};
function mini() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "pool-cache-"));
  put(root, "skills/mine/SKILL.md", "# Mine\n\nOwned pack text here.\n");
  const map = structuredClone(loadMap(REPO));
  for (const s of SERVICES) for (const g of SEGMENTS) {
    map.services[s].segments[g].empty = "a small test root";
  }
  put(root, "org/knowledge-map.json", render({ ...map, sources: [
    { match: "skills/mine", services: ["website"], segment: "rules" }] }));
  return rebuild(root);
}
function rebuild(root) {
  const { files, plan } = everything(root);
  for (const f of files) put(root, f.file, f.text);
  writeCopies(root, plan.entries);
  return root;
}

test("a call carries the same bytes and hash cold, warm and after a "
  + "cache wipe", () => {
  clearPoolCaches();
  const cold = assemble("creative-director", REPO, { service: "website" });
  const warm = assemble("creative-director", REPO, { service: "website" });
  clearPoolCaches();
  const again = assemble("creative-director", REPO, { service: "website" });
  assert.ok(cold.prefix.length > 1000);
  for (const x of [warm, again]) {
    assert.equal(x.prefix, cold.prefix);
    assert.equal(x.tail, cold.tail);
    assert.equal(x.text, cold.text);
    assert.equal(sha(x), sha(cold));
    assert.deepEqual(x.pool, cold.pool);
    assert.equal(x.rules.version, cold.rules.version);
  }
});

test("a warm call is fast: the pool is not matched again", () => {
  assemble("web-developer", REPO, { service: "website" });
  const t = Date.now();
  for (let i = 0; i < 5; i++) {
    assemble("web-developer", REPO, { service: "website" });
  }
  assert.ok(Date.now() - t < 3000, `5 warm calls took ${Date.now() - t} ms`);
});

test("a caller cannot spoil the cache by changing what it was given", () => {
  const map = loadMap(REPO);
  map.services.website.holds = "spoiled";
  map.sources.length = 0;
  assert.notEqual(loadMap(REPO).services.website.holds, "spoiled");
  assert.ok(loadMap(REPO).sources.length > 0);
});

test("a changed pool is read afresh: a source edit and a map edit", () => {
  const root = mini();
  const first = open("website", "rules", { root, text: true });
  assert.equal(first.files.length, 1);
  const stamp = poolStamp(root);
  put(root, "skills/mine/SKILL.md", "# Mine\n\nChanged pack text here.\n");
  rebuild(root);
  assert.notEqual(poolStamp(root), stamp);
  const second = open("website", "rules", { root, text: true });
  assert.notEqual(second.files[0].sha, first.files[0].sha);
  assert.match(second.files[0].text, /Changed pack text/);
  // a new source in the map is seen without a restart
  put(root, "skills/more/SKILL.md", "# More\n\nA second pack.\n");
  const m = JSON.parse(fs.readFileSync(path.join(root, "org",
    "knowledge-map.json"), "utf8"));
  m.sources.push({ match: "skills/more", services: ["website"],
    segment: "rules" });
  put(root, "org/knowledge-map.json", render(m));
  rebuild(root);
  assert.equal(open("website", "rules", { root }).files.length, 2);
  assert.equal(sourcesOf(root, loadMap(root)).filter((r) =>
    r.services.includes("website")).length, 2);
});
