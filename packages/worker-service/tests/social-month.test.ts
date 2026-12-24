// The month, from payment to a shown calendar (LEDGER 4wm, 4ry): made
// whole inside 24 hours, shown at once with one email, every review
// clock starting at showing, a late piece told and moved.
import { describe, expect, it } from "vitest";
import { memoryRecords } from "../src/records";
import {
  confirmSocialBrief, markSocialPaid, openSocialOrder, recordsPorts,
} from "../src/social-order-store";
import { setSplit } from "../src/social-split";
import {
  CAPACITY, offerFirstDay, setFirstDay,
} from "../src/social-first-day";
import { gulfDay } from "../src/social-calendar";
import { MIX1, MIX2, monthRig } from "./social-month-kit";

describe("the month is shown whole", () => {
  it("package 2: 30 pieces made, shown at once with one email", async () => {
    const r = monthRig({ mix: MIX2, firstDay: "2026-12-28" });
    await r.tick();
    expect(r.calls.make).toBe(1);
    expect(r.calls.firstDay).toBe("2026-12-28");
    const st = (await r.state())!;
    expect(st.pieces).toHaveLength(30);
    const shown = new Set(st.pieces.map((p) => p.shownAt));
    expect(shown.size).toBe(1);
    expect(st.pieces.every((p) => p.status === "waiting")).toBe(true);
    const mail = (await r.msgs()).filter((x) => x.kind === "preview");
    expect(mail).toHaveLength(1);
    expect(mail[0]!.link).toBe("/client/month/o1");
    expect(st.stories).toHaveLength(30);
    for (const p of st.pieces) {
      expect(p.hashtags!.length).toBeGreaterThan(0);
      expect(p.publishAt).toBeTruthy();
      expect(p.day).toBe(gulfDay(p.publishAt!));
      expect(p.day >= "2026-12-28").toBe(true);
    }
    expect(st.pieces[0]!.day).toBe("2026-12-28");
  });
  it("package 1: 16 pieces across four weeks", async () => {
    const r = monthRig({ mix: MIX1, firstDay: "2026-12-28" });
    await r.tick();
    const st = (await r.state())!;
    expect(st.pieces).toHaveLength(16);
    const days = st.pieces.map((p) => p.day).sort();
    expect(days[15]! <= "2027-01-25").toBe(true);
  });
  it("the deadline is recorded 24 hours after payment", async () => {
    const r = monthRig({ mix: MIX1, firstDay: "2026-12-28" });
    await r.tick();
    const m = (await r.state())!.making!;
    expect(Date.parse(m.deadline) - Date.parse(m.paidAt))
      .toBe(24 * 3_600_000);
    expect((await r.keys())).toContain("month/making");
  });
});

describe("the review clock starts at showing", () => {
  it("silence approves after 48 hours from showing, not before",
    async () => {
    const r = monthRig({ mix: MIX1, firstDay: "2026-12-30" });
    await r.tick();
    const shownAt = (await r.state())!.making!.shownAt!;
    r.hours(47); await r.tick();
    expect((await r.state())!.pieces.every((p) => p.status === "waiting"))
      .toBe(true);
    r.hours(1); await r.tick(); // exactly 48 hours: not yet (4ry)
    expect((await r.state())!.pieces.every((p) => p.status === "waiting"))
      .toBe(true);
    r.hours(1); await r.tick();
    const st = (await r.state())!;
    expect(st.pieces.every((p) => p.approvedBy === "silence")).toBe(true);
    expect(Date.parse(r.now()) - Date.parse(shownAt))
      .toBeGreaterThan(48 * 3_600_000);
    // one note for the whole month, not sixteen
    expect((await r.keys()).filter((k) => k.includes("silence")))
      .toEqual(["month/silence"]);
    });
  it("one reminder at 24 hours for the month", async () => {
    const r = monthRig({ mix: MIX2, firstDay: "2026-12-30" });
    await r.tick();
    r.hours(24); await r.tick(); await r.tick();
    expect((await r.keys()).filter((k) => k.includes("reminder")))
      .toEqual(["month/reminder"]);
  });
  it("planted: a month made late starts its clock when shown, not at "
    + "payment", async () => {
    const r = monthRig({ mix: MIX1, firstDay: "2026-12-30",
      held: (p) => p.id === "p3" ? ["it promises delivery"] : [] });
    await r.tick();
    expect((await r.state())!.making!.shownAt).toBeUndefined();
    r.hours(24); await r.tick();
    const st = (await r.state())!;
    expect(st.making!.shownAt).toBe(r.now());
    expect(st.pieces.filter((p) => p.shownAt === r.now()))
      .toHaveLength(15);
  });
});

describe("the 18-hour alert and an honest status", () => {
  const late = (p: { id: string }) => p.id === "p3"
    ? ["it promises delivery"] : [];
  it("alerts the owner at 18 hours, not before, once", async () => {
    const r = monthRig({ mix: MIX1, firstDay: "2026-12-30", held: late });
    await r.tick();
    r.hours(17); await r.tick();
    expect(await r.rec.get("senior-queue", "demo-bakery/o1/month/late"))
      .toBeUndefined();
    r.hours(1); await r.tick();
    const a = await r.rec.get<{ kind: string; reasons: string[] }>(
      "senior-queue", "demo-bakery/o1/month/late");
    expect(a?.kind).toBe("month-late");
    expect(a!.reasons[0]).toMatch(/1 of 16 pieces are not made/);
    const at = (await r.state())!.making!.alerted;
    r.hours(1); await r.tick();
    expect((await r.state())!.making!.alerted).toBe(at);
  });
  it("no alert when the month is made in time", async () => {
    const r = monthRig({ mix: MIX1, firstDay: "2026-12-30" });
    await r.tick(); r.hours(18); await r.tick();
    expect(await r.rec.get("senior-queue", "demo-bakery/o1/month/late"))
      .toBeUndefined();
  });
  it("tells the client after 24 hours that it is late", async () => {
    const r = monthRig({ mix: MIX1, firstDay: "2026-12-30", held: late });
    await r.tick(); r.hours(23); await r.tick();
    expect(await r.keys()).not.toContain("month/late");
    r.hours(2); await r.tick();
    const m = (await r.msgs()).find((x) => x.key.endsWith("month/late"))!;
    expect(m.en).toMatch(/15 of 16 posts are ready/);
    expect(m.en).toMatch(/taking longer than the 24 hours/);
  });
});

describe("a piece not approved by its slot moves", () => {
  it("is not published; it moves to the next free slot and the client "
    + "is told", async () => {
    // a regulated client: silence never approves (4ry)
    const r = monthRig({ mix: MIX1, firstDay: "2026-12-28" });
    r.facts.regulated = true;
    r.ports.law = { read: async () => ({ verdict: "fine" }),
      road: async () => "" };
    await r.tick();
    const first = (await r.state())!.pieces[0]!;
    const was = first.publishAt!;
    r.hours(200); await r.tick(); // past the first slot
    const now = (await r.state())!.pieces[0]!;
    expect(now.status).toBe("waiting");
    expect(now.moved).toBe(1);
    expect(Date.parse(now.publishAt!)).toBeGreaterThan(Date.parse(r.now()));
    expect(now.publishAt).not.toBe(was);
    expect(await r.keys()).toContain("p1/moved/1");
    const m = (await r.msgs()).find((x) => x.key.endsWith("p1/moved/1"))!;
    expect(m.en).toMatch(/not approved in time, so it was not published/);
    // the story follows its piece
    const story = (await r.state())!.stories!.find((s) => s.id === "p1-story")!;
    expect(story.publishAt).toBe(now.storyAt);
  });
  it("an approved piece is left to its slot", async () => {
    const r = monthRig({ mix: MIX1, firstDay: "2026-12-28" });
    await r.tick();
    r.acts.push({ id: "a1", piece: "p1", kind: "approve", at: "" });
    await r.tick();
    r.hours(200); await r.tick();
    const p = (await r.state())!.pieces[0]!;
    expect(p.moved).toBeUndefined();
  });
});

describe("the first day, from intake to payment", () => {
  async function opened() {
    const rec = memoryRecords();
    await openSocialOrder(rec, { client: "c", order: "o", business: "K",
      count: 16, regulated: false });
    await confirmSocialBrief(rec, "c", "o", { business: "K",
      sector: "bakery", goals: "orders", tone: "warm", days: [] });
    return rec;
  }
  it("before payment: 5 working days after you pay, earlier day refused",
    async () => {
      const rec = await opened();
      const now = "2026-12-21T08:00:00.000Z";
      const o = await offerFirstDay(rec, "c", "o", now);
      expect(o.note).toBe("5 working days after you pay");
      expect(o.earliest).toBe("2026-12-28");
      const no = await setFirstDay(rec, "c", "o", "2026-12-22", now);
      expect(no.ok).toBe(false);
      const yes = await setFirstDay(rec, "c", "o", "2026-12-30", now);
      expect(yes).toEqual({ ok: true, day: "2026-12-30" });
    });
  it("after payment the floor is 5 working days after the payment",
    async () => {
      const rec = await opened();
      await markSocialPaid(rec, "c", "o", { order: "o", paid: true,
        event: { id: "e", amount: 8000, currency: "aed",
          at: "2026-12-21T08:00:00.000Z" } });
      const later = "2026-12-22T08:00:00.000Z";
      const o = await offerFirstDay(rec, "c", "o", later);
      expect(o.paid).toBe(true);
      expect(o.earliest).toBe("2026-12-28");
      expect((await setFirstDay(rec, "c", "o", "2026-12-25", later)).ok)
        .toBe(false);
    });
  it("planted: a queue that cannot meet 24 hours moves the day and "
    + "records why", async () => {
    const rec = await opened();
    const now = "2026-12-21T08:00:00.000Z";
    const o = await offerFirstDay(rec, "c", "o", now,
      { ahead: 100, perHour: 2 });
    expect(o.moved).toBe(true);
    expect(o.earliest > "2026-12-28").toBe(true);
    const why = await rec.get<{ why: string }>(CAPACITY, "c/o");
    expect(why!.why).toMatch(/5 working days after it is ready/);
    const no = await setFirstDay(rec, "c", "o", "2026-12-28", now,
      { ahead: 100, perHour: 2 });
    expect(no.ok).toBe(false);
  });
  it("a day chosen too early is moved at payment and the client told",
    async () => {
      const r = monthRig({ mix: MIX1, firstDay: "2026-12-22" });
      await r.tick();
      const st = (await r.state())!;
      expect(st.firstDay).toBe("2026-12-28");
      expect(await r.keys()).toContain("month/first-day");
    });
});

describe("the video split of package 2 (4wn)", () => {
  it("refuses a split that does not add up to 16, in words", async () => {
    const rec = memoryRecords();
    const no = await setSplit(rec, "c", "o", 5, 5);
    expect(no.ok).toBe(false);
    if (!no.ok) expect(no.message).toMatch(/add up to 16; you chose 10/);
    expect((await setSplit(rec, "c", "o", -1, 17)).ok).toBe(false);
    expect((await setSplit(rec, "c", "o", 1.5, 14.5)).ok).toBe(false);
  });
  it("any split that adds up is kept, and the order reads it", async () => {
    const rec = memoryRecords();
    await openSocialOrder(rec, { client: "c", order: "o", business: "K",
      count: 30, regulated: false, perPeriod: MIX2 });
    await confirmSocialBrief(rec, "c", "o", { business: "K",
      sector: "bakery", goals: "x", tone: "w", days: [] });
    expect((await setSplit(rec, "c", "o", 3, 13)).ok).toBe(true);
    const ports = recordsPorts(rec, {} as never);
    const f = await ports.facts("c", "o");
    expect(f.perPeriod).toMatchObject({ static: 6, carousel: 8, motion: 3,
      cinematic: 13 });
  });
  it("without a choice the default 8 and 8 stands", async () => {
    const rec = memoryRecords();
    await openSocialOrder(rec, { client: "c", order: "o", business: "K",
      count: 30, regulated: false, perPeriod: MIX2 });
    const f = await recordsPorts(rec, {} as never).facts("c", "o");
    expect(f.perPeriod).toMatchObject({ motion: 8, cinematic: 8 });
  });
  it("the capacity offer follows the split", async () => {
    const rec = memoryRecords();
    await openSocialOrder(rec, { client: "c", order: "o", business: "K",
      count: 30, regulated: false, perPeriod: MIX2 });
    const now = "2026-12-21T08:00:00.000Z";
    const load = { ahead: 0, perHour: 4 };
    await setSplit(rec, "c", "o", 16, 0);
    expect((await offerFirstDay(rec, "c", "o", now, load)).moved)
      .toBe(false);
    await setSplit(rec, "c", "o", 0, 16);
    expect((await offerFirstDay(rec, "c", "o", now, load)).moved)
      .toBe(true);
  });
});

describe("posting times from the account's insights (4wm)", () => {
  it("uses the account's best hours where it has them, labelled; "
    + "otherwise the starting hours, labelled as such", async () => {
    const r = monthRig({ mix: MIX1, firstDay: "2026-12-30",
      best: { instagram: ["10:00", "22:00"] } });
    await r.tick();
    const st = (await r.state())!;
    const ig = st.pieces.filter((p) => p.platform === "instagram");
    expect(ig.length).toBeGreaterThan(0);
    for (const p of ig) {
      expect(["10:00", "22:00", "21:00"]).toContain(p.time);
      expect(p.timeSource).toBe("account-insights");
    }
    const other = st.pieces.filter((p) => p.platform !== "instagram");
    expect(other.length).toBeGreaterThan(0);
    for (const p of other) expect(p.timeSource).toBe("default");
  });
  it("planted: with no insights every time is a labelled default",
    async () => {
      const r = monthRig({ mix: MIX1, firstDay: "2026-12-30" });
      await r.tick();
      const st = (await r.state())!;
      expect(st.pieces.every((p) => p.timeSource === "default")).toBe(true);
      expect(st.best).toBeUndefined();
    });
});
