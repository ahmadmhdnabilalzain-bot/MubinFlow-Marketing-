// The holes the independent review found, one test each (4zl, 4zn, 4zo).
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { actionMap, documentActions, forCall, judging, ROOT }
  from "./lib/actions.mjs";
import { fillGaps, keepResults, readGaps } from "./lib/action-gaps.mjs";
import { craftFor } from "./lib/craft-handover.mjs";
import { guideless } from "./lib/guideless.mjs";
import { inject } from "./lib/model-door.mjs";
import { isLean } from "./lib/rule-binding.mjs";
import { gatedCommand, gatedFetch, readUsage, withoutGuides, withUsage }
  from "./lib/usage.mjs";

const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const tmp = (t) => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), "rev-"));
  t.after(() => fs.rmSync(d, { recursive: true, force: true }));
  return d;
};
const k = { prefix: "P", tail: "T", guides: "THE GUIDES" };

test("1: guides ride the first user message, never a tool turn", () => {
  const body = JSON.stringify({ model: "claude-sonnet-5-6", messages: [
    { role: "user", content: "do it" },
    { role: "assistant", content: [{ type: "tool_use", id: "a", name: "x",
      input: {} }] },
    { role: "user", content: [{ type: "tool_result", tool_use_id: "a",
      content: "ok" }] }] });
  const got = JSON.parse(inject("anthropic", body, k).body).messages;
  assert.equal(got[0].content[0].text, "THE GUIDES");
  assert.equal(got[2].content[0].type, "tool_result");
  assert.equal(JSON.stringify(got).split("THE GUIDES").length, 2);
});

test("4: a step named judge or review is never lean", () => {
  for (const step of ["social-people-judge", "business-read-review"]) {
    assert.equal(judging({ step }), true, step);
    const ids = forCall({ declared: ["picture-person"], step }).ids;
    assert.ok(ids.every((x) => x.startsWith("judge:")), step);
    assert.equal(isLean(ids, ROOT), false);
  }
  assert.equal(judging({ step: "card-preview" }), false);
});

test("5: every document step resolves to guides that are there", () => {
  const all = JSON.parse(read("org/artifacts.json")).artifacts;
  for (const a of [...all.map((x) => x.id), "business-read"]) {
    const ids = documentActions(a);
    assert.ok(ids.length, a);
    const got = forCall({ declared: ids });
    assert.ok(got.record.opened.length, a);
    assert.deepEqual(got.gaps, [], a);
  }
  assert.ok(documentActions("client-brief", { judge: true })
    .every((x) => x.startsWith("judge:")));
});

test("7: a film maker with its voice and music is sent lean rules", () => {
  assert.equal(isLean(["film-shot", "talking-person", "voice-over",
    "music-sound"], ROOT), true);
});

const gap = { action: "voice-over", why: "planted", is: "spoken words" };
const no = async (q) => q.system.startsWith("Answer") ? "NO" : "nothing";

test("8: a failed research is not tried again the same day", async (t) => {
  const dir = tmp(t);
  let reads = 0;
  const readPage = async () => { reads += 1; return null; };
  for (let i = 0; i < 2; i += 1) {
    await fillGaps([gap], { task: "x", dir, ask: no, read: readPage });
  }
  const first = reads;
  assert.ok(first > 0);
  await fillGaps([gap], { task: "x", dir, ask: no, read: readPage });
  assert.equal(reads, first);
  assert.doesNotMatch(read("tools/lib/action-gaps.mjs"), /spawnSync/);
});

test("8: the order does not wait for slow research", async (t) => {
  const got = await fillGaps([gap], { task: "x", dir: tmp(t), ask: no,
    read: () => new Promise((r) => setTimeout(r, 500, null)), waitMs: 20 });
  assert.equal(got.record[0].note, "research still running");
});

test("9, 10: verdicts have a shape and bookkeeping never throws",
  async (t) => {
    const dir = tmp(t);
    keepResults(dir, [gap], "none broken");
    keepResults(dir, [gap], "broke G2: the hook, line 1");
    assert.deepEqual(readGaps(dir).map((x) => x.result),
      ["followed", "judge found a breach"]);
    fs.appendFileSync(path.join(dir, "gaps.jsonl"), "{torn\n");
    assert.equal(readGaps(dir).length, 2);
    const file = path.join(dir, "not-a-folder");
    fs.writeFileSync(file, "x");
    keepResults(file, [gap], "none broken");
    const got = await fillGaps([gap], { task: "x", dir: file,
      read: async () => null, ask: async () => {
        throw new Error("Client Name Ltd said no"); } });
    assert.ok(got.block);
    const kept = tmp(t);
    await fillGaps([gap], { task: "x", dir: kept, read: async () => null,
      ask: async () => { throw new Error("Client Name Ltd said no"); } });
    assert.doesNotMatch(JSON.stringify(readGaps(kept)), /Client Name/);
  });

test("12: a judge is told a page of its hand-over is missing", (t) => {
  const root = tmp(t);
  fs.mkdirSync(path.join(root, "org"));
  fs.writeFileSync(path.join(root, "org", "craft-handover.json"),
    JSON.stringify({ defaultModel: { picture: "m" }, people: {},
      makers: {}, works: { "picture-judge": [["skills/none.md"]] } }));
  const got = craftFor({ work: "picture-judge", model: "m", root });
  assert.match(got.text, /MISSING: skills\/none\.md is missing/);
});

test("3, 6: each seat declares only its own, chats what they do", () => {
  for (const f of ["packages/runner/src/metered-seat.ts",
    "tools/lib/make-preview.mjs"]) {
    for (const [list] of read(f).matchAll(/\[[^\][]*"?'?judge:[^\]]*\]/g)) {
      assert.doesNotMatch(list, /['"](web-copy|page-layout)['"]/, f);
    }
  }
  const chat = read("apps/web/src/server/chat-people.ts");
  assert.match(chat, /page-layout/);
  // every runner step, in any host, declares by its artifact
  assert.match(read("packages/runner/src/runner.ts"), /documentActions\(/);
  assert.doesNotMatch(read("packages/host-prod/src/build.ts"),
    /client-question/);
  assert.ok(actionMap().actions["doc-client-brief"]);
});

const line = "<guides>G1: short</guides>";

test("2: no words or tool inputs of a session hold the guides line",
  async () => {
    const seen = [];
    const end = await guideless({ run: async (r) => {
      r.emit({ kind: "message", text: `Hello.\n${line}` });
      await r.dispatch("reply", { say: `Yes.\n${line}` });
      return { reason: "finished", costMicros: 1, usage: {} };
    } }).run({ emit: (e) => seen.push(e.text),
      dispatch: async (n, i) => seen.push(i.say) });
    assert.deepEqual(seen, ["Hello.", "Yes."]);
    assert.match(end.followed, /G1: short/);
  });

test("11: an answer that is only the line is asked once more", async (t) => {
  let runs = 0;
  const end = await guideless({ run: async (r) => {
    runs += 1;
    r.emit({ kind: "message", text: runs === 1 ? line : "Done." });
    return { reason: "finished", costMicros: 5, usage: {} };
  } }).run({ emit: () => {} });
  assert.deepEqual([runs, end.costMicros], [2, 10]);
  let asks = 0;
  const got = await withUsage({ job: "INT-empty", step: "s", root: tmp(t),
    role: "copywriter", service: "social-content" }, () => gatedCommand({
    provider: "anthropic", model: "claude-sonnet-5-6", query: "A caption.",
    actions: ["caption"], estimateUsd: 1 }, async () => {
    asks += 1;
    return { text: asks === 1 ? line : "A caption.", costUsd: 0,
      requestId: "r", units: { tokensIn: 1, tokensOut: 1 } };
  }));
  assert.deepEqual([asks, got.text], [2, "A caption."]);
  const blocks = withoutGuides(Buffer.from(JSON.stringify({ content: [
    { type: "text", text: line }, { type: "tool_use", id: "a" }] })));
  assert.deepEqual(JSON.parse(blocks.buf).content.map((x) => x.type),
    ["tool_use"]);
});

test("A, B: a document review and a council review judge", () => {
  for (const name of ["website-copy", "video-brief"]) {
    assert.equal(judging({ stepKind: "review" }), true);
    assert.ok(documentActions(name, { judge: judging({ stepKind:
      "review" }) }).every((x) => x.startsWith("judge:")), name);
  }
  assert.equal(judging({ stepKind: "sign-off" }), true);
  for (const f of ["tools/lib/make-host.mjs",
    "packages/runner/src/runner.ts"]) {
    assert.doesNotMatch(read(f), /kind === .sign-off./, f);
  }
  const seats = read("packages/runner/src/metered-seat.ts");
  assert.match(seats, /actionsOf\(a\.phase\)/);
  assert.doesNotMatch(seats, /role === "web-developer"/);
});

test("C: the second answer's status is the call's status", async (t) => {
  const root = tmp(t);
  const real = globalThis.fetch;
  t.after(() => { globalThis.fetch = real; });
  let sent = 0;
  globalThis.fetch = async () => {
    sent += 1;
    return new Response(JSON.stringify(sent === 1 ? { content: [{ type:
      "text", text: line }], usage: { input_tokens: 1, output_tokens: 1 },
      model: "claude-sonnet-5-6" } : { error: { type: "overloaded" } }),
    { status: sent === 1 ? 200 : 529 });
  };
  const res = await withUsage({ job: "INT-second", step: "s", root,
    role: "copywriter", service: "social-content" }, () => gatedFetch(
    "https://api.anthropic.com/v1/messages", { method: "POST",
      body: JSON.stringify({ model: "claude-sonnet-5-6", max_tokens: 50,
        messages: [{ role: "user", content: "A caption." }] }) }));
  assert.equal(res.status, 529);
  const lines = readUsage(path.join(root, "internal", "INT-second"));
  assert.deepEqual(lines.map((l) => l.outcome), ["ok", "error"]);
});

test("D: a missing page adds no request; only a judge is told", (t) => {
  const root = tmp(t);
  fs.mkdirSync(path.join(root, "org"));
  fs.writeFileSync(path.join(root, "org", "craft-handover.json"),
    JSON.stringify({ defaultModel: { picture: "m" }, people: {}, makers: {},
      works: { "picture-judge": [["skills/none.md"]],
        "picture-write": [["skills/none.md"]] } }));
  const text = (work) => craftFor({ work, model: "m", root }).text;
  assert.doesNotMatch(text("picture-write"), /MISSING/);
  assert.doesNotMatch(text("picture-judge"), /ask for|in your answer/);
});

test("a second call waits for the research already running", async (t) => {
  const dir = tmp(t);
  let reads = 0;
  const read2 = () => new Promise((r) => {
    reads += 1;
    setTimeout(r, 100, null);
  });
  await Promise.all([1, 2].map(() => fillGaps([gap], { task: "x", dir,
    ask: no, read: read2 })));
  const one = reads;
  await fillGaps([gap], { task: "x", dir: tmp(t), ask: no, read: read2 });
  assert.equal(one, reads - one);
  for (const said of ["G1: ok\nbroke G2: b", "G1 - broke G2: b"]) {
    const d = tmp(t);
    keepResults(d, [gap], said);
    assert.equal(readGaps(d)[0].result, "judge found a breach", said);
  }
});

test("E: only guide numbers reach the usage record, never words",
  async (t) => {
    const root = tmp(t);
    const said = "<guides>G1: Sara wants it softer, ring +971 50 123 4567; "
      + "broke G2: her name is on line 2</guides>";
    await withUsage({ job: "INT-shape", step: "s", root,
      role: "copywriter", service: "social-content" }, () => gatedCommand({
      provider: "anthropic", model: "claude-sonnet-5-6", query: "A caption.",
      actions: ["caption"], estimateUsd: 1 }, async () => ({ costUsd: 0,
      text: `A caption.\n${said}`, requestId: "r",
      units: { tokensIn: 1, tokensOut: 1 } })));
    const log = JSON.stringify(readUsage(path.join(root, "internal",
      "INT-shape")));
    assert.match(log, /"followed":"followed G1; broke G2"/);
    // a guide file's hash is hex and may hold any digits by chance
    assert.doesNotMatch(log.replace(/"[0-9a-f]{16,}"/g, '""'),
      /Sara|971|softer/);
  });

test("C: the second ask passes the cap the client set", () => {
  const src = read("tools/lib/usage.mjs");
  const loop = src.slice(src.indexOf("for (let asks = 0"),
    src.indexOf("if (k && good)", src.indexOf("for (let asks = 0")));
  assert.match(loop, /checkCap\(c, dir, e, r\.provider\)/);
});
