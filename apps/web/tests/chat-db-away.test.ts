// The database away: a chat that cannot be read is never taken for no
// chat, and a line kept before it went is answered once when it is back.
import { marketingIntakeChat } from "@payroll/marketing/marketing";
import { memoryRecords } from "@payroll/marketing-worker-service";
import { describe, expect, it } from "vitest";
import { chatDesk, type DeskEngine, type DeskTurn }
  from "../src/server/chat-desk";
import { chatAnswered, chatTurns, chatView } from "../src/server/chat-run";
import { turnAnswers, turnSaying } from "../../../tools/lib/turn-stop.mjs";

const ports = (code: string) => ({ store: { get: async () => ({ ok: false,
  code, message: "connection refused" }) } }) as never;

describe("a chat that cannot be read", () => {
  it("is an error, never an empty chat or no chat", async () => {
    const away = ports("transaction-failed");
    await expect(chatView(away, "demo")).rejects.toThrow("not be read");
    await expect(chatTurns(away, "demo", "website")).rejects.toThrow();
    await expect(chatAnswered(away, "demo", "website")).rejects.toThrow();
  });
  it("refuses a turn as ours to try again, not as closed", async () => {
    const chat = marketingIntakeChat({ ports: {
      ...(ports("transaction-failed") as object), clock: { now: async () =>
        ({ ok: true, instant: "2027-01-05T08:00:00.000Z" }) } } } as never);
    for (const act of [chat.reply("demo", "hello"), chat.resume("demo"),
      chat.reopen("demo", "one more thing")]) {
      expect(await act).toMatchObject({ ok: false, code: "store-failed" });
    }
  });
  it("is none where there is none", async () => {
    const none = ports("not-found");
    expect(await chatView(none, "demo")).toBeNull();
    expect(await chatTurns(none, "demo", "website")).toEqual([]);
  });
});

describe("the database away during the agent's call", () => {
  it("leaves the kept line one answer, once it is back", async () => {
    const turns: (DeskTurn & { answers?: string })[] = [];
    let away = false;
    const up = () => { if (away) throw new Error("connection refused"); };
    const kept = memoryRecords();
    const records = { ...kept,
      get: (async (c: string, k: string) => {
        up();
        return kept.get(c as never, k);
      }) as typeof kept.get,
      change: (async (c: string, k: string, fn: never) => {
        up();
        return kept.change!(c, k, fn);
      }) as NonNullable<typeof kept.change> };
    let calls = 0;
    const answer = async () => {
      // the first call meets the database going away
      if (++calls === 1) away = true;
      up();
      turns.push({ from: "agent", text: "here", answers:
        turnAnswers()!.join("+") });
      return { ok: true };
    };
    const engine: DeskEngine = {
      turns: async () => { up(); return [...turns]; },
      reply: async (_c, _s, text) => {
        up();
        turns.push({ from: "client", text, ids: turnSaying() });
        return answer();
      },
      resume: async () => answer(),
      start: async () => ({ ok: true }),
      upload: async () => ({ ok: true }),
      answered: async () => {
        up();
        return turns.flatMap((t) => t.answers ?? []);
      },
      stored: async () => up() };
    let now = Date.UTC(2026, 11, 7, 9);
    const desk = chatDesk({ records, engine, id: "w1", now: () => now,
      judge: async () => ({ check: false, more: true }),
      team: async () => {} });
    await desk.post("demo", "website", { id: "m1", text: "hello" });
    await desk.run("demo", "website").catch(() => {});
    await desk.sweep().catch(() => {});
    away = false;
    for (let i = 0; i < 6; i += 1) {
      now += 60_000;
      await desk.sweep();
    }
    expect(turns.map((t) => t.from)).toEqual(["client", "agent"]);
  });
});
