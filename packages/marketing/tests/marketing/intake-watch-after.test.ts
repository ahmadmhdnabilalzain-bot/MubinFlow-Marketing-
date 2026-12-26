// After a manager rules against what the watch and the chat agent could
// not settle, the talk closes only on what the client was really sent,
// passed by the watcher with the ruling before it.
import { describe, expect, it } from "vitest";
import {
  AR, AT, BAD, C, FIXED, PLAIN, SAFE, both, turn, world,
} from "./intake-watch-after-kit";

describe("a watch talk ruled against", () => {
  it("closes where the watcher passes what was sent", async () => {
    const w = await world({ passes: () => true });
    await w.run();
    const g = await w.get();
    expect(g.talk.acted).toBeDefined();
    expect(w.read).toEqual([{ reply: SAFE,
      ruled: "Say no price is set." }]);
    expect([w.written(), g.said.length]).toEqual([0, 2]);
  });
  it("else sends one more message the watcher passed", async () => {
    const w = await world({ passes: (r) => r === both(FIXED) });
    await w.run();
    await w.run();
    const g = await w.get();
    expect(g.said).toEqual(["Is it 5,000?", SAFE, FIXED]);
    // the chat agent gets the ruling whole and the line ruled against
    expect(w.asked.at(-1)).toBe("Say no price is set.");
    expect(w.old.at(-1)!.length).toBeGreaterThan(0);
    expect([g.talk.acted !== undefined, g.alarms.length]).toEqual([true, 0]);
    expect(g.passed).toMatchObject({ lang: "en", en: FIXED, ar: AR,
      by: "account-manager", hash: expect.stringMatching(/^[0-9a-f]{64}$/) });
  });
  it("sends an Arabic client the Arabic line", async () => {
    const w = await world({ passes: (r) => r === both(FIXED),
      first: "هل هو 5,000؟" });
    await w.run();
    await w.run();
    const g = await w.get();
    expect(g.said.at(-1)).toBe(AR);
    expect(g.passed?.lang).toBe("ar");
  });
  it("sends nothing refused, the old words included, then holds",
    async () => {
      const w = await world({ passes: () => false, writes: BAD });
      for (let n = 0; n < 8; n += 1) await w.run();
      const g = await w.get();
      expect(g.said).toEqual(["Is it 5,000?", SAFE]);
      expect([g.talk.acted, g.alarms.length]).toEqual([undefined, 1]);
      expect(w.written()).toBeLessThanOrEqual(3);
      expect(w.read).toHaveLength(1);
    });
  it("is released by the answer to its alarm, by the same road",
    async () => {
      const w = await world({ passes: (r) => r === both(PLAIN) });
      for (let n = 0; n < 8; n += 1) await w.run();
      const held = (await w.get()).alarms[0]!;
      const stored = await w.store.get(C, "alarm",
        `talk-held/${held.record.subject}`);
      if (!stored.ok) throw new Error(stored.message);
      const r = await w.store.replace(C, "alarm", { ...stored.record, answer: {
        at: AT, by: "account-manager", kind: "action",
        words: "Say it plainly." } },
      stored.version);
      expect(r.ok ? "" : r.message).toBe("");
      await w.run();
      const g = await w.get();
      expect(w.asked.at(-1)).toContain("Say it plainly.");
      expect(g.said.at(-1)).toBe(PLAIN);
      expect(g.talk.acted).toBeDefined();
    });
  it("sends no message once the client has written since", async () => {
    const w = await world({ passes: () => false,
      after: [turn("client", "Hello?")] });
    await w.run();
    const g = await w.get();
    expect([w.written(), g.said.length, g.alarms.length]).toEqual([0, 3, 1]);
  });
});
