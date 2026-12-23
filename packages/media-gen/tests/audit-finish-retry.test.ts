// A failed read reports the calls it really made, not the limit.
import { describe, expect, it } from "vitest";
import { callRead } from "../src/fault-retry";

const req = { method: "GET", url: "https://x.test/a", headers: {} } as any;
const opts = { attempts: 4, baseMs: 1, capMs: 2, now: () => 0,
  sleep: async () => {}, random: () => 0 } as any;
const answers = (...status: number[]) => {
  let n = 0;
  return { calls: () => n, http: (async () => ({
    status: status[Math.min(n++, status.length - 1)], headers: {},
    body: new Uint8Array() })) as any };
};

describe("the tries of a failed read", () => {
  it.each([[[400], 1], [[503, 400], 2], [[503], 4]] as const)(
    "after answers %j counts %i", async (status, made) => {
      const s = answers(...status);
      const out = await callRead(s.http, req, opts);
      expect(out).toMatchObject({ ok: false, tries: made });
      expect(s.calls()).toBe(made);
    });
});
