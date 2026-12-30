// LEDGER 4rg, 4rl, 4rm: an order that waits on the client is reminded
// every 24 hours, closed after 30 silent days once paid, and asked for
// its issue 7 days after the last round. The system acts; no person.
import { marketingClientArabicShown, marketingClientLineHeld }
  from "@payroll/contract";
import { describe, expect, it } from "vitest";
import { C, DAY, H, ORDER, orderWorld } from "./order-kit";

const ids = (w: Awaited<ReturnType<typeof orderWorld>>, part: string) =>
  w.channel.sent.map((m) => m.id).filter((i) => i.includes(part));

describe("4rg: one reminder every 24 hours while the client owes us",
  () => {
    it("before payment: none inside the first day, then one a day, "
      + "never two in 24 hours", async () => {
      const w = await orderWorld(false);
      await w.run();
      w.jump(23 * H);
      await w.run();
      expect(ids(w, "nudge")).toEqual([]);
      w.jump(2 * H);
      await w.run();
      await w.run();
      await w.run();
      expect(ids(w, "nudge")).toEqual([`${ORDER}/nudge-1`]);
      w.jump(12 * H);
      await w.run();
      expect(ids(w, "nudge")).toHaveLength(1);
      w.jump(13 * H);
      await w.run();
      expect(ids(w, "nudge")).toHaveLength(2);
      expect(w.channel.sent[0]?.to).toBe("owner@demobakery.example");
      expect(w.channel.sent[0]?.ar).toMatch(/[\u0600-\u06FF]/);
    });
    it("after payment too, and it stops when the client acts",
      async () => {
        const w = await orderWorld(true);
        w.jump(25 * H);
        await w.run();
        expect(ids(w, "nudge")).toHaveLength(1);
        w.act();
        for (let i = 0; i < 3; i++) { w.jump(DAY); await w.run(); }
        expect(ids(w, "nudge")).toHaveLength(1);
      });
    it("an order's own reminder is that day's one", async () => {
      const w = await orderWorld(true);
      const own = (order: string, kind: string) => w.deps.records.put(
        "client-message", `${C}/${order}/${kind}`, { client: C, kind,
          key: `social/${order}/p1/${kind}`, at: w.env.now() });
      w.jump(25 * H);
      await own("another-order", "reminder");
      await own(ORDER, "preview");
      await own(ORDER, "reminder");
      await w.run();
      w.jump(23 * H);
      await w.run();
      expect(ids(w, "nudge")).toEqual([]);
      w.jump(2 * H);
      await w.run();
      expect(ids(w, "nudge")).toHaveLength(1);
    });
    it("silence before payment closes nothing: reminders go on for "
      + "60 days", async () => {
      const w = await orderWorld(false);
      for (let i = 0; i < 60; i++) { w.jump(DAY + H); await w.run(); }
      expect(ids(w, "nudge")).toHaveLength(60);
      expect(ids(w, "closed")).toEqual([]);
      expect(w.records.get(`order-close|${C}/${ORDER}`)).toBeUndefined();
    });
  });

describe("4rg: thirty days of silence after payment closes the order",
  () => {
    it("files a system close record, no refund, one closing email",
      async () => {
        const w = await orderWorld(true);
        for (let i = 0; i < 33; i++) { w.jump(DAY); await w.run(); }
        expect(ids(w, "closed")).toEqual([`${ORDER}/closed`]);
        const rec = JSON.parse(w.records.get(`order-close|${C}/${ORDER}`)
          ?? "null");
        expect(rec).toMatchObject({ refund: false,
          by: { kind: "system", id: "scheduler" } });
        const closing = w.channel.sent.find((m) => m.id.endsWith("closed"));
        expect(closing?.en).toContain("new order");
        // 4me: Arabic only once its group has a gate record; until then
        // the client reads the English in its place
        // 30 days counted from our question, never from the payment
        expect(closing?.en).toMatch(new RegExp("We asked you to .+ on "
          + "\\d{1,2} [A-Z][a-z]+ \\d{4} and have not heard back for 30 "
          + "days, so we have closed this order"));
        expect(marketingClientArabicShown("order-notes")
          && !marketingClientLineHeld("order-notes.closed")
          ? /[\u0600-\u06FF]/.test(closing?.ar ?? "")
          : closing?.ar === closing?.en).toBe(true);
        const nudges = ids(w, "nudge").length;
        w.jump(5 * DAY);
        await w.run();
        expect(ids(w, "nudge")).toHaveLength(nudges);
        expect(ids(w, "closed")).toHaveLength(1);
      });
    it("says the day we asked, not the day the count starts from",
      async () => {
        const w = await orderWorld(true);
        const was = w.deps.orders!;
        w.deps.orders = { facts: async (c) => (await was.facts(c)).map(
          (f) => ({ ...f, askedAt: "2026-11-20T09:00:00.000Z" })) };
        for (let i = 0; i < 33; i++) { w.jump(DAY); await w.run(); }
        const closing = w.channel.sent.find((m) => m.id.endsWith("closed"));
        expect(closing?.en).toContain("on 20 November 2026 and");
      });
    it("a client who acts on day 29 is not closed", async () => {
      const w = await orderWorld(true);
      w.jump(29 * DAY);
      w.act();
      w.jump(5 * DAY);
      await w.run();
      expect(ids(w, "closed")).toEqual([]);
    });
  });

describe("4rm: seven days after the last round, ask for the issue", () => {
  it("sends once, files it for the senior seat, never accepts",
    async () => {
      const w = await orderWorld(true);
      w.act();
      await w.round();
      w.jump(DAY);
      await w.round();
      w.jump(6 * DAY);
      await w.run();
      expect(ids(w, "issue")).toEqual([]);
      w.jump(DAY + H);
      await w.run();
      await w.run();
      w.jump(DAY);
      await w.run();
      expect(ids(w, "issue")).toEqual([`${ORDER}/issue`]);
      const q = JSON.parse(w.records.get(`senior-queue|${C}/${ORDER}`
        + "/issue") ?? "null");
      expect(q).toMatchObject({ seat: "account-manager",
        status: "open", by: { kind: "system" } });
      const ap = await w.store.list(C, "job-approval");
      expect(ap.ok && ap.records).toEqual([]);
      const ev = await w.store.list(C, "job-history");
      const bys = ev.ok ? ev.records.map((e) => e.record.by.kind) : [];
      expect(bys.includes("person" as never)).toBe(false);
    });
  it("names the support page in the note, once, when a link is set",
    async () => {
      const w = await orderWorld(true);
      w.deps.orders!.supportLink = "https://placeholder.example/support";
      w.act();
      await w.round();
      await w.round();
      w.jump(8 * DAY);
      await w.run();
      await w.run();
      const m = w.channel.sent.filter((x) => x.id.includes("issue"));
      expect(m).toHaveLength(1);
      expect(m[0]!.en).toContain("https://placeholder.example/support");
      expect(m[0]!.ar).toContain("https://placeholder.example/support");
      expect(m[0]!.en).toContain("What exactly is the issue");
    });
  it("names no link when none is set", async () => {
    const w = await orderWorld(true);
    w.act();
    await w.round();
    await w.round();
    w.jump(8 * DAY);
    await w.run();
    const m = w.channel.sent.find((x) => x.id.includes("issue"));
    expect(m?.en).not.toContain("http");
  });
  it("one round only: nothing is asked", async () => {
    const w = await orderWorld(true);
    w.act();
    await w.round();
    w.jump(9 * DAY);
    await w.run();
    expect(ids(w, "issue")).toEqual([]);
  });
  it("4rl: a fact correction does not restart the seven days",
    async () => {
      const w = await orderWorld(true);
      w.act();
      await w.round();
      await w.round();
      w.jump(5 * DAY);
      // the agent corrects a phone number: filed, but not a round
      await w.store.transaction(C, (tx) => w.logIn(tx, w.env.now, {
        client: C, job: w.job, by: { kind: "agent", id: "web-dev" },
        kind: "adjustment", ref: "fact",
        what: "Phone number corrected on request" }));
      w.jump(2 * DAY + H);
      await w.run();
      expect(ids(w, "issue")).toEqual([`${ORDER}/issue`]);
    });
  it("an approved delivery is never asked", async () => {
    const w = await orderWorld(true);
    w.act();
    await w.round();
    await w.round();
    await w.store.create(C, "job-approval", { client: C,
      jobNumber: w.job, version: 1, approvedBy: { name: "Layla",
        role: "founder" }, at: w.env.now(), proof: "chat" });
    w.jump(9 * DAY);
    await w.run();
    expect(ids(w, "issue")).toEqual([]);
  });
});

/** Any two reminders of one order less than 24 hours apart. */
function capProblems(sent: { id: string; at: number }[]): string[] {
  const out: string[] = [];
  const by = sent.filter((m) => m.id.includes("/nudge-"));
  for (let i = 1; i < by.length; i++) {
    if (by[i]!.at - by[i - 1]!.at < DAY) out.push(by[i]!.id);
  }
  return out;
}

describe("4rg: a planted violation is caught", () => {
  it("the cap check flags two reminders inside 24 hours, and the real "
    + "run is clean", async () => {
    expect(capProblems([{ id: "o/nudge-1", at: 0 },
      { id: "o/nudge-2", at: 3 * H }])).toEqual(["o/nudge-2"]);
    const w = await orderWorld(false);
    const at: { id: string; at: number }[] = [];
    for (let i = 0; i < 12; i++) {
      w.jump(7 * H);
      const before = w.channel.sent.length;
      await w.run();
      for (const m of w.channel.sent.slice(before)) {
        at.push({ id: m.id, at: (i + 1) * 7 * H });
      }
    }
    expect(at.length).toBeGreaterThan(1);
    expect(capProblems(at)).toEqual([]);
  });
});

describe("an order kept open while it waits", () => {
  it("is reminded daily and never closed for silence", async () => {
    const w = await orderWorld(true);
    w.keepOpen();
    for (let i = 0; i < 40; i++) { w.jump(DAY + H); await w.run(); }
    expect(ids(w, "nudge")).toHaveLength(40);
    expect(ids(w, "closed")).toEqual([]);
  });
});
