// A row whose cause can last: an answer rests it one day; new words open
// it at once; an open row reads as things are now; long words are
// shortened aloud; rows whose cause is gone close.
import { describe, expect, it } from "vitest";
import {
  marketingAnswerAlarm, marketingMemoryStore, marketingNoTalkRows,
  marketingRowsOver,
  marketingShown, marketingStandingRow,
} from "../../../src/marketing";

const C = "c1";
const at = (hours: number) => new Date(Date.parse(
  "2026-12-06T09:00:00.000Z") + hours * 3_600_000).toISOString();

function rig(subject: string) {
  const store = marketingMemoryStore();
  const pass = (hours: number, why: string) => marketingStandingRow(store, C,
    { subject, what: "the matter", head: "the matter:", why }, at(hours));
  const row = async () => {
    const got = await store.get(C, "alarm", `talk-held/${subject}`);
    if (!got.ok) throw new Error(got.message);
    return got.record;
  };
  const answer = (hours: number) => marketingAnswerAlarm(store, C,
    "talk-held", subject, at(hours), "account-manager",
    { kind: "reason", words: "I will chase it" });
  return { store, pass, row, answer };
}

describe.each(["no-step J002", "which-order copy J001 J002",
  "no-talk copy@1 editor 1", "talk-old-name t1"])("the row %s",
  (subject) => {
    it("rests a day after an answer, then opens with it quoted",
      async () => {
        const r = rig(subject);
        await r.pass(0, "still so");
        await r.answer(1);
        expect(await r.pass(2, "still so")).toBe("rests");
        expect(await r.pass(26, "still so")).toBe("stands");
        const row = await r.row();
        expect(row.answer).toBeUndefined();
        expect(row.figures).toContain("Standing 1 day; answered: "
          + '"I will chase it"');
      });
  });

describe("a standing row", () => {
  it("reads as things are now, and keeps the answer quoted", async () => {
    const r = rig("x 1");
    await r.pass(0, "the intake is missing");
    await r.pass(1, "the order number is taken");
    expect((await r.row()).figures).toContain("number is taken");
    await r.answer(2);
    await r.pass(27, "the order number is taken");
    await r.pass(28, "the flow is stopped");
    expect((await r.row()).figures).toContain("I will chase it");
    expect((await r.row()).figures).toContain("the flow is stopped");
  });

  it("opens at once when the reason changes in the resting day",
    async () => {
      const r = rig("x 2");
      await r.pass(0, "the intake is missing");
      await r.answer(1);
      expect(await r.pass(2, "the order number is taken")).toBe("stands");
      expect((await r.row()).answer).toBeUndefined();
    });

  it("says how much it left out", () => {
    const cut = marketingShown("x".repeat(100), 60);
    expect(cut.length).toBeLessThanOrEqual(60);
    expect(cut).toContain("(+70 characters)");
  });

  it("closes when its cause is gone", async () => {
    const r = rig("which-order copy J001 J002");
    await r.pass(0, "still so");
    await marketingRowsOver(r.store, C, "which-order copy ", "found",
      { now: async () => ({ ok: true, instant: at(1) }) });
    expect((await r.row()).closedAt).toBeDefined();
  });

  it.each([440, 2000])("loses no character of %i a reviewer wrote",
    async (size) => {
      const store = marketingMemoryStore();
      const words = Array.from({ length: size }, (_, i) =>
        "abcdefghij"[i % 10]).join("");
      await marketingNoTalkRows(store, C, "copy@1 editor", words, at(0));
      const l = await store.list(C, "alarm");
      const kept = (l.ok ? l.records.map((x) => x.record) : [])
        .sort((a, b) => Number(a.subject.split(" ").at(-1))
          - Number(b.subject.split(" ").at(-1)))
        .map((a) => a.figures.replace("a verdict found no talk: ", ""));
      expect(kept.join("")).toBe(words);
    });

  it("counts the days it has stood at each telling", async () => {
    const r = rig("x 3");
    await r.pass(0, "still so");
    await r.answer(1);
    await r.pass(26, "still so");
    await r.pass(121, "still so");
    expect((await r.row()).figures).toContain("Standing 5 days");
  });

  it("rests an answered row though its words were long", async () => {
    const store = marketingMemoryStore();
    const long = { subject: "x 4", what: "m", head: "h".repeat(200),
      why: "w".repeat(230) };
    await marketingStandingRow(store, C, long, at(0));
    await marketingAnswerAlarm(store, C, "talk-held", "x 4", at(1),
      "account-manager", { kind: "reason", words: "seen" });
    expect(await marketingStandingRow(store, C, long, at(2))).toBe("rests");
  });
});

describe("a row's words", () => {
  it("are never split inside a word", () => {
    const text = "The client file is still missing from the order. "
      .repeat(4).trim();
    const shown = marketingShown(text, 80);
    expect(shown.length).toBeLessThanOrEqual(80);
    const kept = shown.split("…")[0]!;
    expect(text.startsWith(`${kept} `)).toBe(true);
    expect(shown).toContain("on record");
  });
});
