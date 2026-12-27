// The one place that decides a delay line, walked over forty days: no
// line while the client is waited on, at most three for a matter, a time
// named only with a try on the clock and followed once it is over, and a
// promise to write again kept once.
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
  it("a time told is followed while a try is on the clock", async () => {
    const seen = await walk((h) => h === 0
      ? trouble(0, { nextTry: at(30) }) : null);
    expect(kinds(seen)).toEqual(["short", "still", "team"]);
    // the still line said "tomorrow at the latest": the team line is it
    expect(seen.map((s) => s.hour)).toEqual([0, 1, 24]);
  });

  it("held for a person: with our team after a day, not before",
    async () => {
      const seen = await walk((h) => h === 0
        ? trouble(0) : null);
      expect(kinds(seen)).toEqual(["short", "team"]);
      expect(seen[1]!.hour).toBe(24);
    });

  it("a silent maker has three lines and never a fourth",
    async () => {
      const seen = await walk((h) => h === 900 ? "passed"
        : h < 900 && h % 2 === 0 ? trouble(h, h < 48
          ? { nextTry: at(h + 2) } : { team: true }) : null);
      // three lines are all a matter has: the third promises no fourth
      expect(kinds(seen)).toEqual(["short", "still", "team"]);
      expect(seen.at(-1)!.text).not.toMatch(/will tell you/);
    });

  it("says nothing of carrying on where nothing was promised",
    async () => {
      const seen = await walk((h) => h === 0
        ? trouble(0, { nextTry: at(1) }) : h === 1 ? "passed" : null);
      expect(kinds(seen)).toEqual(["short"]);
    });

  it("names a time only where a try stands on the clock", async () => {
    const run = async (more: Partial<Trouble>) => (await walk((h) => h === 0
      ? trouble(0, more) : null)).map((s) => / in (about )?(an|\d)/
      .test(s.text));
    expect(await run({})).toEqual([false, false]);
    expect((await run({ nextTry: at(1) }))[0]).toBe(true);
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

  it("follows a time told after the team line, once", async () => {
    const r = rig();
    await (r.records as { put: Function }).put("website-order", `${C}/o1`,
      { step: "build" });
    await delayed(r.e, C, trouble(0, { team: true }));
    for (let h = 0; h <= 200; h += 1) {
      if (h === 60) await delayTimed(r.e, C, BUILD, at(70));
      await delayFollow(r.e, C, at(h));
      await r.read(h);
    }
    expect(r.seen.map((s) => s.hour)).toEqual([0, 70]);
    expect(r.seen[1]!.text).toContain("It is with our team");
  });
});
