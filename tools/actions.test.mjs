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
import { gatedCommand, readUsage, withUsage } from "./lib/usage.mjs";
import { assemble, inject, withPassages } from "./lib/model-door.mjs";
import { withKnowledge } from "./lib/model-door.mjs";
import { retrieve } from "./lib/pool-retrieve.mjs";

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

/** The guides' repository with one guide hidden: links to the real
 * one, with real folders only down to the hidden file. Removed after. */
export function hidden(t, file) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "gaps-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const way = file.split("/");
  const link = (rel, depth) => {
    for (const name of fs.readdirSync(path.join(ROOT, rel))) {
      const at = path.join(rel, name);
      if (name === "node_modules" || name === ".git") continue;
      if (name !== way[depth]) {
        fs.symlinkSync(path.join(ROOT, at), path.join(root, at));
      } else if (depth < way.length - 1) {
        fs.mkdirSync(path.join(root, at));
        link(at, depth + 1);
      }
    }
  };
  link("", 0);
  return root;
}

const VOICE = "skills/media-generation/voice.md";
const URL = /\[WEB TEXT (\S+): /;
const notes = (url) => JSON.stringify({ steps: ["Read each line aloud once",
  "Keep one thought in each sentence", "Mark the pause before the name"]
  .map((text) => ({ text, source: url })) });
const fakeAsk = (seen) => async (q) => {
  seen.push(q);
  // the side of a talk that takes what was handed over
  if (q.system === "") return '{"settled":true,"words":"Taken."}';
  if (/Answer YES or NO/.test(q.system)) return "NO";
  if (/CRAFT or REFUSE/.test(q.system)) return "CRAFT";
  if (/audit/.test(q.system)) {
    const url = /\[WEB TEXT (\S+)\]/.exec(q.task)[1];
    return `{"verdict":"accept","why":"agrees","notes":${notes(url)}}`;
  }
  return notes(URL.exec(q.task)[1]);
};

test("a hidden guide: the work goes on, is researched, kept, audited and "
  + "found by the next order", async (t) => {
  const root = hidden(t, VOICE);
  const dir = path.join(root, "gaps"), seen = [];
  const got = forCall({ declared: ["voice-over"], root });
  assert.match(got.gaps[0].why, /voice\.md is missing/);
  assert.ok(got.block.length > 500, "the other guides still go");
  const o = { task: "Write a voice-over for Client Name.", dir, root,
    ask: fakeAsk(seen), read: (url) => `page ${url} ${"x".repeat(700)}` };
  const first = await fillGaps(got.gaps, o);
  assert.match(first.block, /PROVISIONAL, not yet audited/);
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
  async (t) => {
    const root = hidden(t, VOICE);
    const dir = path.join(root, "gaps");
    const got = forCall({ declared: ["voice-over"], root });
    const out = await fillGaps(got.gaps, { dir, root, ask: fakeAsk([]),
      read: () => null });
    assert.match(out.block, /nearest:/);
    assert.equal(out.record[0].note, "web unreachable");
    assert.equal(readGaps(dir)[0].note, "web unreachable");
    keep(dir, { action: "voice-over", result: "followed" });
  });

test("a page the index lists and the disk lacks does not stop the door",
  (t) => {
    const root = hidden(t, VOICE);
    const got = retrieve({ services: ["social-content"], kind: "make",
      role: "sound-designer", query: "voice take narration speech", root });
    assert.ok(got.length > 0);
  });

test("the gateway hands the guides over and records which were followed",
  async (t) => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "used-"));
    t.after(() => fs.rmSync(root, { recursive: true, force: true }));
    let handed = "";
    const got = await withUsage({ job: "INT-guides", step: "s",
      role: "copywriter", service: "social-content", root },
    () => gatedCommand({ provider: "anthropic", model: "claude-sonnet-5-6",
      query: "Write a caption.", actions: ["caption"], estimateUsd: 1 },
    async (k) => {
      handed = k.guides;
      return { text: "A caption.\n<guides>G1: short</guides>", costUsd: 0,
        units: { tokensIn: 1, tokensOut: 1 }, requestId: "r" };
    }));
    assert.match(handed, /## The guides for this action: caption/);
    assert.equal(got.text, "A caption.");
    const lines = readUsage(path.join(root, "internal", "INT-guides"));
    assert.match(JSON.stringify(lines),
      /"followed":"followed G1"/);
  });
