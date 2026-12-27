// What one order's client hears is counted for the order, not for our
// matters: one delay line a day, no sentence twice, three a hold, and
// after "with our team" nothing until the work moves again.
import { describe, expect, it } from "vitest";
import { queuedMessages } from "../src/client-messages";
import { delayed, delayFollow, delayMatter, delayPassed }
  from "../src/delay-lines";
import { memoryRecords } from "../src/records";
import { sending } from "./sender-kit";

const C = "cafe", HOUR = 3_600_000;
const START = Date.parse("2026-12-23T08:00:00Z");
const at = (h: number) => new Date(START + h * HOUR).toISOString();

function rig() {
  const records = sending(memoryRecords());
  const ports = { notify: { put: async () => ({ ok: true }) },
    store: { get: async () => ({ ok: false }) } };
  return { e: { records, host: { ports } } as never, records };
}

/** Three matters fail on their own clocks for three days; `passed` ends
 * them all at that hour. */
async function walk(job: string, passed?: number) {
  const r = rig(), seen = new Map<string, { hour: number; en: string }>();
  const steps = ["paid", "direction", "make"];
  for (let h = 0; h <= 10 * 24; h += 1) {
    if (h < 72) for (const [i, step] of steps.entries()) {
      if (h % 6 === i) {
        await delayed(r.e, C, { matter: delayMatter(job, step), at: at(h),
          again: h > 6, ...(h < 24 ? { nextTry: at(h + 6) } : {}) });
      }
    }
    if (h === passed) for (const step of steps) {
      await delayPassed(r.e, C, delayMatter(job, step), at(h));
    }
    await delayFollow(r.e, C, at(h));
    for (const m of await queuedMessages(r.records, C)) {
      if (!seen.has(m.key)) seen.set(m.key, { hour: h, en: m.en });
    }
  }
  return [...seen.values()];
}

describe.each(["social-order:o1", "ads-order:o1", "website-order:o1"])(
  "%s with three matters in three days", (job) => {
    it("hears one line a day, none twice, then silence", async () => {
      const lines = await walk(job);
      expect(lines.length).toBeGreaterThanOrEqual(1);
      expect(lines.length).toBeLessThanOrEqual(3);
      expect(new Set(lines.map((l) => l.en)).size).toBe(lines.length);
      for (let i = 1; i < lines.length; i += 1) {
        expect(lines[i]!.hour - lines[i - 1]!.hour).toBeGreaterThanOrEqual(24);
      }
      expect(lines.at(-1)!.en).toMatch(/holding your/);
    }, 60_000);

    it("hears once that it moves again, when all have passed", async () => {
      const lines = await walk(job, 100);
      expect(lines.filter((l) => /moving again/.test(l.en))).toHaveLength(1);
      expect(lines.at(-1)!.hour).toBe(100);
    }, 60_000);
  });
