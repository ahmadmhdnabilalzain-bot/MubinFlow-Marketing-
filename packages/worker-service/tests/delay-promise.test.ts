// "We are making it now, by a time": not said while the order is held;
// a time that passes without the work gets one true line, with no new
// time; work that was in time gets none.
import { describe, expect, it } from "vitest";
import { queuedMessages } from "../src/client-messages";
import { delayed, delayFollow, delayMatter, delayPassed, delayPromise }
  from "../src/delay-lines";
import { memoryRecords } from "../src/records";
import { sending } from "./sender-kit";

const C = "cafe", HOUR = 3_600_000, JOB = "social-order:o1";
const START = Date.parse("2026-12-23T08:00:00Z");
const at = (h: number) => new Date(START + h * HOUR).toISOString();
const MAKE = delayMatter(JOB, "make");

async function rig() {
  const records = sending(memoryRecords());
  await records.put("social-order", `${C}/o1`, { step: "make", pieces: [] });
  const ports = { notify: { put: async () => ({ ok: true }) },
    store: { get: async () => ({ ok: false }),
      list: async () => ({ ok: true, records: [] }) } };
  const e = { records, host: { ports } } as never;
  const said: string[] = [];
  const promise = (h: number) => delayPromise(e, C, MAKE, at(h + 24),
    async () => { said.push("making"); });
  const lines = async (to: number) => {
    for (let h = 0; h <= to; h += 1) await delayFollow(e, C, at(h));
    return (await queuedMessages(records, C)).map((m) => m.en);
  };
  return { e, said, promise, lines };
}

describe("a promised making time", () => {
  it("is not said to a client who reads that we are held", async () => {
    const r = await rig();
    await delayed(r.e, C, { matter: delayMatter(JOB, "paid"), at: at(0),
      team: true });
    await r.promise(1);
    expect(r.said).toEqual([]);
  });

  it("missed, gets one true line and no new time", async () => {
    const r = await rig();
    await r.promise(0);
    const lines = await r.lines(96);
    expect(r.said).toEqual(["making"]);
    expect(lines.length).toBeGreaterThanOrEqual(1);
    expect(lines.length).toBeLessThanOrEqual(2);
    expect(lines[0]).toMatch(/short delay with your posts/);
    for (const t of lines) expect(t).not.toMatch(/ by \d| in (about )?\d/);
  });

  it("met, gets none", async () => {
    const r = await rig();
    await r.promise(0);
    await delayPassed(r.e, C, MAKE, at(5));
    expect(await r.lines(96)).toEqual([]);
  });
});
