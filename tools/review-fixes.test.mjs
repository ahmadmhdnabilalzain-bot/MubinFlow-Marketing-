// The holes the independent review found, one test each (4zl, 4zn, 4zo).
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { actionMap, documentActions, forCall, judging, ROOT }
  from "./lib/actions.mjs";
import { craftFor } from "./lib/craft-handover.mjs";
import { guideless } from "./lib/guideless.mjs";
import { gatedCommand, gatedFetch, readUsage, withUsage }
  from "./lib/usage.mjs";

const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const tmp = (t) => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), "rev-"));
  t.after(() => fs.rmSync(d, { recursive: true, force: true }));
  return d;
};
test("4: a step named judge or review is never lean", () => {
  for (const step of ["social-people-judge", "business-read-review"]) {
    assert.equal(judging({ step }), true, step);
    const ids = forCall({ declared: ["picture-person"], step }).ids;
    assert.ok(ids.every((x) => x.startsWith("judge:")), step);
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
