// The client's own answer window (48 hours by default, 72, or never):
// one client of each choice through a whole month on a moved clock,
// and what holds when the setting cannot be read or the client was
// never told.
import { describe, expect, it } from "vitest";
import { rulesOf } from "../src/silence";
import { memoryRecords } from "../src/records";
import { HOUR, MIX1, monthRig, type Kit } from "./social-month-kit";

const chose = (h: number | null) => () => ({ ok: true,
  record: { silenceApprovesAfterHours: h } });
const month = (o: Partial<Kit> = {}) => monthRig({ mix: MIX1,
  firstDay: "2026-12-28", plan: true, ...o });
type R = ReturnType<typeof month>;

const run = async (r: R, hours: number, step = 3) => {
  for (let h = 0; h < hours; h += step) { r.hours(step); await r.tick(); }
};
const texts = async (r: R) => (await r.msgs()).map((m) => m.en);
const PROMISE = /approved for you|we approve it|approved as written|by then/;

/** The approved pieces, each with the hours it waited once shown. */
const waits = async (r: R) => (await r.state())!.pieces
  .filter((p) => p.approvedBy === "silence").map((p) =>
    (Date.parse(p.approvedAt!) - Date.parse(p.shownAt!)) / HOUR);

describe("a whole month, one client of each choice", () => {
  for (const [name, settings, win] of [
    ["the default", undefined, 48], ["72 hours", chose(72), 72]] as const) {
    it(`${name}: approves after ${win} hours and says so`, async () => {
      const r = month(settings ? { settings } : {});
      await r.tick();
      await run(r, 24 * 31);
      const st = (await r.state())!;
      expect(st.pieces.map((p) => p.status))
        .toEqual(st.pieces.map(() => "approved"));
      for (const h of await waits(r)) {
        expect(h).toBeGreaterThan(win);
        expect(h).toBeLessThanOrEqual(win + 3);
      }
      const all = await texts(r);
      expect(all.join(" ")).toContain(`in ${win} hours`);
      const other = win === 48 ? 72 : 48;
      expect(all.join(" ")).not.toMatch(new RegExp(
        `(no answer|did not answer) in ${other} hours`));
      // 2 working days for 48 hours, 3 for 72 (Monday to Thursday)
      const s = st.scripts!;
      expect(s.deadline.slice(0, 10))
        .toBe(win === 48 ? "2026-12-23" : "2026-12-24");
    });
  }
  for (const [name, o] of [["never", { settings: chose(null) }],
    ["a regulated trade", { regulated: true }]] as const) {
    it(`${name}: nothing is approved and no message says it will be`,
      async () => {
        const r = month(o);
        await r.tick();
        await run(r, 24 * 31, 6);
        const st = (await r.state())!;
        expect(st.pieces.filter((p) => p.status === "approved")).toEqual([]);
        expect(st.pieces.filter((p) => p.scripting?.status === "approved"))
          .toEqual([]);
        expect(r.calls.video).toEqual([]);
        const all = await texts(r);
        expect(all.filter((t) => PROMISE.test(t))).toEqual([]);
        expect(all.join(" "))
          .toContain("Nothing is approved without your answer");
        expect(st.answerHours).toBeNull();
      });
  }
});

describe("the setting cannot be read", () => {
  it("approves nothing against any choice, tells the team when it "
    + "lasts, and carries on once it reads", async () => {
    let broken = true;
    const r = month({ settings: () => broken
      ? { ok: false, code: "transaction-failed" } : chose(72)() });
    await r.tick();
    await run(r, 200, 6);
    const st = (await r.state())!;
    expect(st.pieces.filter((p) => p.status === "approved")).toEqual([]);
    expect((await texts(r)).filter((t) => PROMISE.test(t))).toEqual([]);
    const team = () => r.rec.get<{ status: string }>("senior-queue",
      "demo-bakery/silence-setting-unread");
    expect((await team())?.status).toBe("open");
    broken = false;
    await r.tick();
    expect((await texts(r)).join(" ")).toContain("in 72 hours");
    expect((await team())?.status).toBe("closed");
    expect(await waits(r)).toEqual([]); // told only now: the clock starts
    await run(r, 80);
    expect((await waits(r)).length).toBeGreaterThan(0);
  });
  it("reads a thrown store as never", async () => {
    const boom = { store: { get: async () => { throw new Error("down"); } } };
    expect(await rulesOf(memoryRecords(), "demo-bakery", boom as never))
      .toMatchObject({ silenceHours: "never", unread: true });
  });
  it("a client with no settings record keeps the default", async () => {
    const none = { store: { get: async () =>
      ({ ok: false, code: "not-found" }) } };
    const got = await rulesOf(memoryRecords(), "demo-bakery", none as never);
    expect(got).toEqual({ silenceHours: 48, timeZone: "Asia/Dubai" });
  });
});

describe("a client who was never told", () => {
  it("no window runs while the month's mail did not go", async () => {
    const r = month({ plan: false });
    await r.tick();
    await run(r, 30);
    expect((await r.state())!.making!.shownAt).toBeDefined();
    const mail = "demo-bakery/social/o1/month/preview";
    await r.rec.put("client-message-failed", mail, { at: r.now() });
    await run(r, 100);
    expect(await waits(r)).toEqual([]);
    await r.rec.put("client-message-sent", mail, { at: r.now() });
    await run(r, 45);
    expect(await waits(r)).toEqual([]);
    await run(r, 9);
    expect((await waits(r)).length).toBeGreaterThan(0);
  });
});

describe("the campaign direction follows the same choice", () => {
  const ideas = async () => ({ options: [{ say: "a" }, { say: "b" },
    { say: "c" }], pick: 1 });
  for (const [name, h, at] of [["72", 72, 72], ["never", null, 0]] as const) {
    it(`${name}`, async () => {
      const r = month({ settings: chose(h) });
      r.ports.directions = ideas as never;
      await r.tick();
      await run(r, 69);
      expect((await r.state())!.direction!.chosen).toBeUndefined();
      await run(r, 200);
      const d = (await r.state())!.direction!;
      if (at) {
        expect(d.by).toBe("silence");
        expect((Date.parse(d.chosenAt!) - Date.parse(d.shownAt)) / HOUR)
          .toBe(at);
      } else expect(d.chosen).toBeUndefined();
    });
  }
});
