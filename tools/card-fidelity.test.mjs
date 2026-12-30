import path from 'node:path';
// Card fidelity (pool upgrade unit 6): a card that drops a rule clause
// of its ledger entry is found, by code, with no model call.
import test from "node:test";
import assert from "node:assert/strict";
import { clausesOf, keeps, ruleText, repoDrops, fidelityFaults,
  droppedClauses, fingerprint } from "./lib/card-fidelity.mjs";
import { ledgerRows } from "./lib/ledger-digest.mjs";
import { fixtureRoot } from "./lib/ledger-fixture.mjs";
const REPO = path.resolve(import.meta.dirname, '..');

const LEDGER = `# Project Ledger

### 5aa. Send the proof (owner, 2026-12-01)

- **Owner**: send the client a proof before payment. Never send more than
  3 proofs a day. Each proof carries the order number. Pick the
  platform, then the format, then the length. Keep it friendly.
  Fact: this was said on a call.
`;
const scopeOf = (card, more) => ({ ledger: LEDGER, scope: { "5aa": "all" },
  card: { "5aa": card }, ...(more ? { more: { "5aa": more } } : {}) });
const FULL = "Send a proof before payment; never more than 3 proofs a "
  + "day; each proof carries the order number; pick platform, then "
  + "format, then length.";

test("clauses are the sentences with a trigger, not the plain ones", () => {
  const c = clausesOf(ruleText(ledgerRows(LEDGER)[0].body));
  assert.equal(c.length, 3);
  assert.ok(c.some((x) => /Never send more than 3/.test(x)));
  assert.ok(c.some((x) => /Each proof carries/.test(x)));
  assert.ok(c.some((x) => /then the format/.test(x)));
  assert.ok(!c.some((x) => /friendly/.test(x)));
  assert.ok(!c.some((x) => /call/.test(x)), "the fact tail is no rule");
});

test("a clause is kept when its words and numbers are on the card", () => {
  assert.equal(keeps("Never send more than 3 proofs a day.", FULL), true);
  assert.equal(keeps("Never send more than 3 proofs a day.",
    "Send a proof before payment."), false);
  assert.equal(keeps("Never send more than 3 proofs a day.",
    "Never send proofs, a day is long."), false, "the number is missing");
});

test("a pointer to the owner's words holds no clause", () => {
  assert.equal(ruleText("The owner's words are in `docs/history/x.md`."),
    "");
});

test("planted: a card that drops two clauses fails, naming them", () => {
  const root = fixtureRoot(scopeOf("Send a proof before payment."));
  const faults = fidelityFaults(root);
  assert.equal(faults.length, 3);
  assert.match(faults.join("\n"), /5aa: the card drops a clause/);
  assert.match(faults.join("\n"), /Never send more than 3 proofs/);
  assert.match(faults.join("\n"), /Each proof carries the order number/);
  assert.match(faults.join("\n"), /then the format/);
});

test("a card that carries every clause passes", () => {
  assert.deepEqual(fidelityFaults(fixtureRoot(scopeOf(FULL))), []);
});

test("the `more` cards count: a clause on a further card is kept", () => {
  const root = fixtureRoot(scopeOf("Send a proof before payment.", [
    "Never send more than 3 proofs a day; each proof carries the order "
    + "number; pick platform, then format, then length."]));
  assert.deepEqual(fidelityFaults(root), []);
});

test("a lead rule has no card, so nothing can drop", () => {
  const root = fixtureRoot({ ledger: LEDGER, scope: { "5aa": "lead" } });
  assert.deepEqual(repoDrops(root), []);
});

test("a known drop passes; a new one fails; a mended one is stale", () => {
  const drops = repoDrops(fixtureRoot(scopeOf("Send a proof before "
    + "payment.")));
  const known = { "5aa": drops.map((d) => d.fp) };
  const root = fixtureRoot({ ...scopeOf("Send a proof before payment."),
    known });
  assert.deepEqual(fidelityFaults(root), []);
  const fewer = fixtureRoot({ ...scopeOf("Send a proof before payment."),
    known: { "5aa": known["5aa"].slice(1) } });
  assert.equal(fidelityFaults(fewer).length, 1);
  const mended = fixtureRoot({ ...scopeOf(FULL), known });
  assert.equal(fidelityFaults(mended).length, drops.length);
  assert.match(fidelityFaults(mended)[0], /which the card now carries/);
});

test("a clause a later entry replaced may be left off the card", () => {
  const rows = ledgerRows(LEDGER);
  const scope = { scope: { "5aa": "all" },
    card: { "5aa": "Send a proof before payment; each proof carries the "
      + "order number; pick platform, then format, then length." } };
  assert.equal(droppedClauses(rows, scope).length, 1);
  assert.equal(droppedClauses(rows, scope, { "5aa": { gone: [
    "more than 3 proofs"] } }).length, 0);
});

test("a fragment marked as noise is not counted as a drop", () => {
  const card = { ...scopeOf("Send a proof before payment.") };
  const drops = repoDrops(fixtureRoot(card));
  const noise = { "5aa": { [drops[0].fp]: "a fragment of a split quote" } };
  const left = repoDrops(fixtureRoot({ ...card, known: {}, noise }));
  const same = drops.filter((d) => d.fp === drops[0].fp).length;
  assert.equal(left.length, drops.length - same);
  assert.ok(!left.some((d) => d.fp === drops[0].fp));
});

test("the fingerprint follows the words, not the spelling", () => {
  assert.equal(fingerprint("Never send more than 3 proofs a day."),
    fingerprint("never SEND more than 3 proofs, a day"));
});

test("the real repository's cards drop nothing that is not known", () => {
  assert.deepEqual(fidelityFaults(REPO), []);
});

test("a clause on a card scoped to a service is carried there", () => {
  const rest = "Never send more than 3 proofs a day; each proof carries "
    + "the order number; pick platform, then format, then length.";
  const scoped = scopeOf("Send a proof before payment.", [
    { services: ["website"], text: rest }]);
  assert.deepEqual(fidelityFaults(fixtureRoot(scoped)), []);
  const split = scopeOf("Send a proof before payment.", [
    { services: ["website"], text: "Never send more than 3 proofs a day;"
      + " each proof carries the order number." },
    { services: ["seo-geo"], text: "Pick platform, then format, then "
      + "length." }]);
  assert.deepEqual(fidelityFaults(fixtureRoot(split)), [],
    "each clause is carried whole by some door");
  const torn = scopeOf("Send a proof before payment.", [
    { services: ["website"], text: "Never send more than 3 proofs." },
    { services: ["seo-geo"], text: "A day." }]);
  assert.ok(fidelityFaults(fixtureRoot(torn)).length > 0,
    "a clause torn across two doors is carried by neither");
});
