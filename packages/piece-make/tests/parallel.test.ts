import { describe, expect, it } from "vitest";
import { Ledger, liveTakes, makePiece } from "../src";
import { Pool, together } from "../src/par";
import { encodeLimit } from "../src/ff";
import { REEL, SHORT, refs, seams, sheetOf, work } from "./kit";

const nap = (ms: number) => new Promise((r) => setTimeout(r, ms));

describe("calls of one piece side by side", () => {
  it("a pool never holds more than its size", async () => {
    const pool = new Pool(3);
    let now = 0, peak = 0;
    await Promise.all(Array.from({ length: 10 }, () => pool.run(async () => {
      peak = Math.max(peak, ++now); await nap(5); now--;
    })));
    expect(peak).toBe(3);
    expect(pool.peak).toBe(3);
  });

  it("a failure waits for the others, then is thrown in order",
    async () => {
      const ended: number[] = [];
      const call = (i: number, bad: boolean) => async () => {
        await nap(10 * (3 - i)); ended.push(i);
        if (bad) throw new Error(`call ${i}`);
        return i;
      };
      await expect(together([call(0, true), call(1, true), call(2, false)]))
        .rejects.toThrow("call 0");
      expect(ended.sort()).toEqual([0, 1, 2]);
    });

  it("a shared gate holds the vendor's calls of every piece", async () => {
    const gate = new Pool(3);
    let now = 0, peak = 0;
    const media = { estimate: async () => ({ ok: true, estimate: {} }),
      generate: async () => {
        peak = Math.max(peak, ++now); await nap(5); now--;
        return { ok: true, result: "ref", actualCost: {} };
      } };
    const maker = liveTakes({ on: true, media: media as never,
      client: "acme-co", sheetFor: async () => "sheet", gate,
      fetchTo: async () => undefined });
    const shot = { id: "s1", model: "m", route: { route: "fal" } };
    const req = { shot, clip: 0, take: 1, width: 1, height: 1, seconds: 5,
      fps: 25 };
    await Promise.all(Array.from({ length: 12 }, () =>
      maker.generate(req as never, "/tmp").catch(() => undefined)));
    expect(peak).toBeLessThanOrEqual(3);
    expect(peak).toBeGreaterThan(1);
  });

  it("encodes take a core each unless the operator says", () => {
    expect(encodeLimit({ MARKETING_FFMPEG_MAX: "3" })).toBe(3);
    expect(encodeLimit({ MARKETING_FFMPEG_MAX: "0" })).toBeGreaterThan(0);
    expect(encodeLimit({})).toBeGreaterThan(0);
  });

  it("calls in flight count against the line of the sheet", () => {
    const sheet = sheetOf(REEL);
    const line = sheet.lines.find((l) => l.key !== "edit")!;
    const l = new Ledger(sheet.lines);
    const half = Math.floor(line.aedMicros * 0.6);
    const free = l.reserve(line.key, half);
    const second = l.reserve(line.key, half);
    expect(l.flags).toHaveLength(1);
    second();
    free();
    expect(() => l.reserve(line.key, half)).not.toThrow();
  });

  it("the takes of a reel go side by side up to `parallel`", async () => {
    const run = async (parallel: number) => {
      const s = seams(SHORT);
      let now = 0, peak = 0;
      const takes = { estimate: (r: never) => s.takes.estimate(r),
        generate: async (r: never, d: string) => {
          peak = Math.max(peak, ++now); await nap(20);
          try { return await s.takes.generate(r, d); } finally { now--; }
        } };
      const dir = work(`parallel-${parallel}`);
      const r = await makePiece(SHORT, sheetOf(SHORT),
        refs(SHORT, dir, { parallel }), { ...s, takes } as never);
      if (!r.ok) throw new Error(`${r.stage}: ${r.reason}`);
      return { peak, spend: r.spend.aedMicros, pass: r.gate.pass };
    };
    const one = await run(1), four = await run(4);
    expect(one.peak).toBe(1);
    expect(four.peak).toBeGreaterThan(1);
    expect(four.peak).toBeLessThanOrEqual(4);
    expect(four.pass).toBe(true);
    expect(four.spend).toBe(one.spend);
  }, 280_000);
});
