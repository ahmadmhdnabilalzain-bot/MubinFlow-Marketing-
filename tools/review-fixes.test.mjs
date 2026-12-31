// The holes the independent review found, one test each (4zl, 4zn, 4zo).
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { actionMap, documentActions, isDocument, judging, ROOT }
  from "./lib/actions.mjs";
import { craftFor } from "./lib/craft-handover.mjs";

const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const tmp = (t) => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), "rev-"));
  t.after(() => fs.rmSync(d, { recursive: true, force: true }));
  return d;
};
test("4: a step named judge or review is never lean", () => {
  for (const step of ["social-people-judge", "business-read-review"]) {
    assert.equal(judging({ step }), true, step);
  }
  assert.equal(judging({ step: "card-preview" }), false);
});

test("5: every document step resolves to actions that are there", () => {
  const all = JSON.parse(read("org/artifacts.json")).artifacts;
  for (const a of [...all.map((x) => x.id), "business-read"]) {
    assert.ok(isDocument(a), a);
    assert.deepEqual(documentActions(a)
      .filter((id) => !actionMap().actions[id]), [], a);
  }
  assert.deepEqual(documentActions("budget-allocation", { judge: true }),
    ["judge:strategy"]);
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
});

test("A, B: a document review and a council review judge", () => {
  for (const name of ["website-copy", "video-brief"]) {
    assert.equal(judging({ stepKind: "review" }), true);
    assert.deepEqual(documentActions(name, { judge: judging({ stepKind:
      "review" }) }).filter((x) => !x.startsWith("judge:")), [], name);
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
