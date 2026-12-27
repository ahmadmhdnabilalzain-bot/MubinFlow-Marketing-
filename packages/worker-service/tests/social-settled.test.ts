// "stop" keeps the row open; "settled" closes the piece off and the rest
// is delivered, the missing one named. No order waits without a row.
import { marketingAnswerAlarm, marketingMemoryHost }
  from "@payroll/marketing/marketing";
import { describe, expect, it } from "vitest";
import type { SocialPiece } from "../src/social-order-types";
import { piece, rig, stub } from "./social-order-kit";

const C = "demo-bakery";
// the manager's answer: internal, never the client's to read
const WHY = "Internal: client is slow to pay";
const failed = (id: string): SocialPiece => ({ ...piece(id),
  kind: "reel", form: "motion", film: { error: "the render failed" } });

async function order(pieces: SocialPiece[], sold = false) {
  const s = stub({}, { count: pieces.length, perPeriod: sold
    ? { static: 1, motion: 1 } : {} });
  s.ports.makeSet = async () => ({ ok: true, pieces });
  const sent: { ids: string[]; notMade: unknown }[] = [];
  s.ports.deliver = async (_c, _o, list, _at, notMade) => {
    sent.push({ ids: list.map((p) => p.id), notMade });
    return { ok: true, ref: "zips/c/x.zip", sha256: "a".repeat(64) };
  };
  let remade = 0;
  s.ports.remake = async (_c, _o, p) => { remade += 1;
    return { ...p, files: [`${p.id}.mp4`],
      film: { file: `${p.id}.mp4`, frames: 90 } }; };
  const r = rig(s);
  const host = marketingMemoryHost({ start: "2026-12-21T08:00:00.000Z" });
  const st = host.ports.store;
  Object.assign((r.e as any).host.ports.store, { get: st.get.bind(st),
    list: st.list.bind(st), create: st.create.bind(st),
    replace: st.replace.bind(st) });
  const days = async (n: number) => {
    for (let d = 0; d < n; d += 1) { r.hours(25); await r.tick(); }
  };
  await r.tick();
  await days(1);
  if (!sold) delete s.facts.perPeriod;
  const open = async () => {
    const l = await st.list(C, "alarm");
    return l.ok ? l.records.map((x) => x.record)
      .filter((x) => !x.closedAt) : [];
  };
  const answer = async (a: object) => {
    const [row] = await open();
    return marketingAnswerAlarm(st, C, "talk-held", row!.subject, r.now(),
      "account-manager", { kind: "action", words: WHY, ...a } as never);
  };
  return { r, days, open, answer, sent, remade: () => remade };
}
const STOP = { reply: { do: "stop" } };
const two = () => [failed("p1"), piece("p2")];

describe("stop on a held film", () => {
  it("buys nothing, and the row stays open and asked about", async () => {
    const t = await order(two());
    await t.answer(STOP);
    await t.days(20);
    expect([t.remade(), t.sent.length, (await t.open()).length])
      .toEqual([0, 0, 1]);
  });
  it("then goOn: made once, the whole order delivered", async () => {
    const t = await order(two());
    await t.answer(STOP);
    await t.days(3);
    expect(await t.answer({ goOn: true })).toEqual({ ok: true });
    await t.days(20);
    expect([t.remade(), t.sent.length, (await t.open()).length])
      .toEqual([1, 1, 0]);
    expect(t.sent[0]!.ids).toContain("p1");
  });
  it("then settled: the other piece is delivered", async () => {
    const t = await order(two());
    await t.answer(STOP);
    await t.days(3);
    expect(await t.answer({ settled: true })).toEqual({ ok: true });
    await t.days(20);
    expect(t.sent).toHaveLength(1);
    expect(t.sent[0]!.ids).not.toContain("p1");
  });
});

describe("settled on a held film", () => {
  it.each([false, true])("the rest goes, the missing one named "
    + "(mix sold: %s)", async (sold) => {
    const t = await order(two(), sold);
    await t.answer({ settled: true });
    await t.days(20);
    expect(t.sent).toHaveLength(1);
    expect(t.sent[0]!.ids).toContain("p2");
    expect(t.sent[0]!.ids).not.toContain("p1");
    const named = [{ id: "p1", form: "motion", reason: WHY }];
    expect(t.sent[0]!.notMade).toMatchObject(named);
    // the manager's words stay in the order's record and go no further
    expect((await t.r.state())!.notMade).toMatchObject(named);
    const sent = await t.r.rec.get("social-delivery", `${C}/o1`);
    expect(sent).toMatchObject({ notMade: [{ id: "p1", form: "motion" }] });
    const msgs = await t.r.msgs();
    // nor in any part of the record the client's pages read
    const { notMade: _ours, ...shown } = (await t.r.state())!;
    expect(JSON.stringify([msgs, sent, shown]))
      .not.toContain("slow to pay");
    // the client is told what is missing, when it is left out and at
    // delivery; never that all is there
    const day = new Intl.DateTimeFormat("en-GB", { day: "numeric",
      month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(
      `${(await t.r.state())!.notMade![0]!.day}T00:00:00Z`));
    const said = (key: string) => msgs.filter((m) => m.key.endsWith(key))
      .map((m) => JSON.stringify(m));
    for (const [key] of [["p1/not-included"], ["/delivery"]]) {
      expect(said(key!)).toHaveLength(1);
      expect(said(key!)[0]).toContain(`video of ${day}`);
      expect(said(key!)[0]).toMatch(/not included/i);
      expect(said(key!)[0]).toContain("You can ask us about it in your chat");
    }
    expect([t.remade(), (await t.open()).length]).toEqual([0, 0]);
  });
  it("every piece: no empty delivery, one row", async () => {
    const t = await order([failed("p1")]);
    await t.answer({ settled: true });
    await t.days(20);
    expect(t.sent).toEqual([]);
    const rows = await t.open();
    expect(rows.map((x) => x.subject.includes("undelivered/")))
      .toEqual([true]);
  });
});

describe("an undelivered order with no row, however it came", () => {
  it("is given one, once", async () => {
    const t = await order([piece("p1")]);
    t.sent.length = 0;
    const s = (await t.r.state())!;
    await t.r.rec.put("social-order", `${C}/o1`, { ...s, delivered: false,
      done: false, pieces: [{ ...s.pieces[0], status: "held",
        check: "unprepared" }] });
    await t.days(3);
    expect((await t.open()).map((x) => x.subject.includes("undelivered/")))
      .toEqual([true]);
  });
});
