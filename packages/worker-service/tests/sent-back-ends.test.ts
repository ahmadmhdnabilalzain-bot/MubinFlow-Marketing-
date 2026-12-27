// The two ends a returned post must not be left at: both makers say
// their part stays, and a maker's run ends with nothing handed in.
import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  marketingPeriodAt, marketingRequestRevision,
} from "@payroll/marketing/marketing";
import { CLIENT, month, type Makers, type Month } from "./sent-back-rig";

const WORDS = ["fix the spelling in the caption text",
  "صلحوا الإملاء بنص المنشور"];

async function returned(words: string, does: Makers["does"]) {
  const makers: Makers = { does };
  const m = await month(makers);
  const own = await m.ownPost();
  const first = (await own.asked())!;
  const period = (await marketingPeriodAt(m.store, CLIENT, "2026-12-07"))!;
  const ask = await marketingRequestRevision(
    { store: m.store, changes: m.changes },
    { client: CLIENT, period, piece: first.post, action: first.action,
      id: randomUUID(), session: m.session, words, chosen: "minor" });
  expect(ask).toMatchObject({ ok: true });
  await m.ticks();
  return { m, own, first, makers };
}

async function rows(m: Month, start: string) {
  const l = await m.store.list(CLIENT, "alarm",
    (a) => a.subject.startsWith(start));
  return l.ok ? l.records.map((r) => r.record) : [];
}

async function postOf(m: Month, id: string) {
  const got = await m.store.get(CLIENT, "post", id);
  if (!got.ok) throw new Error(got.message);
  return got.record;
}

describe("both makers say their part stays", () => {
  it.each(WORDS)("the client is asked again, one row: %s",
    async (words) => {
      const { m, own, first } = await returned(words, "unchanged");
      const post = await postOf(m, first.post);
      expect(post.state).toBe("ready");
      expect(post.media.join()).toContain("-1.jpg");
      const open = await own.asked();
      expect(open?.action).toBeDefined();
      expect(open!.action).not.toBe(first.action);
      const told = await rows(m, "unchanged ");
      expect(told).toHaveLength(1);
      expect(told[0]!.figures).toContain("copy-deliverable already");
      expect(told[0]!.figures).toContain("design-deliverable already");
      expect(told[0]!.closedAt).toBeUndefined();
    }, 300_000);
});

describe("a maker's run ends with nothing handed in", () => {
  it.each(WORDS)("it is asked again, with a row: %s", async (words) => {
    const { m, own, first, makers } = await returned(words, "copy-silent");
    const runs = async () => {
      const t = await m.store.list(CLIENT, "task",
        (x) => x.artifact === "copy-deliverable" && x.step === "submit"
          && x.key === own.key);
      const id = t.ok ? t.records[0]!.record.id : "";
      const r = await m.store.list(CLIENT, "agent-run",
        (x) => x.task === id);
      return r.ok ? r.records.length : 0;
    };
    const early = await runs();
    expect(early).toBeGreaterThanOrEqual(3);
    expect(await rows(m, "maker ")).toHaveLength(1);
    expect((await rows(m, "maker "))[0]!.figures)
      .toContain("copy is not signed");
    // days on: still asked, on the clock, and still the one row
    for (let i = 0; i < 4; i += 1) { m.clock.hours(24); await m.ticks(); }
    expect(await runs()).toBeGreaterThan(early);
    expect(await rows(m, "maker ")).toHaveLength(1);
    makers.does = "submit";
    await m.files(own.key, 2);
    for (let i = 0; i < 3; i += 1) { m.clock.hours(6); await m.ticks(); }
    expect((await postOf(m, first.post)).state).toBe("ready");
    expect((await rows(m, "maker "))[0]!.closedAt).toBeDefined();
  }, 300_000);
});
