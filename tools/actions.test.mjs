// Actions open their guides (LEDGER 4zl, 4zn), and a missing one never
// stops a running order (4zo).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { forCall, guideBlock, resolve, ROOT, takeFollowed } from
  "./lib/actions.mjs";
import { fillGaps, keep, readGaps, stored } from "./lib/action-gaps.mjs";
import { auditDue } from "./lib/guide-audit.mjs";
import { assemble, inject, withPassages } from "./lib/model-door.mjs";
import { withKnowledge } from "./lib/model-door.mjs";

const PEOPLE = "Write the prompt for a picture of a broker and an owner "
  + "beside the claims section of the website.";

test("a website order with a picture of people opens the people guides",
  () => {
    const k = assemble("generation-specialist", undefined,
      { service: "website", query: PEOPLE });
    assert.ok(k.pool.guides.actions.includes("picture-person"));
    assert.match(k.guides, /photographed-people/);
    assert.match(k.guides, /nano-banana/);
  });

test("a scenario opens storyline and hooks, a judge the judge's", () => {
  const made = forCall({ text: "Write a film scenario for a broker." });
  assert.match(made.block, /hook-starter-bank/);
  assert.match(made.block, /ws2-story-for-ads/);
  const judged = forCall({ declared: ["film-script"], review: true });
  assert.deepEqual(judged.ids, ["judge:film-script"]);
  assert.match(judged.block, /great-hook-script-story/);
  assert.match(judged.block, /broke G2/);
});

test("the maker is told what the judge judges by", () => {
  for (const id of ["film-script", "web-copy"]) {
    const made = forCall({ declared: [id] }).record.opened
      .map((x) => x.file);
    for (const f of forCall({ declared: [id], review: true }).record.opened) {
      assert.ok(made.includes(f.file), `${id}: ${f.file}`);
    }
  }
});

test("the guides stand next to the task; the system text is the same "
  + "bytes whatever the task", () => {
  const of = (q) => assemble("copywriter", undefined,
    { service: "website", query: q, actions: ["web-copy"] });
  const a = of("Write the words of a landing page section.");
  const b = of("Write a picture prompt for a team.");
  assert.equal(withKnowledge("x", a), withKnowledge("x", b));
  assert.ok(withPassages("TASK", a).endsWith(`${a.guides}\n\nTASK`));
  const body = JSON.stringify({ model: "claude-sonnet-5-6",
    messages: [{ role: "user", content: "TASK" }] });
  const sent = JSON.parse(inject("anthropic", body, a).body);
  assert.equal(sent.messages[0].content[0].text, a.guides);
  assert.equal(sent.messages[0].content[1].text, "TASK");
});

test("a cheap declaration cannot replace what the call makes", () => {
  const got = forCall({ declared: ["client-message"], kind: "film" });
  assert.match(got.gaps[0].why, /cannot make a film/);
  assert.ok(resolve({ declared: ["report"], text: "a film scenario" })
    .includes("film-script"));
});

test("the guides line is taken off the answer and kept", () => {
  const t = takeFollowed("The answer.\n<guides>G1: hook</guides>");
  assert.deepEqual(t, { text: "The answer.", followed: "G1: hook" });
  assert.equal(guideBlock([], []), "");
});

/** A copy of the guides' repository with one guide hidden. */
export function hidden(file) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "gaps-"));
  for (const d of ["org", "skills", "docs", "tools"]) {
    fs.cpSync(path.join(ROOT, d), path.join(root, d), { recursive: true,
      filter: (s) => !s.includes("node_modules")
        && !s.includes(`${path.sep}library`) });
  }
  fs.rmSync(path.join(root, file));
  return root;
}

const VOICE = "skills/media-generation/voice.md";
const fakeAsk = (seen) => async (q) => {
  seen.push(q);
  if (/Answer YES or NO/.test(q.system)) return "NO";
  if (/audit/.test(q.system)) {
    return '{"verdict":"accept","why":"agrees","guide":"Sources: a. Say it."}';
  }
  return "Sources: https://example.test\nHow sure: medium. Say less.";
};

test("a hidden guide: the work goes on, is researched, kept, audited and "
  + "found by the next order", async () => {
  const root = hidden(VOICE);
  const dir = path.join(root, "gaps"), seen = [];
  const got = forCall({ declared: ["voice-over"], root });
  assert.match(got.gaps[0].why, /voice\.md is missing/);
  assert.ok(got.block.length > 500, "the other guides still go");
  const o = { task: "Write a voice-over for Client Name.", dir, root,
    ask: fakeAsk(seen), read: (url) => `page ${url} ${"x".repeat(700)}` };
  const first = await fillGaps(got.gaps, o);
  assert.match(first.block, /PROVISIONAL guide/);
  assert.equal(first.record[0].used, "research");
  assert.doesNotMatch(fs.readFileSync(path.join(dir, "gaps.jsonl"), "utf8"),
    /Client Name/);
  const calls = seen.length;
  const second = await fillGaps(got.gaps, o);
  assert.equal(second.record[0].used, "stored");
  assert.equal(seen.length, calls, "no second research");
  const done = await auditDue({ dir, ask: fakeAsk(seen), read: o.read, root });
  assert.equal(done[0].verdict, "accept");
  assert.equal(stored(dir, "voice-over").provisional, false);
  assert.equal(await auditDue({ dir, ask: o.ask, root }), null);
});

test("web unreachable: the nearest guides, and the record says so",
  async () => {
    const root = hidden(VOICE);
    const dir = path.join(root, "gaps");
    const got = forCall({ declared: ["voice-over"], root });
    const out = await fillGaps(got.gaps, { dir, root, ask: fakeAsk([]),
      read: () => null });
    assert.match(out.block, /nearest:/);
    assert.equal(out.record[0].note, "web unreachable");
    assert.equal(readGaps(dir)[0].note, "web unreachable");
    keep(dir, { action: "voice-over", result: "followed" });
  });
