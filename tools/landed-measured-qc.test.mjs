// Proves unit H1 (measured QC) landed: files, tags, rules, script, evals,
// router item and sources, per docs/briefs/u-fill-3.md and LEDGER 4gt, 4gx.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { probeReport } from
  "../skills/quality-reviewer/scripts/probe-report.mjs";

const OWN =
  /needs?\s+the\s+owner|ask the owner|until the owner|managing-director agent/i;

const PACK = "skills/quality-reviewer";
const read = (p) => fs.readFileSync(p, "utf8");
const pack = (p) => read(path.join(PACK, p));
const FRAMEWORKS = ["measured-qc", "video-metrics", "artefact-guide",
  "timed-text-conformance", "web-qa", "design-print-qa", "qc-tools-register"]
  .map((n) => `library/measured-qc/${n}.md`);
const PLAYBOOKS = ["measured-qc-run", "web-qa-run"]
  .map((n) => `library/measured-qc/${n}.md`);
const D = "library/measured-qc";
const INDEX = "library/measured-qc/index.md";
const Q = ["evals/quality-reviewer/measured-qc-questions.md",
  "evals/quality-reviewer/measured-qc-questions-2.md"];

test("every file carries the rule parts and a Choosing part", () => {
  for (const f of [...FRAMEWORKS.slice(0, 6), ...PLAYBOOKS]) {
    assert.match(pack(f), /Choosing/, `${f} lacks a Choosing part`);
  }
  for (const f of ["measured-qc", "video-metrics", "artefact-guide",
    "web-qa", "design-print-qa"].map((n) => `library/measured-qc/${n}.md`)) {
    const t = pack(f);
    assert.match(t, /Trap/, f);
    assert.match(t, /Depart when|Fixes?:|Rules?:|Rule:/, f);
  }
});

test("files stay under 300 lines and 80 characters", () => {
  const all = [...FRAMEWORKS, ...PLAYBOOKS, INDEX]
    .map((f) => path.join(PACK, f)).concat(Q);
  for (const f of all) {
    const lines = read(f).split("\n");
    assert.ok(lines.length <= 300, `${f} has ${lines.length} lines`);
    for (const l of lines) assert.ok(l.length <= 80, `${f}: ${l}`);
  }
});

test("the brief's topics each have their method in a file", () => {
  const need = [
    [`${D}/measured-qc.md`, ["ffprobe", "blackdetect", "freezedetect",
      "idet", "signalstats", "silencedetect", "ebur128", "R37"]],
    ["library/measured-qc/video-metrics.md", ["VMAF", "SSIM", "PSNR", "libvmaf",
      "not run"]],
    ["library/measured-qc/artefact-guide.md", ["Blocking", "Banding", "Ringing",
      "Moire", "zoneplate"]],
    [`${D}/timed-text-conformance.md`, ["42", "TTML", "xml:lang"]],
    ["library/measured-qc/web-qa.md", ["LCP", "INP", "CLS", "Lighthouse", "axe",
      "toHaveScreenshot", "JSON-LD", "WebKit"]],
    ["library/measured-qc/design-print-qa.md", ["TrimBox", "pdffonts", "squint",
      "widow", "ppi"]],
  ];
  for (const [f, words] of need) {
    const t = pack(f).toLowerCase();
    for (const w of words) assert.ok(t.includes(w.toLowerCase()), `${f}: ${w}`);
  }
});

test("each file says what was run here and what could not be", () => {
  for (const f of FRAMEWORKS) assert.match(pack(f), /\[run here\]|run here/);
  assert.match(pack("library/measured-qc/video-metrics.md"), /libvmaf/);
  assert.match(pack(INDEX), /What this unit did not close/);
  assert.match(pack(`${D}/qc-tools-register.md`), OWN);
});

test("the playbooks have steps, a gate and a worked example", () => {
  for (const f of PLAYBOOKS) {
    const t = pack(f);
    assert.match(t, /^## Steps/m, f);
    assert.match(t, /^## Quality gate/m, f);
    assert.match(t, /Worked example/, f);
    assert.match(t, /\(invented\)/, f);
    assert.match(t, /rejected/, `${f} states no rejected alternative`);
  }
});

test("the script reads a probe and fails a bad file", () => {
  const v = { codec_type: "video", width: 1920, height: 1080,
    r_frame_rate: "30/1", avg_frame_rate: "2997/100",
    field_order: "progressive" };
  const r = probeReport({ streams: [v], format: {} }, { fps: 30 });
  assert.equal(r.verdict, "fail");
  assert.ok(fs.existsSync(path.join(PACK, "scripts/probe-report.test.mjs")));
});

test("at least 30 questions, a third expert, 6 selection", () => {
  const txt = Q.map(read).join("\n");
  const heads = [...txt.matchAll(/^### MQ\d+ \((\w+)\)/gm)].map((m) => m[1]);
  assert.ok(heads.length >= 30, `${heads.length} questions`);
  const expert = heads.filter((h) => h !== "core").length;
  assert.ok(expert * 3 >= heads.length, `${expert} expert of ${heads.length}`);
  assert.ok(heads.filter((h) => h === "selection").length >= 6);
  assert.equal((txt.match(/^Expected answer:/gm) || []).length, heads.length);
});

test("the router line, the index and the sources", () => {
  const skill = pack("SKILL.md");
  assert.ok(skill.trimEnd().split("\n").length <= 250);
  const router = skill.split("## Router")[1];
  assert.ok(router.includes(`(${INDEX})`), "index not in the router");
  const idx = pack(INDEX);
  for (const f of [...FRAMEWORKS, ...PLAYBOOKS]) {
    const n = path.basename(f);
    assert.ok(idx.includes(`(${n})`), `${n} not in the index`);
  }
  const src = pack("sources.md");
  const ids = [...src.matchAll(/^## (S68\d\d)$/gm)].map((m) => m[1]);
  assert.ok(ids.length >= 25, `${ids.length} sources in S6800+`);
  assert.ok(ids.includes("S6800") && ids.includes("S6829"));
});

test("the craft map marks the topics held with their files", () => {
  const t = read("docs/assessment/craft-map/quality-reviewer.md");
  for (const k of ["T22", "T23", "T24", "T26", "T35", "T45", "T53", "T54",
    "T66", "T68"]) {
    const m = t.match(new RegExp(`- ${k} [^\\n]*: (\\w+)\\.`));
    assert.equal(m && m[1], "HELD", k);
  }
  assert.match(t, /Filled in unit H1/);
});
