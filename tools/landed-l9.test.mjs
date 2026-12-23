// Proves unit L9 (trend-analyst: detection, activation, analysis) landed.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { runScriptTests } from './lib/script-test.mjs';

const read = (p) => readFileSync(p, "utf8");
const flat = (s) => s.replace(/\s+/g, " ");
const LIB = "skills/trend-analyst/library/l9";
const METHODS = ["platform-trend-lists", "trend-statistics",
  "trend-forecasting", "meme-anatomy", "trend-formats-and-paid",
  "trend-effect-and-category-map", "semiotics", "horizon-scanning",
  "audience-research-methods", "data-storytelling-and-sheets"];
const PLAYBOOKS = ["read-news-and-forums", "creator-trend-partnership",
  "trend-to-insight", "playbook-deep-read-a-trend"];
const EXAMPLES = ["example-deep-read-hayat-padel"];
const TOPICS = ["Reading platform trend lists (TikTok, X, Instagram, Snapchat)",
  "Hashtag and keyword tracking", "News, press and Arabic news monitoring",
  "Forums, communities and comment sections",
  "Statistical thinking (z-scores, changepoint, confidence)",
  "Forecasting and trend extrapolation", "Cross-platform triangulation",
  "Sentiment and share of voice", "Audience and demographic reading",
  "Diffusion of innovations and adopter groups",
  "Memes: formats, templates, lifespans",
  "Competitor and category trend reading",
  "Creator and influencer trend partnership",
  "Trend-led content formats (reels, shorts, stitches)",
  "Paid amplification of trends",
  "Search, SEO and AI-search riding of trends",
  "Measurement of cultural impact (effie-style)",
  "Cultural analysis and semiotics", "Insight writing from trends",
  "Scenario and futures methods",
  "Competitor and market scanning frameworks (PESTLE)",
  "Audience research methods (surveys, interviews, ethnography)",
  "Data storytelling and visual trend charts"];

test("1 every method and playbook is at the bar, with sources", () => {
  for (const n of [...METHODS, ...PLAYBOOKS]) {
    const f = join(LIB, `${n}.md`);
    assert.ok(existsSync(f), `${n} missing`);
    const t = flat(read(f));
    assert.ok(t.includes("## Choosing"), `${n} lacks Choosing`);
    assert.ok(/Decision rule:/.test(t), `${n} lacks decision rule`);
    assert.ok(/Trap/.test(t), `${n} names no trap`);
    assert.ok(t.split(" ").length < 1900);
  }
  const all = METHODS.map((n) => read(join(LIB, `${n}.md`))).join("\n");
  const cited = [...new Set(all.match(/S98\d\d/g))];
  assert.ok(cited.length >= 8, `${cited.length} cited`);
  const src = read("skills/trend-analyst/sources.md");
  const part = src.slice(src.indexOf("## S9800"));
  const ids = [...part.matchAll(/^## S(98\d\d)$/gm)];
  assert.ok(ids.length >= 8, `${ids.length} sources`);
  const defined = new Set(ids.map((m) => `S${m[1]}`));
  assert.deepEqual(cited.filter((c) => !defined.has(c)), [],
    'a method cites a source that is not filed');
  const blocks = part.split(/^## (?=S98)/m).slice(1);
  assert.deepEqual(blocks.filter((b) => !/retrieved: 2026-12-14/.test(b))
    .map((b) => b.slice(0, 5)), [], 'a source has no date of reading');
});

test("2 what was and was not run is stated", () => {
  const s = flat(read(join(LIB, "trend-statistics.md")));
  assert.ok(s.includes("check-trend-signal.mjs"));
  assert.ok(/Own run on 2026-12-14/.test(s));
  const f = flat(read(join(LIB, "trend-forecasting.md")));
  assert.ok(/Not run:/.test(f));
  assert.ok(flat(read("skills/trend-analyst/sources.md"))
    .includes("excerpt read"));
});

test("3 playbooks have a gate; example is an invented UAE firm", () => {
  for (const n of PLAYBOOKS) {
    const t = flat(read(join(LIB, `${n}.md`)));
    assert.ok(/quality gate/i.test(t), `${n} gate`);
    assert.ok(t.includes("Trigger:") && t.includes("Failure modes"));
    assert.ok(/Hand-in/.test(t));
  }
  for (const n of EXAMPLES) {
    const t = flat(read(join(LIB, `${n}.md`)));
    assert.ok(/invented/.test(t) && /Dubai|AED/.test(t));
  }
});

test("4 the script runs and its test passes", () => {
  const d = "skills/trend-analyst/scripts";
  const tt = read(join(d, "check-trend-signal.test.mjs"));
  assert.ok((tt.match(/^test\(/gm) || []).length >= 2);
  assert.ok(/edge/.test(tt));
  runScriptTests(join(d, "check-trend-signal.test.mjs"));
});

test("5 at least 30 questions: a third expert, 6 selection", () => {
  let qs = 0, expert = 0, sel = 0;
  for (const f of ["l9-questions.md", "l9-questions-2.md"]) {
    const t = read(join("evals/trend-analyst", f));
    assert.ok(t.split("\n").length <= 300);
    const heads = t.match(/^### Q\d+.*$/gm) || [];
    qs += heads.length;
    expert += heads.filter((h) => h.includes("(expert)")).length;
    sel += heads.filter((h) => h.includes("(selection)")).length;
    assert.equal((t.match(/^Expected:/gm) || []).length, heads.length);
    assert.equal((t.match(/^File:/gm) || []).length, heads.length);
  }
  assert.ok(qs >= 30 && expert * 3 >= qs && sel >= 6);
  assert.ok(sel >= 8, "4gx: at least 8 selection questions");
});

test("6 index links every file; one router item at the end", () => {
  const index = read(join(LIB, "index.md"));
  const files = readdirSync(LIB).filter((f) => f !== "index.md");
  for (const f of files) assert.ok(index.includes(`(${f})`), f);
  for (const n of [...METHODS, ...PLAYBOOKS, ...EXAMPLES]) {
    assert.ok(files.includes(`${n}.md`), n);
  }
  const skill = read("skills/trend-analyst/SKILL.md").split("\n");
  assert.ok(skill.length <= 250);
  const hits = skill.filter((l) => l.includes("library/l9/index.md"));
  assert.equal(hits.length, 1);
  const last = skill.filter((l) => /^- /.test(l)).pop();
  assert.equal(last, hits[0]);
});

test("8 the craft map marks the filled topics held", () => {
  const map = flat(read("docs/assessment/craft-map/trend-analyst.md"));
  for (const w of TOPICS) {
    assert.ok(map.includes(`${w}: **held**`), `map lacks ${w}`);
  }
  assert.ok(map.includes("library/l9/"));
});

test("9 the files another unit owned are still in place", () => {
  for (const f of ["uae.md", "frameworks/ramadan-hours.md"]) {
    assert.ok(read(`skills/trend-analyst/${f}`).length > 0, f);
  }
});
