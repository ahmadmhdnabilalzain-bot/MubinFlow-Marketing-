// Actions open their guides (LEDGER 4zl, 4zn), and a missing one never
// stops a running order (4zo).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { forCall, guideBlock, resolve, ROOT, takeFollowed } from
  "./lib/actions.mjs";
import { gatedCommand, readUsage, withUsage } from "./lib/usage.mjs";
import { assemble, inject } from "./lib/model-door.mjs";
import { withKnowledge } from "./lib/model-door.mjs";

const PEOPLE = "Write the prompt for a picture of a broker and an owner "
  + "beside the claims section of the website.";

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
