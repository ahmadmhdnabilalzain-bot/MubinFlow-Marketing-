// The two seats of the watch's ruled talks: what each is told and what
// is made of an answer. The calls are stand-ins.
import { describe, expect, it } from "vitest";
import { claudeWatchAfter, watchAfterHook } from "../src/watch-after-hook";
import type { WatchCall } from "../src/watch-seats";

const INPUT = { client: "demo-bakery", service: "website", turns: [],
  reply: "Hello.", brief: {}, deliverables: [], figures: [],
  ready: false, again: false,
  sold: [], ruled: "Say no price is set." } as const;
const seats = (text: string, seen: WatchCall[] = []) =>
  claudeWatchAfter(".", ".", async (c) => { seen.push(c); return text; });

describe("the watch's seats", () => {
  it("give the watcher the ruling and read its answer", async () => {
    const seen: WatchCall[] = [];
    const v = await seats('{"ok":true,"lost":false,"reason":"",'
      + '"words":"Good."}', seen).watch(INPUT as never);
    expect(v).toEqual({ ok: true, lost: false, reason: "", words: "Good." });
    expect(seen[0]!.system).toContain("`ruled`");
    expect(JSON.parse(seen[0]!.task)).toMatchObject(
      { ruled: "Say no price is set." });
  });
  it("pass nothing on an unreadable answer", async () => {
    await expect(seats("yes").watch(INPUT as never)).rejects.toThrow();
  });
  it("take the writer's one message, or none", async () => {
    const ask = { input: INPUT as never, ruled: "r", lang: "en" as const,
      refused: [] };
    const seen: WatchCall[] = [];
    expect(await seats('{"en":"No price yet.","ar":"لا سعر بعد."}', seen)
      .write(ask)).toEqual({ en: "No price yet.", ar: "لا سعر بعد." });
    expect(seen[0]!.role).toBe("client-onboarding");
    // writer and passer are never one seat
    await seats('{"ok":true,"lost":false,"reason":"","words":"Good."}',
      seen).watch(INPUT as never);
    expect(seen.at(-1)!.role).toBe("account-manager");
    expect(await seats('{"en":"No price yet.","ar":"None."}').write(ask))
      .toBeNull();
    expect(await seats("sorry").write(ask)).toBeNull();
  });
  it("run as a tick over every client", async () => {
    const store = { operatorViewClientIds: async () =>
      ({ ok: true, clients: [] }) };
    const tick = watchAfterHook({ ports: { store: store as never } },
      seats(""));
    expect(await tick("2026-12-20T09:00:00.000Z"))
      .toEqual({ acted: 0, held: 0, failed: 0 });
  });
});
