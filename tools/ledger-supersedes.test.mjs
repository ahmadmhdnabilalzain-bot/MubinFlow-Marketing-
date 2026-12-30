// Superseded rules (pool upgrade unit 7): a door card that states what
// a later ledger entry replaced fails the check.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { supersededFaults, mapFaults, loadSupersedes, isReplaced }
  from "./lib/ledger-supersedes.mjs";
import { fixtureRoot } from "./lib/ledger-fixture.mjs";
const REPO = path.resolve(import.meta.dirname, '..');

const LEDGER = `# Project Ledger

### 5aa. No 4K unless the client asks (owner, 2026-12-10)

- **Owner**: never generate 4k media unless clearly requested.

### 5bb. Margin (owner, 2026-12-11)

- **Owner**: the agency margin is a fixed AED 2,000 a shoot.

- **5cc** (2026-12-21) Owner: "no 4k now". Rule: no 4K is offered or made.
- **5dd** (2026-12-21) Owner: "20 per cent". Rule: the margin is 20 per cent.
`;
const ROWS = {
  "5aa": { by: ["5cc"], why: "4K is off now",
    gone: ["unless[^.]*\\b4 ?k\\b", "\\b4 ?k\\b[^.]*unless"] },
  "5bb": { by: ["5dd"], why: "the margin is 20 per cent",
    gone: ["AED ?2,?000"] } };
const plant = (card, o = {}) => fixtureRoot({ ledger: LEDGER,
  scope: { "5aa": ["website"], "5bb": ["seo-geo"], "5cc": "all",
    "5dd": "all" },
  card: { "5aa": card, "5bb": "Charge the agreed margin.",
    "5cc": "Offer and make no 4K.", "5dd": "Take a 20 per cent margin." },
  supersedes: ROWS, ...o });

test("planted: a card that still says 4K unless asked fails the door", () => {
  const f = supersededFaults(plant("Never make 4K media unless the "
    + "client asks."));
  assert.equal(f.length, 1);
  assert.match(f[0], /^website: the card of 5aa states what 5cc replaced/);
  assert.match(f[0], /4K is off now/);
});

test("the same card in a service the rule never reached is no fault", () => {
  const root = plant("Never make 4K media unless the client asks.",
    { scope: { "5aa": "lead", "5bb": ["seo-geo"], "5cc": "all",
      "5dd": "all" } });
  assert.deepEqual(supersededFaults(root), []);
});

test("planted: an old figure on a card of another row fails", () => {
  const f = supersededFaults(plant("Make no 4K.", { card: {
    "5aa": "Make no 4K.", "5bb": "Charge a fixed AED 2,000 a shoot.",
    "5cc": "Offer and make no 4K.", "5dd": "Take a 20 per cent margin." } }));
  assert.equal(f.length, 1);
  assert.match(f[0], /^seo-geo: the card of 5bb/);
});

test("a card that says only what is in force passes", () => {
  assert.deepEqual(supersededFaults(plant("Make no 4K; best size.")), []);
});

test("gone \"all\": any card of the old id in a door fails", () => {
  const rows = { ...ROWS, "5aa": { by: ["5cc"], why: "w", gone: "all" } };
  const f = supersededFaults(plant("Make no 4K.", { supersedes: rows }));
  assert.equal(f.length, 1);
  assert.match(f[0], /card of 5aa is in the door, but 5cc replaced/);
});

test("the map is held: ids in the ledger, replaced by a later id", () => {
  const root = plant("x", { supersedes: {
    "9zz": { by: ["5cc"], why: "w", gone: "all" },
    "5cc": { by: ["5aa"], why: "w", gone: "all" },
    "5aa": { by: [], why: "", gone: ["("] } } });
  const f = mapFaults(root).join("\n");
  assert.match(f, /9zz: not in LEDGER\.md/);
  assert.match(f, /5cc: "5aa" is not later/);
  assert.match(f, /5aa: "by" names no later id/);
  assert.match(f, /5aa: "why" is empty/);
  assert.match(f, /5aa: a "gone" pattern is not a regex/);
});

test("a missing map is a fault, not a pass", () => {
  assert.match(supersededFaults(plant("x", { supersedes: undefined }))[0],
    /ledger-supersedes\.json is missing/);
});

test("a clause a row replaced is known as replaced", () => {
  assert.equal(isReplaced("5bb", "pay AED 2,000", ROWS), true);
  assert.equal(isReplaced("5bb", "pay 20 per cent", ROWS), false);
  assert.equal(isReplaced("5zz", "AED 2,000", ROWS), false);
});

test("the real map is seeded with the 4K rule (4dc by 4vz and 4wf)", () => {
  const row = loadSupersedes(REPO)["4dc"];
  assert.deepEqual(row.by, ["4vz", "4wf", "5ay"]);
  assert.ok(row.gone.length > 0);
});

test("the real map holds, and no real door states a replaced rule", () => {
  assert.deepEqual(mapFaults(REPO), []);
  assert.deepEqual(supersededFaults(REPO), []);
});

test("the real 4K card, planted back as it once was, fails", () => {
  // the rule as 4dc first stood, against the real map and real ledger
  const dir = fixtureRoot({ ledger: fs.readFileSync(path.join(REPO,
    "LEDGER.md"), "utf8"), scope: { "4dc": ["website"], "4vz": "all",
    "4wf": "all" }, card: { "4dc": "Make no 4K unless the client "
      + "clearly asks.", "4vz": "Make no 4K.", "4wf": "Offer no 4K." },
  supersedes: loadSupersedes(REPO) });
  const f = supersededFaults(dir);
  assert.equal(f.length, 1);
  assert.match(f[0], /^website: the card of 4dc states what 4vz, 4wf/);
});

// Cards as they stood before later entries replaced them, planted back
// against the real ledger and map: each must fail.
const OLD = {
  "4pc": "Plan pictures only for Nano Banana 3; there is no other one.",
  "4wi": "Spend stays capped per order and shown before making.",
  "4bq": "Ask the client only the five set questions.",
  "4ft": "Treat silence on a preview as approval.",
  "4jh": "Write copy like a director (2-4 word headlines, always).",
  "4uk": "Package 1 is four pieces a week (1 static post, 2 reels).",
  "4ht": "Give three card drafts inside the AED 1,500 logo package.",
  "4fz": "Without footage, if not, offer a shoot.",
};

test("the real replaced cards, planted back, fail", () => {
  const ledger = fs.readFileSync(path.join(REPO, "LEDGER.md"), "utf8");
  const sup = loadSupersedes(REPO);
  const later = Object.keys(OLD).flatMap((id) => sup[id]?.by ?? []);
  const ids = [...Object.keys(OLD), ...later];
  const scope = Object.fromEntries(ids.map((id) => [id, "all"]));
  const card = Object.fromEntries(ids.map((id) => [id, OLD[id] ?? "New."]));
  const root = fixtureRoot({ ledger, scope, card, supersedes: sup });
  const faults = supersededFaults(root).join("\n");
  for (const id of Object.keys(OLD)) {
    assert.match(faults, new RegExp(`the card of ${id} `), id);
  }
});
