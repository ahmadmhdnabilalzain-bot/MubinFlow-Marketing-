// The door split A/B (LEDGER 4vn): the split door carries the service's
// rule cards in place of the whole digest, and arm A is made from it by
// swapping that one text back, so the two arms differ in nothing else.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { REPO } from "./lib/knowledge-pool.mjs";
import { isActive, loadScope } from "./lib/ledger-scope.mjs";
import { assemble } from "./lib/model-door.mjs";
import { swapped } from "./lib/door-ab-run.mjs";
import { ceilingOf, doorTokens, newDoorText, oldDoorText, sizeRows,
  sizesText, splitSwap } from "./lib/door-split.mjs";
import { parse } from "./door-ab.mjs";

test("swapped replaces the one text and refuses when it is absent", () => {
  const sw = { from: "NEW CARDS", to: "OLD DIGEST" };
  assert.equal(swapped("a NEW CARDS b", sw), "a OLD DIGEST b");
  assert.equal(swapped("plain", undefined), "plain");
  assert.throws(() => swapped("no such text", sw), /does not carry/);
  assert.equal(swapped("x NEW CARDS", { from: "NEW CARDS", to: "$& $1" }),
    "x $& $1", "the replacement is literal");
});

test("the split door carries the cards; arm A is the same door with "
  + "the whole digest", () => {
  process.env.MF_DOOR_SPLIT = "1"; // what door-ab --split sets
  let k;
  try { k = assemble("copywriter", REPO, { service: "website" }); } finally {
    delete process.env.MF_DOOR_SPLIT;
  }
  const sw = splitSwap(REPO, "website");
  assert.ok(k.prefix.includes(sw.from), "the door carries its cards");
  assert.doesNotMatch(k.prefix, /- 1b: Direction for the module/);
  const a = swapped(k.prefix, sw);
  assert.match(a, /- 1b: Direction for the module/);
  assert.ok(a.length - k.prefix.length === sw.to.length - sw.from.length);
  assert.equal(a.replace(sw.to, sw.from), k.prefix);
});

test("the old door text is the cut digest, the new one far smaller", () => {
  for (const s of ["website", "seo-geo"]) {
    const o = oldDoorText(REPO, s), n = newDoorText(REPO, s);
    assert.ok(o.length > 70000, `${s} old ${o.length}`);
    assert.ok(n.length < 29000 && n.length > 3000, `${s} new ${n.length}`);
  }
});

test("size rows give digest bytes and door tokens before and after", () => {
  const [r] = sizeRows(REPO, { website: 1000 }, ["website"]);
  assert.equal(r.tokensAfter, 1000);
  assert.ok(r.tokensBefore > r.tokensAfter + 15000);
  const [o] = sizeRows(REPO, { website: 99000 }, ["website"], false);
  assert.equal(o.tokensBefore, 99000);
  assert.equal(o.tokensBefore - o.tokensAfter,
    r.tokensBefore - r.tokensAfter);
  assert.ok(r.digestBefore > 70000 && r.digestAfter < 29000);
});

test("--split is a flag of the door A/B", () => {
  assert.deepEqual(parse(["run", "--split", "--dry-run"]),
    { _: ["run"], split: true, dry: true });
});

test("the sizes text shows before, after and the ceiling plus 5 per cent",
  () => {
    const t = sizesText([{ service: "website", digestBefore: 78496,
      digestAfter: 11057, tokensBefore: 105358, tokensAfter: 88498 }]);
    assert.match(t, /website: digest 78496 -> 11057 bytes; door 105358 -> /);
    assert.match(t, /88498 tokens \(16860 fewer\); ceiling 92923$/m);
    assert.equal(ceilingOf(100), 105);
  });

test("the ceilings hold the door; once switched they are size + 5 %", () => {
  const ceil = JSON.parse(fs.readFileSync(path.join(REPO,
    "org/door-size.json"), "utf8")).ceilings;
  const by = doorTokens(REPO), on = isActive(loadScope(REPO));
  for (const r of sizeRows(REPO, by, Object.keys(by), on)) {
    assert.ok(ceil[r.service] >= by[r.service], `${r.service} fits`);
    if (!on) continue;
    assert.ok(ceil[r.service] <= ceilingOf(r.tokensAfter),
      `${r.service} ceiling is the new size plus 5 per cent at most`);
    assert.ok(ceil[r.service] < r.tokensBefore, `${r.service} lowered`);
  }
});
