// A held reply the sweep's clock settles reaches the client by the one
// sending road there is, the desk's own retry: once, in their language,
// and only then does the held row go. Stand-ins only.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { memoryRecords } from "@payroll/marketing-worker-service";
import { afterEach, describe, expect, it, vi } from "vitest";
import { chatDesk, type DeskEngine, type DeskTurn }
  from "../src/server/chat-desk";
import { settleChatTalks } from "../../../tools/lib/chat-settle.mjs";
import { chatSession } from "../../../tools/lib/gen-loop-chat.mjs";
import { config } from "../../../tools/lib/gen-loop-testkit.mjs";
import { withUsage } from "../../../tools/lib/usage.mjs";

const START = Date.UTC(2026, 11, 7, 9);
const MIN = 60_000;
const REPLY = "السعر يظهر قبل الدفع.";

afterEach(() => { vi.useRealTimers(); });

describe("a reply the clock settled", () => {
  it("reaches the client once, and then the row goes", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(START);
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "desk-sweep-"));
    let speaks = false;
    const ask = async (a: { system?: string; task: string }) => ({
      costUsd: 0, text: `${a.system}${a.task}`.includes('"settled"')
        ? (speaks ? '{"settled":true,"words":"يمكن إرساله."}' : "")
        : JSON.stringify({ adjustments: [{ what: "shorter",
          where: "all", rule: "support/bar" }] }) });
    const chat = { ask, config: config(false) };
    const session = chatSession({ run: async (r: {
      first?: string; emit(e: unknown): void }) => {
      r.emit({ kind: "message", text: REPLY });
      return { reason: "finished", turns: 1, costMicros: 0, usage: {} };
    } }, { ...chat, services: ["support"] });
    const turns: DeskTurn[] = [];
    const answer = async (text: string) => {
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
        turns.push({ from: "client", text });
        return answer(text);
      },
      resume: async () => answer(turns.filter((t) => t.from === "client")
        .at(-1)!.text),
      start: async () => ({ ok: true }),
      upload: async () => ({ ok: true }) };
    let now = START;
    const desk = chatDesk({ records: memoryRecords(), engine, id: "w",
      now: () => now, judge: async () => ({ check: false, more: false }),
      team: async () => {} });
    const after = async (ms: number) => {
      now += ms;
      vi.setSystemTime(now);
      await desk.sweep();
    };
    const rows = () => JSON.parse(fs.readFileSync(path.join(dir,
      "held.json"), "utf8")) as { why: string }[];
    await desk.post("demo", "website", { id: "m1", text: "كم السعر؟" });
    await desk.run("demo", "website");
    expect(rows()).toHaveLength(1);
    speaks = true;
    vi.setSystemTime(START + 11 * MIN);
    await settleChatTalks(dir, chat);
    expect(turns.filter((t) => t.from === "agent")).toEqual([]);
    expect(rows()[0]!.why).toMatch(/passed, not sent/);
    for (let i = 0; i < 8; i += 1) await after(10 * MIN);
    expect(turns.filter((t) => t.from === "agent").map((t) => t.text))
      .toEqual([REPLY]);
    expect(rows()).toEqual([]);
  });
});
