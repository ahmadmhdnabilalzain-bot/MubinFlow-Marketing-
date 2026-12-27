// The one place that decides a delay line, walked over forty days: no
// line while the client is waited on, one line a day for an order, none
// twice, no time named, and a promise to write again kept once.
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { queuedMessages } from "../src/client-messages";
import { delayed, delayFollow, delayMatter, delayPassed, delayTimed,
  type Trouble } from "../src/delay-lines";
import { fileRecords, memoryRecords } from "../src/records";
import { sending } from "./sender-kit";

const C = "cafe", HOUR = 3_600_000;
const BUILD = delayMatter("website-order:o1", "build");
const START = Date.parse("2026-12-23T08:00:00Z");
const at = (h: number) => new Date(START + h * HOUR).toISOString();

function rig(records = sending(memoryRecords())) {
  const e = { records, host: { ports: { notify: { put: async () =>
    ({ ok: true }) }, store: { get: async () => ({ ok: false }) } } } };
  const seen: { hour: number; text: string }[] = [];
  const known = new Set<string>();
  const read = async (hour: number) => {
    for (const m of await queuedMessages(records, C)) {
      if (!known.has(m.key)) seen.push({ hour, text: m.en });
      known.add(m.key);
    }
  };
  return { e: e as never, records, seen, read };
}
const trouble = (h: number, more: Partial<Trouble> = {}): Trouble => ({
  matter: delayMatter("website-order:o1", "build"), at: at(h), ...more });

/** Forty days of ticks; `say` is what the step reports at an hour. */
async function walk(say: (h: number) => Trouble | "passed" | null) {
  const r = rig();
  for (let h = 0; h <= 40 * 24; h += 1) {
    const got = say(h);
    if (got === "passed") {
      await delayPassed(r.e, C, BUILD, at(h));
    } else if (got) await delayed(r.e, C, got);
    await delayFollow(r.e, C, at(h));
    await r.read(h);
  }
  return r.seen;
}
const kinds = (s: { text: string }[]) => s.map((x) =>
  /short delay/.test(x.text) ? "short" : /not been able/.test(x.text) ? "still"
    : /holding your/.test(x.text) ? "team"
      : /moving again/.test(x.text) ? "on" : x.text);

describe("the delay lines of one matter", () => {
  it("a second word the same day is not sent; the day line is",
    async () => {
      const seen = await walk((h) => h === 0 || h === 2
        ? trouble(h, { again: h > 0 }) : null);
      expect(kinds(seen)).toEqual(["short", "team"]);
      expect(seen.map((s) => s.hour)).toEqual([0, 24]);
    });

  it("held for a person: with our team after a day, not before",
    async () => {
      const seen = await walk((h) => h === 0
        ? trouble(0) : null);
      expect(kinds(seen)).toEqual(["short", "team"]);
      expect(seen[1]!.hour).toBe(24);
    });

  it("a silent maker: two lines, then silence till it moves",
    async () => {
      const seen = await walk((h) => h === 900 ? "passed"
        : h < 900 && h % 2 === 0 ? trouble(h, h < 48
          ? {} : { team: true }) : null);
      expect(kinds(seen)).toEqual(["short", "team", "on"]);
      expect(seen.at(-1)!.hour).toBe(900);
    });

  it("names no time in any line", async () => {
    const seen = await walk((h) => h === 0 ? trouble(0) : null);
    expect(seen.length).toBeGreaterThan(0);
    for (const x of seen) {
      expect(x.text).not.toMatch(/ in (about )?(an|\d)/);
    }
  });

  it("a quiet matter does not swallow the first line", async () => {
    const r = rig();
    await (r.records as { put: Function }).put("website-order", `${C}/o1`,
      { step: "build" });
    await delayed(r.e, C, trouble(0, { quiet: true }));
    await delayed(r.e, C, trouble(1));
    await r.read(1);
    expect(kinds(r.seen)).toEqual(["short"]);
  });

  it("sends no delay line while the client is waited on", async () => {
    const r = rig();
    await (r.records as { put: Function }).put("website-order", `${C}/o1`,
      { step: "concept-pick", since: at(0),
        waiting: { who: "client", why: "pick" } });
    for (let h = 0; h <= 40 * 24; h += 24) {
      await delayed(r.e, C, trouble(h, { team: true }));
      await delayFollow(r.e, C, at(h));
    }
    await r.read(0);
    expect(r.seen).toEqual([]);
  });

  it("follows a time told with the work once it is over", async () => {
    const run = async (done: boolean) => {
      const r = rig();
      await (r.records as { put: Function }).put("website-order", `${C}/o1`,
        { step: "build" });
      await delayTimed(r.e, C, BUILD, at(1));
      if (done) {
        await delayPassed(r.e, C, BUILD, at(0));
      }
      for (let h = 0; h <= 40 * 24; h += 1) {
        await delayFollow(r.e, C, at(h));
        await r.read(h);
      }
      return r.seen.map((x) => [x.hour, kinds([x])[0]]);
    };
    expect(await run(false)).toEqual([[1, "short"], [25, "team"]]);
    expect(await run(true)).toEqual([]);
  });

  it("is one matter whatever the judge's turn and the round", async () => {
    const r = rig();
    await (r.records as { put: Function }).put("website-order", `${C}/o1`,
      { step: "website-design" });
    await delayTimed(r.e, C,
      delayMatter("website-order:o1", "o1:website-design"), at(1));
    await delayPassed(r.e, C, delayMatter("website-order:o1:judge:1",
      "o1:judge:website-design:1"), at(0));
    for (let h = 0; h <= 96; h += 1) await delayFollow(r.e, C, at(h));
    await r.read(0);
    expect(r.seen).toEqual([]);
  });

  it("keeps tomorrow's promise over a restart, nothing changed",
    async () => {
      const dir = mkdtempSync(join(tmpdir(), "delay-"));
      const boot = () => rig(sending(fileRecords(dir)));
      const before = boot();
      await delayed(before.e, C, trouble(0));
      const after = boot();
      for (let h = 1; h <= 40 * 24; h += 1) {
        await delayFollow(after.e, C, at(h));
        await after.read(h);
      }
      expect(after.seen.map((s) => [s.hour, kinds([s])[0]]))
        .toEqual([[1, "short"], [24, "team"]]);
    });
});
