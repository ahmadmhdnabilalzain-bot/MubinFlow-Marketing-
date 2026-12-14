// Proves unit D4 (web-developer depth review, first wave) landed.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const PACK = "skills/web-developer";
const read = (p) => readFileSync(p, "utf8");
const DEEPENED = [
  "frameworks/performance-budget.md", "playbooks/core-web-vitals.md",
  "frameworks/motion-design.md", "frameworks/3d-asset-rules.md",
  "frameworks/responsive-layout.md", "frameworks/accessibility-aa.md",
  "frameworks/colour-tokens-oklch.md", "frameworks/html-css-foundations.md",
  "frameworks/scroll-and-frame-budgets.md", "frameworks/media-and-fonts.md",
  "playbooks/eight-widths.md", "playbooks/forms-crm-whatsapp.md",
];

test("1 deepened files carry Choosing, today's date and new sources", () => {
  for (const f of DEEPENED) {
    const s = read(join(PACK, f));
    assert.ok(s.includes("## Choosing"), `${f} lacks Choosing`);
    assert.ok(s.includes("Verified: 2026-12-14"), `${f} not re-dated`);
    if (!f.includes("eight-widths")) {
      assert.ok(/\[S123\d\d\]/.test(s), `${f} cites no S123xx`);
    }
    assert.ok(s.split("\n").length <= 300, `${f} over 300 lines`);
  }
});

test("1 sources S12300 to S12322 are dated and cited", () => {
  const src = read(join(PACK, "sources.md"));
  const all = DEEPENED.map((f) => read(join(PACK, f))).join("\n");
  for (let n = 12300; n <= 12322; n++) {
    const id = `S${n}`;
    const m = src.split(`## ${id}\n`)[1];
    assert.ok(m, `${id} missing`);
    assert.ok(/retrieved: 2026-12-14/.test(m.split("\n## ")[0]), id);
    assert.ok(all.includes(`[${id}]`), `${id} is never cited`);
  }
});

test("2 score table covers the pack and records the deepened files", () => {
  const f = "docs/assessment/depth/web-developer.md";
  assert.ok(existsSync(f));
  const s = read(f);
  for (const d of DEEPENED) assert.ok(s.includes(d), `${d} not scored`);
  assert.ok(/Still at 0 or 1/.test(s));
});

test("3 evals: enough questions, half expert, a third selection", () => {
  const s = read("evals/web-developer/d4-questions.md") +
    read("evals/web-developer/d4-questions-2.md") +
    read("evals/web-developer/d4-questions-3.md") +
    read("evals/web-developer/d4-questions-4.md") +
    read("evals/web-developer/d4-questions-5.md");
  const n = (s.match(/^### Q\d+/gm) || []).length;
  const ex = (s.match(/^### Q\d+.*\[Expert\]/gm) || []).length;
  const sel = (s.match(/^### Q\d+.*\[Selection\]/gm) || []).length;
  assert.ok(n >= 18, `only ${n} questions`);
  assert.ok(ex * 2 >= n * 0.9, `expert ${ex} of ${n}`);
  assert.ok(sel * 3 >= n * 0.9, `selection ${sel} of ${n}`);
});
