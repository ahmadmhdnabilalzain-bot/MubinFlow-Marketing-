// Proves unit H7 landed (open generation stack; hearing and accessibility):
// files, tags, rules, scripts, evals, router items and sources, per
// docs/briefs/u-fill-3.md and LEDGER 4gt, 4gx.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { flickerIndex } from
  "../skills/generation-specialist/scripts/flicker-index.mjs";
import { adFit } from "../skills/sound-designer/scripts/ad-fit.mjs";

const read = (p) => fs.readFileSync(p, "utf8");
const UNITS = [
  { pack: "skills/generation-specialist", dir: "library/open-generation",
    frameworks: ["comfyui-workflows", "conditioning", "lora-training",
      "open-models-and-hosting", "open-weights-licences",
      "generation-metrics", "edit-and-3d"],
    playbook: "playbook-open-generation-run",
    q: ["evals/generation-specialist/open-generation-questions.md"],
    qid: "OG", src: /^## (S74\d\d)$/gm, lo: "S7400", hi: "S7426",
    map: "generation-specialist",
    held: ["T05", "T11", "T18", "T24", "T25", "T26", "T27", "T28", "T30",
      "T44", "T59"] },
  { pack: "skills/sound-designer", dir: "library/hearing-accessibility",
    frameworks: ["audio-description", "deaf-and-hard-of-hearing-access",
      "photosensitivity-and-contrast", "accessibility-of-generated-media"],
    playbook: "playbook-described-video",
    q: ["evals/sound-designer/hearing-accessibility-questions.md"],
    qid: "HA", src: /^## (S74\d\d)$/gm, lo: "S7440", hi: "S7446",
    map: "sound-designer", held: ["T05"] },
];

for (const u of UNITS) {
  const pk = (p) => read(path.join(u.pack, p));
  const files = [...u.frameworks, u.playbook, "index"]
    .map((n) => `${u.dir}/${n}.md`);

  test(`${u.map}: every file has a Choosing part and a run record`, () => {
    for (const f of files.filter((x) => !x.endsWith("index.md"))) {
      const t = pk(f);
      assert.match(t, /Choosing|Quality gate/, `${f} lacks Choosing`);
      assert.match(t, /What was run, and what was not|## Steps/, f);
    }
    for (const n of u.frameworks) {
      const t = pk(`${u.dir}/${n}.md`);
      assert.match(t, /\[judgment\]/, n);
      assert.match(t, /\[S74\d\d\]/, `${n} cites no source`);
      assert.match(t, /not run|run here/i, n);
    }
  });

  test(`${u.map}: line and length limits`, () => {
    const all = files.map((f) => path.join(u.pack, f)).concat(u.q);
    for (const f of all) {
      const lines = read(f).split("\n");
      assert.ok(lines.length <= 300, `${f} has ${lines.length} lines`);
      for (const l of lines) assert.ok(l.length <= 80, `${f}: ${l}`);
    }
  });

  test(`${u.map}: playbook has steps, gate, worked examples`, () => {
    const t = pk(`${u.dir}/${u.playbook}.md`);
    assert.match(t, /^## Steps/m);
    assert.match(t, /^## Quality gate/m);
    assert.ok((t.match(/Worked example/g) || []).length >= 2);
    assert.match(t, /\(invented\)/);
    assert.match(t, /Rejected alternatives|rejected/);
  });

  test(`${u.map}: questions, router, index, sources, map`, () => {
    const txt = u.q.map(read).join("\n");
    const re = new RegExp(`^### ${u.qid}\\d+ \\((\\w+)\\)`, "gm");
    const heads = [...txt.matchAll(re)].map((m) => m[1]);
    assert.ok(heads.length >= 30, `${heads.length} questions`);
    assert.ok(heads.filter((h) => h !== "core").length * 3 >= heads.length);
    assert.ok(heads.filter((h) => h === "selection").length >= 6);
    assert.equal((txt.match(/^Expected answer:/gm) || []).length,
      heads.length);
    const skill = pk("SKILL.md");
    assert.ok(skill.trimEnd().split("\n").length <= 250);
    assert.ok(skill.split("## Router")[1]
      .includes(`(${u.dir}/index.md)`), "index not in the router");
    const idx = pk(`${u.dir}/index.md`);
    for (const n of [...u.frameworks, u.playbook]) {
      assert.ok(idx.includes(`(${n}.md)`), `${n} not in the index`);
    }
    assert.match(idx, /What this unit did not close/);
    const ids = [...pk("sources.md").matchAll(u.src)].map((m) => m[1]);
    assert.ok(ids.includes(u.lo) && ids.includes(u.hi), "source range");
    const map = read(`docs/assessment/craft-map/${u.map}.md`);
    for (const k of u.held) {
      const m = map.match(new RegExp(`- ${k} [^\\n]*: (\\w+)\\.`));
      assert.equal(m && m[1], "HELD", k);
    }
    assert.match(map, /Filled in unit H7/);
  });
}

test("the open-generation topics are each in a file", () => {
  const d = "skills/generation-specialist/library/open-generation/";
  const need = [
    ["comfyui-workflows.md", ["prompt_id", "node_errors", "--offline"]],
    ["conditioning.md", ["controlnet_conditioning_scale", "0.5", "canny"]],
    ["lora-training.md", ["network_dim", "keep_tokens", "licence"]],
    ["open-models-and-hosting.md", ["80 GB", "AED", "cold start"]],
    ["open-weights-licences.md", ["10,000,000", "territory", "hold"]],
    ["generation-metrics.md", ["flicker", "SSIM", "seed", "CPU"]],
    ["edit-and-3d.md", ["inpaint", "mesh"]],
  ];
  for (const [f, words] of need) {
    const t = read(d + f).toLowerCase();
    for (const w of words) assert.ok(t.includes(w.toLowerCase()), `${f}: ${w}`);
  }
});

test("the accessibility topics are each in a file", () => {
  const d = "skills/sound-designer/library/hearing-accessibility/";
  const need = [
    ["audio-description.md", ["1.2.5", "extended", "ducking", "WebVTT"]],
    ["deaf-and-hard-of-hearing-access.md", ["1.4.7", "20 dB", "sign"]],
    ["photosensitivity-and-contrast.md", ["three flashes", "4.5:1", "341"]],
    ["accessibility-of-generated-media.md", ["alt text", "decorative"]],
  ];
  for (const [f, words] of need) {
    const t = read(d + f).toLowerCase();
    for (const w of words) assert.ok(t.includes(w.toLowerCase()), `${f}: ${w}`);
  }
});

const OTHER = new RegExp("\\b(" + ["Saudi", "Qatar", "Kuwait", "Oman",
  "Bahrain", "Egypt", "India", "America", "Britain", "Ofcom", "FCC"]
  .join("|") + ")\\b");

test("no other country is named in the unit's files", () => {
  const dirs = ["skills/generation-specialist/library/open-generation",
    "skills/sound-designer/library/hearing-accessibility"];
  for (const d of dirs) {
    for (const f of fs.readdirSync(d)) {
      const t = read(path.join(d, f));
      assert.doesNotMatch(t, OTHER, f);
    }
  }
});

test("the scripts judge a bad input and a good one", () => {
  const bad = Array.from({ length: 24 }, (_, i) => (i % 2 ? 100 : 120));
  assert.equal(flickerIndex(bad).verdict, "fail");
  const r = adFit([{ start: 3, end: 5.5 }], [{ id: "a", start: 3.1,
    words: 9 }]);
  assert.equal(r[0].verdict, "extended");
});
