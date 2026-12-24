// A finished post carries the words drawn on its picture, so the law
// read gets them with its caption.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { finishPost } from "./lib/social-order-design.mjs";

const design = { family: "poster",
  copy: { en: { headline: "Fresh today", support: "Since dawn" },
    ar: { headline: "طازج اليوم" } },
  slides: [{ en: { headline: "Come in" } }] };
const w = { kind: "post", picture: "bread", design };
const run = async (draw) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "pw-"));
  try {
    return await finishPost({ id: "p1", w, r: { bytes: Buffer.from("x") },
      dir, draw });
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
};

test("a designed post carries its picture's words", async () => {
  const r = await run(async () => ({ ok: true, files: ["p1.png"],
    design: {} }));
  for (const t of ["Fresh today", "Since dawn", "طازج اليوم", "Come in"]) {
    assert.ok(r.onPicture.includes(t), t);
  }
});

test("a plain picture, its design skipped, carries none", async () => {
  const r = await run(async () => ({ ok: false, reasons: ["no room"] }));
  assert.equal(r.onPicture, undefined);
});
