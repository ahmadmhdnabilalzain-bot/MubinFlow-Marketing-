// Proves unit G11 (UAE culture map for the trend-analyst and culture
// and values for the gulf-reader) landed.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";

const read = (p) => readFileSync(p, "utf8");
const flat = (s) => s.replace(/\s+/g, " ");
const PACKS = {
  "trend-analyst": {
    frameworks: ["uae-subcultures", "generations", "cultural-codes",
      "event-moments", "consumer-trends-uae"],
    playbooks: ["playbook-uae-culture-map"],
    examples: ["example-culture-map-nakhla-bakehouse"],
    router: "library/g11/index.md",
    topics: ["Subcultures and cultural movements",
      "Generational and youth culture", "Cultural strategy and cultural codes",
      "Sport, entertainment and event moments",
      "Weather, summer and travel rhythms", "Technology and AI trends",
      "Social commerce and live shopping trends",
      "Authenticity and brand permission",
      "Geography: UAE, emirate and city-level reading",
      "Consumer and retail trends"],
  },
  "gulf-reader": {
    frameworks: ["heritage-and-identity", "values-and-imagery",
      "islamic-calendar-tone"],
    playbooks: ["playbook-read-a-culture-line"],
    examples: ["example-read-nakhla-eid-adha"],
    router: "library/g11/index.md",
    fwDir: "g4",
    topics: ["Eid and Hajj tone", "Friday, prayer time and sacred day cues",
      "Dress, modesty and imagery with text",
      "Alcohol, pork and gambling cues",
      "Emirati identity and the expatriate majority",
      "Historical references and heritage",
      "Family, honour and hospitality values",
      "Sport, car and majlis culture", "Children and parenting tone"],
  },
};
const lib = (p) => join("skills", p, "library", "g11");
// Gulf-reader frameworks live in library/g4 (one set of culture files).
const fwLib = (p, c) => c.fwDir ?
  join("skills", p, "library", c.fwDir) : lib(p);

test("1 every topic file is at the bar, with sources", () => {
  for (const [p, c] of Object.entries(PACKS)) {
    for (const n of c.frameworks) {
      const f = join(fwLib(p, c), `${n}.md`);
      assert.ok(existsSync(f), `${n} missing`);
      const t = flat(read(f));
      assert.ok(t.includes("Choosing"), `${n} lacks Choosing`);
      assert.ok(/Decision rule:/.test(t), `${n} lacks decision rule`);
      assert.ok(/\[S66\d\d\]/.test(t), `${n} cites no S66xx`);
      assert.ok(/Trap/.test(t), `${n} names no trap`);
    }
    const src = read(join("skills", p, "sources.md"));
    const ids = [...src.matchAll(/^## S(66\d\d)$/gm)];
    assert.ok(ids.length >= 8, `${p}: ${ids.length} sources`);
    const end = src.indexOf("## S87");
    const part = src.slice(src.indexOf("## S6600"),
      end < 0 ? undefined : end);
    assert.ok(!/retrieved: (?!2026-12-13)/.test(part));
  }
});

test("2 what was and was not run is stated", () => {
  const f = flat(read(join(lib("trend-analyst"),
    "playbook-uae-culture-map.md")));
  assert.ok(f.includes("check-culture-claims.mjs"));
  const s = flat(read("skills/trend-analyst/sources.md"));
  assert.ok(s.includes("excerpt read"));
});

test("3 playbooks have a gate; examples are invented UAE firms", () => {
  for (const [p, c] of Object.entries(PACKS)) {
    for (const n of c.playbooks) {
      const t = flat(read(join(lib(p), `${n}.md`)));
      assert.ok(t.includes("Quality gate") || t.includes("quality gate"));
      assert.ok(t.includes("Trigger:") && t.includes("Failure modes"));
    }
    for (const n of c.examples) {
      const t = flat(read(join(lib(p), `${n}.md`)));
      assert.ok(/invented/.test(t), `${n} not invented`);
      assert.ok(/Dubai|AED/.test(t), `${n} not UAE`);
    }
  }
});

test("4 the script runs and its test passes", () => {
  const d = "skills/trend-analyst/scripts";
  assert.ok(existsSync(join(d, "check-culture-claims.mjs")));
  const tt = read(join(d, "check-culture-claims.test.mjs"));
  assert.ok((tt.match(/^test\(/gm) || []).length >= 2);
  assert.ok(/edge/.test(tt));
  execFileSync("node", ["--test", join(d, "check-culture-claims.test.mjs")],
    { stdio: "pipe" });
});

test("5 at least 30 questions: a third expert, 6 selection", () => {
  let qs = 0, expert = 0, sel = 0;
  for (const p of Object.keys(PACKS)) {
    const t = read(join("evals", p, "g11-questions.md"));
    assert.ok(t.split("\n").length <= 300);
    const heads = t.match(/^### Q\d+.*$/gm) || [];
    qs += heads.length;
    expert += heads.filter((h) => h.includes("(expert)")).length;
    sel += heads.filter((h) => h.includes("(selection)")).length;
    assert.equal((t.match(/^Expected:/gm) || []).length, heads.length);
    assert.equal((t.match(/^File:/gm) || []).length, heads.length);
  }
  assert.ok(qs >= 30, `${qs} questions`);
  assert.ok(expert * 3 >= qs, `${expert} expert of ${qs}`);
  assert.ok(sel >= 6, `${sel} selection`);
});

test("6 index links every file; one router item at the end", () => {
  for (const [p, c] of Object.entries(PACKS)) {
    const index = read(join(lib(p), "index.md"));
    const files = readdirSync(lib(p)).filter((f) => f !== "index.md");
    for (const f of files) {
      if (f.endsWith(".md")) assert.ok(index.includes(`(${f})`), f);
    }
    for (const n of c.frameworks) {
      assert.ok(existsSync(join(fwLib(p, c), `${n}.md`)), `${n} missing`);
    }
    for (const n of [...c.playbooks, ...c.examples]) {
      assert.ok(files.includes(`${n}.md`), `${n} not in library`);
    }
    const skill = read(join("skills", p, "SKILL.md")).split("\n");
    assert.ok(skill.length <= 250);
    const hits = skill.filter((l) => l.includes(c.router));
    assert.equal(hits.length, 1, `${p} router items`);
    const last = skill.map((l, i) => [l, i]).filter(([l]) =>
      /^- /.test(l)).pop()[1];
    assert.equal(skill[last], hits[0]);
  }
});

test("8 craft maps mark the filled topics held", () => {
  for (const [p, c] of Object.entries(PACKS)) {
    const map = flat(read(`docs/assessment/craft-map/${p}.md`));
    for (const w of c.topics) {
      assert.ok(map.includes(`${w}: **held**`), `${p} map lacks ${w}`);
    }
    assert.ok(map.includes("library/g11/"));
  }
});
