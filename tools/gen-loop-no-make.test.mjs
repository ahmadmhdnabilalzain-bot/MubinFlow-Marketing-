// A render that answers with nothing, and no error, is not bought for ever:
// three tries stop it. Counted in renders, so a loop fails, never hangs.
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import "./lib/open-hold-for-tests.mjs";
import { generate } from "./lib/gen-loop.mjs";
import { config, fakeModel, job } from "./lib/gen-loop-testkit.mjs";
import { openGate } from "./lib/pre-make.mjs";

test("a render that gives nothing is asked three times, then it stops",
  async () => {
    let renders = 0;
    const render = async () => {
      if ((renders += 1) > 10) throw new Error("the loop does not end");
      return undefined;
    };
    const shelf = { take: true,
      dir: fs.mkdtempSync(path.join(os.tmpdir(), "no-make-")) };
    await assert.rejects(generate(job({ kind: "picture", madeBy: "gateway",
      premakeConfig: openGate(), shelf }), { config: config(false),
      model: fakeModel({}), render }), /gave no make/);
    assert.equal(renders, 3);
  });
