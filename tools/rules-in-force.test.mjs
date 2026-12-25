// The rules-in-force list: it prints only what still stands. A rule
// replaced whole is left out, one replaced in part says what stands and
// who replaced the rest, and every line carries its whole rule.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { digestOf, ruleInputs, DIGEST_FILE }
  from "./lib/ledger-digest.mjs";
import { emptyOfInstruction, listFaults, listLines }
  from "./lib/rules-list-faults.mjs";
import { loadSupersedes, mapFaults } from "./lib/ledger-supersedes.mjs";
import { ledgerRows } from "./lib/ledger-digest.mjs";
import { fixtureRoot } from "./lib/ledger-fixture.mjs";
const REPO = path.resolve(import.meta.dirname, '..');

const LONG = `keep ${"every word of this long rule ".repeat(20)}to the end.`;
const LEDGER = `# Project Ledger

### 3z. A heading with nothing under it (2026-12-06)

- **5aa** (2026-12-10) Owner: "x". Rule: films are made with Seedance.
- **5bb** (2026-12-10) Owner: "y". Rule: six workers run and briefs stay short.
- **5cc** (2026-12-10) Owner: "z". Rule: ${LONG}
- **5dd** (2026-12-11) Owner: "new". Rule: films are made with Muse.
- **5ee** (2026-12-11) Owner: "more". Rule: thirty workers run.
`;
const ROWS = {
  "5aa": { by: ["5dd"], why: "Muse makes films", gone: "all" },
  "5bb": { by: ["5ee"], why: "the count is thirty", gone: ["\\bsix\\b"],
    stands: "Briefs stay short." } };
const root = (o = {}) => fixtureRoot({ ledger: LEDGER,
  scope: {}, supersedes: ROWS, ...o });
const listed = (r) => digestOf(LEDGER, ruleInputs(r))
  .replace(/\n {2}/g, " ");
const write = (r, text) => {
  fs.mkdirSync(path.join(r, "docs/ledger"), { recursive: true });
  fs.writeFileSync(path.join(r, DIGEST_FILE), text);
  return r;
};

test("a rule replaced whole is left out of the list", () => {
  assert.doesNotMatch(listed(root()), /^- 5aa:|Seedance/m);
});

test("a rule replaced in part says what stands and who replaced it", () => {
  const line = /^- 5bb: .*$/m.exec(listed(root()))[0];
  assert.equal(line, "- 5bb: Briefs stay short. (Replaced in part by 5ee.)");
});

test("a long rule is printed whole, never cut", () => {
  assert.match(listed(root()), new RegExp(`^- 5cc: .*${"to the end."}$`,
    "m"));
});

test("a card fills in only where the entry has no rule text", () => {
  const r = root({ scope: { "3z": "all", "5cc": "all" }, card: {
    "3z": "State the source.", "5cc": "Keep every word." } });
  assert.match(listed(r), /^- 3z: .*State the source\.$/m);
  assert.doesNotMatch(listed(r), /Keep every word\./);
});

test("a part-replaced entry with no stands text prints its card", () => {
  const r = root({ scope: { "5bb": "all" }, card: { "5bb": "Stay short." },
    supersedes: { "5bb": { by: ["5ee"], why: "x", gone: ["\\bsix\\b"] } } });
  assert.match(listed(r), /^- 5bb: Stay short\. \(Replaced in part by 5ee/m);
});

test("an entry with no rule text is left out", () => {
  assert.doesNotMatch(listed(root()), /^- 3z:/m);
});

test("the generated list of the fixture passes the check", () => {
  const r = root();
  assert.deepEqual(listFaults(write(r, digestOf(LEDGER, ruleInputs(r)))),
    []);
});

test("planted: a replaced rule in the list fails the check", () => {
  const r = write(root(), "- 5aa: Films are made with Seedance.\n"
    + "- 5bb: Six workers run.\n");
  const f = listFaults(r);
  assert.equal(f.length, 2);
  assert.match(f[0], /5aa: replaced by 5dd, still listed/);
  assert.match(f[1], /5bb: states what 5ee replaced/);
});

test("planted: an entry with no rule text fails the check", () => {
  const f = listFaults(write(root(), "- 3z: A heading with nothing "
    + "under it (2026-12-06)\n- 5cc: keep every word of this...\n"
    + "- 5dd: Two rulings stand:\n"));
  assert.equal(f.length, 3);
  for (const line of f) assert.match(line, /no rule text/);
});

test("the real list has no replaced rule and no bare title", () => {
  assert.deepEqual(listFaults(REPO), []);
});

test("the pairs the audit proved are all recorded, each soundly", () => {
  const rows = loadSupersedes(REPO);
  for (const id of ["4bt", "4ho", "4hs", "4mb", "4np", "4pc", "4ud", "4up",
    "4uz", "4fn", "4ye", "4xw", "4rs", "4yz", "4we", "4zv"]) {
    assert.ok(rows[id], `${id} has no supersede row`);
  }
  assert.deepEqual(mapFaults(REPO, rows), []);
});

test("every id an exam case names is still listed", () => {
  const list = fs.readFileSync(path.join(REPO, DIGEST_FILE), "utf8");
  const have = new Set(ledgerRows(fs.readFileSync(path.join(REPO,
    "LEDGER.md"), "utf8")).map((r) => r.id)
    .filter((id) => list.includes(`\n- ${id}: `)));
  const dir = path.join(REPO, "evals/pool-exam");
  const lost = fs.readdirSync(dir, { recursive: true })
    .filter((f) => f.endsWith("cases.json")).flatMap((f) => (JSON.parse(
      fs.readFileSync(path.join(dir, f), "utf8")).cases ?? [])
      .flatMap((c) => (c.rules ?? []).filter((id) => !have.has(id))
        .map((id) => `${c.id} ${id}`)));
  assert.deepEqual(lost, []);
});

test("a part-replaced entry with no stands or card keeps its rule", () => {
  const r = root({ supersedes: { "5bb": { by: ["5ee"], why: "x",
    gone: ["\\bnine\\b"] } } });
  assert.match(listed(r),
    /^- 5bb: six workers run and briefs stay short\. \(Replaced in part/m);
});

test("a quoted aside alone gives way to the card", () => {
  const text = `${LEDGER}
### 6aa. The first run (2026-12-11)

The owner's words are in \`docs/x.md\`.
- **Owner, also**: "let the expert decide"
`;
  const list = (o) => digestOf(text, ruleInputs(root(o)));
  assert.match(list(), /^- 6aa:.*expert decide/m);
  assert.match(list({ scope: { "6aa": "all" },
    card: { "6aa": "The expert decides." } }),
  /^- 6aa: The first run.*\| The expert decides\.$/m);
});

test("an entry ruled to be no rule is left out; a stray id is a fault", () => {
  const r = root({ scope: { "5cc": "lead" } });
  const f = path.join(r, "org/ledger-supersedes.json");
  const map = JSON.parse(fs.readFileSync(f, "utf8"));
  fs.writeFileSync(f, JSON.stringify({ ...map,
    noRule: { "5cc": "a quoted aside" } }));
  assert.doesNotMatch(listed(r), /^- 5cc:/m);
  fs.writeFileSync(f, JSON.stringify({ ...map,
    noRule: { "9zz": "x", "5cc": "" } }));
  const faults = mapFaults(r);
  assert.ok(faults.some((x) => /noRule 9zz: not in LEDGER/.test(x)));
  assert.ok(faults.some((x) => /noRule 5cc: no reason/.test(x)));
});

test("no printed rule is empty of an instruction", () => {
  for (const t of ['"Approve both".', '"Approve both", then "skip them".',
    '"10 usd recharged".', '"at least something like this".',
    "it joins the reference floor for every video kind."]) {
    assert.ok(emptyOfInstruction(t), t);
  }
  for (const t of ['"proceed directly to strategies".', "no shared section.",
    '"no cap for judging since you are using claude models here".']) {
    assert.ok(!emptyOfInstruction(t), t);
  }
  const list = fs.readFileSync(path.join(REPO, DIGEST_FILE), "utf8");
  assert.deepEqual(listLines(list).filter((l) => emptyOfInstruction(l.text))
    .map((l) => l.id), []);
});
