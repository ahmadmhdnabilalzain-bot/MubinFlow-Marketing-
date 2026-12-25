// The ledger scope (LEDGER 4vn): every LEDGER id has one scope, a
// door carries only its own rule cards, ambition and quality first,
// and the ingest gate asks for a scope of every new ledger id.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { REPO } from "./lib/knowledge-pool.mjs";
import { ledgerIds, ledgerRows } from "./lib/ledger-digest.mjs";
import { cardOf, cardsDigest, cardsFor, doorDigest, isActive, loadScope,
  moreOf,
  mapServices, scopeFaults, serviceDigest, CARD_MAX }
  from "./lib/ledger-scope.mjs";
import { ledgerFaults } from "./lib/pool-ingest-check.mjs";
import { digestOf } from "./lib/ledger-digest.mjs";

const SVC = ["website", "seo-geo", "social-content"];
const LEDGER = [
  "# Ledger", "",
  "- **1aa** (2026-01-01) Owner: \"plain\". Rule: every page stays plain.",
  "- **1ab** (2026-01-02) Owner: \"use branches\". Rule: the lead opens",
  "  a branch for every unit.",
  "- **1ac** (2026-01-03) Owner: \"schema first\". Rule: write schema",
  "  before text, always, on every search page of every client site we",
  "  make, so that the long line runs well past the card limit of the",
  "  digest and needs an override card instead.",
  "- **1ad** (2026-01-04) Owner: \"big\". Rule: dream big.", ""].join("\n");
const SCOPE = { active: true, scope: { "1aa": "all", "1ab": "lead",
  "1ac": ["seo-geo"], "1ad": "all" },
card: { "1ac": ["Write schema before text on every search page."] },
why: { "1ab": "how the lead branches" },
first: ["1ad"] };
const faults = (sc, text = LEDGER) => scopeFaults(sc, text, SVC);
const withScope = (f) => { const s = structuredClone(SCOPE); f(s); return s; };

test("the real ledger: every id has one scope and a sound card", () => {
  const text = fs.readFileSync(path.join(REPO, "LEDGER.md"), "utf8");
  assert.deepEqual(scopeFaults(loadScope(REPO), text, mapServices(REPO)),
    []);
  const sc = loadScope(REPO).scope;
  assert.deepEqual(Object.keys(sc).sort(), [...new Set(ledgerIds(text))]
    .sort());
});

test("a planted scope passes; each fault of its kind is named", () => {
  assert.deepEqual(faults(SCOPE), []);
  const missing = withScope((s) => { delete s.scope["1aa"]; });
  assert.match(faults(missing)[0], /1aa: no scope/);
  const extra = withScope((s) => { s.scope["9zz"] = "all"; });
  assert.match(faults(extra)[0], /9zz: not an id of LEDGER/);
  const unknown = withScope((s) => { s.scope["1ac"] = ["sales"]; });
  assert.match(faults(unknown)[0], /1ac: unknown service sales/);
  const odd = withScope((s) => { s.scope["1aa"] = "everyone"; });
  assert.match(faults(odd)[0], /1aa: scope is "lead", "all" or a list/);
});

test("a card is a short rule: not long, not a record, not on a lead",
  () => {
    const long = withScope((s) => { s.card["1ac"] = "x".repeat(CARD_MAX + 1);
    });
    assert.match(faults(long)[0], /card is 161 characters, over 160/);
    const rec = withScope((s) => { s.card["1ac"] = "Owner: write schema"; });
    assert.match(faults(rec)[0], /a record/);
    const dated = withScope((s) => { s.card["1ac"] = "2026-01-03 schema"; });
    assert.match(faults(dated)[0], /a record/);
    const lead = withScope((s) => { s.card["1ab"] = "Open a branch."; });
    assert.match(faults(lead)[0], /a lead rule never gets a card/);
    const none = withScope((s) => { delete s.card["1ac"]; });
    assert.match(faults(none)[0], /1ac: no card and no short Rule/);
    const first = withScope((s) => { s.first.push("1ab"); });
    assert.match(faults(first)[0], /first 1ab: not a rule/);
  });

test("a card without an override is the entry's own short Rule line",
  () => {
    const rows = ledgerRows(LEDGER);
    assert.equal(cardOf(rows[0], SCOPE), "Every page stays plain.");
    assert.equal(cardOf(rows[2], SCOPE),
      "Write schema before text on every search page.");
    assert.equal(cardOf(rows[2], {}), null, "a long Rule line is not cut");
  });

function plant() {
  const r = fs.mkdtempSync(path.join(os.tmpdir(), "ledger-scope-"));
  fs.mkdirSync(path.join(r, "org"));
  fs.writeFileSync(path.join(r, "LEDGER.md"), LEDGER);
  fs.writeFileSync(path.join(r, "org/ledger-scope.json"),
    JSON.stringify(SCOPE));
  return r;
}

test("a door holds its own and all-scoped cards, ambition first", () => {
  const r = plant();
  const ids = (s) => cardsFor(r, s).map((c) => c.id);
  assert.deepEqual(ids("seo-geo"), ["1ad", "1aa", "1ac"]);
  assert.deepEqual(ids("website"), ["1ad", "1aa"]);
  assert.deepEqual(ids(["website", "seo-geo"]), ["1ad", "1aa", "1ac"]);
  const text = serviceDigest(r, "website");
  assert.match(text, /^- 1ad: Dream big\.$/m);
  assert.doesNotMatch(text, /1ab|1ac|branch|schema/);
  assert.equal(serviceDigest(fs.mkdtempSync(path.join(os.tmpdir(), "x-")),
    "website"), null, "no scope file: the whole digest is carried");
});

test("the doors carry the cards only when the file is switched on", () => {
  const r = plant();
  assert.match(serviceDigest(r, "website"), /- 1aa: Every page stays/);
  const f = path.join(r, "org/ledger-scope.json");
  fs.writeFileSync(f, JSON.stringify({ ...SCOPE, active: false }));
  assert.equal(serviceDigest(r, "website"), null);
  assert.match(cardsDigest(r, "website"), /- 1aa:/);
  assert.equal(isActive({ active: false }), false);
  process.env.MF_DOOR_SPLIT = "1"; // a door A/B of the split: door text
  try {
    assert.match(doorDigest(r, ["website"]), /- 1aa:/);
    assert.equal(serviceDigest(r, "website"), null, "copies ignore it");
  } finally { delete process.env.MF_DOOR_SPLIT; }
  assert.equal(doorDigest(r, ["website"]), null);
});

test("every card line is one line: `- id: rule`, no date, no title", () => {
  const text = cardsDigest(REPO, "website");
  const cards = text.split("\n").filter((l) => l.startsWith("- "));
  assert.ok(cards.length > 50);
  for (const c of cards) {
    assert.match(c, /^- [0-9][a-z0-9]{1,3}(-[a-z])?: \S/);
    assert.ok(c.length <= CARD_MAX + 12, c);
    assert.doesNotMatch(c, /20\d\d-\d\d-\d\d|\| /);
  }
});

test("the real doors: no lead rule, no other service's rule", () => {
  const sc = loadScope(REPO).scope;
  for (const s of mapServices(REPO)) {
    for (const c of cardsFor(REPO, s)) {
      const x = sc[c.id];
      assert.ok(x === "all" || x.includes(s), `${s} carries ${c.id}`);
    }
  }
  const lead = Object.entries(sc).filter(([, v]) => v === "lead");
  assert.ok(lead.length > 100);
  assert.ok(lead.some(([id]) => id === "4bw"), "sub-sessions rule is lead");
  assert.ok(cardsFor(REPO, "website").every((c) => c.id !== "4bw"));
});

test("the ingest gate asks for a scope of every new ledger id", () => {
  const r = plant();
  fs.writeFileSync(path.join(r, "org/knowledge-map.json"), JSON.stringify(
    { services: Object.fromEntries(SVC.map((s) => [s, {}])) }));
  fs.mkdirSync(path.join(r, "docs/ledger"), { recursive: true });
  const dig = path.join(r, "docs/ledger/rules-in-force.md");
  fs.writeFileSync(dig, digestOf(LEDGER));
  assert.deepEqual(ledgerFaults(r), []);
  const next = `${LEDGER}\n- **1ae** (2026-01-05) Owner: "x". Rule: do x.\n`;
  fs.writeFileSync(path.join(r, "LEDGER.md"), next);
  fs.writeFileSync(dig, digestOf(next));
  const bad = ledgerFaults(r);
  assert.equal(bad.length, 1);
  assert.match(bad[0], /^LEDGER\.md: 1ae: no scope; add the id to org\/ledg/);
  const sc = structuredClone(SCOPE);
  sc.scope["1ae"] = "all";
  fs.writeFileSync(path.join(r, "org/ledger-scope.json"),
    JSON.stringify(sc));
  assert.deepEqual(ledgerFaults(r), []);
});

test("a further card may name the services it goes to", () => {
  const sc = withScope((s) => {
    s.more = { "1aa": ["Plain for all.",
      { services: ["seo-geo"], text: "Plain pages only here." }] };
  });
  assert.deepEqual(faults(sc), []);
  const texts = (service) => moreOf("1aa", sc, service);
  assert.deepEqual(texts("seo-geo"), ["Plain for all.",
    "Plain pages only here."]);
  assert.deepEqual(texts("website"), ["Plain for all."]);
  assert.equal(moreOf("1aa", sc).length, 2, "no service: every card");
  const out = withScope((s) => {
    s.more = { "1ac": [{ services: ["website"], text: "Not mine." }] };
  });
  assert.match(faults(out)[0], /1ac: a further card names services outside/);
  const none = withScope((s) => {
    s.more = { "1aa": [{ services: [], text: "No door." }] };
  });
  assert.match(faults(none)[0], /1aa: a further card names services/);
});

test("a lead entry needs a written reason, and only a lead entry", () => {
  const none = withScope((s) => { delete s.why["1ab"]; });
  assert.match(faults(none)[0], /1ab: filed lead with no reason \(why\)/);
  const blank = withScope((s) => { s.why["1ab"] = " "; });
  assert.match(faults(blank)[0], /1ab: filed lead with no reason/);
  const stray = withScope((s) => { s.why["1aa"] = "kept back"; });
  assert.match(faults(stray)[0], /1aa: has a lead reason but reaches/);
});
