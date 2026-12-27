// A seat that gives nothing usable is asked on the clock, and a declared
// answer on any row of the matter counts.
import { marketingAnswerSupport } from "../../src/marketing";
import { describe, expect, it } from "vitest";
import { marketingManagementLine } from
  "../../src/marketing/services/support-line";
import { marketingAnswerAlarm } from
  "../../src/marketing/services/figures-learning";
import { CLIENT } from "./services/m2a-kit";
import { passed, silentSeat, type SilentSeat } from "./support-silent-kit";

const queued = async (x: SilentSeat) => {
  const l = await x.r.ports.store.list(CLIENT, "client-message",
    (y) => y.reason === "support-reply");
  return l.ok ? l.records.map((y) => y.record.text.en) : [l.message];
};

describe("a support seat that gives nothing usable", () => {
  const LINE = marketingManagementLine(2).en;
  const texts = (x: SilentSeat) => queued(x);
  const TIMES = [0, 10, 60, 360, 720, 1080, 1440, 1800];
  it.each([["a failed call", { ok: false as const, message: "down" }],
    ["no words", { ok: true as const, settled: true, en: "", ar: "" }],
    ["marks alone", { ok: true as const, settled: true, en: "...",
      ar: "..." }]])("%s: one ask a slot, the line once at the third",
    async (_n, got) => {
      const x = await silentSeat();
      let asks = 0;
      const minutes: number[] = [];
      for (let m = 0; m <= 30 * 60; m += 5) {
        x.at(m);
        const from = asks;
        await marketingAnswerSupport(x.env, async () => {
          asks += 1;
          return got;
        });
        if (asks > from) minutes.push(m);
        expect(asks - from).toBeLessThanOrEqual(1);
        if (m < 60) expect(await texts(x)).toEqual([]);
        if (m >= 60) expect(await texts(x)).toEqual([LINE]);
      }
      expect(minutes).toEqual(TIMES);
      expect(await x.open()).toHaveLength(1);
    });

  it("a real answer before the third leaves no line", async () => {
    const x = await silentSeat();
    const pass = (m: number, down: boolean) => {
      x.at(m);
      return marketingAnswerSupport(x.env, async () => down
        ? { ok: false, message: "down" }
        : { ok: true, settled: true, en: "Ships Monday.", ar: "يشحن." });
    };
    await pass(0, true);
    await pass(10, true);
    await pass(60, false);
    await passed(x);
    expect(await texts(x)).toEqual(["Ships Monday."]);
    expect(await x.open()).toEqual([]);
  });
});

describe("a folder that requires a job and has none", () => {
  it("24 hourly passes buy the clock's asks, with the row on file",
    async () => {
      const x = await silentSeat();
      await x.r.ports.store.create(CLIENT, "client-file", { client: CLIENT,
        number: "C-0007", strict: true, createdAt: x.env.now() } as never);
      const asked: number[] = [];
      for (let h = 0; h < 24; h += 1) {
        x.at(h * 60);
        await marketingAnswerSupport(x.env, async (a) => {
          asked.push(a.round);
          return { ok: true, settled: false, en: "We look into it.",
            ar: "نحن ننظر في الأمر." };
        });
      }
      // each of the two seats drafts once: nothing is bought again
      expect(asked).toEqual([1, 2]);
      expect((await x.open()).length).toBeGreaterThan(0);
    });
});

const unanswered = async (x: SilentSeat) =>
  (await x.open()).filter((r) => r.record.answer === undefined);

describe("a declared answer counts on every row of the matter", () => {
  /** Three failed askings, then the row of the silence. */
  async function silentRow() {
    const x = await silentSeat();
    let up = false, asks = 0;
    const tick = async (m: number) => {
      x.at(m);
      await marketingAnswerSupport(x.env, async () => {
        asks += 1;
        return up ? { ok: true, settled: true, en: "Ships Monday.",
          ar: "يشحن." } : { ok: false, message: "down" };
      });
      await passed(x);
    };
    for (const m of [0, 10, 60]) await tick(m);
    const answer = async (words: string, reply: object) => {
      const [row] = await x.open();
      return marketingAnswerAlarm(x.r.ports.store, CLIENT, "talk-held",
        row!.record.subject, x.env.now(), "account-manager",
        { kind: "action", words, reply: reply as never });
    };
    return { ...x, tick, answer, asks: () => asks,
      recover: () => { up = true; } };
  }

  it("do-not-send ends it: no more asks or rows, nothing queued",
    async () => {
      const x = await silentRow();
      expect(await x.answer("Send nothing.", { do: "do-not-send" }))
        .toEqual({ ok: true });
      const before = x.asks();
      for (let m = 70; m <= 3 * 24 * 60; m += 60) await x.tick(m);
      x.recover();
      await x.tick(4 * 24 * 60);
      await x.tick(4 * 24 * 60 + 5);
      expect(x.asks()).toBe(before);
      expect(await unanswered(x)).toEqual([]);
      // only the line that went with the row, before the no
      expect(await queued(x)).toEqual([marketingManagementLine(2).en]);
    });

  it("an own reply on a silent row is what the client gets", async () => {
    const x = await silentRow();
    expect(await x.answer("It is on its way.\nArabic: في الطريق.",
      { do: "own-reply" })).toEqual({ ok: true });
    const before = x.asks();
    await x.tick(70);
    await x.tick(600);
    expect(x.asks()).toBe(before);
    expect((await queued(x)).sort()).toEqual(["It is on its way.",
      marketingManagementLine(2).en]);
    expect(await unanswered(x)).toEqual([]);
  });

  it("refuses a send of a draft where none waits", async () => {
    const x = await silentRow();
    expect(await x.answer("Send it now please.",
      { do: "send-draft", print: "a" })).toMatchObject({ ok: false });
  });

  it.each(["<br>", "<p></p>", "&nbsp;", "null", "N/A",
    '{"error":"rate limit"}'])("never queues %s as a reply", async (w) => {
    for (const up of [false, true]) {
      const x = await silentSeat();
      let n = 0;
      const pass = () => marketingAnswerSupport(x.env, async () => {
        n += 1;
        return { ok: true, settled: !up || n > 1, en: w,
          ar: "يشحن الاثنين." };
      });
      await pass();
      await passed(x);
      await pass();
      expect((await queued(x)).join(" ")).not.toContain(w);
    }
  });
});
