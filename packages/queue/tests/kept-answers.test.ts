// A run that dies and is run again asks the model nothing it was already
// answered: the runner over the metered session, with answers kept.
import { mkdtempSync, readdirSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { createRunner } from "../../runner/src";
import { ALL_SERVICES, ROOT, TASK, clock, fakeHost }
  from "../../runner/tests/kit";
import { folderKeep, meteredSession, priceTable } from "../src";
import { reply, rig, usage } from "./metered-kit";

const DONE = { content: [{ type: "text", text: "done" }],
  stop_reason: "end_turn", usage };
const USE = { content: [{ type: "tool_use", id: "t1",
  name: "artifact_read", input: {} }], stop_reason: "tool_use", usage };

async function world(answers: object[]) {
  const root = mkdtempSync(path.join(os.tmpdir(), "kept-"));
  const seen = { calls: 0 };
  const k = await rig();
  /** One process's runner: a rerun after a death is a new one. */
  const run = async () => {
    const session = meteredSession({ secrets: k.secrets, cap: k.cap,
      holder: "operator", key: k.key, goLive: true, today: () =>
        "2026-12-08", prices: priceTable(), answers: folderKeep(root),
      http: async () => reply(answers[seen.calls++] ?? DONE) });
    let n = 0;
    const runner = createRunner({ root: ROOT, session, clock,
      services: ALL_SERVICES, sink: { event: () => undefined },
      limits: { maxTurns: 10, maxSeconds: 60, maxCostMicros: 9e9 },
      ids: () => `00000000-0000-4000-8000-${String(++n)
        .padStart(12, "0")}` });
    const r = await runner.run(TASK.client, { task: TASK,
      tools: fakeHost().host });
    return r.ok ? r.run : null;
  };
  return { root, seen, run };
}

describe("a run's answers kept on disk", () => {
  it("asks once, however often the run is run again", async () => {
    const w = await world([DONE]);
    expect((await w.run())?.state).not.toBe("failed");
    expect((await w.run())?.state).not.toBe("failed");
    expect(w.seen.calls).toBe(1);
  });
  it("keeps every turn of a run that used a tool", async () => {
    const w = await world([USE, DONE]);
    await w.run();
    await w.run();
    expect(w.seen.calls).toBe(2);
  });
  it("waits on a kept answer it cannot read, asking nothing", async () => {
    const w = await world([DONE]);
    await w.run();
    const dir = path.join(w.root, "answers-kept");
    const run = path.join(dir, readdirSync(dir)[0]!);
    writeFileSync(path.join(run, readdirSync(run)[0]!), "{cut");
    expect((await w.run())?.state).toBe("failed");
    expect(w.seen.calls).toBe(1);
  });
  it("is cleared once the run is ended", async () => {
    const w = await world([DONE, DONE]);
    await w.run();
    await folderKeep(w.root).drop(TASK.id);
    await w.run();
    expect(w.seen.calls).toBe(2);
  });
});
