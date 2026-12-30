// Each row says what settles it. An answer keeps it on the shelf with
// the manager's words; it closes by itself once that has happened.
import { describe, expect, it } from "vitest";
import {
  marketingAnswerAlarm, marketingClientRow, marketingConsentDue,
  marketingPieceHeld, marketingPrint,
} from "../../../src/marketing";
import { CLIENT, picture, rig } from "./order-pictures-rig";

const AT = "2026-12-06T09:00:00.000Z";
const KINDS = [["consent words a", "a new yes from the client"],
  ["consent asks a", "the client's yes or no"],
  ["order pictures a", "none is in it, or a new yes"],
  ["piece a", "a new version without it, or a new yes"],
  ["pictures a", "filing the intake again"],
  ["picture a", "your answer with settled"],
  ["sent back a", "a new version of the post"],
  ["past allowance a", "your answer with settled"],
  ["unchanged a", "your answer with settled"]] as const;

describe("every kind of client row", () => {
  it.each(KINDS)("%s says what settles it and stays when answered",
    async (subject, settles) => {
      const t = await rig();
      const store = t.r.ports.store;
      await marketingClientRow(store, CLIENT, subject, "Held.", AT);
      const answer = await marketingAnswerAlarm(store, CLIENT, "talk-held",
        subject, AT, "account-manager",
        { kind: "action", words: "I rang them." });
      expect(answer).toEqual({ ok: true });
      // filed again the next day: the same one row, as answered
      await marketingClientRow(store, CLIENT, subject, "Held.", t.stamp());
      const l = await store.list(CLIENT, "alarm");
      const rows = l.ok ? l.records.map((r) => r.record) : [];
      expect(rows).toHaveLength(1);
      expect(rows[0]!.figures).toContain(`Settled by`);
      expect(rows[0]!.figures).toContain(settles);
      expect(rows[0]!.answer?.words).toBe("I rang them.");
      expect(rows[0]!.closedAt).toBeUndefined();
    });

  it("a row that holds work takes no answer that is only a note",
    async () => {
      const t = await rig();
      const store = t.r.ports.store;
      await marketingClientRow(store, CLIENT, "maker a", "Held.", AT);
      expect(await marketingAnswerAlarm(store, CLIENT, "talk-held",
        "maker a", AT, "account-manager",
        { kind: "action", words: "I rang them." })).toMatchObject(
        { ok: false });
      const l = await store.list(CLIENT, "alarm");
      const row = l.ok ? l.records[0]!.record : undefined;
      expect(row?.figures).toContain("the maker handing in");
      expect(row?.answer).toBeUndefined();
      expect(row?.closedAt).toBeUndefined();
    });

  it("an answered row closes once the thing has happened", async () => {
    const t = await rig();
    const store = t.r.ports.store;
    const bytes = picture("y.png", "testsrc", "900x600");
    const print = marketingPrint(bytes);
    await t.asked("picture", print);
    await t.said("No, not that one", "no");
    await marketingPieceHeld(store, CLIENT, "site-home",
      { image: print }, t.stamp());
    const open = async () => {
      const l = await store.list(CLIENT, "alarm", (a) => !a.closedAt);
      return l.ok ? l.records.map((r) => r.record.subject) : [];
    };
    for (const subject of await open()) {
      await marketingAnswerAlarm(store, CLIENT, "talk-held", subject,
        t.stamp(), "account-manager",
        { kind: "action", words: "I rang them." });
    }
    expect((await open()).length).toBeGreaterThan(0);
    await t.asked("picture", print);
    await t.said("yes please", "yes");
    await marketingConsentDue(t.r.ports, CLIENT, t.stamp(), 72);
    expect(await open()).toEqual([]);
  });
});
