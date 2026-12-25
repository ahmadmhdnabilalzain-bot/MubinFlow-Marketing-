// Proves unit M10 (film producer and film editor, wave six) landed.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { runScriptTests } from './lib/script-test.mjs';

const read = (p) => readFileSync(p, "utf8");
const flat = (s) => s.replace(/\s+/g, " ");
const PACKS = {
  "film-producer": {
    files: ["voice-casting", "clearance-log", "chain-of-title",
      "sector-plans", "animation-planning"],
    playbooks: [],
    script: "clearance-log-check",
    sources: [10907, 10908, 10909, 10911],
    topics: ["T26", "T53", "T65", "T68", "T72", "T73", "T74"],
  },
  "film-editor": {
    files: ["dialogue-premix", "music-fitting", "upscale-and-interpolate",
      "ffmpeg-for-the-edit", "content-credentials-handoff",
      "seasonal-cutdowns", "photosensitivity-check", "tool-route-choice",
      "alternatives-rejected"],
    playbooks: ["playbook-premix-dialogue-and-music",
      "playbook-seasonal-cutdown"],
    script: "flash-measure",
    sources: [10900, 10901, 10902, 10903, 10904],
    topics: ["T37", "T38", "T51", "T56", "T68", "T70", "T76", "T78", "T79"],
  },
};

test("1 every file has Choosing, a Verified line and a source", () => {
  for (const [pack, c] of Object.entries(PACKS)) {
    const lib = join("skills", pack, "library", "m10");
    assert.ok(existsSync(join(lib, "index.md")), `${pack} index`);
    for (const n of [...c.files, ...c.playbooks]) {
      const p = join(lib, `${n}.md`);
      assert.ok(existsSync(p), `${p} missing`);
      const t = read(p);
      assert.ok(t.includes("## Choosing"), `${p} has no Choosing`);
      assert.ok(/Verified: 2026-12-14/.test(t), `${p} not verified`);
      assert.ok(t.split("\n").length <= 250, `${p} over 250 lines`);
      assert.ok(read(join(lib, "index.md")).includes(`${n}.md`),
        `${n} not in index`);
    }
  }
});

test("2 sources are in range M10 and dated", () => {
  for (const pack of Object.keys(PACKS)) {
    const src = read(join("skills", pack, "sources.md"));
    const first = PACKS[pack].sources[0];
    const at = src.indexOf(`## S${first}`);
    assert.ok(at > 0, `${pack} has no S${first}`);
    const block = src.slice(at);
    const ids = [...block.matchAll(/^## S(\d+)$/gm)].map((m) => +m[1])
      .filter((n) => n >= 10900 && n < 11000);
    assert.deepEqual(ids, PACKS[pack].sources);
    assert.ok(/retrieved: 2026-12-14/.test(block));
  }
});

test("3 playbooks have a gate and an invented UAE example", () => {
  for (const [pack, c] of Object.entries(PACKS)) {
    for (const n of c.playbooks) {
      const t = flat(read(join("skills", pack, "library", "m10",
        `${n}.md`)));
      assert.ok(t.includes("Quality gate"), `${n} no gate`);
      assert.ok(t.includes("Trigger:"), `${n} no trigger`);
      assert.ok(/invented firm/.test(t), `${n} not marked invented`);
      assert.ok(/Dubai|Sharjah|Abu Dhabi/.test(t), `${n} not UAE`);
    }
  }
});

test("4 scripts run and their tests have an edge case", () => {
  for (const [pack, c] of Object.entries(PACKS)) {
    const dir = join("skills", pack, "scripts");
    assert.ok(existsSync(join(dir, `${c.script}.mjs`)));
    const tt = read(join(dir, `${c.script}.test.mjs`));
    assert.ok((tt.match(/^test\(/gm) || []).length >= 2);
    assert.ok(/edge/.test(tt));
    runScriptTests(join(dir, `${c.script}.test.mjs`));
  }
});

test("5 at least 30 questions, a third expert, 6 selection", () => {
  let qs = 0, expert = 0, sel = 0;
  for (const pack of Object.keys(PACKS)) {
    const t = read(join("evals", pack, "m10-questions.md"));
    assert.ok(t.split("\n").length <= 300);
    const heads = t.match(/^### [MP]\d+.*$/gm) || [];
    qs += heads.length;
    expert += heads.filter((h) => /\(expert\)/.test(h)).length;
    sel += heads.filter((h) => /\(selection\)/.test(h)).length;
  }
  assert.ok(qs >= 30, `${qs} questions`);
  assert.ok(expert * 3 >= qs, `${expert} of ${qs} expert`);
  assert.ok(sel >= 6, `${sel} selection`);
});

test("6 Router items exist and SKILL.md stays within 250", () => {
  for (const pack of Object.keys(PACKS)) {
    const t = read(join("skills", pack, "SKILL.md"));
    assert.ok(t.includes("library/m10/index.md"), `${pack} router`);
    assert.ok(t.trimEnd().split("\n").length <= 250);
  }
});

// Lines cut with their pages (5di); the header keeps the first counts.
const CUT = {
  "film-producer": { T09: "HELD", T21: "THIN", T22: "HELD", T25: "HELD",
    T27: "HELD", T37: "HELD", T44: "HELD", T60: "HELD", T64: "HELD",
    T71: "HELD" },
  "film-editor": { T05: "HELD" },
};

test("7 craft map lines for the topics are held", () => {
  for (const [pack, c] of Object.entries(PACKS)) {
    const map = read(join("docs/assessment/craft-map", `${pack}.md`));
    for (const t of c.topics) {
      const m = map.match(new RegExp(`^- ${t} [^\\n]*?: (HELD|THIN)\\.`,
        "m"));
      assert.ok(m && m[1] === "HELD", `${pack} ${t} not held`);
    }
    const counts = map.match(
      /Topics: (\d+)\. Held: (\d+)\. Thin: (\d+)\. Missing: (\d+)\./);
    const lines = [...map.matchAll(
      /^- T\d+ [^\n]*?: (HELD|THIN|MISSING)\./gm)].map((x) => x[1]);
    for (const id of Object.keys(CUT[pack])) {
      assert.doesNotMatch(map, new RegExp(`^- ${id} `, "m"), id);
    }
    const cut = Object.values(CUT[pack]);
    assert.equal(+counts[1], lines.length + cut.length);
    assert.equal(+counts[2], [...lines, ...cut]
      .filter((x) => x === "HELD").length);
  }
});
