// Proves unit L2 (Google settings reference, other channels) landed.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";

const PACK = "skills/ppc-specialist";
const LIB = join(PACK, "library", "l2");
const read = (p) => readFileSync(p, "utf8");
const flat = (s) => s.replace(/\s+/g, " ");

const METHODS = [
  "google-account-campaign-settings", "google-assets-reference",
  "rsa-assets-and-ad-strength", "local-call-lead-assets",
  "display-and-remarketing", "app-campaigns", "merchant-center-feed",
  "google-editor-and-planners", "offline-conversion-import",
  "microsoft-ads-import", "tiktok-ads-reference",
  "snapchat-ads-reference", "linkedin-reference", "dv360-reference",
  "pinterest-x-reddit", "meta-capi-quality",
];
const PLAYBOOKS = ["google-settings-audit", "other-channel-test-brief",
  "signal-quality-sprint"];
const EXAMPLES = ["example-tilal-tiles-google",
  "example-marjan-movers-calls", "example-fikra-payroll-channels"];

test("1 every topic has a file at the bar, with sources", () => {
  for (const n of METHODS) {
    const p = join(LIB, `${n}.md`);
    assert.ok(existsSync(p), `${n} missing`);
    const t = flat(read(p));
    assert.ok(t.includes("## Choosing"), `${n} has no Choosing part`);
    assert.ok(/Decision rule:/.test(t), `${n} has no decision rule`);
    assert.ok(/\[S91\d\d\]/.test(t), `${n} cites no S91xx source`);
    assert.ok(/Trap|Failure modes/.test(t), `${n} names no trap`);
  }
  const src = read(join(PACK, "sources.md"));
  const ids = [...src.matchAll(/^## S(91\d\d)$/gm)].map((m) => m[1]);
  assert.ok(ids.length >= 40, `only ${ids.length} S91xx sources`);
  const first = src.slice(src.indexOf("## S9100"));
  assert.ok(!/retrieved: (?!2026-12-14)/.test(first));
});

test("2 runs are stated and paid tools marked", () => {
  assert.ok(flat(read(join(LIB, "rsa-assets-and-ad-strength.md")))
    .includes("Own run on 2026-12-14"));
  assert.ok(flat(read(join(LIB, "dv360-reference.md")))
    .includes("needs the owner"));
  assert.ok(flat(read(join(LIB, "dv360-reference.md")))
    .includes("Nothing here was run"));
});

test("3 playbooks have a gate; examples are invented UAE firms", () => {
  for (const n of PLAYBOOKS) {
    const t = flat(read(join(LIB, `${n}.md`)));
    assert.ok(t.includes("Quality gate"), `${n} has no quality gate`);
    assert.ok(t.includes("Trigger:") && t.includes("Failure modes"));
    assert.ok(t.includes("Hand-in"), `${n} has no hand-in`);
    assert.ok(t.includes("## Choosing"), `${n} has no Choosing part`);
  }
  for (const n of EXAMPLES) {
    const t = flat(read(join(LIB, `${n}.md`)));
    assert.ok(/invented/.test(t), `${n} not marked invented`);
    assert.ok(/Dubai|Sharjah|Abu Dhabi|AED/.test(t), `${n} not UAE`);
  }
});

test("4 the script runs and its test passes", () => {
  const s = join(PACK, "scripts", "check-google-assets");
  assert.ok(existsSync(`${s}.mjs`));
  const tt = read(`${s}.test.mjs`);
  assert.ok((tt.match(/^test\(/gm) || []).length >= 2);
  assert.ok(/edge/.test(tt), "test has no edge case");
  execFileSync("node", ["--test", `${s}.test.mjs`], { stdio: "pipe" });
});

test("5 at least 30 questions: a third expert, 8 selection", () => {
  const dir = join("evals", "ppc-specialist");
  const files = readdirSync(dir).filter((f) => /^l2-questions/.test(f));
  assert.ok(files.length >= 1);
  let qs = 0, expert = 0, sel = 0;
  for (const f of files) {
    const t = read(join(dir, f));
    assert.ok(t.split("\n").length <= 300, `${f} over 300 lines`);
    const heads = t.match(/^### Q\d+.*$/gm) || [];
    qs += heads.length;
    expert += heads.filter((h) => h.includes("(expert)")).length;
    sel += heads.filter((h) => h.includes("(selection)")).length;
    assert.equal((t.match(/^Expected:/gm) || []).length, heads.length);
    assert.equal((t.match(/^File:/gm) || []).length, heads.length);
  }
  assert.ok(qs >= 30, `${qs} questions`);
  assert.ok(expert * 3 >= qs, `${expert} expert of ${qs}`);
  assert.ok(sel >= 8, `${sel} selection`);
});

test("6 index links every file; one router item at the end", () => {
  const index = read(join(LIB, "index.md"));
  const files = readdirSync(LIB).filter((f) => f !== "index.md");
  for (const f of files) {
    assert.ok(index.includes(`(${f})`), `index lacks ${f}`);
  }
  for (const n of [...METHODS, ...PLAYBOOKS, ...EXAMPLES]) {
    assert.ok(files.includes(`${n}.md`), `${n} not in library/l2`);
  }
  const skill = read(join(PACK, "SKILL.md")).trimEnd().split("\n");
  assert.ok(skill.length <= 250);
  const hits = skill.filter((l) => l.includes("library/l2/index.md"));
  assert.equal(hits.length, 1);
  const lastItem = skill.map((l, i) => [l, i]).filter(([l]) =>
    /^- /.test(l)).pop()[1];
  assert.equal(skill[lastItem], hits[0]);
});

test("8 craft map marks the filled topics held with a file", () => {
  const map = flat(read("docs/assessment/craft-map/ppc-specialist.md")
    + read("docs/assessment/craft-map/ppc-specialist-2.md"));
  for (const w of ["Display and remarketing: **held**",
    "Merchant Center, feeds and product data: **held**",
    "App campaigns: **held**",
    "Local, call and lead-form assets: **held**",
    "Microsoft Advertising: **held**",
    "Snapchat ads: **held**",
    "Pinterest, X and Reddit ads: **held**",
    "Offline conversion import and CRM sync: **held**"]) {
    assert.ok(map.includes(w), `map lacks "${w}"`);
  }
  assert.ok(map.includes("library/l2/"));
});
