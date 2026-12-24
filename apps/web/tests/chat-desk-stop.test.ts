// A stopped model call is really stopped, and a model that shows life
// is not stopped (LEDGER 5bz). A real child process stands for the call.
import { spawn } from "node:child_process";
import { describe, expect, it } from "vitest";
import { memoryRecords } from "@payroll/marketing-worker-service";
import { killOnStop, turnBeat } from "../../../tools/lib/turn-stop.mjs";
import { chatDesk, type DeskEngine } from "../src/server/chat-desk";

const soon = (ms = 20) => new Promise((r) => setTimeout(r, ms));

function world(call: () => Promise<{ ok: boolean }>) {
  let now = 1_000_000;
  const engine: DeskEngine = { turns: async () => [], reply: call,
    resume: call, start: call, upload: call };
  const desk = chatDesk({ records: memoryRecords(), engine, id: "w1",
    now: () => now, judge: async () => ({ check: false, more: true }),
    team: async () => undefined });
  return { desk, pass: async (ms: number) => {
    now += ms;
    await desk.tick("c1", "website");
    await soon();
  } };
}

describe("a stopped model call", () => {
  it("has its process killed", async () => {
    let ended: Promise<string | null> | undefined;
    const w = world(() => new Promise(() => {
      const child = spawn(process.execPath,
        ["-e", "setInterval(() => {}, 1000)"]);
      ended = new Promise((r) => child.on("close", (_c, s) => r(s)));
      killOnStop(child);
    }));
    await w.desk.post("c1", "website", { id: "m1", text: "hello" });
    void w.desk.run("c1", "website");
    await soon(100);
    await w.pass(181_000);
    expect(await ended).toBe("SIGKILL");
  });

  it("is not stopped while the model shows life", async () => {
    let beat = () => {};
    let stopped = false;
    const w = world(() => new Promise(() => {
      beat = turnBeat();
      killOnStop({ kill: () => { stopped = true; return true; } });
    }));
    await w.desk.post("c1", "website", { id: "m1", text: "hello" });
    void w.desk.run("c1", "website");
    await soon(100);
    await w.pass(120_000);
    beat();
    await soon();
    await w.pass(120_000);
    expect(stopped).toBe(false);
  });
});
