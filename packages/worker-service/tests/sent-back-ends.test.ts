// The two ends a returned post must not be left at: both makers say
// their part stays, and a maker's run ends with nothing handed in.
import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  marketingAnswerAlarm, marketingAnswerRow, marketingPeriodAt,
  marketingPressAnswer, marketingRequestRevision,
} from "@payroll/marketing/marketing";
import { escalateAlarms } from "../src/figures-alarm";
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

const runsOf = async (m: Month, artifact: string) => {
  const t = await m.store.list(CLIENT, "task", (x) =>
    x.artifact === artifact && x.step === "submit");
  const ids = new Set(t.ok ? t.records.map((x) => x.record.id) : []);
  const r = await m.store.list(CLIENT, "agent-run", (x) => ids.has(x.task));
  return r.ok ? r.records.length : 0;
};

const days = async (m: Month, n: number) => {
  for (let i = 0; i < n; i += 1) { m.clock.hours(24); await m.ticks(); }
};

const answer = async (m: Month, how: "goOn" | "settled") =>
  marketingAnswerAlarm(m.store, CLIENT, "talk-held",
    (await rows(m, "maker "))[0]!.subject, m.clock.at(),
    "account-manager", { kind: "action", words: "Spoke to them.",
      ...how === "goOn" ? { goOn: true } : { settled: true } });

describe("a maker's run ends with nothing handed in", () => {
  it.each(WORDS)("three runs, then held until answered: %s",
    async (words) => {
      const { m, own, first } = await returned(words, "silent");
      await days(m, 4);
      expect(await runsOf(m, "copy-deliverable")).toBe(3);
      const held = await rows(m, "maker ");
      expect(held).toHaveLength(1);
      expect(held[0]!.figures).toContain("held");
      expect(held[0]!.words).toBe(words);
      // noted only would leave it held for ever: refused, row open
      const noted = await marketingAnswerAlarm(m.store, CLIENT,
        "talk-held", held[0]!.subject, m.clock.at(), "account-manager",
        { kind: "action", words: "Spoke to them." });
      expect(noted).toMatchObject({ ok: false });
      expect(noted.ok ? "" : noted.why).toMatch(/goOn.*settled/);
      expect((await rows(m, "maker "))[0]!.answer).toBeUndefined();
      expect(await answer(m, "goOn")).toEqual({ ok: true });
      await days(m, 2);
      expect(await runsOf(m, "copy-deliverable")).toBe(4);
      expect(await rows(m, "maker ")).toHaveLength(1);
      // settled: what was there goes back to the client, asked again
      await m.files(own.key, 2);
      expect(await answer(m, "settled")).toEqual({ ok: true });
      await m.ticks();
      // the manager's reason is kept with the part that was given back
      const said = await m.store.list(CLIENT, "post-answer");
      expect(said.ok ? said.records.flatMap((r) =>
        r.record.unchanged.map((u) => u.reason)) : [])
        .toContain("Spoke to them.");
      expect((await postOf(m, first.post)).state).toBe("ready");
      expect((await own.asked())!.action).not.toBe(first.action);
      expect(await runsOf(m, "copy-deliverable")).toBe(4);
      expect((await rows(m, "maker "))[0]!.closedAt).toBeDefined();
    }, 300_000);
});

describe("both managers silent, and a person answers the row", () => {
  it("goOn: the maker runs once more, and the row goes", async () => {
    const { m, makers } = await returned(WORDS[0]!, "silent");
    await days(m, 6);
    const due = { store: m.store, now: async () => m.clock.at() };
    await escalateAlarms(due as never, CLIENT);
    const [held] = await rows(m, "maker ");
    expect(held!.escalatedAt).toBeDefined();
    expect(await runsOf(m, "copy-deliverable")).toBe(3);
    makers.does = "submit";
    // the road the team's screen takes
    const r = await m.store.transaction(CLIENT, (tx) => marketingAnswerRow(
      tx, CLIENT, held!, m.clock.at(), "operations-manager",
      marketingPressAnswer("goOn", "Run it again.")));
    expect(r.ok).toBe(true);
    await days(m, 2);
    expect(await runsOf(m, "copy-deliverable")).toBe(4);
    expect((await rows(m, "maker "))[0]!.closedAt).toBeDefined();
  }, 900_000);
});
