// Film and picture makers are sent the rules that bind them; what is left
// out still binds the piece through the reviewer and the code (4zn).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { ROOT } from "./lib/actions.mjs";
import { binds, staleLines, bindingPage } from "./lib/rule-binding.mjs";
import { assemble } from "./lib/model-door.mjs";

const map = JSON.parse(fs.readFileSync(path.join(ROOT, "org",
  "rule-actions.json"), "utf8"));
const of = (action, stepKind) => assemble("copywriter", undefined,
  { service: "social-content", actions: [action], stepKind,
    query: "Write a spoken film scenario for a broker." });
const heads = (k) => [...k.prefix.matchAll(/^### ((docs|skills)\/\S+\.md)$/gm)]
  .map((m) => m[1]);

test("a film writer is sent less, and the binding page", () => {
  const made = of("film-script");
  assert.ok(made.pool.guides.lean);
  assert.equal(made.passages.length, 0);
  assert.match(made.prefix, /Lines that bind every film and picture/);
  assert.ok(made.prefix.includes(bindingPage(ROOT)));
  assert.doesNotMatch(made.prefix, /^### docs\/standards\/seo-geo-bans/m);
});

test("each block left out still reaches the reviewer, and the code checks "
  + "are the same", () => {
  const made = of("film-script"), judge = of("film-script", "review");
  const out = heads(judge).filter((n) => !heads(made).includes(n));
  assert.ok(out.length > 10);
  for (const name of out) {
    assert.ok(judge.prefix.includes(`### ${name}\n`), name);
  }
  assert.ok(!judge.pool.guides.lean);
  assert.deepEqual(made.checks.map((c) => c.fn),
    judge.checks.map((c) => c.fn));
});

test("words and page actions are sent everything", () => {
  assert.ok(!of("web-copy").pool.guides.lean);
  assert.match(of("web-copy").prefix, /seo-geo-bans/);
});

test("a block no row maps is sent to every action", () => {
  assert.ok(binds(map, "docs/standards/brand-new.md", ["film-script"]));
});

test("video and reel pages bind a film script; social design a picture "
  + "with words", () => {
  for (const n of ["skills/video-production/SKILL.md",
    "skills/social-media-manager/playbooks/video-brief.md",
    "skills/studio-catalogue/reel-summary.md"]) {
    assert.ok(binds(map, n, ["film-script"]), n);
  }
  const sd = "skills/social-design/SKILL.md";
  assert.ok(binds(map, sd, ["picture-person"], "a poster with a headline"));
  assert.ok(!binds(map, sd, ["picture-person"], "It carries no words."));
});

test("every line of the binding page is still in its source", () => {
  assert.deepEqual(staleLines(ROOT), []);
});
