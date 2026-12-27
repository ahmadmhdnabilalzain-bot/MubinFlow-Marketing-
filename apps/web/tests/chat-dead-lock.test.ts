// A client writes while a killed server's file locks still stand (some
// 60 s). The words are kept, nothing reads as answered, no "failed" word
// and no call on the team: the turn is taken up by itself and answers
// once. The real desk over the real chat session; the model stands in.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { memoryRecords } from "@payroll/marketing-worker-service";
import { describe, expect, it } from "vitest";
import { chatDesk, type DeskEngine, type DeskTurn }
  from "../src/server/chat-desk";
import { markSent } from "../../../tools/lib/chat-settle.mjs";
import { chatSession } from "../../../tools/lib/gen-loop-chat.mjs";
import { config } from "../../../tools/lib/gen-loop-testkit.mjs";
import { turnSaying } from "../../../tools/lib/turn-stop.mjs";
import { withUsage } from "../../../tools/lib/usage.mjs";

const PRICE = "You see the price first.";
const OPEN = "We open at nine.";

/** The files a chat keeps of one message, by their names in the folder. */
async function filesOf(text: string) {
  const w = world();
  await w.post("m2", text);
  const names = fs.readdirSync(w.dir, { recursive: true }) as string[];
  fs.rmSync(w.dir, { recursive: true, force: true });
  return names.filter((n) => n.endsWith(".json"));
}

/** A server killed while it answered: its mark stands beside each file. */
function killed(dir: string, names: string[]) {
  for (const n of names) {
    fs.mkdirSync(path.dirname(path.join(dir, n)), { recursive: true });
    fs.writeFileSync(path.join(dir, `${n}.lock`), JSON.stringify({ pid: 1,
      host: "old-server", boot: "old", space: "pid:[1]", start: "1" }));
  }
}

function world() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "desk-dead-"));
  const turns: DeskTurn[] = [], team: string[] = [];
  const ask = async (a: { system?: string; task: string }) => ({
    costUsd: 0, text: a.system?.startsWith("For each client message")
      ? JSON.stringify({ answered: Object.fromEntries([...a.task
        .matchAll(/^([\w/-]+): /gm)].map((m) => [m[1], true])),
        words: "All are answered." })
      : JSON.stringify({ adjustments: [], checked: [...a.task
        .matchAll(/^## segment (\S+)$/gm)]
        .map((m) => ({ segment: m[1], reason: "read" })) }) });
  const chat = { ask, config: config(false) };
  const session = chatSession({ run: async (r: {
    first?: string; emit(e: unknown): void }) => {
    r.emit({ kind: "message",
      text: r.first!.includes("When are you") ? OPEN : PRICE });
    return { reason: "finished", turns: 1, costMicros: 0, usage: {} };
  } }, { ...chat, services: ["support"] });
  const tries = { n: 0 };
  const answer = async (text: string) => {
    tries.n += 1;
    try {
      await withUsage({ job: "INT-intake-demo", dir }, () =>
        session.run({ first: text, emit: (e: { text: string }) =>
          turns.push({ from: "agent", text: e.text }) }));
      return { ok: true };
    } catch (e) {
      return { ok: false, code: "agent-refused",
        message: (e as Error).message };
    }
  };
  const engine: DeskEngine = { turns: async () => [...turns],
    reply: async (_c, _s, text) => {
      turns.push({ from: "client", text, ids: turnSaying() });
      return answer(text);
    },
    resume: async () => answer(turns.filter((t) => t.from === "client")
      .at(-1)!.text),
    stored: async (_c, _s, ids) => markSent(dir, ids),
    start: async () => ({ ok: true }),
    upload: async () => ({ ok: true }) };
  const desk = chatDesk({ records: memoryRecords(), engine, id: "w",
    now: () => Date.now(), judge: async () => ({ check: false, more: false }),
    team: async (_c, _s, why) => { team.push(why); } });
  const post = async (id: string, text: string) => {
    await desk.post("demo", "website", { id, text });
    await desk.run("demo", "website");
  };
  const got = () => turns.filter((t) => t.from === "agent")
    .map((t) => t.text);
  return { dir, desk, post, got, team, tries };
}

describe("a client's message while a dead server's locks stand", () => {
  it("is kept, waits truthfully and is answered once", async () => {
    process.env["MF_LOCKS_SERVING"] = "1";
    const w = world();
    await w.post("m1", "What is the price?");
    expect(w.got()).toEqual([PRICE]);
    const files = await filesOf("When are you open?");
    expect(files.length).toBeGreaterThan(0);
    killed(w.dir, files);
    const began = Date.now();
    const clock = setInterval(() => { void w.desk.sweep(); }, 1000);
    void w.post("m2", "When are you open?");
    const seen: string[] = [];
    let kept = "";
    while (!w.got().includes(OPEN) && Date.now() - began < 130_000) {
      const v = await w.desk.view("demo", "website");
      expect(v.busy).toBe(true);
      seen.push(...v.extras.map((e) => e.code ?? e.text));
      kept ||= v.extras.map((e) => e.text).join();
      await new Promise((f) => setTimeout(f, 1000));
    }
    await new Promise((f) => setTimeout(f, 2000));
    clearInterval(clock);
    delete process.env["MF_LOCKS_SERVING"];
    // the lock was met and waited out, not stepped round
    expect(Date.now() - began).toBeGreaterThan(55_000);
    expect(seen).not.toContain("failed");
    expect(w.team).toEqual([]);
    expect(w.got()).toEqual([PRICE, OPEN]);
    // m1, then m2 once into the lock and once after it
    expect(w.tries.n).toBe(3);
    expect((await w.desk.view("demo", "website")).busy).toBe(false);
    fs.rmSync(w.dir, { recursive: true, force: true });
  }, 200_000);
});
