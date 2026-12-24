// `media_make`'s paid call sends words an agent wrote from the maker's
// guide pages and read a second time (LEDGER 5bq, 4tz): the door of the
// usage gateway takes their record, and only theirs.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import {
  CLIENT, falQueue, request, rig, sheet,
} from "./kit";
import { takeRecord } from "../../../tools/lib/prompt-record.mjs";
import { standInReading }
  from "../../../tools/lib/prompt-write.mjs";
import type { Http, PromptAsk } from "../src";

import { injectGate, openGate } from "../../../tools/lib/pre-make.mjs";

// the guide-answer gate has its own tests: make-gate.test.ts
beforeAll(() => injectGate(openGate()));

const WORDS = "A round loaf on an oak board, soft window light from "
  + "the left, shallow depth of field.";
const lines = ["draft-1", "stand-in-review"].map((callId) =>
  ({ callId, outcome: "ok" }));

/** A writer and a second reader that answer without a model. */
function writer() {
  const asked: { task: string; review?: boolean }[] = [];
  const ask: PromptAsk = async (q) => {
    asked.push(q);
    return q.review ? standInReading(q as never, WORDS)
      : { text: "a loaf", callId: "draft-1", costUsd: 0 };
  };
  return { ask, asked };
}

/** The scripted provider behind the door: a POST pays only if the door
 * takes a record for its words. */
function doored(inner: Http) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "written-"));
  const sent: string[] = [];
  const http: Http = async (r) => {
    if (r.method === "POST") {
      const body = JSON.parse(String(r.body));
      const got = takeRecord({ provider: "fal", method: "POST",
        path: new URL(r.url).pathname, json: body }, dir, lines);
      if (got.why) throw new Error(got.why);
      sent.push(body.prompt);
    }
    return inner(r);
  };
  return { http, sent };
}

async function make(ask: PromptAsk | undefined) {
  const s = falQueue();
  const d = doored(s.http);
  const r = await rig({ http: d.http, ...(ask ? { ask } : {}) });
  const ref = await sheet(r, { kind: "image",
    prompt: "a loaf on a wooden table" });
  const run = r.media.generate(CLIENT,
    request("image", { requestSheet: ref }));
  return { run, d, s };
}

describe("the prompt of a paid make is written and reviewed", () => {
  it("sends the reviewed words, and the door takes their record",
    async () => {
      const w = writer();
      const m = await make(w.ask);
      expect(await m.run).toMatchObject({ ok: true });
      expect(m.d.sent).toEqual([WORDS]);
      expect(w.asked.map((q) => Boolean(q.review))).toEqual([false, true]);
      expect(w.asked[0]!.task).toContain("a loaf on a wooden table");
      expect(w.asked[0]!.task).toContain("## Guide ");
    });

  it("pays nothing when the second reading gives no answer", async () => {
    const m = await make(async () => ({ text: "no", callId: "draft-1",
      costUsd: 0 }));
    expect(await m.run).toMatchObject({ ok: false,
      message: expect.stringContaining("second reading") });
    expect(m.s.seen).toHaveLength(0);
  });

  it("is refused at the door on a host with no writer", async () => {
    const m = await make(undefined);
    expect(await m.run).toMatchObject({ ok: false,
      message: expect.stringContaining("no written record") });
    expect(m.s.seen).toHaveLength(0);
  });
});
