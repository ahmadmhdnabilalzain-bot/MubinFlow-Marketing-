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
import { turnSaying } from "../../../tools/lib/turn-stop.mjs";
import { markSent, settleChatTalks }
  from "../../../tools/lib/chat-settle.mjs";
import { chatSession } from "../../../tools/lib/gen-loop-chat.mjs";
import { config } from "../../../tools/lib/gen-loop-testkit.mjs";
import { withUsage } from "../../../tools/lib/usage.mjs";

const START = Date.UTC(2026, 11, 7, 9);
const MIN = 60_000;
const REPLY = "السعر يظهر قبل الدفع.";

const LANGS = {
  en: { m1: "What is the price?", m2: "When are you open?",
    r1: "You see the price first.", r2: "We open at nine." },
  ar: { m1: "كم السعر؟", m2: "متى تفتحون؟", r1: REPLY,
    r2: "نفتح في التاسعة." },
};

afterEach(() => { vi.useRealTimers(); });

/** The real desk over the real chat session, on one job folder. */
function world(words: (typeof LANGS)["en"]) {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(START);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "desk-sweep-"));
  const w = { speaks: false };
  const ask = async (a: { system?: string; task: string }) => ({
    costUsd: 0, text: `${a.system}${a.task}`.includes('"settled"')
      ? (w.speaks ? '{"settled":true,"words":"يمكن إرساله."}' : "")
      : a.system?.startsWith("For each client message")
        ? JSON.stringify({ answered: Object.fromEntries([...a.task
          .matchAll(/^([\w/-]+): /gm)].map((m) => [m[1], true])),
          words: "All are answered." })
        : JSON.stringify({ adjustments: a.task.includes(words.r1)
          ? [{ what: "shorter", where: "all", rule: "support/bar" }] : [],
        checked: [...a.task.matchAll(/^## segment (\S+)$/gm)]
          .map((m) => ({ segment: m[1], reason: "read" })) }) });
  const chat = { ask, config: config(false) };
  const session = chatSession({ run: async (r: {
    first?: string; emit(e: unknown): void }) => {
    r.emit({ kind: "message", text: r.first!.includes(words.m2)
      && !r.first!.includes(words.m1) ? words.r2 : words.r1 });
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
      turns.push({ from: "client", text, ids: turnSaying() });
      return answer(text);
    },
    resume: async () => answer(turns.filter((t) => t.from === "client")
      .at(-1)!.text),
    stored: async (_c, _s, ids) => markSent(dir, ids),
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
  const post = async (id: string, text: string) => {
    await desk.post("demo", "website", { id, text });
    await desk.run("demo", "website");
  };
  const rows = () => JSON.parse(fs.readFileSync(path.join(dir,
    "held.json"), "utf8")) as { why: string }[];
  const got = () => turns.filter((t) => t.from === "agent")
    .map((t) => t.text);
  // the sweep's clock passes the held reply; nothing is sent by it
  const passes = async () => {
    await post("m1", words.m1);
    expect(rows()).toHaveLength(1);
    w.speaks = true;
    vi.setSystemTime(START + 11 * MIN);
    await settleChatTalks(dir, chat);
    expect(got()).toEqual([]);
    expect(rows()[0]!.why).toMatch(/passed, not sent/);
  };
  return { post, after, got, rows, passes };
}

describe.each(Object.entries(LANGS))("a reply the clock settled (%s)",
  (_lang, words) => {
    it("reaches the client once, by the desk's own retry", async () => {
      const w = world(words);
      await w.passes();
      for (let i = 0; i < 8; i += 1) await w.after(10 * MIN);
      expect(w.got()).toEqual([words.r1]);
      expect(w.rows()).toEqual([]);
    });

    it("goes out first when a newer message comes, then its answer",
      async () => {
        const w = world(words);
        await w.passes();
        await w.post("m2", words.m2);
        for (let i = 0; i < 8; i += 1) await w.after(10 * MIN);
        expect(w.got()).toEqual([words.r1, words.r2]);
        expect(w.rows()).toEqual([]);
      });
  });
