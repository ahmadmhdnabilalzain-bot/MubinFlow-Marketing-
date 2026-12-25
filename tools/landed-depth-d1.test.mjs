// Proves unit D1 (depth: social-media-manager, community).
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (p) => readFileSync(p, "utf8");
const SMM = "skills/social-media-manager";
const CM = "skills/community";
const DEEPENED = {
  [SMM]: ["playbooks/platform-youtube.md", "playbooks/platform-gbp.md",
    "playbooks/platform-linkedin.md", "frameworks/best-time-to-post.md",
    "frameworks/hashtags-and-keywords.md", "frameworks/social-metrics.md",
    "frameworks/format-by-kpi.md", "frameworks/hooks.md",
    "playbooks/platform-instagram.md", "playbooks/platform-tiktok.md",
    "playbooks/platform-pinterest.md", "playbooks/platform-facebook.md",
    "playbooks/platform-threads.md", "playbooks/platform-snapchat.md"],
  [CM]: ["playbooks/reply-to-reviews.md",
    "playbooks/moderate-spam-and-abuse.md",
    "playbooks/handle-complaints.md", "frameworks/moderation-ladder.md",
    "frameworks/instagram-controls-and-spam-folder.md",
    "frameworks/platform-reply-rules.md",
    "frameworks/response-windows.md"],
};

test("every deepened file has a Choosing part and stays under 300", () => {
  for (const [pack, files] of Object.entries(DEEPENED)) {
    for (const f of files) {
      const s = read(`${pack}/${f}`);
      assert.match(s, /^## Choosing/m, `${f}: no Choosing`);
      assert.ok(s.trimEnd().split("\n").length <= 300, `${f}: too long`);
    }
  }
});

function block(src, n) {
  const i = src.indexOf(`## S${n}\n`);
  assert.ok(i >= 0, `S${n} missing`);
  const j = src.indexOf("\n## S", i + 1);
  return src.slice(i, j < 0 ? undefined : j);
}

test("own sources S12000 to S12019 carry a url and a read date", () => {
  const smm = read(`${SMM}/sources.md`);
  // cut (5di): S12017, LinkedIn newsletters
  assert.ok(!smm.includes('## S12017\n'));
  for (let n = 12000; n <= 12022; n++) {
    if (n === 12017) continue;
    const b = block(smm, n);
    assert.match(b, /- url: https:\/\//);
    assert.match(b, /- retrieved: 2026-12-14/);
  }
  const cm = read(`${CM}/sources.md`);
  for (let n = 12006; n <= 12010; n++) block(cm, n);
  for (let n = 12020; n <= 12022; n++) block(cm, n);
});

test("score tables exist for both packs", () => {
  for (const p of ["social-media-manager", "community"]) {
    const s = read(`docs/assessment/depth/${p}.md`);
    assert.match(s, /^- .+: [0-3]: /m);
  }
});

test("evals hold at least 3 questions per deepened file", () => {
  const sets = [["evals/social-media-manager/d1-questions.md", SMM],
    ["evals/community/d1-questions.md", CM]];
  for (const [path, pack] of sets) {
    const s = read(path) + read(path.replace("questions", "questions-2"));
    for (const f of DEEPENED[pack]) {
      const n = s.split(`File: ${f}`).length - 1;
      assert.ok(n >= 3, `${f}: only ${n} questions`);
    }
    assert.ok((s.match(/\(selection\)/g) || []).length >= 4);
    assert.ok((s.match(/\(expert\)/g) || []).length >= 4);
  }
});

test("the slot rule was corrected, not left at five posts", () => {
  const s = read(`${SMM}/frameworks/best-time-to-post.md`);
  assert.match(s, /How many posts a slot needs/);
  assert.doesNotMatch(s, /at\s+least five posts \[judgment\]/);
});
